# Arsitektur Website ADAS Interior

## Teknologi
Website statis multi-halaman dengan HTML, CSS, dan JavaScript. Node.js hanya dipakai saat build untuk membuat file route; pengunjung tidak memerlukan server aplikasi.

## Shared Components
- `scripts/build-static.js` menyisipkan header/footer, schema Organization/LocalBusiness, metadata canonical/Open Graph, dan tombol WhatsApp ke setiap halaman saat build.
- Navigasi aktif ditentukan saat build dari route yang dihasilkan.
- Template HTML, CSS, dan JavaScript disimpan di `.github/site-source/`.
- `npm run build` menghasilkan semua halaman dan aset langsung di root untuk sumber GitHub Pages branch `main`/root.
- File route seperti `tentang-kami/index.html` dan `proyek/[slug]/index.html` dibuat saat build.

## Halaman Utama
- `/`
- `/tentang-kami`
- `/layanan`
- `/proyek`
- `/mebel`
- `/material`
- `/rab-online`
- `/booking-survey`
- `/blog`
- `/kontak`
- `/partnership`
- `/desain-interior-bogor`
- `/mebel-custom-bekasi`
- `/desain-interior-purbalingga`

## Halaman Detail
- `/proyek/[slug]` — dibuat dari setiap entri `projects.json` serta template proyek.
- `/mebel/[slug]` — 16 kategori furniture hunian, kantor, dan sekolah.
- `/blog/[slug]` — dibuat dari template artikel.
