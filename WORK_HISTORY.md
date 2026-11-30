# Work History

## 2026-11-30 — Finalisasi audit dan dokumentasi bisnis

- Memperbaiki URL katalog RAB agar memakai base site dari elemen `<base>`; route lokal `/rab-online/` sebelumnya meminta katalog pada subfolder yang salah.
- Menambahkan panduan MDF dan material konstruksi, serta kolom anggaran opsional pada permintaan furniture.
- Menyelaraskan jumlah rute, kontak terbaru, fitur WhatsApp, dan batas data AHSP dalam dokumentasi.
- Mencatat roadmap CRM online yang memerlukan API, database, autentikasi, dan kebijakan akses.
- Validasi: `npm run build:local` dan `npm test` lulus 14/14. Preview lokal menyajikan 115 uraian AHSP/10 kategori/13 subkategori, 297 kartu material tanpa gambar gagal yang sudah selesai dimuat, dan 19 gambar pada listing mebel tanpa gambar gagal. Preview lokal RAB memuat katalog tanpa 404 dan halaman material menampilkan 297 kartu; listing mebel memuat 19 gambar tanpa gambar gagal. Pemeriksaan HTTP publik mengembalikan 200 untuk beranda, Material, dan RAB. Interaksi form RAB/PDF, lintas perangkat nyata, dan custom domain belum diverifikasi. Belum di-commit/push.

## 2026-11-29 — Professionalization and static-site improvements

- Preserved the existing static HTML/CSS/JavaScript architecture and shared build-generated layout.
- Removed unverified experience claims, sample testimonial text, unverified email, and fictional furniture model names.
- Expanded the service page to nine requested service categories and added a partnership intake page.
- Added 16 dedicated furniture category routes for residential, office, and school needs. Missing product photos are explicitly shown as unavailable; available concept imagery is labeled as inspiration only.
- Added material education for the requested board, surface, stone, finishing, hardware, and built-in appliance categories.
- Implemented HitungRAB as a browser-only estimator using user-entered quantities, rates, and configurable overhead; no unverified ADAS prices are supplied.
- Added per-route canonical/Open Graph metadata, Organization/branch schema, current navigation state, and requested typography.
- Updated the visible WhatsApp contact to the latest user-provided number `088663363038`. Forms prepare a WhatsApp draft and do not store or send data without the user's final action.
- Validation: `npm test` passed 10/10; static build produced 47 routes and tested internal links. Public deployment was not changed or verified in this work.
- Custom-domain DNS resolution could not be verified; GitHub Pages remains the canonical host until the custom domain is confirmed.

## 2026-11-29 — Social icons and services banner video

- Added accessible inline Facebook, YouTube, and Instagram icons to the shared footer, styled in the existing warm-gold palette.
- Added the user-provided MP4s as muted, looping banners on Services and Booking, with local poster fallbacks and reduced-motion behavior.
- Validation: `npm test` passed 10/10; the local Services and Booking routes loaded and played their videos without media errors at desktop and mobile viewport sizes.

## 2026-11-29 — CSS audit and underdeveloped page refresh

- Audited shared CSS against all 21 source page templates; fixed the home gallery's mismatched large-card selector and added missing styles for Material Library notices and reference links.
- Removed repeated selector entries and added visible keyboard focus states for form controls.
- Expanded Kemitraan with six partner types, a four-step discussion flow, and a more complete WhatsApp-draft form.
- Refreshed the journal index and all three article pages with local inspiration imagery, readable article layouts, and related links.
- Added banner imagery to regional service pages; updated responsive page grids for tablet and mobile layouts.
- Validation: `npm test` passed 10/10; `npm run build` generated 47 static routes; all 21 source templates had CSS coverage. Browser checks at mobile width confirmed title, description, H1, and no horizontal overflow on Kemitraan, Blog, a journal article, and Services. The partnership form opened a WhatsApp draft to `6288663363038` with entered values. Production public deployment was not changed or verified.
- Fixed GitHub Pages base-path rewriting so self-closing inline SVG tags remain intact, and used rendered H1 text for correctly spaced WhatsApp draft context.

## 2026-11-29 — Navigation active-state consistency

- Audited the shared menu on all 47 published routes; three regional landing pages had no active menu item.
- Mapped the two interior-design region pages to Layanan and the Bekasi custom-furniture page to Mebel.
- Validation: `npm test` passed 10/10; the production build and live GitHub Pages each have all 11 navigation links and exactly one active item on all 47 routes. GitHub Pages deployment for the fix completed successfully.

## Material Library and school-furniture references

- Fixed Material Library image URL resolution for GitHub Pages by reading the `<base>` element's `href` through the URL API.
- Preserved the original 287 TACO catalog assets and displayed their source folder/subfolder on each matching material card (root-level image labeled “Katalog utama”); the folder path is also searchable.
- Added official reference cards for HOMEGA HPL HZ 111 HD, Philips Hue Flux strip light 3 m, MODENA BO 1662 BABK oven, and MODENA MO 2305 microwave. No prices or ADAS product-use claims were added; Philips Hue's UK source is identified so local availability and warranty can be checked.
- Added the user-provided SIPLah Toko Ladang student-chair reference link to the school-furniture listing and detail page, labeled as a third-party reference.
- Validation: GitHub Pages deployment run 12 for commit `97c8293` succeeded. The live Material page rendered 297 cards, 10 official references, and 287 TACO folder labels; the Mebel page loaded all nine inspiration images and its filters showed four residential and five office images. Each image returned HTTP 200, and the Student Chair detail displayed the SIPLah link.

## User-provided furniture inspiration images

- Added nine user-provided images to the Mebel catalogue's filterable inspiration cards: four under Hunian and five under Kantor.
- Kept the images as visual references, not claims of completed ADAS projects or stocked products; added descriptive alt text and copied the original files unchanged.
- Added build assertions for all nine assets and their group-filter cards.

## Office furniture category images

- Added user-provided inspiration images to the Office Chair, Meeting Table, Filing Cabinet, and Reception Desk cards and their detail pages; updated the Area Workstation Kantor inspiration card with the new divider-workstation image.
- Labeled the visuals as inspiration rather than ADAS product or project documentation. The two filing-cabinet attachments were byte-identical, so the duplicate was not copied.
- Validation: `npm test` passed 10/10 and `npm run build` generated all 47 static routes. GitHub Pages deployment for these changes has not been verified.

## RAB Online berbasis AHSP

- Built a searchable hierarchical picker from 115 complete AHSP analyses, with 10 code-based categories, 13 subcategories, source coefficients, units, prices, and workbook row references.
- Added editable component rates, manual lines, separate configurable charges, browser-local drafts, PDF preview/download, and WhatsApp Web Share/fallback flow.
- Preserved the source anomalies and disclosed that workbook prices have no verified year, region, or date. Excluded 40 incomplete AHSP component rows.
- Added catalog generation, vendored jsPDF, documentation, and calculator/build assertions. npm test passed 13/13 and npm run build generated 50 static routes; production browser and cross-device Web Share remain unverified.
