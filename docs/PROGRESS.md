# Progress ADAS Interior

## Asisten AI RAB — fitur tambahan
- Panel BYOK ditambahkan pada halaman RAB Online: simpan/hapus key lokal, panduan key, tombol Hitung dan Periksa.
- Chat sekarang memiliki tombol Kirim dan Lampirkan file/foto; menerima JPG/PNG/GIF/WebP, PDF, TXT, CSV, MD (maksimal 5 file dan 10 MB per pesan). Lampiran dikirim langsung ke Anthropic hanya setelah Kirim; Excel/Word belum didukung langsung.
- Draf AI ditampilkan sebagai pratinjau terpisah; terapkan hanya lewat konfirmasi browser, dengan Undo snapshot. Hasil masuk sebagai baris manual melalui adapter sehingga kalkulasi dan data AHSP lama tetap dipakai apa adanya. Periksa RAB bersifat read-only.
- Referensi yang dipilih dari katalog lokal dikirim langsung ke Anthropic API bersama permintaan; tidak ada backend. Harga yang tidak ditemukan tetap perlu diverifikasi.
- Konstanta model: `ANTHROPIC_MODEL = 'claude-sonnet-5'` (mengikuti daftar model aktif resmi yang ditemukan saat implementasi; label `claude-sonnet-5-5` pada instruksi yang ditempel tidak cocok dengan daftar resmi).
- Belum diverifikasi: panggilan API sungguhan (tidak ada API key pengguna), alur visual interaktif browser, dan publikasi URL.
- Files: `.github/site-source/pages/rab-online.html`, `.github/site-source/rab-online.js`, `.github/site-source/styles.css`, `docs/ARSITEKTUR.md`.

## Status
- Galeri proyek `/proyek` dan cuplikan di Beranda menggunakan foto lokal dari lampiran pengguna.
- 11 item galeri beserta halaman detail dinamis dibuat dari `projects.json`.
- Semua foto dan konsep galeri diberi label `CONTOH`; tidak dipresentasikan sebagai pekerjaan selesai yang terverifikasi.
- Seluruh foto lampiran disalin dan diberi nama deskriptif di `assets/projects/`; gambar poster/promosi dan foto tim disimpan sebagai aset tetapi tidak dipakai sebagai gambar proyek.
- Empat render dapur baru ditambahkan sebagai satu galeri proyek “Kitchen Set Abu-Abu dengan Countertop Hitam”.
- Gambar banner kontak ditambahkan pada halaman `/kontak` dengan tata letak responsif.
- Header dan footer dirender saat build statis, bukan oleh server saat pengunjung membuka halaman.
- Banner halaman utama memakai gambar lokal; halaman Layanan dan Booking menggunakan video lokal dengan poster fallback, kontrol gerak berkurang, dan teks yang tetap terbaca.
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
- Kalkulator publik HitungRAB menggunakan harga satuan yang dimasukkan pengguna dan rumus terbuka; daftar harga workbook tetap belum diaktifkan karena anomali sumber.
- Katalog material TACO ditambahkan dari aset lampiran: 287 gambar; 215 HPL dan 72 Papan/Ultimate Wood. Data contoh lama di Material Library dihapus. Harga, ketebalan, ukuran, serta merek/kode yang tidak tersedia pada aset tetap placeholder atau tidak ditambahkan secara tebakan.
- Material Library saat ini memiliki 10 produk referensi dari situs resmi: 2 plywood KTI, 2 engsel TACO, 1 HPL HOMEGA, 1 Philips Hue strip light, dan 4 produk MODENA (gas hob, hood, oven, dan microwave). Semua ditandai sebagai referensi yang belum dikonfirmasi digunakan ADAS, memiliki tautan sumber, dan tidak menampilkan harga tebakan.
- Filter kategori Plywood dan HPL tersedia. Enam foto referensi produk disimpan di `assets/material-references/`; referensi tanpa aset resmi ditampilkan sebagai kartu teks, bukan hotlink gambar. Katalog TACO mempertahankan 287 aset pada folder asalnya dan menampilkan nama subfolder. Placeholder harga katalog diganti dengan keterangan “Belum tersedia”.
- Preview lokal sebelumnya 404 karena keluaran build memakai base path `/Adas-interior`, sementara server lokal menyajikan situs dari `/`. Ditambahkan `npm run build:local` untuk membangun halaman root-relative; `npm run build` tetap menghasilkan path GitHub Pages.
- Status RAB: nama mesin adalah **HitungRAB**. Kalkulator input pengguna tersedia tanpa harga default; kalkulasi harga dari workbook, pembuat RAB, unduh Excel/PDF, dan endpoint server tetap belum diaktifkan.

## Verifikasi kebutuhan website sebelumnya
- WhatsApp resmi dan tombol melayang: dibuat pada setiap HTML saat build statis; halaman kontak menampilkan nomor dan link resmi.
- Kontak menampilkan dua lokasi dan link Google Maps; tautan sosial Facebook/Instagram muncul di footer dan halaman kontak.
- `/desain-interior-purbalingga` ada di route dan sitemap; LocalBusiness JSON-LD memiliki kantor Bogor dan cabang Purbalingga.
- Placeholder kode pos Bogor tidak ditampilkan karena belum dikonfirmasi. Email dan jam kerja juga belum tersedia.
- Pengecekan HTTP localhost pada halaman utama, seluruh rute utama/lokasi, sitemap, robots, `material-library.json`, dan aset logo menghasilkan HTTP 200. HTML mentah `/kontak` dan `/tentang-kami` memuat nomor, alamat, Facebook, Instagram, serta kedua lokasi.
- YouTube resmi `https://www.youtube.com/@adasinterior` ditambahkan ke sumber data, footer, halaman Kontak, dan schema `sameAs`.
- Bagian “Cerita di Balik” halaman Tentang Kami diperbarui mengikuti teks resmi ADAS Interior: hero “Inspired by Nature, Designed with Purpose”, makna nama ADAS, filosofi adas, empat prinsip filosofi, prinsip kerja, dan penutup merek. Narasi lama tentang nama dan kepemilikan dicopot dari halaman.
- Narasi halaman Tentang Kami diperbarui pada bagian “Cerita di balik ADAS Interior.” Bagian filosofi merek berupa kepanjangan lama dihapus dan diganti dengan cerita nama ADAS serta pendekatan ruang dan perencanaan.
- Website dimigrasikan ke keluaran statis tanpa server aplikasi: `scripts/build-static.js` menghasilkan route utama, detail proyek/mebel/blog, komponen bersama, path GitHub Pages, sitemap, dan robots.txt.
- Build statis menulis halaman siap-publikasi langsung ke root branch `main`, agar sesuai dengan konfigurasi GitHub Pages branch/root yang digunakan situs. URL publik tetap perlu diverifikasi setelah hasil build dipush.

## Update Profesionalisasi — 2026-11-29
- Menghapus klaim pengalaman “12+ tahun”, “EST. 2013”, testimoni contoh, email yang belum diverifikasi, serta nama produk furniture fiktif dari beranda/katalog.
- Menambahkan sembilan layanan dan halaman Kemitraan dengan formulir pengajuan.
- Menambahkan 16 halaman detail kategori furniture hunian, kantor, dan sekolah. Foto produk yang belum tersedia ditandai; gambar inspirasi tidak disebut sebagai produk aktual.
- Menambahkan panduan material untuk HPL, multipleks, blockboard, solid surface, quartz, marble, natural stone, duco, hardware, dan elektronik.
- Menambahkan HitungRAB statis dengan harga satuan yang dimasukkan pengguna. Formula ditampilkan di halaman dan tidak memasukkan harga resmi yang belum diverifikasi.
- Meta canonical, Open Graph, schema Organization dan dua lokasi LocalBusiness, font Cormorant Garamond/Inter/Montserrat, serta nav aktif diterapkan melalui generator.
- Nomor WhatsApp mengikuti informasi terbaru yang diberikan pengguna: `088663363038` (`6288663363038` untuk tautan WhatsApp).
- Formulir hanya membuka draf WhatsApp; pengguna perlu menekan Kirim. Belum ada penyimpanan atau pengiriman backend.
- Pengujian lokal: `npm test` lulus 10/10; build menghasilkan 47 route dan semua tautan internal build diperiksa oleh tes. Belum dipush dan belum diverifikasi pada URL publik.
- `www.adasinterior.com` gagal di-resolve saat pemeriksaan DNS; canonical tetap menggunakan GitHub Pages sampai domain aktif dan terverifikasi.

## Audit CSS dan penyegaran halaman — 2026-11-29
- Audit selector kelas pada 21 template halaman: semua kelas yang digunakan memiliki selector CSS bersama atau spesifik.
- Halaman Kemitraan diperluas dengan enam kategori mitra, alur empat tahap, dan formulir pengajuan yang membuat draf WhatsApp.
- Jurnal dan tiga artikel dirapikan; halaman wilayah dan artikel mendapat banner; grid dan fokus formulir diperbaiki untuk keterbacaan/responsivitas.
- Perbaikan build: base-path GitHub Pages tidak lagi mengubah sintaks SVG self-closing.
- Draf WhatsApp memakai teks visual H1 agar baris yang dipisahkan `<br>` tetap memiliki spasi yang benar.
- Verifikasi: `npm test` lulus 10/10; `npm run build` menghasilkan 47 route; browser mobile pada Kemitraan, Blog, artikel, dan Layanan menampilkan title, deskripsi, H1, serta tidak memiliki horizontal overflow. Form Kemitraan membuka draf ke nomor `6288663363038` dengan data yang diisi.
- Deployment publik tidak dilakukan atau diverifikasi.

## Pemulihan Material Library dan referensi produk
- Memperbaiki pemuatan gambar pada base path GitHub Pages dengan membaca `base.href` melalui `URL`; regression test sekarang memakai bentuk `HTMLBaseElement.href`, bukan properti `pathname` yang tidak tersedia.
- Memperlihatkan folder sumber pada kartu TACO (termasuk kategori dan subfolder; aset tanpa subfolder diberi label “Katalog utama”), menambahkan nama folder ke pencarian, serta menguji bahwa semua 287 foto lokal tersalin sambil mempertahankan jalur folder.
- Menambahkan kartu referensi HPL HOMEGA (HZ 111 HD Grey Maple), Philips Hue Flux Strip Light 3 m, MODENA BO 1662 BABK oven tanam 60 L, dan MODENA MO 2305 microwave. Detail dan tautan berasal dari situs resmi; harga tidak disalin, dan referensi Philips Hue UK diberi catatan untuk mengecek ketersediaan/garansi lokal.
- Menambahkan tautan SIPLah Toko Ladang untuk kursi siswa pada daftar mebel dan detail produk. Tautan diberi label referensi pihak ketiga, tanpa klaim stok atau harga.
- Verifikasi publik: GitHub Pages deployment run 12 untuk commit `97c8293` berstatus sukses. Browser publik menampilkan 297 kartu material, 10 referensi resmi, dan 287 label folder TACO; semua 9 visual Mebel berhasil dimuat, dengan filter menampilkan 4 gambar Hunian dan 5 Kantor. Semua 9 aset gambar merespons HTTP 200; halaman detail kursi siswa memuat tautan SIPLah.
- Sembilan gambar baru dari pengguna ditambahkan ke katalog Mebel sebagai visual inspirasi: empat pada filter Hunian dan lima pada filter Kantor. Semua ditandai bukan dokumentasi proyek ADAS.

## RAB Online berbasis AHSP — 2026-11-30
- Menambahkan katalog statis dari workbook AHSP: 10 kategori, 13 subkategori, 115 analisis lengkap dengan koefisien dan jejak file/sheet/baris; terpisah dari 152 bahan, 23 upah, dan 0 alat. Tahun harga, wilayah, dan tanggal harga tetap tidak diketahui.
- RAB sekarang memiliki pilihan bertingkat kategori/subkategori/kode/uraian/satuan, pencarian, rincian komponen dan override harga dasar, draft lokal, baris manual, serta rekap overhead/keuntungan/biaya langsung/pajak terpisah. Formula AHSP mempertahankan OH&P dan pembulatan sumber.
- Ditambahkan preview/unduh PDF lokal dengan logo dan kontak ADAS, serta Web Share file jika tersedia; fallback WhatsApp menginstruksikan pengguna untuk melampirkan file unduhan. Nomor dokumen memakai sufiks acak dan pencatatan lokal, tanpa jaminan registri global lintas perangkat.
- 40 baris komponen AHSP2016 tidak lengkap dikecualikan dari katalog; tiga anomali jumlah komponen sumber tetap dipertahankan dan dicatat. Harga tidak diverifikasi secara regional.
- Status pengujian fitur dicatat setelah `npm test`, build, serta pemeriksaan browser: belum diverifikasi di browser produksi; dukungan Web Share bergantung perangkat.

## Pembaruan kontak WhatsApp — 2026-11-30
- Nomor salah sebelumnya diganti: Admin Desi `089663363038` (tautan `6289663363038`).
- Menambahkan Admin Anisa `+62 831-9473-0465` (tautan `6283194730465`) ke halaman Kontak, footer, metadata kontak, dan footer PDF RAB.
- Tombol/tautan WhatsApp umum memakai Admin Desi sebagai tujuan utama; pengguna dapat memilih Admin Anisa dari halaman Kontak.
