# Progress Website ADAS Interior

## Status Saat Ini
- Website menggunakan struktur multi-halaman HTML dengan route Node.js.
- Logo asli ADAS dipakai di header, footer, dan favicon.
- Header/footer disisipkan dari sisi server untuk keberadaan di HTML.
- Material Library memakai `material-library.json` sebagai data terstruktur.
- Form demo melakukan validasi browser; backend belum ada.

## Placeholder
- `[ISI EMAIL]`, `[ISI JAM KERJA]`, `[ISI HARGA]`, `[ISI MEREK]`. Nama mesin RAB telah diputuskan sebagai **HitungRAB**.

## Hasil Tes
- Semua URL halaman utama, detail, sitemap, robots, dan asset diuji melalui `Invoke-WebRequest`.
- Semua hasil sukses mengembalikan 200. `/tidak-ada` mengembalikan 404.

## Belum Selesai
- Backend form, RAB, login, pembayaran, dan admin.
- Data bisnis asli dan produk nyata.
