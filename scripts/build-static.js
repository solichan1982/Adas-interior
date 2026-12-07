const fs = require('fs');
const path = require('path');
const { createRABCatalog } = require('../lib/rab-catalog');

const root = path.resolve(__dirname, '..');
const routes = {
  '/': 'index.html',
  '/tentang-kami': 'tentang-kami.html',
  '/layanan': 'layanan.html',
  '/proyek': 'proyek.html',
  '/mebel': 'mebel.html',
  '/material': 'material.html',
  '/rab-online': 'rab-online.html',
  '/booking-survey': 'booking-survey.html',
  '/blog': 'blog.html',
  '/kontak': 'kontak.html',
  '/partnership': 'partnership.html',
  '/desain-interior-bogor': 'desain-interior-bogor.html',
  '/mebel-custom-bekasi': 'mebel-custom-bekasi.html',
  '/desain-interior-purbalingga': 'desain-interior-purbalingga.html'
};
const navigation = [
  ['/', 'Beranda'],
  ['/tentang-kami', 'Tentang'],
  ['/layanan', 'Layanan'],
  ['/proyek', 'Proyek'],
  ['/mebel', 'Solusi Ruang'],
  ['/material', 'Material'],
  ['/rab-online', 'RAB'],
  ['/booking-survey', 'Booking'],
  ['/blog', 'Blog'],
  ['/partnership', 'Kemitraan'],
  ['/kontak', 'Kontak']
];
const bannerImages = {
  '/tentang-kami': { selector: 'page-hero', image: '/assets/projects/bedroom-wardrobe-soft.jpeg', video: '/assets/videos/desi.mp4' },
  '/layanan': { selector: 'page-hero', image: '/assets/projects/tim-adas-konsultasi.jpeg', video: '/assets/videos/layanan-banner.mp4' },
  '/proyek': { selector: 'page-hero', image: '/assets/projects/kitchen-set-grey-wide.png' },
  '/mebel': { selector: 'page-hero', image: '/assets/projects/ruang-keluarga-hangat.png' },
  '/material': { selector: 'page-hero', image: '/assets/projects/kitchen-set-black-countertop-closeup.png' },
  '/rab-online': { selector: 'page-hero', image: '/assets/projects/tim-adas-interior.jpeg' },
  '/blog': { selector: 'page-hero', image: '/assets/projects/ruang-keluarga-hangat.png' },
  '/booking-survey': { selector: 'page-hero', image: '/assets/projects/tim-adas-konsultasi.jpeg', video: '/assets/videos/booking-banner.mp4' },
  '/kontak': { selector: 'contact-hero', image: '/assets/projects/tim-adas-konsultasi.jpeg' },
  '/partnership': { selector: 'page-hero', image: '/assets/projects/tim-adas-konsultasi.jpeg' },
  '/desain-interior-bogor': { selector: 'page-hero', image: '/assets/projects/ruang-keluarga-hangat.png' },
  '/mebel-custom-bekasi': { selector: 'page-hero', image: '/assets/projects/kitchen-set-grey-wide.png' },
  '/desain-interior-purbalingga': { selector: 'page-hero', image: '/assets/projects/bedroom-wardrobe-soft.jpeg' },
  '/blog/ruangan-lembut-hunian-modern': { selector: 'page-hero', image: '/assets/projects/ruang-keluarga-hangat.png' },
  '/blog/memilih-material-tahan-lama': { selector: 'page-hero', image: '/assets/projects/kitchen-set-counter-worktop-view.png' },
  '/blog/tata-ruang-yang-nyaman': { selector: 'page-hero', image: '/assets/projects/ruang-keluarga-dapur-terbuka.png' },
  '/blog/tips-perawatan-mebel-kayu': { selector: 'page-hero', image: '/assets/projects/wardrobe-dual-volume.jpeg' },
  '/blog/pencahayaan-interior-untuk-setiap-ruang': { selector: 'page-hero', image: '/assets/projects/kitchen-island-modern.jpeg' },
  '/blog/tata-ruang-kamar-tidur-nyaman': { selector: 'page-hero', image: '/assets/projects/master-bedroom-custom.jpeg' }
};
const productCategories = [
  { slug: 'kitchen-set', name: 'Kitchen Set', group: 'residential', image: '/assets/projects/kitchen-set-grey-wide.png', alt: 'Visual inspirasi kitchen set; bukan dokumentasi produk ADAS' },
  { slug: 'wardrobe', name: 'Wardrobe', group: 'residential', image: '/assets/projects/wardrobe-dual-volume.jpeg', alt: 'Visual inspirasi wardrobe; bukan dokumentasi produk ADAS' },
  { slug: 'tv-cabinet', name: 'TV Cabinet', group: 'residential', image: '/assets/projects/ruang-tamu-wardrobe.jpeg', alt: 'Visual inspirasi area kabinet televisi; bukan dokumentasi produk ADAS' },
  { slug: 'dressing-table', name: 'Dressing Table', group: 'residential', image: '/assets/projects/bedroom-wardrobe-soft.jpeg', alt: 'Visual inspirasi area meja rias; bukan dokumentasi produk ADAS' },
  { slug: 'dining-table', name: 'Dining Table', group: 'residential', image: '/assets/projects/ruang-keluarga-dapur-terbuka.png', alt: 'Visual inspirasi area makan; bukan dokumentasi produk ADAS' },
  { slug: 'bedroom-furniture', name: 'Bedroom Furniture', group: 'residential', image: '/assets/projects/bedroom-modern-closet.jpeg', alt: 'Visual inspirasi furnitur kamar tidur; bukan dokumentasi produk ADAS' },
  { slug: 'office-desk', name: 'Office Desk', group: 'office' },
  { slug: 'office-chair', name: 'Office Chair', group: 'office', image: '/assets/projects/inspiration-office-chair.png', alt: 'Visual inspirasi kursi kantor; bukan dokumentasi produk ADAS' },
  { slug: 'meeting-table', name: 'Meeting Table', group: 'office', image: '/assets/projects/inspiration-office-meeting-table.png', alt: 'Visual inspirasi meja rapat kantor; bukan dokumentasi produk ADAS' },
  { slug: 'filing-cabinet', name: 'Filing Cabinet', group: 'office', image: '/assets/projects/inspiration-office-filing-cabinet.png', alt: 'Visual inspirasi lemari arsip kantor; bukan dokumentasi produk ADAS' },
  { slug: 'reception-desk', name: 'Reception Desk', group: 'office', image: '/assets/projects/inspiration-office-reception-desk.png', alt: 'Visual inspirasi meja resepsionis kantor; bukan dokumentasi produk ADAS' },
  { slug: 'student-desk', name: 'Student Desk', group: 'school', image: '/assets/projects/school-student-desk.jpg', alt: 'Meja belajar siswa dengan area belajar; visual inspirasi, bukan dokumentasi proyek ADAS', secondaryImage: '/assets/projects/school-student-desk-inspiration.jpg', secondaryAlt: 'Siswa menggunakan meja belajar; gambar buatan AI sebagai visual inspirasi' },
  { slug: 'student-chair', name: 'Student Chair', group: 'school', image: '/assets/projects/school-classroom-desks.jpeg', alt: 'Foto referensi ruang kelas dengan meja dan kursi siswa; bukan dokumentasi proyek ADAS' },
  { slug: 'teacher-desk', name: 'Teacher Desk', group: 'school', image: '/assets/projects/school-teacher-desk.png', alt: 'Meja kerja guru di ruang kelas; visual referensi, bukan dokumentasi proyek ADAS', secondaryImage: '/assets/projects/school-teacher-desk-inspiration.jpg', secondaryAlt: 'Guru menggunakan meja kerja di ruang kelas; gambar buatan AI sebagai visual inspirasi' },
  { slug: 'laboratory-furniture', name: 'Laboratory Furniture', group: 'school', image: '/assets/projects/school-laboratory-furniture.png', alt: 'Furnitur meja dan kabinet laboratorium sekolah; visual referensi, bukan dokumentasi proyek ADAS' },
  { slug: 'library-furniture', name: 'Library Furniture', group: 'school', image: '/assets/projects/school-library-furniture.png', alt: 'Rak buku dan meja baca di perpustakaan; visual referensi, bukan dokumentasi proyek ADAS' }
];
const studentChairReferenceUrl = 'https://siplah.tokoladang.co.id/produk/kursi-siswa.7687874';
const furnitureInspirations = [
  { group: 'residential', name: 'Sofa Biru untuk Ruang Keluarga', image: '/assets/projects/inspiration-home-blue-sofa.jpg', alt: 'Visual inspirasi sofa biru di ruang hunian; bukan dokumentasi proyek ADAS' },
  { group: 'residential', name: 'Set Ruang Duduk Natural', image: '/assets/projects/inspiration-home-lounge-set.jpg', alt: 'Visual inspirasi set ruang duduk dengan sofa dan kursi aksen; bukan dokumentasi proyek ADAS' },
  { group: 'residential', name: 'Kursi Aksen Kayu', image: '/assets/projects/inspiration-home-accent-chair.jpg', alt: 'Visual inspirasi kursi aksen kayu; bukan dokumentasi produk ADAS' },
  { group: 'residential', name: 'Sofa Dua Dudukan', image: '/assets/projects/inspiration-home-loveseat.jpg', alt: 'Visual inspirasi sofa dua dudukan untuk hunian; bukan dokumentasi proyek ADAS' },
  { group: 'office', name: 'Interior Kantor Open Plan', image: '/assets/projects/inspiration-office-open-plan.png', alt: 'Visual inspirasi kantor open plan; bukan dokumentasi proyek ADAS' },
  { group: 'office', name: 'Area Workstation Kantor', image: '/assets/projects/inspiration-office-workstation-divider.png', alt: 'Visual inspirasi area workstation kantor; bukan dokumentasi proyek ADAS' },
  { group: 'office', name: 'Meja Kerja Modern', image: '/assets/projects/inspiration-office-desk.jpg', alt: 'Visual inspirasi meja kerja kantor; bukan dokumentasi produk ADAS' },
  { group: 'office', name: 'Area Resepsionis', image: '/assets/projects/inspiration-office-reception.png', alt: 'Visual inspirasi area resepsionis kantor; bukan dokumentasi proyek ADAS' },
  { group: 'office', name: 'Ruang Rapat', image: '/assets/projects/inspiration-office-meeting-room.png', alt: 'Visual inspirasi ruang rapat kantor; bukan dokumentasi proyek ADAS' }
];

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (character) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  })[character]);
}

function prefixRootPaths(source, basePath, type) {
  if (!basePath) return source;
  if (type === 'js') return source;
  if (type === 'css') {
    source = source.replace(/url\((\s*)\/(?!\/)/g, (_, spacing) => `url(${spacing}${basePath}/`);
  }
  return source.replace(/(["'=])\/(?![/>])/g, `$1${basePath}/`);
}

function normalizeBasePath(value) {
  const segments = String(value || '').split('/').filter(Boolean);
  if (segments.some((segment) => segment === '.' || segment === '..')) {
    throw new Error(`Invalid base path: ${value}`);
  }
  return segments.length ? `/${segments.join('/')}` : '';
}

function getBasePath() {
  if (process.env.BASE_PATH !== undefined) return normalizeBasePath(process.env.BASE_PATH);
  const repository = process.env.GITHUB_REPOSITORY;
  if (!repository) return '/Adas-interior';
  const [owner, name] = repository.split('/');
  return name && name.toLowerCase() !== `${owner}.github.io`.toLowerCase() ? `/${name}` : '';
}

function getSiteUrl(basePath) {
  if (process.env.SITE_URL) return process.env.SITE_URL.replace(/\/+$/, '');
  const repository = process.env.GITHUB_REPOSITORY;
  if (repository) {
    const [owner, name] = repository.split('/');
    const projectPath = name && name.toLowerCase() !== `${owner}.github.io`.toLowerCase() ? `/${name}` : '';
    return `https://${owner}.github.io${projectPath}`;
  }
  return `https://solichan1982.github.io${basePath || '/Adas-interior'}`;
}

function createHeader(sitePath) {
  const sectionRoutes = {
    '/layanan': ['/desain-interior-bogor', '/desain-interior-purbalingga'],
    '/mebel': ['/mebel-custom-bekasi']
  };
  const links = navigation.map(([href, label]) => {
    const active = href === '/'
      ? sitePath === '/'
      : sitePath === href
        || sitePath.startsWith(`${href}/`)
        || (sectionRoutes[href] || []).some((route) => sitePath === route || sitePath.startsWith(`${route}/`));
    return `<a${active ? ' class="active"' : ''} href="${href}" data-nav="${href}">${label}</a>`;
  }).join('');
  const headerClass = sitePath === '/' ? 'header' : 'header inner-header';
  return `<header class="${headerClass}" id="header"><a class="brand" href="/" aria-label="ADAS Interior beranda"><img class="brand-logo" src="/assets/adas-interior-logo.png" alt="Logo ADAS Interior"><span class="brand-text">ADAS <b>INTERIOR</b></span></a><nav class="nav" id="nav" aria-label="Navigasi utama">${links}</nav><a class="header-cta" href="/booking-survey">Mulai Proyek <span>↗</span></a><button class="menu-button" id="menuButton" aria-label="Buka menu" aria-expanded="false"><span></span><span></span></button></header>`;
}

function createSocialLinks(siteData, className) {
  const profiles = [
    {
      key: 'facebook',
      label: 'Facebook',
      ariaLabel: 'Facebook ADAS Interior',
      icon: '<path d="M13.5 21v-8h2.7l.4-3h-3.1V8.1c0-.9.3-1.5 1.6-1.5h1.7V3.9c-.3 0-1.4-.2-2.7-.2-2.7 0-4.5 1.6-4.5 4.6V10H6.7v3h2.9v8h3.9z"/>'
    },
    {
      key: 'youtube',
      label: 'YouTube',
      ariaLabel: 'YouTube ADAS Interior',
      icon: '<path d="M23 7.2a3 3 0 0 0-2.1-2.1C19 4.6 12 4.6 12 4.6s-7 0-8.9.5A3 3 0 0 0 1 7.2 31 31 0 0 0 .5 12a31 31 0 0 0 .5 4.8 3 3 0 0 0 2.1 2.1c1.9.5 8.9.5 8.9.5s7 0 8.9-.5a3 3 0 0 0 2.1-2.1 31 31 0 0 0 .5-4.8 31 31 0 0 0-.5-4.8ZM9.8 15.4V8.6l6 3.4-6 3.4Z"/>'
    },
    {
      key: 'instagram',
      label: 'Instagram',
      ariaLabel: 'Instagram @adasinterior',
      icon: '<rect x="3" y="3" width="18" height="18" rx="5" fill="none" stroke="currentColor" stroke-width="1.8"/><circle cx="12" cy="12" r="4" fill="none" stroke="currentColor" stroke-width="1.8"/><circle cx="17.5" cy="6.8" r="1.1"/>'
    }
  ];

  const links = profiles.map(({ key, label, ariaLabel, icon }) =>
    `<a class="social-link social-link--${key}" href="${siteData[key]}" target="_blank" rel="noopener noreferrer" aria-label="${ariaLabel}"><span class="social-icon"><svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" focusable="false">${icon}</svg></span><span>${label}</span></a>`
  ).join('');

  return `<nav class="${className}" aria-label="Media sosial ADAS Interior">${links}</nav>`;
}

function createBannerVideo(source, poster) {
  return `<button class="banner-video-trigger" type="button" data-banner-video-open aria-label="Putar video dengan suara" style="--video-poster: url('${poster}')"><video class="banner-video" autoplay muted loop playsinline preload="metadata" poster="${poster}" aria-hidden="true"><source src="${source}" type="video/mp4"></video><span class="banner-video-play-icon" aria-hidden="true">▶</span><span class="banner-video-trigger-label">Putar dengan suara</span></button><dialog class="banner-video-dialog" aria-label="Pemutar video"><div class="banner-video-dialog-content"><button class="banner-video-close" type="button" data-banner-video-close aria-label="Tutup pemutar">×</button><video controls playsinline preload="none" data-banner-video-player><source src="${source}" type="video/mp4">Browser Anda tidak mendukung pemutar video.</video></div></dialog>`;
}

function createFooter(siteData) {
  const whatsappContacts = (siteData.whatsappContacts || [{ name: 'WhatsApp', number: siteData.whatsapp, display: siteData.whatsappDisplay }])
    .map((contact) => `<a href="https://wa.me/${escapeHtml(contact.number)}" target="_blank" rel="noopener noreferrer">${escapeHtml(contact.name)} · ${escapeHtml(contact.display)}</a>`)
    .join('<br>');
  return `<footer><a class="brand footer-brand" href="/"><img class="brand-logo" src="/assets/adas-interior-logo.png" alt="Logo ADAS Interior"><span class="brand-text">ADAS <b>INTERIOR</b></span></a><div class="footer-column"><strong>Tagline</strong><p>Design · Plan · Build</p><strong>Hubungi</strong>${whatsappContacts}</div><div class="footer-addresses"><div><strong>Kantor Pusat (Bogor)</strong><p>${siteData.locations.bogor.address}</p></div><div><strong>Cabang (Purbalingga)</strong><p>${siteData.locations.purbalingga.address}</p></div></div><div class="footer-links"><a href="/tentang-kami">Tentang</a><a href="/proyek">Proyek</a><a href="/layanan">Layanan</a><a href="/mebel">Mebel</a><a href="/material">Material</a><a href="/rab-online">RAB</a><a href="/booking-survey">Booking Survey</a><a href="/partnership">Kemitraan</a><a href="/kontak">Kontak</a></div>${createSocialLinks(siteData, 'footer-social')}<div class="footer-areas"><strong>Area Layanan</strong><p>${siteData.serviceAreas.join(' · ')}</p></div><p class="footer-copy">© 2026 ADAS Interior</p></footer>`;
}

function createProjectCards(projects) {
  return projects.map((project) => `
  <article class="project-list-card">
    <a class="project-list-image-link" href="/proyek/${escapeHtml(project.slug)}" aria-label="Lihat detail ${escapeHtml(project.name)}">
      <img class="project-list-image" src="${escapeHtml(project.image)}" alt="${escapeHtml(project.alt)}" loading="lazy">
    </a>
    <div class="project-list-info">
      <span class="placeholder-label">DESIGN VISUALIZATION · ${escapeHtml(project.category)}</span>
      <h2><a href="/proyek/${escapeHtml(project.slug)}">${escapeHtml(project.name)}</a></h2>
      <p>Visualisasi desain · Lokasi tidak dicantumkan</p>
      <a class="text-link" href="/proyek/${escapeHtml(project.slug)}">Lihat detail <span>→</span></a>
    </div>
  </article>`).join('');
}

function createProductCards() {
  const categories = productCategories.map((product) => {
    const visual = product.image
      ? `<div class="product-category-image"><img src="${escapeHtml(product.image)}" alt="${escapeHtml(product.alt)}" loading="lazy"><span>${product.slug === 'student-desk' || product.slug === 'teacher-desk' ? 'VISUAL REFERENSI' : 'VISUAL INSPIRASI'}</span></div>`
      : '<div class="product-photo-placeholder"><span>Foto produk belum tersedia</span></div>';
    const schoolReference = product.slug === 'student-chair' ? createStudentChairReference() : '';
    return `<article class="page-card" data-product-group="${product.group}">${visual}<span class="placeholder-label">${product.group === 'school' ? 'PENGADAAN SEKOLAH' : product.group === 'office' ? 'FURNITUR KANTOR' : 'FURNITUR HUNIAN'}</span><h2><a href="/mebel/${product.slug}">${escapeHtml(product.name)}</a></h2><p>Spesifikasi, ukuran, material, dan ketersediaan dibahas sesuai kebutuhan proyek.</p><a class="text-link" href="/mebel/${product.slug}">Lihat detail <span>→</span></a>${schoolReference}</article>`;
  }).join('');
  const inspirations = furnitureInspirations.map((item) =>
    `<article class="page-card inspiration-card" data-product-group="${item.group}"><div class="product-category-image"><img src="${escapeHtml(item.image)}" alt="${escapeHtml(item.alt)}" loading="lazy"><span>VISUAL INSPIRASI</span></div><span class="placeholder-label">INSPIRASI ${item.group === 'residential' ? 'HUNIAN' : 'KANTOR'}</span><h2>${escapeHtml(item.name)}</h2><p>Ilustrasi inspirasi, bukan foto proyek atau produk yang diklaim dikerjakan ADAS.</p></article>`
  ).join('');
  return `${categories}${inspirations}`;
}

function createStudentChairReference() {
  return `<div class="external-product-reference"><p>Referensi pihak ketiga dari SIPLah Toko Ladang. Periksa informasi produk langsung pada halaman penjual; ini bukan klaim produk ADAS.</p><a class="text-link" href="${studentChairReferenceUrl}" target="_blank" rel="noopener noreferrer">Lihat referensi kursi siswa di SIPLah <span>↗</span></a></div>`;
}

function createProductDetail(product) {
  const image = product.image
    ? `<div class="product-detail-visual"><img src="${escapeHtml(product.image)}" alt="${escapeHtml(product.alt)}"><p>${product.slug === 'student-desk' || product.slug === 'teacher-desk' ? 'Visual referensi, bukan foto produk atau dokumentasi pekerjaan ADAS.' : 'Visual inspirasi, bukan foto produk atau dokumentasi pekerjaan ADAS.'}</p></div>`
    : '<div class="product-photo-placeholder product-detail-placeholder"><span>Foto produk belum tersedia</span></div>';
  const secondaryImage = product.secondaryImage
    ? `<div class="product-detail-visual"><img src="${escapeHtml(product.secondaryImage)}" alt="${escapeHtml(product.secondaryAlt)}"><p>Visual inspirasi buatan AI untuk referensi katalog, bukan dokumentasi pekerjaan ADAS.</p></div>`
    : '';
  const description = `Informasi ${product.name} ADAS Interior: ruang lingkup, spesifikasi, ukuran, material, dan penawaran dibahas sesuai kebutuhan proyek.`;
  const schoolReference = product.slug === 'student-chair' ? createStudentChairReference() : '';
  return `<!DOCTYPE html><html lang="id"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${escapeHtml(product.name)} Custom | ADAS Interior</title><meta name="description" content="${escapeHtml(description)}"><link rel="stylesheet" href="/styles.css"></head><body><header class="header" data-site-header></header><main><section class="page-hero"><p class="eyebrow"><span></span> ${product.group === 'school' ? 'Furniture Sekolah' : product.group === 'office' ? 'Furniture Kantor' : 'Furniture Hunian'}</p><h1>${escapeHtml(product.name)}</h1><p>Perencanaan sesuai fungsi, ukuran ruang, dan kebutuhan pengguna.</p></section><section class="page-content product-detail-content">${image}${secondaryImage}<div class="page-card"><h2>Spesifikasi berdasarkan kebutuhan</h2><p>Jenis material, finishing, ukuran, jumlah, dan ketersediaan dibahas setelah kebutuhan serta kondisi lokasi dipahami.</p><p>Harga tidak dicantumkan sebelum spesifikasi dan ruang lingkup disepakati.</p>${schoolReference}<a class="button-dark" href="/booking-survey?jenis=${encodeURIComponent(product.name)}">Ajukan konsultasi <span>→</span></a></div></section></main><footer data-site-footer></footer><script src="/script.js"></script></body></html>`;
}

function createProjectDetail(project, siteData) {
  const name = escapeHtml(project.name);
  const description = `Contoh konsep ${name} untuk inspirasi desain interior dan mebel ADAS Interior.`;
  const gallery = project.gallery || [{ image: project.image, alt: project.alt }];
  const galleryClass = gallery.length > 1 ? 'project-detail-gallery' : 'project-detail-gallery single';
  const galleryHtml = gallery.map((item) => `<img class="project-detail-image" src="${escapeHtml(item.image)}" alt="${escapeHtml(item.alt)}" loading="lazy">`).join('');
  return `<!DOCTYPE html><html lang="id"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${name} · Design Visualization | ADAS Interior</title><meta name="description" content="${description}"><link rel="stylesheet" href="/styles.css"></head><body><header class="header" id="header" data-site-header></header><main><section class="page-hero"><p class="eyebrow"><span></span> DESIGN VISUALIZATION · ${escapeHtml(project.category)}</p><h1>${name}</h1><p>Visualisasi desain untuk inspirasi, bukan dokumentasi proyek selesai.</p></section><section class="page-content project-detail-content"><div class="${galleryClass}">${galleryHtml}</div><div class="project-detail-caption"><span class="placeholder-label">DESIGN VISUALIZATION</span><p>${escapeHtml(project.name)} · Lokasi tidak dicantumkan</p><a class="button-dark" href="https://wa.me/${siteData.whatsapp}?text=${encodeURIComponent(`Halo ADAS Interior, saya ingin meminta desain serupa untuk konsep ${project.name}`)}" target="_blank" rel="noopener noreferrer">Minta Desain Serupa <span>↗</span></a></div></section></main><footer data-site-footer></footer><script src="/script.js"></script></body></html>`;
}

function createBusinessSchema(siteData, siteUrl) {
  const organization = {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    'name': 'ADAS Interior',
    'url': `${siteUrl}/`,
    'logo': `${siteUrl}/assets/adas-interior-logo.png`,
    'telephone': `+${siteData.whatsapp}`,
    'contactPoint': (siteData.whatsappContacts || []).map((contact) => ({
      '@type': 'ContactPoint',
      'telephone': `+${contact.number}`,
      'name': contact.name,
      'contactType': 'customer service'
    })),
    'sameAs': [siteData.facebook, siteData.youtube, siteData.instagram],
    'areaServed': siteData.serviceAreas,
    'department': [{
      '@type': 'LocalBusiness',
      'name': 'Kantor Pusat Bogor ADAS Interior',
      'address': {
        '@type': 'PostalAddress',
        'streetAddress': 'Tlajung Udik',
        'addressLocality': 'Gunung Putri, Bogor Regency',
        'addressRegion': 'West Java',
        'addressCountry': 'ID'
      }
    }, {
      '@type': 'LocalBusiness',
      'name': 'Cabang Purbalingga ADAS Interior',
      'address': {
        '@type': 'PostalAddress',
        'streetAddress': 'Wirasana',
        'addressLocality': 'Purbalingga',
        'addressRegion': 'Central Java',
        'postalCode': '53318',
        'addressCountry': 'ID'
      }
    }]
  };
  return '<script type="application/ld+json">' + JSON.stringify(organization) + '</script>';
}

function injectSeoMetadata(html, sitePath, siteUrl) {
  const decodeEntities = (value) => value
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>');
  const title = decodeEntities(html.match(/<title>([\s\S]*?)<\/title>/i)?.[1]?.trim() || '');
  const descriptionTag = html.match(/<meta\s+name=["']description["'][^>]*>/i)?.[0];
  const description = decodeEntities(descriptionTag?.match(/content=["']([^"']*)["']/i)?.[1]?.trim() || '');
  if (!title || !description) throw new Error(`Page ${sitePath} must have a title and meta description`);

  const canonicalPath = sitePath === '/' ? '/' : `${sitePath}/`;
  const canonicalUrl = `${siteUrl}${canonicalPath}`;
  const socialImage = `${siteUrl}/assets/projects/ruang-tamu-wardrobe.jpeg`;
  const homepageSchema = sitePath === '/' ? '<script type="application/ld+json">' + JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'Service',
    'name': 'Desain, Renovasi & Bangun Rumah',
    'serviceType': ['Desain rumah', 'Desain arsitektur', 'Pembangunan rumah', 'Renovasi bangunan', 'Desain interior', 'Furnitur custom', 'Pekerjaan konstruksi', 'Perencanaan anggaran dan RAB'],
    'provider': { '@type': 'Organization', 'name': 'ADAS Interior', 'url': `${siteUrl}/` },
    'areaServed': ['Bogor', 'Jakarta', 'Depok', 'Tangerang', 'Bekasi', 'Cianjur', 'Karawang', 'Purbalingga', 'Purwokerto']
  }) + '</script>' : '';
  const tags = [
    `<link rel="canonical" href="${escapeHtml(canonicalUrl)}">`,
    `<meta property="og:type" content="website">`,
    `<meta property="og:site_name" content="ADAS Interior">`,
    `<meta property="og:locale" content="id_ID">`,
    `<meta property="og:title" content="${escapeHtml(title)}">`,
    `<meta property="og:description" content="${escapeHtml(description)}">`,
    `<meta property="og:url" content="${escapeHtml(canonicalUrl)}">`,
    `<meta property="og:image" content="${escapeHtml(socialImage)}">`,
    `<meta property="og:image:alt" content="Visual inspirasi interior ADAS Interior">`,
    `<meta name="twitter:card" content="summary_large_image">`,
    `<meta name="twitter:title" content="${escapeHtml(title)}">`,
    `<meta name="twitter:description" content="${escapeHtml(description)}">`,
    `<meta name="twitter:image" content="${escapeHtml(socialImage)}">`,
    homepageSchema
  ].join('');
  const cleaned = html
    .replace(/<link\s+rel=["']canonical["'][^>]*>/gi, '')
    .replace(/<meta\s+(?:property=["']og:[^"']+["']|name=["']twitter:[^"']+["'])[^>]*>/gi, '');
  return cleaned.replace('</head>', `${tags}</head>`);
}

function renderHtml(html, sitePath, siteData, projects, basePath, siteUrl) {
  const header = createHeader(sitePath);
  let updated = html
    .replace(/<header\b[^>]*data-site-header[^>]*><\/header>/, header)
    .replace('<footer data-site-footer></footer>', createFooter(siteData));

  if (sitePath === '/proyek') updated = updated.replace('<!-- PROJECTS -->', createProjectCards(projects));
  if (sitePath === '/mebel') updated = updated.replace('<!-- PRODUCTS -->', createProductCards());
  if (!updated.includes('rel="icon"')) {
    updated = updated.replace('<head>', '<head><link rel="icon" href="/assets/adas-interior-logo.png">');
  }
  if (!updated.includes('fonts.googleapis.com')) {
    updated = updated.replace(
      '</head>',
      '<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,500;1,500&family=Inter:wght@400;500;600&family=Montserrat:wght@400;500;600&display=swap" rel="stylesheet"></head>'
    );
  }
  if (!updated.includes('application/ld+json')) {
    updated = updated.replace('</head>', `${createBusinessSchema(siteData, siteUrl)}</head>`);
  }
  updated = injectSeoMetadata(updated, sitePath, siteUrl);
  updated = updated.replace(/<body\b([^>]*)>/i, `<body$1 data-whatsapp="${escapeHtml(siteData.whatsapp)}" data-whatsapp-contacts="${escapeHtml(JSON.stringify(siteData.whatsappContacts || []))}">`);
  const whatsappButton = `<a class="whatsapp-float" href="https://wa.me/${siteData.whatsapp}?text=${encodeURIComponent('Halo ADAS Interior, saya ingin konsultasi layanan ADAS Interior')}" target="_blank" rel="noopener noreferrer" aria-label="Hubungi ADAS Interior melalui WhatsApp"><svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M12.04 2a9.94 9.94 0 0 0-8.48 15.13L2.25 22l5.02-1.28A9.94 9.94 0 1 0 12.04 2Zm0 18.08a8.1 8.1 0 0 1-4.13-1.13l-.3-.18-2.98.76.8-2.9-.2-.31a8.14 8.14 0 1 1 6.81 3.76Zm4.47-6.1c-.24-.12-1.4-.69-1.61-.77-.22-.08-.37-.12-.53.12-.16.24-.61.77-.75.93-.14.16-.28.18-.52.06-.24-.12-1-.37-1.9-1.18-.7-.62-1.18-1.39-1.32-1.63-.14-.24-.02-.37.1-.49.11-.1.24-.28.36-.42.12-.14.16-.24.24-.4.08-.16.04-.3-.02-.42-.06-.12-.53-1.28-.73-1.75-.19-.46-.39-.4-.53-.4h-.45c-.16 0-.42.06-.64.3-.22.24-.84.82-.84 1.98s.86 2.3.98 2.46c.12.16 1.69 2.58 4.1 3.62.57.25 1.02.4 1.37.51.57.18 1.08.15 1.49.09.46-.07 1.4-.57 1.6-1.12.2-.55.2-1.02.14-1.12-.06-.1-.22-.16-.46-.28Z"/></svg></a>`;
  updated = updated.replace('</body>', `${whatsappButton}</body>`);

  const banner = bannerImages[sitePath];
  if (banner) {
    const sectionPattern = new RegExp(`<section class="${banner.selector}"([^>]*)>`);
    if (!sectionPattern.test(updated)) throw new Error(`Banner section not found for ${sitePath}`);
    updated = updated.replace(
      sectionPattern,
      (_match, attributes) => `<section class="${banner.selector} with-banner${banner.video ? ' video-banner' : ''}"${attributes} style="--banner-image: url('${banner.image}')">${banner.video ? createBannerVideo(banner.video, banner.image) : ''}`
    );
  }

  if (!/<title>[\s\S]*<\/title>/i.test(updated) || !/<h1\b/i.test(updated)) {
    throw new Error(`Page ${sitePath} must have its own title and H1`);
  }
  if (updated.includes('data-site-header') || updated.includes('data-site-footer')) {
    throw new Error(`Shared layout was not rendered for ${sitePath}`);
  }

  if (basePath) {
    updated = prefixRootPaths(updated, basePath, 'html');
    updated = updated.replace('<head>', `<head><base href="${basePath}/">`);
  }
  return updated;
}

function writeRoute(outputDir, route, html) {
  if (route.split('/').includes('..')) throw new Error(`Invalid static route: ${route}`);
  const relative = route === '/' ? 'index.html' : path.join(route.slice(1), 'index.html');
  const destination = path.join(outputDir, relative);
  fs.mkdirSync(path.dirname(destination), { recursive: true });
  fs.writeFileSync(destination, html);
}

function copyDirectory(source, destination) {
  fs.mkdirSync(destination, { recursive: true });
  for (const entry of fs.readdirSync(source, { withFileTypes: true })) {
    const sourcePath = path.join(source, entry.name);
    const destinationPath = path.join(destination, entry.name);
    if (entry.isDirectory()) copyDirectory(sourcePath, destinationPath);
    else fs.copyFileSync(sourcePath, destinationPath);
  }
}

function buildSite(options = {}) {
  const basePath = normalizeBasePath(options.basePath === undefined ? getBasePath() : options.basePath);
  const outputDir = path.resolve(options.outputDir || root);
  if (outputDir !== root && !outputDir.startsWith(`${root}${path.sep}`)) {
    throw new Error('Static output must be written inside the project directory');
  }
  const sourceDirectory = path.join(root, '.github', 'site-source');
  const pagesDirectory = path.join(sourceDirectory, 'pages');
  const siteData = JSON.parse(fs.readFileSync(path.join(root, 'site-data.json'), 'utf8'));
  const projects = JSON.parse(fs.readFileSync(path.join(root, 'projects.json'), 'utf8'));
  const siteUrl = (options.siteUrl || getSiteUrl(basePath)).replace(/\/+$/, '');
  const pageFiles = fs.readdirSync(pagesDirectory).filter((entry) => entry.endsWith('.html'));

  if (outputDir === root) {
    const routeFolders = new Set(Object.keys(routes).filter((route) => route !== '/').map((route) => route.slice(1).split('/')[0]));
    routeFolders.clear();
    for (const file of pageFiles) {
      if (file === '404.html') continue;
      const detail = /^(blog|mebel|proyek)-(.+)\.html$/.exec(file);
      const route = detail ? `/${detail[1]}/${detail[2]}` : `/${path.basename(file, '.html')}`;
      routeFolders.add(route.slice(1).split('/')[0]);
    }
    for (const route of Object.keys(routes)) {
      if (route !== '/') routeFolders.add(route.slice(1).split('/')[0]);
    }
    routeFolders.delete('data');
    routeFolders.delete('vendor');
    routeFolders.delete('assets');
    routeFolders.delete('node_modules');
    routeFolders.delete('scripts');
    routeFolders.delete('tests');
    routeFolders.delete('docs');
    routeFolders.delete('lib');
    routeFolders.delete('.github');
    routeFolders.delete('downloads');
    for (const folder of routeFolders) {
      fs.rmSync(path.join(root, folder), { recursive: true, force: true });
    }
  } else {
    fs.rmSync(outputDir, { recursive: true, force: true });
  }
  fs.mkdirSync(outputDir, { recursive: true });

  for (const file of ['styles.css', 'material-catalog.css', 'script.js', 'rab-estimator.js', 'rab-online.js']) {
    const source = fs.readFileSync(path.join(sourceDirectory, file), 'utf8');
    const type = file.endsWith('.css') ? 'css' : 'js';
    const output = prefixRootPaths(source, basePath, type);
    fs.writeFileSync(path.join(outputDir, file), output);
  }
  if (outputDir === root) {
    for (const file of ['styles.css', 'material-catalog.css', 'script.js', 'rab-estimator.js', 'rab-online.js']) {
      const source = fs.readFileSync(path.join(sourceDirectory, file), 'utf8');
      const type = file.endsWith('.css') ? 'css' : 'js';
      fs.writeFileSync(path.join(root, file), prefixRootPaths(source, basePath, type));
    }
  }
  if (outputDir !== root) {
    const siteDataSource = fs.readFileSync(path.join(root, 'site-data.json'), 'utf8');
    const siteDataOutput = prefixRootPaths(siteDataSource, basePath, 'json');
    fs.writeFileSync(path.join(outputDir, 'site-data.json'), siteDataOutput);
    fs.copyFileSync(path.join(root, 'material-library.json'), path.join(outputDir, 'material-library.json'));
  }
  const ahspData = JSON.parse(fs.readFileSync(path.join(root, 'data', 'ahsp.json'), 'utf8'));
  const baseRateData = JSON.parse(fs.readFileSync(path.join(root, 'data', 'harga-dasar.json'), 'utf8'));
  const importReport = JSON.parse(fs.readFileSync(path.join(root, 'data', 'import-report.json'), 'utf8'));
  const catalogDirectory = path.join(outputDir, 'data');
  fs.mkdirSync(catalogDirectory, { recursive: true });
  fs.writeFileSync(path.join(catalogDirectory, 'rab-catalog.json'), `${JSON.stringify(createRABCatalog(ahspData, baseRateData, importReport))}\n`);
  copyDirectory(path.join(sourceDirectory, 'vendor'), path.join(outputDir, 'vendor'));
  if (options.copyAssets !== false && outputDir !== root) copyDirectory(path.join(root, 'assets'), path.join(outputDir, 'assets'));

  const routeByFile = new Map(Object.entries(routes).map(([route, file]) => [file, route]));
  const canonicalRoutes = new Set(Object.keys(routes));
  for (const file of pageFiles) {
    const detail = /^(blog|mebel|proyek)-(.+)\.html$/.exec(file);
    let sitePath = routeByFile.get(file);
    if (!sitePath && detail) {
      sitePath = `/${detail[1]}/${detail[2]}`;
      if (detail[1] !== 'proyek' || !projects.some((project) => project.slug === detail[2])) {
        canonicalRoutes.add(sitePath);
      }
    } else if (!sitePath) {
      sitePath = file === '404.html' ? '/404' : `/${path.basename(file, '.html')}`;
    }

    const source = fs.readFileSync(path.join(pagesDirectory, file), 'utf8');
    const html = renderHtml(source, sitePath, siteData, projects, basePath, siteUrl);
    fs.writeFileSync(path.join(outputDir, file), html);
    const hasGeneratedProjectDetail = detail && detail[1] === 'proyek' && projects.some((project) => project.slug === detail[2]);
    if (file !== '404.html' && (routeByFile.has(file) || (detail && !hasGeneratedProjectDetail))) {
      writeRoute(outputDir, sitePath, html);
    }
  }

  for (const project of projects) {
    const sitePath = `/proyek/${project.slug}`;
    const html = renderHtml(createProjectDetail(project, siteData), sitePath, siteData, projects, basePath, siteUrl);
    writeRoute(outputDir, sitePath, html);
    canonicalRoutes.add(sitePath);
  }

  for (const product of productCategories) {
    const sitePath = `/mebel/${product.slug}`;
    const html = renderHtml(createProductDetail(product), sitePath, siteData, projects, basePath, siteUrl);
    writeRoute(outputDir, sitePath, html);
    canonicalRoutes.add(sitePath);
  }

  const urls = [...canonicalRoutes].sort().map((route) => {
    const pageUrl = route === '/' ? `${siteUrl}/` : `${siteUrl}${route}/`;
    return `<url><loc>${escapeHtml(pageUrl)}</loc></url>`;
  }).join('');
  const sitemap = `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls}</urlset>`;
  fs.writeFileSync(path.join(outputDir, 'sitemap.xml'), sitemap);
  fs.writeFileSync(path.join(outputDir, 'robots.txt'), `User-agent: *\nAllow: /\nSitemap: ${siteUrl}/sitemap.xml\n`);
  console.log(`Generated ${canonicalRoutes.size} static routes in ${path.relative(root, outputDir)}`);
  return { outputDir, routes: [...canonicalRoutes], siteUrl, basePath };
}

if (require.main === module) {
  const localPreview = process.argv.includes('--local');
  buildSite(localPreview ? { basePath: '' } : {});
}

module.exports = { buildSite };
