# Arsitektur Website ADAS Interior

## Teknologi
Website statis multi-halaman HTML, CSS, dan JavaScript dengan server Node.js untuk URL route bersih.

## Deployment
- `render.yaml` mendefinisikan layanan web Node.js di Render, menggunakan `npm install` dan `npm start` dengan paket Free sebagai pilihan awal.
- `server.js` membaca port dari `process.env.PORT`, sehingga dapat berjalan pada port yang ditentukan layanan hosting.
- GitHub Pages hanya menyajikan file statis dan tidak menjalankan `server.js`; gunakan hosting Node.js untuk menyertakan header/footer server, route dinamis, dan detail proyek.
- Blueprint belum membuat layanan Render. Layanan harus dibuat dari akun Render pemilik melalui dashboard; periksa batas paket saat publikasi.

## Shared Components
- `server.js` menyisipkan header dan footer ke HTML sebelum dikirim.
- Header dan footer membaca kontak bisnis dari `site-data.json`.
- JavaScript digunakan untuk interaksi seperti menu, bukan untuk membuat konten halaman utama.

## Halaman Proyek
- `/proyek` merender galeri dari `projects.json` di sisi server.
- `/proyek/[slug]` menghasilkan halaman detail dengan judul, deskripsi, H1, galeri gambar opsional, dan CTA khusus.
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
