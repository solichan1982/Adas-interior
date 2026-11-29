const http = require('http');
const fs = require('fs');
const path = require('path');

const root = __dirname;
const port = Number(process.env.PORT || 3000);
const siteData = JSON.parse(fs.readFileSync(path.join(root, 'site-data.json'), 'utf8'));
const projects = JSON.parse(fs.readFileSync(path.join(root, 'projects.json'), 'utf8'));

const headerHtml = `<header class="header inner-header" id="header"><a class="brand" href="/" aria-label="ADAS Interior beranda"><img class="brand-logo" src="/assets/adas-interior-logo.png" alt="Logo ADAS Interior"><span class="brand-text">ADAS <b>INTERIOR</b></span></a><nav class="nav" id="nav" aria-label="Navigasi utama"><a href="/" data-nav="/">Beranda</a><a href="/tentang-kami" data-nav="/tentang-kami">Tentang</a><a href="/layanan" data-nav="/layanan">Layanan</a><a href="/proyek" data-nav="/proyek">Proyek</a><a href="/mebel" data-nav="/mebel">Mebel</a><a href="/material" data-nav="/material">Material</a><a href="/rab-online" data-nav="/rab-online">RAB</a><a href="/blog" data-nav="/blog">Blog</a><a href="/kontak" data-nav="/kontak">Kontak</a></nav><a class="header-cta" href="/booking-survey">Mulai Proyek <span>↗</span></a><button class="menu-button" id="menuButton" aria-label="Buka menu" aria-expanded="false"><span></span><span></span></button></header>`;
const footerHtml = `<footer><a class="brand footer-brand" href="/"><img class="brand-logo" src="/assets/adas-interior-logo.png" alt="Logo ADAS Interior"><span class="brand-text">ADAS <b>INTERIOR</b></span></a><div class="footer-column"><strong>Tagline</strong><p>Design · Plan · Build</p><strong>Hubungi</strong><a href="https://wa.me/${siteData.whatsapp}" target="_blank" rel="noopener noreferrer">WhatsApp ${siteData.whatsappDisplay}</a></div><div class="footer-addresses"><div><strong>Kantor Pusat (Bogor)</strong><p>${siteData.locations.bogor.address}</p></div><div><strong>Cabang (Purbalingga)</strong><p>${siteData.locations.purbalingga.address}</p></div></div><div class="footer-links"><a href="/tentang-kami">Tentang</a><a href="/proyek">Proyek</a><a href="/layanan">Layanan</a><a href="/mebel">Mebel</a><a href="/material">Material</a><a href="/kontak">Kontak</a></div><div class="footer-social"><a href="${siteData.facebook}" target="_blank" rel="noopener noreferrer" aria-label="Facebook ADAS Interior">Facebook</a><a href="${siteData.youtube}" target="_blank" rel="noopener noreferrer" aria-label="YouTube ADAS Interior">YouTube</a><a href="${siteData.instagram}" target="_blank" rel="noopener noreferrer" aria-label="Instagram @adasinterior">Instagram</a></div><div class="footer-areas"><strong>Area Layanan</strong><p>${siteData.serviceAreas.join(' · ')}</p></div><p class="footer-copy">© 2026 ADAS Interior</p></footer>`;

const escapeHtml = (value) => String(value).replace(/[&<>"']/g, (character) => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
})[character]);
const projectCardsHtml = projects.map((project) => `
  <article class="project-list-card">
    <a class="project-list-image-link" href="/proyek/${escapeHtml(project.slug)}" aria-label="Lihat detail ${escapeHtml(project.name)}">
      <img class="project-list-image" src="${escapeHtml(project.image)}" alt="${escapeHtml(project.alt)}" loading="lazy">
    </a>
    <div class="project-list-info">
      <span class="placeholder-label">CONTOH · ${escapeHtml(project.category)}</span>
      <h2><a href="/proyek/${escapeHtml(project.slug)}">${escapeHtml(project.name)}</a></h2>
      <p>Konsep visual · Lokasi: [ISI LOKASI]</p>
      <a class="text-link" href="/proyek/${escapeHtml(project.slug)}">Lihat detail <span>→</span></a>
    </div>
  </article>`).join('');

function renderProjectDetail(project) {
  const name = escapeHtml(project.name);
  const description = `Contoh konsep ${name} untuk inspirasi desain interior dan mebel ADAS Interior.`;
  const gallery = project.gallery || [{ image: project.image, alt: project.alt }];
  const galleryClass = gallery.length > 1 ? 'project-detail-gallery' : 'project-detail-gallery single';
  const galleryHtml = gallery.map((item) => `<img class="project-detail-image" src="${escapeHtml(item.image)}" alt="${escapeHtml(item.alt)}" loading="lazy">`).join('');
  return `<!DOCTYPE html><html lang="id"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${name} · Contoh Proyek ADAS Interior</title><meta name="description" content="${description}"><link rel="stylesheet" href="/styles.css"></head><body><header class="header" id="header" data-site-header></header><main><section class="page-hero"><p class="eyebrow"><span></span> CONTOH · ${escapeHtml(project.category)}</p><h1>${name}</h1><p>Visual inspirasi, bukan klaim proyek yang telah selesai.</p></section><section class="page-content project-detail-content"><div class="${galleryClass}">${galleryHtml}</div><div class="project-detail-caption"><span class="placeholder-label">CONTOH</span><p>${escapeHtml(project.name)} · Lokasi: [ISI LOKASI]</p><a class="button-dark" href="https://wa.me/${siteData.whatsapp}?text=${encodeURIComponent(`Halo ADAS Interior, saya ingin meminta desain serupa untuk konsep ${project.name}`)}" target="_blank" rel="noopener noreferrer">Minta Desain Serupa <span>↗</span></a></div></section></main><footer data-site-footer></footer><script src="/script.js"></script></body></html>`;
}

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
  '/desain-interior-bogor': 'desain-interior-bogor.html',
  '/mebel-custom-bekasi': 'mebel-custom-bekasi.html',
  '/desain-interior-purbalingga': 'desain-interior-purbalingga.html'
};

const detailPrefixes = ['proyek', 'mebel', 'blog'];
const mime = { '.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'application/javascript; charset=utf-8','.json':'application/json; charset=utf-8','.xml':'application/xml; charset=utf-8','.txt':'text/plain; charset=utf-8','.png':'image/png','.jpg':'image/jpeg','.jpeg':'image/jpeg','.svg':'image/svg+xml','.ico':'image/x-icon' };

http.createServer((req, res) => {
  const pathname = decodeURIComponent(req.url.split('?')[0].replace(/\/+$/, '') || '/');
  let file = routes[pathname];
  let projectDetail = null;

  if (!file) {
    const parts = pathname.split('/').filter(Boolean);
    if (parts.length === 2 && detailPrefixes.includes(parts[0])) {
      if (parts[0] === 'proyek') {
        projectDetail = projects.find((project) => project.slug === parts[1]) || null;
      }
      file = projectDetail ? 'proyek.html' : `${parts[0]}-${parts[1]}.html`;
    }
  }

  if (!file) {
    const assetPath = path.normalize(path.join(root, pathname));
    if (assetPath.startsWith(root) && fs.existsSync(assetPath) && fs.statSync(assetPath).isFile()) file = assetPath;
  }

  if (!file) {
    res.writeHead(404, { 'Content-Type':'text/html; charset=utf-8' });
    fs.createReadStream(path.join(root, '404.html')).pipe(res);
    return;
  }

  const absolute = path.isAbsolute(file) ? file : path.join(root, file);
  fs.readFile(absolute, (error, data) => {
    if (error) {
      res.writeHead(404, { 'Content-Type':'text/html; charset=utf-8' });
      fs.createReadStream(path.join(root, '404.html')).pipe(res);
      return;
    }
    let html = projectDetail ? Buffer.from(renderProjectDetail(projectDetail)) : data;
    if (path.extname(absolute).toLowerCase() === '.html') {
      const text = html.toString('utf8');
      const pathname = req.url.split('?')[0].replace(/\/+$/, '') || '/';
      let injectedHeader = headerHtml.replace(/<a href="([^\"]+)" data-nav="([^\"]+)">/g, (match, href, nav) => {
        const active = href === '/' ? pathname === '/' : pathname === href || pathname.startsWith(href + '/');
        return `<a${active ? ' class="active"' : ''} href="${href}" data-nav="${nav}">`;
      });
      if (pathname === '/') injectedHeader = injectedHeader.replace('class="header inner-header"', 'class="header"');
      let updated = text.replace('<header class="header" data-site-header></header>', injectedHeader).replace('<header class="header" id="header" data-site-header></header>', injectedHeader).replace('<footer data-site-footer></footer>', footerHtml);
      if (pathname === '/proyek') updated = updated.replace('<!-- PROJECTS -->', projectCardsHtml);
      if (!updated.includes('rel="icon"')) updated = updated.replace('<head>', '<head><link rel="icon" href="/assets/adas-interior-logo.png">');
      const schema = '<script type="application/ld+json">' + JSON.stringify({
        '@context':'https://schema.org','@type':'LocalBusiness','name':'ADAS Interior','telephone':'+6289663363038',
        'sameAs':[siteData.facebook,siteData.youtube,siteData.instagram],
        'department':[{
          '@type':'LocalBusiness','name':'Kantor Pusat Bogor ADAS Interior',
          'address':{'@type':'PostalAddress','streetAddress':'Tlajung Udik','addressLocality':'Gunung Putri, Bogor Regency','addressRegion':'West Java','addressCountry':'ID'}
        },{
          '@type':'LocalBusiness','name':'Cabang Purbalingga ADAS Interior',
          'address':{'@type':'PostalAddress','streetAddress':'Wirasana','addressLocality':'Purbalingga','addressRegion':'Central Java','postalCode':'53318','addressCountry':'ID'}
        }],
        'areaServed':siteData.serviceAreas
      }) + '</script>';
      if (!updated.includes('application/ld+json')) updated = updated.replace('</head>', schema + '</head>');
      const waButton = `<a class="whatsapp-float" href="https://wa.me/${siteData.whatsapp}?text=${encodeURIComponent('Halo ADAS Interior, saya ingin konsultasi layanan ADAS Interior')}" target="_blank" rel="noopener noreferrer" aria-label="Chat WhatsApp ADAS Interior">WA</a>`;
      updated = updated.replace('</body>', waButton + '</body>');
      html = Buffer.from(updated);
    }
    if (pathname === '/sitemap.xml') {
      const projectUrls = projects.map((project) => `<url><loc>https://adasinterior.com/proyek/${escapeHtml(project.slug)}</loc></url>`).join('');
      html = Buffer.from(html.toString('utf8').replace('</urlset>', `${projectUrls}</urlset>`));
    }
    res.writeHead(200, { 'Content-Type': mime[path.extname(absolute).toLowerCase()] || 'application/octet-stream' });
    res.end(html);
  });
}).listen(port, () => console.log(`ADAS Interior berjalan di http://localhost:${port}`));
