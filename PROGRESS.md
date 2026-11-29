# Progress Website ADAS Interior

## Status Terkini — 2026-11-29
- Arsitektur tetap HTML/CSS/JavaScript statis; Node.js hanya dipakai untuk build.
- Shared header/footer, navigasi aktif, 47 rute statis, canonical, Open Graph, dan schema Organization/LocalBusiness dibangun melalui `scripts/build-static.js`.
- Halaman Kemitraan dan 16 detail kategori furniture hunian, kantor, dan sekolah sudah dibuat.
- Material Library menyediakan katalog yang memiliki data sumber ditambah panduan kategori material. Data produk/merek yang belum dikonfirmasi tidak diklaim sebagai yang digunakan ADAS.
- HitungRAB memakai harga yang dimasukkan pengguna; rumus terlihat dan tidak ada harga default resmi ADAS.
- Formulir membuka draf WhatsApp; tidak ada server atau penyimpanan data.

## Validasi
- `npm test`: 10 tes lulus.
- Generator menghasilkan 47 rute di build sementara; tes memeriksa rute utama, gambar katalog, dan tautan internal.
- `node --check` untuk generator dan skrip client lulus.
- Perubahan belum dipush; status live GitHub Pages belum diverifikasi setelah pembaruan.

## Belum Terverifikasi / Dibatasi
- Foto produk khusus 10 kategori kantor/sekolah belum tersedia; halaman menampilkan placeholder yang jelas, bukan gambar yang menyesatkan.
- Email operasional, jam kerja, kode pos Bogor, dan domain kustom belum dikonfirmasi.
- Resolusi DNS `www.adasinterior.com` gagal saat diperiksa; canonical tetap ke GitHub Pages.
- Harga workbook belum dipakai di estimator publik karena anomali sumber; kalkulator menerima harga yang diverifikasi sendiri oleh pengunjung.
- Pengajuan formulir tidak dikirim otomatis: pengguna perlu menekan Kirim di WhatsApp.
