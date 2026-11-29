# ADAS Interior

## Build situs statis

Gunakan Node.js 20 atau lebih baru, lalu jalankan:

```powershell
npm run build
```

Build menghasilkan halaman dan aset publik langsung di root proyek, termasuk route folder seperti `tentang-kami/index.html`. File sumber halaman, CSS, dan JavaScript ada di `.github/site-source/`; edit file sumber tersebut, lalu jalankan build sebelum push ke branch `main`. GitHub Pages yang menerbitkan branch `main` dari root akan mengambil hasilnya otomatis.

Situs yang dipublikasikan adalah file statis; tidak membutuhkan server Node.js. Formulir mengarahkan pengunjung ke WhatsApp dan tidak menyimpan data.

Jalankan pengujian dengan `npm test`.
