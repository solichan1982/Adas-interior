# Analisis Sumber Data RAB

## Sumber dan batas analisis

- Workbook yang dianalisis: `data/sumber/Ahsp 2024.xlsx` (salinan; workbook asli di Downloads tidak diubah).
- Isi workbook terdiri dari 10 sheet. Dua lampiran teks yang menyertai workbook berisi materi profil/branding ADAS Interior, bukan daftar harga atau workbook tambahan.
- Nama file mengandung “2024”, tetapi sheet AHSP yang digunakan bernama `AHSP2016`. Tahun pada nama file tidak dianggap sebagai tahun harga.
- Tidak ditemukan wilayah harga, tanggal/periode harga, maupun tarif PPN. Karena itu wilayah, tanggal, dan PPN tidak dibuat-buat.
- Contoh baris di bawah diambil dari nilai tersimpan pada workbook. Sel yang memang kosong atau hasil formula yang tidak tersedia tetap kosong.

## Daftar sheet, struktur, dan contoh

| Sheet | Fungsi dan struktur kolom | Contoh data (3 baris jika tersedia) |
|---|---|---|
| `AHSP2016` | Analisis harga satuan pekerjaan. Kolom G: nomor/kelompok; I: uraian; L: kode; M: satuan; N: koefisien; O: harga satuan; P: jumlah harga. | `AHSP A.2.2.1.2` Pagar Sementara Dari Seng Gelombang Tinggi 2 Meter (K3), m2, Rp466.839; `AHSP A.2.2.1.4` Pengukuran dan Pemasangan Bouwplank, m1, Rp122.047; `AHSP A.2.2.1.9` Pembersihan Lapangan dan Perataan, m2, Rp18.876. |
| `Bahan` | Harga dasar bahan. C: nomor; E: nama (header tertulis “Tenaga Kerja” walau isi bahan); I: satuan; J: harga satuan; K: keterangan; O: harga dasar; Q: tambahan. | Air, Liter, O=Rp65, J=Rp68,25; Alluminium Foil DS, m2, O=Rp16.000, J=Rp16.800; Atap Aspal Bitumen CT3, Lembar, O=Rp172.000, J=Rp180.600. |
| `Upah` | Harga tenaga kerja. C: nomor; E: nama; I: kode; J: satuan; K: harga per jam; L: harga per hari. | Pekerja, L.01/OH, Rp13.000/jam dan Rp104.400/hari; Tukang, L.02/OH, Rp14.700/jam dan Rp117.600/hari; Tukang Gali, L.02/OH, Rp13.000/jam dan Rp104.400/hari. |
| `RAB` | Form identitas proyek berada di baris 3–5. Baris 6–7 membentuk kolom A: nomor/divisi; C: uraian; D: satuan; E: volume; F: harga satuan; G: jumlah harga; H: bobot. | Sondir (penegecekan kualitas tanah), ttk, volume 1, Rp2.000.000; Bouplang, m1, volume 1, Rp122.047; Pek. Galian Tanah sedalam 1 m, m3, volume 1, Rp89.826. |
| `Sheet3` | Tidak ada judul atau header yang menjelaskan kolom. H berisi nilai, I pembagi/kuantitas, K formula H/I. | 136.000 / 12 = 11.333,33333; 60.000 / 12 = 5.000; 150.000 / 3 = 50.000. |
| `REKAPITULASI` | Identitas proyek pada baris 5–7. Baris 9: A nomor/divisi; C uraian; D jumlah harga (referensi ke RAB). | A, PENGUKURAN LOKASI, Rp2.000.000; B, PEKERJAAN PONDASI (nilai D tidak tersimpan); C, PEKEERJAAN BETON m3 (nilai D tidak tersimpan). |
| `RAP` | Template Rencana Anggaran Pekerjaan. Baris 8: A nomor; C uraian; D satuan/quantity; E volume; F harga satuan; G jumlah harga; H bobot. | Tidak ada tiga baris rincian terisi; lembar hanya berisi informasi dan heading template. |
| `Time Schedule` | Jadwal pekerjaan rumah satu lantai. Baris 8: A nomor; C uraian; D satuan; E volume; F bobot; G durasi; H:S bulan 1–12. | Tidak ada tiga baris rincian terisi; lembar berisi judul, informasi proyek, dan heading template. |
| `Daftar Besi Beton Ulir` | Referensi ukuran besi ulir. B ukuran; C kode; D diameter nominal mm; E luas mm2; F:G diameter cm/m; H:I luas cm2/m2; J:K parameter cm/m; L berat jenis kg/m3. | Diameter 6 mm: luas 28,27433388 mm2, berat jenis 7.850; diameter 8 mm: luas 50,26548246 mm2, berat jenis 7.850; diameter 10 mm: luas 78,53981634 mm2, berat jenis 7.850. |
| `Daftar Besi Beton Polos` | Referensi penampang batang persegi dan bulat. C diameter mm; D:E luas batang persegi; F:G berat jenis/berat; H:I luas batang bulat; J:K berat jenis/berat. | Diameter 5 mm: luas persegi 0,25 cm2 dan bulat 0,1963495408 cm2; diameter 6 mm: 0,36 cm2 dan 0,2827433388 cm2; diameter 7 mm: 0,49 cm2 dan 0,3848451001 cm2. |

`data/template-rab.json` menyimpan struktur sheet, kolom, contoh baris, fungsi, dan sumber sheet secara terstruktur.

## Alur rumus yang ditemukan

1. **Harga bahan:** `Q = O * 5%`; `J = Q + O`. Jadi harga bahan yang dipakai oleh lookup AHSP adalah harga dasar ditambah 5% sesuai formula workbook.
2. **Upah:** tarif per hari (`L`) dihitung dari nilai dasar (`R`) ditambah 20% (`T = R * 20%`). Tarif per jam (`K`) memakai `TRUNC(L / P8, -2)`; nilai P8 yang tersimpan adalah 8 jam per hari.
3. **AHSP:** tiap komponen memiliki koefisien (N), harga satuan (O), dan jumlah (P). Rekap komponen di sheet menghitung `SUM(...) / 2`; range tersebut mencakup baris komponen dan subtotalnya, sehingga rincian dihitung ganda sebelum dibagi dua. Kalkulator menjumlahkan baris komponen satu kali agar ekuivalen pada contoh yang konsisten. Overhead & Profit yang tersimpan adalah 10% dari subtotal. Sebagian hasil memakai `INT(harga/1)*1` (dibulatkan ke bawah ke rupiah), sedangkan sebagian lain hanya mereferensikan nilai harga sebelumnya dan tidak membulatkan.
4. **RAB:** nilai baris memakai `volume * harga satuan`, subtotal per divisi berasal dari jumlah baris, bobot adalah jumlah divisi dibagi total proyek. Contoh workbook memakai `M12 = G9 + G14`.
5. **Rekapitulasi:** beberapa uraian dan jumlah merujuk ke sheet RAB. Tidak ditemukan rumus PPN atau persentase pajak pada template; kalkulator mengembalikan PPN sebagai `null`, bukan nol atau tarif asumsi.

## Hasil impor terstruktur

- `data/material-library.json`: 8 item kategori **Papan**. Kategori HPL, Solid Surface, Hardware, dan Elektronik masing-masing 0 karena tidak ada entri yang dapat diidentifikasi sebagai kategori tersebut di workbook. Data yang tidak memiliki merek, kode, ukuran, finishing, wilayah, tanggal, atau foto diberi `null`; tidak diisi dengan perkiraan.
- `data/harga-dasar.json`: 152 entri bahan dan 23 entri upah; daftar harga dasar alat tersendiri tidak ada. Wilayah dan tanggal harga tidak disebutkan.
- `data/ahsp.json`: 115 pekerjaan beserta komponen, harga hasil tersimpan, rumus pembulatan, dan referensi sumber file/sheet/baris.
- `data/template-rab.json`: struktur semua 10 sheet.
- `data/import-report.json`: jumlah impor, bahan yang belum dapat diklasifikasikan sebagai material interior, dan seluruh baris yang gagal/bermasalah beserta alasannya.

Data contoh lama di `material-library.json` (root situs) tidak dihapus atau dianggap sebagai harga asli. Workbook ini tidak menyediakan price list TACO/HPL/solid surface yang lengkap; 144 entri bahan yang bukan kategori material interior tetap tersedia di harga dasar, bukan ditampilkan sebagai produk material.

## Anomali dan hal yang perlu dikonfirmasi

- Wilayah dan tanggal harga tidak tercantum. Mohon konfirmasi apakah harga bahan/upah berlaku untuk Bogor, Purbalingga, atau wilayah lain, dan kapan harga tersebut berlaku.
- Nama sheet `AHSP2016` dan kode AHSP digunakan, namun workbook tidak menguraikan edisi/acuan lain. Nama file “Ahsp 2024” saja tidak cukup untuk menyimpulkan tahun berlaku harga.
- Kolom nama di sheet `Bahan` berjudul “Tenaga Kerja”, walau isinya bahan.
- Empat nama bahan duplikat setelah spasi tepi dibuang: baris 45–46 `I j u k`; 135–136 `Semen @ 40 Kg`; 137–138 `Semen @ 50 Kg`; 139–140 `Semen Warna @ 50 Kg`. Tidak ada baris yang dihapus.
- Sheet `Upah` memakai kode `L.02` untuk beberapa uraian berbeda (misalnya Tukang, Tukang Gali, Tukang Batu, Tukang Kayu); kode sumber dipertahankan dan tidak dideduplikasi.
- `Bahan` mempunyai nama dengan karakter rusak, misalnya `Baut Kap � 1/2 - 8`; satu uraian batu pecah juga tercatat dengan satuan M3 dan Kg sebagai dua baris terpisah. Satuan tidak dinormalisasi.
- Pada `AHSP2016`, ada 320 sel nilai tersimpan berupa error formula; impor menemukan 40 baris komponen yang tidak memiliki kategori/uraian/harga numerik lengkap. Barisnya: 3014, 3042, 3069, 3097, 3125, 3154, 3182, 3237, 3265, 3293, 3490, 3491, 3544, 3574, 3602, 3630, 3658, 3686, 3714, 3742, 3770, 3798, 3826, 3854, 3882, 3910, 3938, 3966, 3967, 3994, 3995, 4022, 4023, 4050, 4051, 4078, 4106, 4134, 4162, 4163. Daftar alasan per baris tersimpan di `data/import-report.json`.
- Tiga jumlah komponen tidak sama dengan koefisien × harga satuan: `AHSP2016!P1744` menyimpan Rp3.861,90 padahal N=10 dan O=Rp38.619; `P1782` menyimpan Rp13.194,30; `P1816` menyimpan Rp5.103. Angka asli dan formula tidak diperbaiki.
- `Sheet3!K10` dan `Sheet3!K11` menghasilkan `#DIV/0!`.
- Perbandingan kalkulator atas 115 pekerjaan: 83 hasil sama dengan nilai Excel dalam toleransi Rp0,000001, 31 hasil berbeda, dan 1 pekerjaan tidak dapat dihitung karena komponen sumber tidak lengkap. Selisih-selisih ini tidak “diperbaiki” dengan mengganti angka Excel.
- Selisih hasil terkumpul pada AHSP beton (A.4.1.1.1–.12), pembesian/kabel/wiremesh (A.4.1.1.17–.19.a), bekesting (A.4.1.1.20–.26), rangka baja/hollow (A.4.2.1.20–.23), serta A.4.5.1.10. Perlu pemeriksaan sumber formula sebelum data tersebut dipakai sebagai harga penawaran.
- Rekapitulasi berisi baris uraian yang merujuk RAB tetapi beberapa nilai harga hasil formula tidak tersimpan. `RAP` dan `Time Schedule` belum berisi rincian proyek.

## Uji akurasi kalkulator

Uji membandingkan hasil fungsi JavaScript murni dengan nilai formula yang tersimpan di Excel. Sampel dipilih dari upah saja, upah+bahan, hasil yang memakai `INT`, hasil yang hanya mereferensikan harga sebelumnya, dan satu analisis yang memiliki alat.

| Pekerjaan | Formula pembulatan Excel | Hasil Excel | Hasil kalkulator | Status |
|---|---|---:|---:|---|
| AHSP A.2.2.1.2 · Pagar Sementara Dari Seng Gelombang Tinggi 2 Meter (K3) | `=INT(P45/1)*1` | Rp466.839 | Rp466.839 | Cocok |
| AHSP A.2.2.1.9 · Pembersihan Lapangan dan Perataan | `=INT(P106/1)*1` | Rp18.876 | Rp18.876 | Cocok |
| AHSP A.2.3.1.3 · Menggali Tanah Biasa Sedalam 3 m | `=P322` | Rp130.487,28 | Rp130.487,28 | Cocok |
| AHSP A.3.2.1.2 · Pemasangan Pondasi Batu Belah Campuran 1 SP : 4 PP | `=P635` | Rp952.962,45 | Rp952.962,45 | Cocok |
| AHSP A.4.2.1.22 · (K3) Pemasangan Atap Pelana Rangka Atap Baja Canal Dingin Profil C75 | `=INT(P1750/1)*1` | Rp243.992 | Rp664.553 | **Tidak cocok**; komponen Peralatan baris 1744 memiliki nilai P yang tidak sama dengan N×O. |

Perbedaan pada sampel kelima dilaporkan sebagai anomali sumber, bukan disembunyikan atau dikoreksi. Jalankan `npm test` untuk mengulang perbandingan fokus tersebut.

## Impor dan pencadangan

- Perintah: `npm run import-data`.
- Membutuhkan Python dan `openpyxl` (versi uji ada di `scripts/requirements-import.txt`); script membaca salinan di `data/sumber/Ahsp 2024.xlsx`.
- Sebelum mengganti file JSON keluaran yang sudah ada, script menyalinnya ke `data/backups/<timestamp>/`.
- Nilai formula dibaca dari nilai tersimpan workbook. Hasil yang kosong/error tidak dihitung ulang diam-diam; barisnya masuk laporan validasi.

## Katalog RAB Online

`lib/rab-catalog.js` membentuk katalog publik terpisah (`data/rab-catalog.json`) saat `npm run build`. Katalog ini memisahkan 10 kategori berdasarkan tiga segmen kode AHSP, 13 subkategori berdasarkan empat segmen kode, 115 analisis pekerjaan dengan komponen lengkap, dan daftar harga dasar (152 bahan, 23 upah, 0 alat). Ada 40 baris komponen AHSP2016 yang tidak lengkap; baris itu tidak disajikan sebagai pilihan pekerjaan. Tiga baris lain yang jumlah tersimpannya berbeda dari koefisien × harga tetap berada di komponen analisis dan ditandai oleh `data/import-report.json` sebagai anomali sumber.

Setiap pekerjaan mempertahankan kode, uraian, satuan, koefisien, harga sumber per komponen, formula pembulatan, overhead/profit AHSP, serta lokasi workbook/sheet/baris. Nama file workbook memuat “2024”, tetapi sheet yang digunakan bernama `AHSP2016`; tahun harga, wilayah, dan tanggal harga tidak diketahui. Perubahan harga di formulir berlaku hanya untuk draft di browser dan tidak menulis balik data sumber. Katalog publik mewarisi harga workbook yang harus diverifikasi sebelum dijadikan penawaran.

Halaman RAB menghitung `koefisien × harga dasar` untuk tiap komponen, menjumlahkannya menurut kategori, menerapkan OH&P AHSP sebagai faktor sesuai workbook, lalu menerapkan formula pembulatan yang tersedia. Overhead tambahan, keuntungan tambahan, biaya langsung, dan pajak yang dimasukkan pengguna ditampilkan sebagai pos terpisah. Nilai OH&P workbook yang dipakai kalkulator telah dibandingkan dengan kalkulator sumber pada sampel: terdapat satu sampel cocok dan satu pekerjaan yang tercatat sebagai mismatch sumber.

PDF dibuat lokal menggunakan jsPDF 3.0.3 yang disimpan di `.github/site-source/vendor/`. WhatsApp menyiapkan pesan untuk Admin Desi (089663363038); footer PDF juga mencantumkan Admin Anisa (+62 831-9473-0465). Berbagi PDF melalui Web Share API bergantung pada dukungan browser. Jika berbagi file tidak didukung, PDF diunduh dan pengguna harus melampirkannya sendiri. Nomor dokumen menggabungkan urutan dan sufiks acak, dengan daftar nomor tersimpan di browser perangkat ini. Ini mencegah penggunaan ulang dalam daftar lokal, tetapi tidak menjamin keunikan lintas perangkat dan tidak menggantikan registry dokumen terpusat.
