# Arsitektur Website ADAS Interior

## Teknologi
Website multi-halaman statis menggunakan HTML, CSS, dan JavaScript. Node.js hanya dipakai saat proses build; hosting tidak menjalankan server aplikasi.

## Deployment
- Template halaman, stylesheet, dan skrip sumber berada di `.github/site-source/`.
- `npm run build` menghasilkan halaman dan aset siap-publikasi langsung di root repository, termasuk 50 route, route folder, header/footer bersama, detail, sitemap, metadata SEO, dan path GitHub Pages.
- `npm run build:local` menghasilkan path root-relative untuk server lokal di `http://localhost:3000`; sebelum memublikasikan, jalankan kembali `npm run build` agar base path GitHub Pages `/Adas-interior` diterapkan.
- Push hasil build ke branch `main`; GitHub Pages yang menerbitkan branch `main` dari root menyajikan file-file tersebut tanpa server aplikasi.
- `material-library.json`, `projects.json`, dan `site-data.json` tetap menjadi sumber data di root. Foto katalog TACO memakai path aset lokal yang mempertahankan struktur folder sumber; kartu menampilkan folder/subfolder asal (aset root diberi label “Katalog utama”) dan membentuk URL gambar dari `base.href` agar kompatibel dengan GitHub Pages. Enam foto referensi produk disimpan di `assets/material-references/`; referensi resmi lain ditampilkan sebagai kartu teks tanpa menyalin gambar produsen.
- Formulir memvalidasi data di browser lalu menyiapkan draf WhatsApp. Pengunjung harus menekan Kirim di WhatsApp; data tidak disimpan ke backend. Form furniture menerima anggaran opsional, tetapi referensi gambar hanya melalui tautan/lampiran manual karena tidak ada upload server.
- `docs/ROADMAP-CRM.md` menjelaskan prasyarat CRM online: API, database, autentikasi, kontrol akses, retensi, backup, dan keputusan pemilik sebelum provider dipilih.
- Domain `adasinterior.com` belum terverifikasi resolusi DNS. Canonical dan sitemap tetap memakai URL GitHub Pages hingga domain dikonfirmasi.

## Shared Components
- `scripts/build-static.js` menghasilkan header/footer bersama, navigasi aktif per route, metadata canonical/Open Graph, serta schema Organization dan dua lokasi LocalBusiness.
- Route wilayah `/desain-interior-bogor` dan `/desain-interior-purbalingga` menandai menu Layanan; `/mebel-custom-bekasi` menandai menu Mebel.
- Header dan footer membaca kontak bisnis dari `site-data.json`.
- Banner halaman utama memakai aset lokal; Layanan dan Booking memakai video MP4 lokal dengan poster, sedangkan halaman lain memakai gambar lokal dengan lapisan transparan. Halaman wilayah dan detail artikel juga mendapat gambar banner yang sesuai.
- Typography memakai Cormorant Garamond, Inter, dan Montserrat.
- CSS utama berada di `.github/site-source/styles.css`; gaya katalog material tambahan berada di `.github/site-source/material-catalog.css`. Keduanya dibangun sebagai aset statis untuk halaman yang sesuai.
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
- Halaman `/material` memfilter kategori yang ada di katalog dan menyediakan panduan HPL, multipleks, blockboard, MDF, solid surface, quartz, marble, natural stone, finishing duco, hardware, elektronik, serta material konstruksi. Sepuluh produk KTI, TACO Hardware, HOMEGA HPL, Philips Hue strip light, dan MODENA ditampilkan sebagai referensi dari situs resmi dengan tautan sumber; produk tersebut belum diverifikasi sebagai merek yang digunakan ADAS. Harga dan stok tidak ditebak; detail pasar/garansi regional harus diperiksa pada sumber.
- Halaman `/mebel` dan detail `/mebel/student-chair` menyediakan tautan referensi kursi siswa ke SIPLah Toko Ladang. Tautan pihak ketiga diberi label referensi dan tidak dianggap sebagai produk ADAS.
- Halaman `/mebel` menampilkan sembilan visual inspirasi dari pengguna pada filter Hunian (4 gambar) dan Kantor (5 gambar). Semuanya dilabeli sebagai inspirasi, bukan bukti produk atau proyek yang telah dikerjakan.
- `data/backups/<timestamp>/`: salinan JSON keluaran lama yang dibuat sebelum impor ulang.

## RAB
- `scripts/import-rab-data.py` membaca workbook salinan menggunakan Python dan `openpyxl` (versi yang diuji tercantum di `scripts/requirements-import.txt`); jalankan dengan `npm run import-data`.
- Wilayah/tanggal harga dan tarif PPN yang tidak tercantum tetap `null`/tidak dihitung. Data yang gagal divalidasi ditampilkan dalam laporan, bukan ditimpa dengan nilai tebakan.
- `lib/rab-calc.js` memuat fungsi hitung murni harga satuan pekerjaan dan rekap per divisi.
- `tests/rab-calc.test.js` membandingkan lima pekerjaan dengan nilai formula workbook, termasuk mencatat satu perbedaan sumber yang diketahui.
- `lib/rab-catalog.js` membangun katalog statis dari 115 analisis AHSP lengkap beserta koefisien, referensi sumber, dan daftar harga 152 bahan/23 upah. Kategori/subkategori diturunkan dari prefix kode workbook. `npm run build` menghasilkan `data/rab-catalog.json` dan menyalin jsPDF lokal untuk fitur PDF.
- Halaman `/rab-online` menggunakan katalog AHSP: harga satuan = jumlah koefisien × harga dasar + OH&P sumber; pekerjaan manual tetap tersedia dan ditandai. Harga awal workbook harus diverifikasi karena wilayah/tanggal harga tidak diketahui. Pajak, overhead tambahan, keuntungan tambahan, dan biaya langsung dihitung sebagai pos terpisah. Draft disimpan pada browser, tanpa backend.
- PDF di-preview/diunduh pada perangkat. Web Share API dapat membagikan file jika tersedia; fallback membuka WhatsApp dengan pesan yang terisi setelah unduhan, sehingga pelanggan melampirkan PDF sendiri. Nomor dokumen bersufiks acak dan tersimpan pada browser perangkat, bukan registry server lintas perangkat.
- Jalankan uji dengan `npm test`.
- Keputusan biaya: RAB gratis untuk sementara; skema komersial ditunda. Login dan sistem transaksi tidak dibuat.
- Nama produk estimator RAB: **HitungRAB**.
- Panel opsional Asisten AI RAB berada di bawah form `/rab-online`. Pengunjung memakai Anthropic API key sendiri; key disimpan di localStorage browser dan dikirim langsung ke `api.anthropic.com`, tanpa backend. Model diatur oleh konstanta `ANTHROPIC_MODEL` pada `.github/site-source/rab-online.js` (saat ini `claude-sonnet-5`, model aktif di dokumentasi Anthropic saat implementasi).
- Chat mendukung lampiran JPG/PNG/GIF/WebP, PDF, TXT, CSV, dan MD hingga 5 file/10 MB per pesan. Gambar/PDF dikirim sebagai content block base64; teks dikirim dalam prompt. XLSX/DOCX tidak didukung langsung. File hanya dikirim setelah Kirim dan disimpan sementara di memori percakapan browser.
- AI hanya menghasilkan draf dan pemeriksaan read-only. Adapter membaca baris RAB lama (manual maupun AHSP) untuk konteks; hasil yang diterapkan menjadi baris manual supaya struktur dan kalkulasi AHSP lama tetap utuh. Preview mendahului konfirmasi apply; Undo memulihkan snapshot baris sebelumnya. Jumlah dan total tetap berasal dari `ADASRAB.calculateDetailedRAB`.
- Acuan AI diambil secara relevansi terbatas dari `data/rab-catalog.json` (sumber generator: `data/ahsp.json`, `data/harga-dasar.json`, dan `data/import-report.json`); seluruh harga sumber perlu diverifikasi. Harga material khusus seperti HPL/solid surface tidak tersedia di katalog AHSP ini.
- Library tambahan: tidak ada. Integrasi Anthropic memakai `fetch` browser langsung; output API ditampilkan sebagai teks aman dan tabel preview dibangun dengan escaping HTML.
- Tiga anomali jumlah komponen dan 40 baris komponen yang tidak lengkap tetap didokumentasikan dan tidak dikoreksi diam-diam. Ini estimator lokal, bukan dokumen penawaran final; validitas harga harus dikonfirmasi. Tidak ada endpoint server atau API WhatsApp berbayar.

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
- `/partnership`
- `/desain-interior-bogor`
- `/mebel-custom-bekasi`
- `/desain-interior-purbalingga`

Audit terakhir mencocokkan kelas pada 21 template sumber dengan stylesheet; seluruh kelas yang dipakai memiliki cakupan CSS.
