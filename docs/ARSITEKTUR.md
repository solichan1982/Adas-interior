# Arsitektur Website ADAS Interior

## Teknologi
Website multi-halaman statis menggunakan HTML, CSS, dan JavaScript. Node.js hanya dipakai saat proses build; hosting tidak menjalankan server aplikasi.

## Deployment
- Template halaman, stylesheet, dan skrip sumber berada di `.github/site-source/`.
- `npm run build` menghasilkan halaman dan aset siap-publikasi langsung di root repository, termasuk route folder, header/footer bersama, detail proyek, sitemap, dan path GitHub Pages.
- Push hasil build ke branch `main`; GitHub Pages yang menerbitkan branch `main` dari root menyajikan file-file tersebut tanpa server aplikasi.
- `material-library.json`, `projects.json`, dan `site-data.json` tetap menjadi sumber data di root. Foto material menggunakan path aset relatif terhadap domain dan diberi base path oleh halaman.
- Formulir tetap membuka WhatsApp dari browser; data tidak dikirim atau disimpan ke backend.

## Shared Components
- `scripts/build-static.js` menghasilkan header dan footer bersama ke tiap halaman saat build.
- Header dan footer membaca kontak bisnis dari `site-data.json`.
- Banner Tentang, Layanan, Proyek, Mebel, Material, RAB, Blog, dan Kontak memakai gambar lokal dengan lapisan transparan agar teks tetap terbaca.
- JavaScript digunakan untuk interaksi seperti menu, bukan untuk membuat konten halaman utama.

## Halaman Proyek
- `/proyek` membangun galeri dari `projects.json` saat proses build statis.
- `/proyek/[slug]` menghasilkan halaman detail dari `projects.json` atau halaman sumber lama `proyek-[slug].html`, dengan judul, deskripsi, H1, galeri gambar opsional, dan CTA.
- `assets/projects/` berisi gambar unggahan dengan nama file deskriptif.
- Banner `/kontak` menggunakan `assets/projects/contact-banner-adas-interior.jpeg`.
- Semua entri proyek dalam data saat ini ditandai `CONTOH`; lokasi yang belum diketahui ditampilkan sebagai placeholder.

## Berkas Data
- `projects.json`: nama, slug, kategori, gambar utama, alt text, dan galeri opsional.
- `site-data.json`: data bisnis dan kontak resmi.
- `material-library.json`: data material terstruktur.
- `data/sumber/Ahsp 2024.xlsx`: salinan workbook sumber RAB; jangan mengedit file sumber asli.
- `data/material-library.json`, `data/harga-dasar.json`, `data/ahsp.json`, dan `data/template-rab.json`: hasil impor terstruktur dengan sumber file/sheet/baris.
- `data/import-report.json`: hitungan hasil impor, material yang belum terklasifikasi, serta baris gagal/bermasalah.
- `scripts/import-taco-assets.py` mengimpor 287 gambar katalog TACO dari `assets/projects/Matrial Taco/` ke `material-library.json` dan `data/material-library.json`. Harga, ketebalan, ukuran, serta data katalog yang tidak tersedia tetap ditandai placeholder, bukan dikarang.
- `data/backups/<timestamp>/`: salinan JSON keluaran lama yang dibuat sebelum impor ulang.

## RAB
- `scripts/import-rab-data.py` membaca workbook salinan menggunakan Python dan `openpyxl` (versi yang diuji tercantum di `scripts/requirements-import.txt`); jalankan dengan `npm run import-data`.
- Wilayah/tanggal harga dan tarif PPN yang tidak tercantum tetap `null`/tidak dihitung. Data yang gagal divalidasi ditampilkan dalam laporan, bukan ditimpa dengan nilai tebakan.
- `lib/rab-calc.js` memuat fungsi hitung murni harga satuan pekerjaan dan rekap per divisi.
- `tests/rab-calc.test.js` membandingkan lima pekerjaan dengan nilai formula workbook, termasuk mencatat satu perbedaan sumber yang diketahui.
- Jalankan uji dengan `npm test`. Halaman `/rab-online` tetap menandai estimator daring sebagai “Segera Hadir”; tidak ada penyimpanan backend.
- Keputusan biaya: RAB gratis untuk sementara; skema komersial ditunda. Login dan sistem transaksi tidak dibuat.
- Nama produk estimator RAB: **HitungRAB**.
- Tahapan estimator/pembuat RAB dihentikan sampai anomali AHSP sumber diperbaiki atau dikonfirmasi. Endpoint hitung, unduh Excel/PDF, dan `/rab-online/buat` belum dibuat.

## Rute Utama
- `/`
- `/tentang-kami`
- `/layanan`
- `/proyek` dan `/proyek/[slug]`
- `/mebel` dan `/mebel/[slug]`
- `/material`
- `/rab-online`
- `/booking-survey`
- `/blog` dan `/blog/[slug]`
- `/kontak`
- `/desain-interior-bogor`
- `/mebel-custom-bekasi`
- `/desain-interior-purbalingga`
