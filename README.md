# ADAS Interior

Website multi-halaman statis untuk company profile, galeri konsep, solusi desain, interior, renovasi dan furniture serta katalog material, konsultasi, serta estimasi RAB.

## Menjalankan dan menguji

Gunakan Node.js 20 atau lebih baru:

```powershell
npm test
npm run build
```

`npm run build` menghasilkan 50 route statis beserta sitemap, robots.txt, dan aset di root proyek. Hasil ini menggunakan base path GitHub Pages `/Adas-interior/`. Untuk preview lokal yang melayani situs dari root, jalankan `npm run build:local`, lalu buka folder proyek dengan server file statis. Sebelum publikasi, jalankan kembali `npm run build`.

Template, CSS, dan JavaScript sumber ada di `.github/site-source/`; edit di sana, bukan pada file HTML hasil build di root. Generator berada di `scripts/build-static.js`.

## Halaman

- Beranda, Tentang Kami, Layanan, Proyek, Solusi Ruang (desain, interior, renovasi hunian/kantor/sekolah), Material, HitungRAB, Booking Survey, Blog, Kemitraan, Kontak.
- Proyek dan artikel mempunyai halaman detail tersendiri.
- Halaman Solusi Ruang mengelompokkan layanan Hunian, Kantor, dan Sekolah; kategori furniture hunian, kantor, dan sekolah tetap memiliki halaman detail. Foto yang belum tersedia ditandai secara jelas; gambar inspirasi bukan klaim foto produk ADAS.
- Setiap route memiliki judul, deskripsi meta, H1, canonical, Open Graph, header/footer bersama, dan navigasi aktif.

## Fitur dan batasan

- Filter katalog furniture dan Material Library bekerja di browser.
- Form konsultasi menyiapkan draf WhatsApp di browser. Pengunjung perlu menekan tombol Kirim di WhatsApp; data tidak disimpan atau dikirim ke server.
- Draft RAB tersimpan pada browser/perangkat lokal. Katalog AHSP diturunkan dari workbook sumber dan memuat anomali yang terdokumentasi; harga, wilayah, dan tanggal harus diverifikasi sebelum menjadi penawaran.
- Formulir furniture menerima anggaran opsional. Upload gambar belum tersedia pada situs statis; referensi dapat dilampirkan manual melalui WhatsApp.
- HitungRAB menghitung `volume × harga satuan`, menjumlahkan baris, lalu menambahkan persentase biaya tambahan yang dimasukkan pengguna. Harga material/upah tidak disajikan sebagai harga resmi ADAS.
- Proyek diberi label contoh/inspirasi. Jangan mengubahnya menjadi klaim pekerjaan aktual sebelum mendapat data terverifikasi.
- Domain `adasinterior.com` belum diverifikasi; canonical saat ini menggunakan URL GitHub Pages.

Website publik: <https://solichan1982.github.io/Adas-interior/>
Kontak WhatsApp resmi: Admin Desi `089663363038`; Admin Anisa `+62 831-9473-0465`.
