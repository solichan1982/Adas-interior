import json
import re
import shutil
from datetime import datetime
from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]
ASSET_ROOT = ROOT / "assets" / "projects" / "Matrial Taco"
OUTPUTS = (
    ROOT / "material-library.json",
    ROOT / "data" / "material-library.json",
)


def human_name(filename):
    name = filename.stem
    name = re.sub(r"\s+(full|square_lowres)$", "", name, flags=re.IGNORECASE)
    name = re.sub(r"\bResize\s+", "", name, flags=re.IGNORECASE)
    name = re.sub(r"\s*\([^)]*\)", "", name)
    name = re.sub(r"\s+", " ", name).strip()
    return name


def code_name(filename):
    name = human_name(filename)
    match = re.search(r"\b((?:TH|Q|TCB|TI|X|Y|Z)\s*[- ]?[A-Za-z0-9]+(?:[ -][A-Za-z0-9]+)*)", name, re.IGNORECASE)
    if match:
        return re.sub(r"\s+", " ", match.group(1)).strip().upper()
    return name.upper().replace(" ", "-")


def folder_values(relative):
    parts = relative.parts
    product_group = parts[0] if len(parts) > 0 else "HPL"
    subfolder = parts[1].casefold() if len(parts) > 1 else ""

    if "extra" in product_group.casefold():
        material_line = "Extra Long HPL"
    elif "special" in product_group.casefold():
        material_line = "Special HPL"
    elif "ultimate" in product_group.casefold() or "ultumate" in product_group.casefold():
        material_line = "Ultimate Wood"
    elif "essensial" in product_group.casefold():
        material_line = "Essensial HPL"
    else:
        material_line = product_group

    if "wood" in subfolder or "woodgrain" in subfolder:
        finishing = "Woodgrain"
    elif "pattern" in subfolder:
        finishing = "Pattern"
    elif "solid" in subfolder:
        finishing = "Solid"
    else:
        finishing = None

    category = "Papan" if "ultimate wood" in material_line.casefold() else "HPL"
    return material_line, finishing, category


def backup_outputs():
    existing = [path for path in OUTPUTS if path.exists()]
    if not existing:
        return None
    timestamp = datetime.now().strftime("%Y%m%d-%H%M%S-%f")
    backup = ROOT / "data" / "backups" / timestamp
    backup.mkdir(parents=True, exist_ok=True)
    for path in existing:
        shutil.copy2(path, backup / path.name)
    return backup


def build_records():
    records = []
    failures = []
    allowed_extensions = {".jpg", ".jpeg", ".png", ".webp"}

    if not ASSET_ROOT.is_dir():
        return records, [{"asset": str(ASSET_ROOT), "reason": "Folder aset tidak ditemukan"}]

    for path in sorted(ASSET_ROOT.rglob("*")):
        if not path.is_file() or path.suffix.casefold() not in allowed_extensions:
            continue
        relative = path.relative_to(ASSET_ROOT)
        line, finishing, category = folder_values(relative)
        name = human_name(path)
        code = code_name(path)
        if not name:
            failures.append({"asset": str(relative), "reason": "Nama aset kosong"})
            continue

        records.append(
            {
                "id": f"taco-{len(records) + 1:04d}",
                "kategori": category,
                "merek": "TACO",
                "kode": code,
                "nama": name,
                "motif": finishing,
                "finishing": finishing,
                "ketebalan": None,
                "ukuran": None,
                "satuan": "lembar",
                "harga": "[ISI HARGA]",
                "wilayah": None,
                "tanggalHarga": None,
                "ketersediaan": "Harga dan ketebalan perlu dikonfirmasi",
                "foto": "/" + path.relative_to(ROOT).as_posix(),
                "kegunaan": "Interior dan furniture",
                "source": {
                    "file": "Aset katalog TACO",
                    "folder": "/" + ASSET_ROOT.relative_to(ROOT).as_posix(),
                    "asset": "/" + path.relative_to(ROOT).as_posix(),
                    "line": line,
                },
            }
        )
    return records, failures


def main():
    backup = backup_outputs()
    records, failures = build_records()
    if not records:
        raise SystemExit(f"Tidak ada aset material yang berhasil dibaca. {failures}")

    root_payload = records
    data_payload = {
        "source": {"file": "Aset katalog TACO", "folder": "assets/projects/Matrial Taco"},
        "catatan": "Gambar katalog TACO berasal dari aset yang diberikan pengguna. Harga, ketebalan, ukuran, dan ketersediaan belum tersedia dalam lampiran; tidak ditambahkan angka tebakan.",
        "categories": ["HPL", "Solid Surface", "Papan", "Hardware", "Elektronik"],
        "items": records,
    }

    for path, payload in zip(OUTPUTS, (root_payload, data_payload)):
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_text(json.dumps(payload, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")

    print(json.dumps({
        "totalAssets": len(records),
        "failedAssets": len(failures),
        "HPL": sum(1 for item in records if item["kategori"] == "HPL"),
        "Papan": sum(1 for item in records if item["kategori"] == "Papan"),
        "SolidSurface": 0,
        "Hardware": 0,
        "Elektronik": 0,
        "backupDirectory": str(backup.relative_to(ROOT)) if backup else None,
        "failures": failures,
    }, ensure_ascii=False, indent=2))


if __name__ == "__main__":
    main()
