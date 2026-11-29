# Progress ADAS Interior

## Status
- Galeri proyek `/proyek` dan cuplikan di Beranda menggunakan foto lokal dari lampiran pengguna.
- 11 item galeri beserta halaman detail dinamis dibuat dari `projects.json`.
- Semua foto dan konsep galeri diberi label `CONTOH`; tidak dipresentasikan sebagai pekerjaan selesai yang terverifikasi.
- Seluruh foto lampiran disalin dan diberi nama deskriptif di `assets/projects/`; gambar poster/promosi dan foto tim disimpan sebagai aset tetapi tidak dipakai sebagai gambar proyek.
- Empat render dapur baru ditambahkan sebagai satu galeri proyek “Kitchen Set Abu-Abu dengan Countertop Hitam”.
- Gambar banner kontak ditambahkan pada halaman `/kontak` dengan tata letak responsif.
- Header dan footer dirender saat build statis, bukan oleh server saat pengunjung membuka halaman.
- Banner delapan halaman utama memakai gambar lokal dengan opacity agar menyatu dengan warna dan teks tetap jelas.
- Build statis tidak lagi mengubah sintaks JavaScript saat menambahkan base path; skrip navigasi dan URL data tetap valid.

## Validasi yang Dilakukan
- `node --check scripts/build-static.js`: lulus.
- `projects.json`: berhasil diparse.
- 11 URL detail proyek dan gambar-gambar galeri diuji via `Invoke-WebRequest`: HTTP 200.
- Halaman `/proyek` mengirim 11 kartu galeri dalam HTML.
- Halaman detail mempunyai title/H1 unik dan alt text gambar.
- `/sitemap.xml` memuat slug proyek dari data JSON.
- Browser menampilkan kartu proyek beserta alt text gambar.

## Data yang Masih Perlu Diisi
- Lokasi tiap proyek (`[ISI LOKASI]`).
- Foto, nama, dan detail proyek aktual; ganti label `CONTOH` setelah data diverifikasi.
- Data lain yang belum tersedia tetap tercatat di bagian placeholder sebelumnya.

## RAB Online — analisis sumber dan kalkulator
- Keputusan baru: semua RAB di website gratis untuk sementara; skema komersial ditunda. Login, sistem transaksi, dan panel admin belum dibuat.
- Salinan sumber dibuat di `data/sumber/Ahsp 2024.xlsx`; workbook asli tidak diubah.
- 10 sheet didokumentasikan di `docs/DATA_RAB.md` dan `data/template-rab.json`.
- Hasil impor: 152 bahan dasar, 23 harga upah, 115 analisis AHSP, 8 entri material kategori Papan; tidak ada price list HPL/solid surface/hardware/elektronik yang dapat diidentifikasi di workbook. Data contoh di katalog situs tetap berlabel `CONTOH`.
- Wilayah harga, tanggal harga, dan PPN belum dicantumkan; tidak diisi dengan asumsi. Daftar lengkap masalah impor ada di `data/import-report.json`.
- Kalkulator dan tes tersedia di `lib/rab-calc.js` dan `tests/rab-calc.test.js`. Lima pekerjaan dibandingkan dengan Excel: empat cocok dan satu berbeda karena data komponen sumber; selisih workbook lain didokumentasikan, tidak dikoreksi diam-diam.
- Import ulang: `npm run import-data`; sebelum menimpa JSON, keluaran lama dicadangkan di `data/backups/<timestamp>/`. Tes: `npm test`.
- Fitur estimator publik tetap “Segera Hadir”; backend belum ada dan tidak ada data form yang disimpan di server.
- Katalog material TACO ditambahkan dari aset lampiran: 287 gambar; 215 HPL dan 72 Papan/Ultimate Wood. Data contoh lama di Material Library dihapus. Harga, ketebalan, ukuran, serta merek/kode yang tidak tersedia pada aset tetap placeholder atau tidak ditambahkan secara tebakan.
- Status RAB: nama mesin adalah **HitungRAB**. Implementasi dihentikan pada fase kalkulator karena workbook mengandung komponen dan rumus yang menghasilkan perbedaan terhadap Excel pada beberapa pekerjaan. Estimator, pembuat RAB, unduh Excel/PDF, dan endpoint hitung belum dipasang agar angka tidak ditampilkan sebagai resmi.

## Verifikasi kebutuhan website sebelumnya
- WhatsApp resmi dan tombol melayang: dibuat pada setiap HTML saat build statis; halaman kontak menampilkan nomor dan link resmi.
- Kontak menampilkan dua lokasi dan link Google Maps; tautan sosial Facebook/Instagram muncul di footer dan halaman kontak.
- `/desain-interior-purbalingga` ada di route dan sitemap; LocalBusiness JSON-LD memiliki kantor Bogor dan cabang Purbalingga.
- Pencarian placeholder kontak tidak menemukan `[ISI ...]` untuk WhatsApp, alamat, Facebook, atau Instagram. Placeholder kode pos Bogor tetap perlu dikonfirmasi: `[KONFIRMASI KODE POS]`.
- Pengecekan HTTP localhost pada halaman utama, seluruh rute utama/lokasi, sitemap, robots, `material-library.json`, dan aset logo menghasilkan HTTP 200. HTML mentah `/kontak` dan `/tentang-kami` memuat nomor, alamat, Facebook, Instagram, serta kedua lokasi.
- YouTube resmi `http://www.youtube.com/@adasinterior` ditambahkan ke sumber data, footer, halaman Kontak, dan schema `sameAs`.
- Bagian “Cerita di Balik” halaman Tentang Kami diperbarui mengikuti teks resmi ADAS Interior: hero “Inspired by Nature, Designed with Purpose”, makna nama ADAS, filosofi adas, empat prinsip filosofi, prinsip kerja, dan penutup merek. Narasi lama tentang nama dan kepemilikan dicopot dari halaman.
- Narasi halaman Tentang Kami diperbarui pada bagian “Cerita di balik ADAS Interior.” Bagian filosofi merek berupa kepanjangan lama dihapus dan diganti dengan cerita nama ADAS serta pendekatan ruang dan perencanaan.
- Website dimigrasikan ke keluaran statis tanpa server aplikasi: `scripts/build-static.js` menghasilkan route utama, detail proyek/mebel/blog, komponen bersama, path GitHub Pages, sitemap, dan robots.txt.
- Build statis menulis halaman siap-publikasi langsung ke root branch `main`, agar sesuai dengan konfigurasi GitHub Pages branch/root yang digunakan situs. URL publik tetap perlu diverifikasi setelah hasil build dipush.
