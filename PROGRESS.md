# Progress Website ADAS Interior

## Status Saat Ini
- Website memakai halaman HTML statis multi-halaman. Node.js hanya menjalankan proses build lokal/CI; tidak ada server aplikasi untuk pengunjung.
- Logo asli ADAS dipakai di header, footer, dan favicon.
- Header/footer disisipkan saat build ke setiap halaman.
- Material Library memakai `material-library.json` sebagai data terstruktur.
- Form demo melakukan validasi browser; backend belum ada.

## Placeholder
- `[ISI EMAIL]`, `[ISI JAM KERJA]`, `[ISI HARGA]`, `[ISI MEREK]`. Nama mesin RAB telah diputuskan sebagai **HitungRAB**.

## Hasil Tes
- `npm test`: empat tes lulus, termasuk generasi rute statis utama dan detail.
- Output build mencakup 33 route, sitemap, robots.txt, dan aset; halaman, stylesheet, skrip, logo, serta data katalog diuji pada static preview dan mengembalikan HTTP 200.
- Halaman Tentang Kami mempertahankan title/konten dan memuat stylesheet, header/footer, serta tombol WhatsApp pada static preview.

## Belum Selesai
- Build statis menulis halaman siap-publikasi ke root; push hasil build ke `main` untuk GitHub Pages yang memakai branch `main` dan folder root. Verifikasi URL publik perlu dilakukan setelah push.
- Backend form, RAB, login, pembayaran, dan admin.
- Data bisnis asli dan produk nyata.
