# Arsitektur Website ADAS Interior

## Teknologi
Website statis dengan HTML, CSS, dan JavaScript, disajikan melalui server Node.js lokal agar URL rute multi-halaman bekerja tanpa ekstensi file.

## Shared Components
- Header dan footer dirender bersama oleh `script.js` melalui atribut `data-site-header` dan `data-site-footer`.
- Navigasi aktif ditentukan dari `window.location.pathname`.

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

## Halaman Detail
- `/proyek/serene-residence` — `proyek-serene-residence.html`
- `/proyek/juniper-suite` — `proyek-juniper-suite.html`
- `/proyek/urban-apartment` — `proyek-urban-apartment.html`
- `/mebel/arc-lounge-chair` — `mebel-arc-lounge-chair.html`
- `/mebel/forma-coffee-table` — `mebel-forma-coffee-table.html`
- `/mebel/luma-floor-lamp` — `mebel-luma-floor-lamp.html`
- `/blog/ruangan-lembut-hunian-modern` — `blog-ruangan-lembut-hunian-modern.html`
- `/blog/memilih-material-tahan-lama` — `blog-memilih-material-tahan-lama.html`
- `/blog/tata-ruang-yang-nyaman` — `blog-tata-ruang-yang-nyaman.html`
