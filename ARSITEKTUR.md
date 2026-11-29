# Arsitektur Website ADAS Interior

## Teknologi
Website statis multi-halaman dengan HTML, CSS, dan JavaScript. Node.js hanya dipakai saat build untuk membuat file route; pengunjung tidak memerlukan server aplikasi.

## Shared Components
- `scripts/build-static.js` menyisipkan header, footer, schema LocalBusiness, dan tombol WhatsApp ke setiap halaman saat build.
- Navigasi aktif ditentukan saat build dari route yang dihasilkan.
- `npm run build` menghasilkan semua halaman dan aset di `dist/`.
- GitHub Actions menerbitkan `dist/` ke GitHub Pages; aktifkan source **GitHub Actions** satu kali pada Settings → Pages.

## Halaman Utama
- `/` — `index.html`
- `/tentang-kami` — `tentang-kami.html`
- `/layanan` — `layanan.html`
- `/proyek` — `proyek.html`
- `/mebel` — `mebel.html`
- `/material` — `material.html`
- `/rab-online` — `rab-online.html`
- `/booking-survey` — `booking-survey.html`
- `/blog` — `blog.html`
- `/kontak` — `kontak.html`
- `/desain-interior-bogor` — `desain-interior-bogor.html`
- `/mebel-custom-bekasi` — `mebel-custom-bekasi.html`
- `/desain-interior-purbalingga` — `desain-interior-purbalingga.html`

## Halaman Detail
- `/proyek/[slug]` — dibuat dari setiap entri `projects.json` serta halaman detail lama `proyek-[slug].html`.
- `/mebel/[slug]` — dibuat dari halaman sumber `mebel-[slug].html`.
- `/blog/[slug]` — dibuat dari halaman sumber `blog-[slug].html`.
