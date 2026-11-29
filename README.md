# ADAS Interior

## Build situs statis

Gunakan Node.js 20 atau lebih baru, lalu jalankan:

```powershell
npm run build
```

Hasil situs siap-publikasi dibuat di folder `dist/`. Untuk GitHub Pages, workflow `.github/workflows/deploy-pages.yml` membangunnya otomatis setelah push ke `main`. Aktifkan GitHub Pages satu kali melalui **Settings → Pages → Build and deployment → GitHub Actions**.

Situs yang dipublikasikan adalah file statis; tidak membutuhkan server Node.js. Formulir mengarahkan pengunjung ke WhatsApp dan tidak menyimpan data.

Jalankan pengujian dengan `npm test`.
