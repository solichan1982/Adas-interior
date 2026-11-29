import json
import re
import shutil
import sys
from datetime import datetime
from pathlib import Path

try:
    from openpyxl import load_workbook
except ImportError as error:
    raise SystemExit(
        "Dependency missing: install openpyxl in the Python environment used by npm run import-data."
    ) from error


ROOT = Path(__file__).resolve().parents[1]
SOURCE_PATH = ROOT / "data" / "sumber" / "Ahsp 2024.xlsx"
DATA_DIR = ROOT / "data"
SOURCE_NAME = SOURCE_PATH.name
ALLOWED_MATERIAL_CATEGORIES = (
    "HPL",
    "Solid Surface",
    "Papan",
    "Hardware",
    "Elektronik",
)


def json_number(value):
    if isinstance(value, bool) or not isinstance(value, (int, float)):
        return None
    return value


def json_value(value):
    if hasattr(value, "isoformat"):
        return value.isoformat()
    if isinstance(value, (str, int, float, bool)) or value is None:
        return value
    return str(value)


def source_ref(sheet, row):
    return {"file": SOURCE_NAME, "sheet": sheet, "row": row}


def category_for_material(name):
    normalized = name.casefold()
    if "hpl" in normalized:
        return "HPL"
    if "solid surface" in normalized:
        return "Solid Surface"
    if any(token in normalized for token in ("multipleks", "papan")):
        return "Papan"
    if any(token in normalized for token in ("hardware", "engsel", "rel laci")):
        return "Hardware"
    if any(token in normalized for token in ("elektronik", "lampu led", "led strip")):
        return "Elektronik"
    return None


def clean_name(value):
    if not isinstance(value, str):
        return None
    result = value.replace("\ufffd", "[KARAKTER RUSAK]").strip()
    return result or None


def output_backup(paths):
    existing = [path for path in paths if path.exists()]
    if not existing:
        return None
    timestamp = datetime.now().strftime("%Y%m%d-%H%M%S-%f")
    backup_dir = DATA_DIR / "backups" / timestamp
    backup_dir.mkdir(parents=True, exist_ok=False)
    for path in existing:
        shutil.copy2(path, backup_dir / path.name)
    return backup_dir


def write_json(path, value):
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(
        json.dumps(value, ensure_ascii=False, indent=2) + "\n",
        encoding="utf-8",
    )


def material_base_prices(values_ws, failed_rows):
    materials = []
    library = []
    seen_names = {}
    unclassified = []

    for row in range(7, values_ws.max_row + 1):
        name = clean_name(values_ws.cell(row, 5).value)
        if not name:
            continue

        unit = clean_name(values_ws.cell(row, 9).value)
        base_price = json_number(values_ws.cell(row, 15).value)
        surcharge = json_number(values_ws.cell(row, 17).value)
        unit_price = json_number(values_ws.cell(row, 10).value)
        formula_warnings = []
        if unit is None:
            formula_warnings.append("Satuan kosong")
        if base_price is None:
            formula_warnings.append("Harga dasar bukan angka atau hasil formula tidak tersedia")
        if unit_price is None:
            formula_warnings.append("Harga satuan bukan angka atau hasil formula tidak tersedia")
        if formula_warnings:
            failed_rows.append(
                {
                    "sheet": "Bahan",
                    "row": row,
                    "value": name,
                    "reason": "; ".join(formula_warnings),
                }
            )

        source = source_ref("Bahan", row)
        record = {
            "id": f"bahan-{row:04d}",
            "nama": name,
            "kode": None,
            "satuan": unit,
            "hargaDasar": base_price,
            "tambahan": surcharge,
            "hargaSatuan": unit_price,
            "keterangan": json_value(values_ws.cell(row, 11).value),
            "wilayah": None,
            "tanggalHarga": None,
            "formula": {
                "tambahan": f"=O{row}*5%",
                "hargaSatuan": f"=Q{row}+O{row}",
            },
            "source": source,
        }
        materials.append(record)

        normalized = name.casefold()
        if normalized in seen_names:
            failed_rows.append(
                {
                    "sheet": "Bahan",
                    "row": row,
                    "value": name,
                    "reason": f"Nama duplikat setelah trim; baris pertama {seen_names[normalized]}",
                }
            )
        else:
            seen_names[normalized] = row

        category = category_for_material(name)
        if category is None:
            unclassified.append({"row": row, "name": name, "reason": "Tidak cocok dengan kategori material interior yang diminta"})
            continue

        thickness_match = re.search(r"(\d+(?:[.,]\d+)?\s*mm)", name, re.IGNORECASE)
        library.append(
            {
                "id": f"{category.lower().replace(' ', '-')}-{row:04d}",
                "kategori": category,
                "merek": None,
                "kode": None,
                "nama": name,
                "finishing": None,
                "ketebalan": thickness_match.group(1) if thickness_match else None,
                "ukuran": None,
                "satuan": unit,
                "harga": unit_price,
                "wilayah": None,
                "tanggalHarga": None,
                "ketersediaan": "Tidak dicantumkan dalam sumber",
                "foto": None,
                "source": source,
            }
        )

    return materials, library, unclassified


def wage_base_prices(values_ws, failed_rows):
    wages = []
    hours_per_day = json_number(values_ws.cell(8, 16).value)
    for row in range(8, values_ws.max_row + 1):
        name = clean_name(values_ws.cell(row, 5).value)
        if not name:
            continue

        hour_rate = json_number(values_ws.cell(row, 11).value)
        day_rate = json_number(values_ws.cell(row, 12).value)
        if hour_rate is None and day_rate is None:
            failed_rows.append(
                {
                    "sheet": "Upah",
                    "row": row,
                    "value": name,
                    "reason": "Harga upah per jam dan per hari tidak memiliki nilai numerik tersimpan",
                }
            )
        wages.append(
            {
                "id": f"upah-{row:04d}",
                "nama": name,
                "kode": json_value(values_ws.cell(row, 9).value),
                "satuan": clean_name(values_ws.cell(row, 10).value),
                "hargaPerJam": hour_rate,
                "hargaPerHari": day_rate,
                "wilayah": None,
                "tanggalHarga": None,
                "jamPerHari": hours_per_day,
                "source": source_ref("Upah", row),
            }
        )
    return wages


def read_ahsp(formula_ws, values_ws, failed_rows):
    starts = [
        row
        for row in range(1, formula_ws.max_row + 1)
        if formula_ws.cell(row, 7).value == "Analisa"
    ]
    jobs = []

    for index, start in enumerate(starts):
        end = starts[index + 1] if index + 1 < len(starts) else formula_ws.max_row + 1
        code = clean_name(values_ws.cell(start, 9).value)
        name = clean_name(values_ws.cell(start + 1, 9).value)
        unit = clean_name(values_ws.cell(start + 2, 9).value)
        components = []
        current_category = None

        for row in range(start + 5, end):
            marker = values_ws.cell(row, 7).value
            if marker in ("A", "B", "C"):
                current_category = marker

            coefficient = json_number(values_ws.cell(row, 14).value)
            if coefficient is None:
                continue
            description = clean_name(values_ws.cell(row, 9).value)
            if description in (
                "Jumlah Tenaga Kerja (A)",
                "Jumlah Harga Bahan (B)",
                "Jumlah Harga Alat (C)",
                "Jumlah ( A + B + C )",
                "Overhead & Profit",
                "Harga Satuan Pekerjaan ( D + E )",
                "Dibulatkan",
            ):
                continue
            unit_price = json_number(values_ws.cell(row, 15).value)
            excel_amount = json_number(values_ws.cell(row, 16).value)
            if current_category is None or description is None or unit_price is None:
                failed_rows.append(
                    {
                        "sheet": "AHSP2016",
                        "row": row,
                        "value": description,
                        "reason": "Komponen tidak memiliki kategori, uraian, atau harga satuan numerik tersimpan",
                    }
                )
                components.append(
                    {
                        "kategori": current_category,
                        "uraian": description,
                        "satuan": clean_name(values_ws.cell(row, 13).value),
                        "koefisien": coefficient,
                        "hargaSatuan": unit_price,
                        "jumlah": excel_amount,
                        "formulaJumlah": json_value(formula_ws.cell(row, 16).value),
                        "source": source_ref("AHSP2016", row),
                    }
                )
                continue

            calculated_amount = coefficient * unit_price
            tolerance = max(0.000001, abs(excel_amount or 0) * 0.000000001)
            if excel_amount is not None and abs(calculated_amount - excel_amount) > tolerance:
                failed_rows.append(
                    {
                        "sheet": "AHSP2016",
                        "row": row,
                        "value": description,
                        "reason": (
                            f"Nilai P tersimpan {excel_amount} berbeda dari "
                            f"koefisien x harga satuan ({calculated_amount})"
                        ),
                    }
                )
            components.append(
                {
                    "kategori": current_category,
                    "uraian": description,
                    "satuan": clean_name(values_ws.cell(row, 13).value),
                    "koefisien": coefficient,
                    "hargaSatuan": unit_price,
                    "jumlah": excel_amount,
                    "formulaJumlah": json_value(formula_ws.cell(row, 16).value),
                    "source": source_ref("AHSP2016", row),
                }
            )

        subtotal_row = next(
            (
                row
                for row in range(start, end)
                if values_ws.cell(row, 9).value == "Jumlah ( A + B + C )"
            ),
            None,
        )
        overhead_row = next(
            (
                row
                for row in range(start, end)
                if values_ws.cell(row, 9).value == "Overhead & Profit"
            ),
            None,
        )
        raw_price_row = next(
            (
                row
                for row in range(start, end)
                if values_ws.cell(row, 9).value == "Harga Satuan Pekerjaan ( D + E )"
            ),
            None,
        )
        rounded_row = next(
            (
                row
                for row in range(start, end)
                if values_ws.cell(row, 9).value == "Dibulatkan"
            ),
            None,
        )
        overhead_rate = json_number(values_ws.cell(overhead_row, 14).value) if overhead_row else None
        excel_price = json_number(values_ws.cell(rounded_row, 16).value) if rounded_row else None
        excel_raw_price = json_number(values_ws.cell(raw_price_row, 16).value) if raw_price_row else None
        rounding_formula = formula_ws.cell(rounded_row, 16).value if rounded_row else None

        if not code or not name or not unit:
            failed_rows.append(
                {
                    "sheet": "AHSP2016",
                    "row": start,
                    "value": name,
                    "reason": "Kode, uraian, atau satuan pekerjaan kosong",
                }
            )
        if overhead_rate is None:
            failed_rows.append(
                {
                    "sheet": "AHSP2016",
                    "row": overhead_row or start,
                    "value": name,
                    "reason": "Koefisien Overhead & Profit tidak tersedia sebagai angka",
                }
            )
        if rounded_row is None or excel_price is None:
            failed_rows.append(
                {
                    "sheet": "AHSP2016",
                    "row": rounded_row or start,
                    "value": name,
                    "reason": "Hasil harga satuan dibulatkan tidak tersedia pada cache workbook",
                }
            )

        jobs.append(
            {
                "id": f"ahsp-{start:04d}",
                "kode": code,
                "uraian": name,
                "satuan": unit,
                "acuan": "AHSP 2016 (nama sheet AHSP2016; kode sumber dipertahankan)",
                "wilayah": None,
                "overheadProfit": overhead_rate,
                "komponen": components,
                "subtotalExcel": json_number(values_ws.cell(subtotal_row, 16).value) if subtotal_row else None,
                "hargaSatuanSebelumPembulatanExcel": excel_raw_price,
                "hargaSatuanExcel": excel_price,
                "formulaPembulatan": json_value(rounding_formula),
                "barisExcel": {"mulai": start, "selesai": end - 1},
                "source": source_ref("AHSP2016", start),
            }
        )
    return jobs


def sheet_template(name, role, header_row, columns, examples):
    return {
        "nama": name,
        "fungsi": role,
        "headerRow": header_row,
        "kolom": columns,
        "contohBaris": examples,
        "source": {"file": SOURCE_NAME, "sheet": name},
    }


def build_template(formula_wb, values_wb, ahsp_jobs, material_records, wages):
    def example(source_sheet, row, cols):
        ws = values_wb[source_sheet]
        result = {}
        for label, column in cols:
            value = json_value(ws.cell(row, column).value)
            if value is not None:
                result[label] = value
        return {"row": row, "values": result}

    sheets = []
    sheets.append(sheet_template(
        "AHSP2016",
        "Analisis harga satuan pekerjaan: komponen upah, bahan, alat, overhead dan harga hasil.",
        21,
        [
            {"column": "G", "name": "No."}, {"column": "I", "name": "Uraian"},
            {"column": "L", "name": "Kode"}, {"column": "M", "name": "Satuan"},
            {"column": "N", "name": "Koefisien"}, {"column": "O", "name": "Harga Satuan"},
            {"column": "P", "name": "Jumlah Harga"},
        ],
        [
            {"code": job["kode"], "uraian": job["uraian"], "satuan": job["satuan"], "hargaSatuanExcel": job["hargaSatuanExcel"], "source": job["source"]}
            for job in ahsp_jobs[:3]
        ],
    ))
    sheets.append(sheet_template(
        "Bahan",
        "Daftar harga dasar bahan; kolom O memuat harga dasar, Q tambahan 5%, dan J harga setelah tambahan.",
        6,
        [
            {"column": "C", "name": "No."}, {"column": "E", "name": "Tenaga Kerja (header workbook)"},
            {"column": "I", "name": "Satuan"}, {"column": "J", "name": "Harga Satuan"},
            {"column": "K", "name": "Keterangan"}, {"column": "O", "name": "Harga dasar"},
            {"column": "Q", "name": "Tambahan"},
        ],
        [
            {"nama": item["nama"], "satuan": item["satuan"], "hargaDasar": item["hargaDasar"], "hargaSatuan": item["hargaSatuan"], "source": item["source"]}
            for item in material_records[:3]
        ],
    ))
    sheets.append(sheet_template(
        "Upah",
        "Daftar upah kerja dengan kode, satuan OH, tarif per jam dan per hari.",
        5,
        [
            {"column": "C", "name": "No."}, {"column": "E", "name": "Tenaga Kerja"},
            {"column": "I", "name": "Kode"}, {"column": "J", "name": "Satuan"},
            {"column": "K", "name": "Harga per jam"}, {"column": "L", "name": "Harga per hari"},
        ],
        [
            {"nama": item["nama"], "kode": item["kode"], "hargaPerJam": item["hargaPerJam"], "hargaPerHari": item["hargaPerHari"], "source": item["source"]}
            for item in wages[:3]
        ],
    ))
    sheets.append(sheet_template(
        "RAB",
        "Contoh RAB berisi info proyek, rincian pekerjaan, volume, harga satuan, jumlah, bobot dan subtotal.",
        6,
        [
            {"column": "A", "name": "No./Divisi"}, {"column": "C", "name": "Uraian Pekerjaan"},
            {"column": "D", "name": "Satuan"}, {"column": "E", "name": "Volume"},
            {"column": "F", "name": "Harga Satuan"}, {"column": "G", "name": "Jumlah Harga"},
            {"column": "H", "name": "Bobot %"},
        ],
        [
            example("RAB", row, [("no", 2), ("uraian", 3), ("satuan", 4), ("volume", 5), ("hargaSatuan", 6), ("jumlahHarga", 7)])
            for row in (11, 16, 17)
        ],
    ))
    sheets.append(sheet_template(
        "Sheet3",
        "Lembar tanpa judul/kolom header jelas; mengandung hitungan harga per unit dengan formula H/I.",
        None,
        [{"column": "H", "name": "Nilai (header tidak tercantum)"}, {"column": "I", "name": "Pembagi/kuantitas (header tidak tercantum)"}, {"column": "K", "name": "Hasil formula H/I"}],
        [example("Sheet3", row, [("nilai", 8), ("pembagi", 9), ("hasil", 11)]) for row in (7, 8, 9)],
    ))
    sheets.append(sheet_template(
        "REKAPITULASI",
        "Rekap per divisi yang mereferensikan uraian dan jumlah dari sheet RAB.",
        9,
        [{"column": "A", "name": "No./Divisi"}, {"column": "C", "name": "Uraian Pekerjaan"}, {"column": "D", "name": "Jumlah Harga"}],
        [example("REKAPITULASI", row, [("divisi", 1), ("uraian", 3), ("jumlahHarga", 4)]) for row in (11, 12, 13)],
    ))
    sheets.append(sheet_template(
        "RAP",
        "Template Rencana Anggaran Pekerjaan; bagian baris rincian belum terisi pada workbook.",
        8,
        [{"column": "A", "name": "No."}, {"column": "C", "name": "Uraian Pekerjaan"}, {"column": "D", "name": "Quantity"}, {"column": "E", "name": "Volume"}, {"column": "F", "name": "Harga Satuan"}, {"column": "G", "name": "Jumlah Harga"}, {"column": "H", "name": "Bobot %"}],
        [],
    ))
    sheets.append(sheet_template(
        "Time Schedule",
        "Template jadwal pekerjaan rumah satu lantai, dengan rentang Bulan 1 sampai Bulan 12.",
        8,
        [{"column": "A", "name": "No."}, {"column": "C", "name": "Uraian Pekerjaan"}, {"column": "D", "name": "Satuan"}, {"column": "E", "name": "Volume"}, {"column": "F", "name": "Bobot %"}, {"column": "G", "name": "Durasi"}, {"column": "H:S", "name": "Bulan 1-12"}],
        [],
    ))

    for name, role, header_row, columns, rows in (
        (
            "Daftar Besi Beton Ulir",
            "Tabel referensi geometri, luas penampang, parameter dan berat jenis baja/besi ulir.",
            5,
            [{"column": "B", "name": "Ukuran Besi"}, {"column": "C", "name": "Kode No."}, {"column": "D", "name": "Diameter nominal (mm)"}, {"column": "E", "name": "Luas penampang (mm2)"}, {"column": "F:G", "name": "Diameter (cm/m)"}, {"column": "H:I", "name": "Luas penampang (cm2/m2)"}, {"column": "J:K", "name": "Parameter nominal (cm/m)"}, {"column": "L", "name": "Berat jenis (kg/m3)"}],
            (7, 8, 9),
        ),
        (
            "Daftar Besi Beton Polos",
            "Tabel referensi geometri dan berat jenis untuk penampang persegi serta batang bulat.",
            7,
            [{"column": "C", "name": "Ukuran/diameter mm"}, {"column": "D:E", "name": "Luas penampang batang persegi"}, {"column": "F:G", "name": "Berat jenis/berat kg/m"}, {"column": "H:I", "name": "Luas penampang batang bulat"}, {"column": "J:K", "name": "Berat jenis/berat kg/m"}],
            (8, 9, 10),
        ),
    ):
        examples = []
        for row in rows:
            ws = values_wb[name]
            values = {}
            for col in range(2, 13):
                value = json_value(ws.cell(row, col).value)
                if value is not None:
                    values[ws.cell(row, col).column_letter] = value
            examples.append({"row": row, "values": values})
        sheets.append(sheet_template(name, role, header_row, columns, examples))

    return {
        "source": {"file": SOURCE_NAME, "path": "data/sumber/Ahsp 2024.xlsx"},
        "sheets": sheets,
        "templateSections": [
            "Kop dan identitas proyek (field Nama, Lokasi, Proyek di RAB/REKAPITULASI/RAP/Time Schedule)",
            "Rekapitulasi",
            "RAB",
            "AHSP",
            "Harga dasar bahan dan upah",
            "RAP",
            "Time Schedule",
            "Tabel referensi besi beton ulir dan polos",
        ],
    }


def main():
    if not SOURCE_PATH.is_file():
        raise SystemExit(f"Source workbook not found: {SOURCE_PATH}")

    formulas_wb = load_workbook(SOURCE_PATH, data_only=False)
    values_wb = load_workbook(SOURCE_PATH, data_only=True)
    failed_rows = []
    materials, material_library, unclassified = material_base_prices(values_wb["Bahan"], failed_rows)
    wages = wage_base_prices(values_wb["Upah"], failed_rows)
    jobs = read_ahsp(formulas_wb["AHSP2016"], values_wb["AHSP2016"], failed_rows)

    output_paths = [
        DATA_DIR / "material-library.json",
        DATA_DIR / "harga-dasar.json",
        DATA_DIR / "ahsp.json",
        DATA_DIR / "template-rab.json",
        DATA_DIR / "import-report.json",
    ]
    backup_dir = output_backup(output_paths)

    material_data = {
        "source": {"file": SOURCE_NAME, "sheet": "Bahan"},
        "catatan": "Harga berasal dari kolom J workbook. Kolom J adalah kolom O + Q; Q dihitung sebagai 5% dari O. Wilayah dan tanggal tidak tersedia.",
        "categories": list(ALLOWED_MATERIAL_CATEGORIES),
        "items": material_library,
    }
    base_data = {
        "source": {"file": SOURCE_NAME},
        "wilayah": None,
        "catatanWilayah": "Wilayah harga tidak dicantumkan dalam workbook.",
        "tanggalHarga": None,
        "bahan": materials,
        "upah": wages,
        "alat": [],
        "catatanAlat": "Tidak ada sheet harga dasar alat tersendiri. Koefisien/biaya alat yang muncul dalam analisis AHSP tersimpan pada data komponen AHSP.",
    }
    ahsp_data = {
        "source": {"file": SOURCE_NAME, "sheet": "AHSP2016"},
        "catatan": "Nilai komponen diimpor dari nilai tersimpan (cached values) workbook. Hasil formula yang tidak memiliki cached value tidak ditebak.",
        "pekerjaan": jobs,
    }
    template_data = build_template(
        formulas_wb, values_wb, jobs, materials, wages
    )
    report = {
        "source": {"file": SOURCE_NAME, "path": "data/sumber/Ahsp 2024.xlsx"},
        "importedCounts": {
            "materialLibraryByCategory": {
                category: sum(1 for item in material_library if item["kategori"] == category)
                for category in ALLOWED_MATERIAL_CATEGORIES
            },
            "hargaDasarBahan": len(materials),
            "hargaDasarUpah": len(wages),
            "hargaDasarAlat": 0,
            "ahsp": len(jobs),
            "templateSheets": len(template_data["sheets"]),
        },
        "unclassifiedMaterialRows": unclassified,
        "failedRows": failed_rows,
        "backupDirectory": str(backup_dir.relative_to(ROOT)) if backup_dir else None,
        "notes": [
            "Wilayah harga dan tanggal harga tidak ditemukan di workbook.",
            "Material yang tidak cocok ke kategori material interior tetap masuk harga-dasar.json bila lolos validasi, dan tidak dimasukkan ke material-library.json.",
            "Data contoh pada material-library.json di root tidak diubah oleh importer.",
        ],
    }

    for path, value in zip(output_paths, (material_data, base_data, ahsp_data, template_data, report)):
        write_json(path, value)

    print("Imported counts:")
    print(json.dumps(report["importedCounts"], ensure_ascii=False, indent=2))
    print(f"Failed rows: {len(failed_rows)}")
    for row in failed_rows:
        print(f"- {row['sheet']}!{row['row']}: {row['reason']} ({row.get('value') or 'no value'})")
    print(f"Unclassified Bahan rows retained only in harga-dasar.json: {len(unclassified)}")
    if backup_dir:
        print(f"Previous output backed up to {backup_dir.relative_to(ROOT)}")
    print(f"Generated {len(output_paths)} JSON files.")


if __name__ == "__main__":
    main()
