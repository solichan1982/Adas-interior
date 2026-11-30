# Progress Website ADAS Interior

## Status Terkini — 2026-11-30
- Arsitektur tetap HTML/CSS/JavaScript statis; Node.js hanya dipakai untuk build.
- Shared header/footer, navigasi aktif, 50 rute statis, canonical, Open Graph, dan schema Organization/LocalBusiness dibangun melalui `scripts/build-static.js`.
- Halaman Kemitraan dan 16 detail kategori furniture hunian, kantor, dan sekolah sudah dibuat.
- Material Library menyediakan katalog yang memiliki data sumber ditambah panduan kategori material. Data produk/merek yang belum dikonfirmasi tidak diklaim sebagai yang digunakan ADAS.
- HitungRAB memakai harga yang dimasukkan pengguna; rumus terlihat dan tidak ada harga default resmi ADAS.
- Formulir membuka draf WhatsApp; tidak ada server atau penyimpanan data.

## Validasi
- `npm test`: 14 tes lulus.
- Generator menghasilkan 50 rute root-relative di build lokal; tes memeriksa rute utama, gambar katalog, dan tautan internal.
- `node --check` untuk generator dan skrip client lulus.
- Build dan uji lokal selesai; perubahan terbaru belum di-commit/push. HTTP publik beranda, Material, dan RAB = 200; ini hanya verifikasi route, bukan uji interaksi browser produksi.

## Belum Terverifikasi / Dibatasi
- Foto produk khusus beberapa kategori kantor/sekolah belum tersedia; halaman menampilkan placeholder yang jelas, bukan gambar yang menyesatkan.
- Email operasional, jam kerja, kode pos Bogor, dan domain kustom belum dikonfirmasi.
- Resolusi DNS `www.adasinterior.com` belum didapat pada pemeriksaan ini; canonical tetap ke GitHub Pages.
- Katalog AHSP menampilkan harga workbook sebagai nilai awal yang harus diverifikasi; tahun, wilayah, dan tanggal tidak tersedia serta anomali sumber dijelaskan di `docs/DATA_RAB.md`. Pengguna dapat mengubah harga dasar.
- Pengajuan formulir tidak dikirim otomatis: pengguna perlu menekan Kirim di WhatsApp.
- CRM prospek terpusat belum tersedia; situs statis tidak memiliki autentikasi, penyimpanan bersama, atau histori komunikasi. Lihat `docs/ROADMAP-CRM.md`.
- Upload gambar referensi belum tersedia; gunakan tautan atau lampirkan manual melalui WhatsApp.
