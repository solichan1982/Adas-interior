const fs = require('fs');
const path = require('path');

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
  '/desain-interior-bogor': 'desain-interior-bogor.html',
  '/mebel-custom-bekasi': 'mebel-custom-bekasi.html',
  '/desain-interior-purbalingga': 'desain-interior-purbalingga.html'
};
const navigation = [
  ['/', 'Beranda'],
  ['/tentang-kami', 'Tentang'],
  ['/layanan', 'Layanan'],
  ['/proyek', 'Proyek'],
  ['/mebel', 'Mebel'],
  ['/material', 'Material'],
  ['/rab-online', 'RAB'],
  ['/blog', 'Blog'],
  ['/kontak', 'Kontak']
];
const bannerImages = {
  '/tentang-kami': { selector: 'page-hero', image: '/assets/projects/bedroom-wardrobe-soft.jpeg' },
  '/layanan': { selector: 'page-hero', image: '/assets/projects/tim-adas-konsultasi.jpeg' },
  '/proyek': { selector: 'page-hero', image: '/assets/projects/kitchen-set-grey-wide.png' },
  '/mebel': { selector: 'page-hero', image: '/assets/projects/wardrobe-dual-volume.jpeg' },
  '/material': { selector: 'page-hero', image: '/assets/projects/kitchen-set-black-countertop-closeup.png' },
  '/rab-online': { selector: 'page-hero', image: '/assets/projects/tim-adas-interior.jpeg' },
  '/blog': { selector: 'page-hero', image: '/assets/projects/ruang-keluarga-hangat.png' },
  '/kontak': { selector: 'contact-hero', image: '/assets/projects/tim-adas-konsultasi.jpeg' }
};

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
  return source.replace(/(["'=])\/(?!\/)/g, `$1${basePath}/`);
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
  const links = navigation.map(([href, label]) => {
    const active = href === '/' ? sitePath === '/' : sitePath === href || sitePath.startsWith(`${href}/`);
    return `<a${active ? ' class="active"' : ''} href="${href}" data-nav="${href}">${label}</a>`;
  }).join('');
  const headerClass = sitePath === '/' ? 'header' : 'header inner-header';
  return `<header class="${headerClass}" id="header"><a class="brand" href="/" aria-label="ADAS Interior beranda"><img class="brand-logo" src="/assets/adas-interior-logo.png" alt="Logo ADAS Interior"><span class="brand-text">ADAS <b>INTERIOR</b></span></a><nav class="nav" id="nav" aria-label="Navigasi utama">${links}</nav><a class="header-cta" href="/booking-survey">Mulai Proyek <span>↗</span></a><button class="menu-button" id="menuButton" aria-label="Buka menu" aria-expanded="false"><span></span><span></span></button></header>`;
}

function createFooter(siteData) {
  return `<footer><a class="brand footer-brand" href="/"><img class="brand-logo" src="/assets/adas-interior-logo.png" alt="Logo ADAS Interior"><span class="brand-text">ADAS <b>INTERIOR</b></span></a><div class="footer-column"><strong>Tagline</strong><p>Design · Plan · Build</p><strong>Hubungi</strong><a href="https://wa.me/${siteData.whatsapp}" target="_blank" rel="noopener noreferrer">WhatsApp ${siteData.whatsappDisplay}</a></div><div class="footer-addresses"><div><strong>Kantor Pusat (Bogor)</strong><p>${siteData.locations.bogor.address}</p></div><div><strong>Cabang (Purbalingga)</strong><p>${siteData.locations.purbalingga.address}</p></div></div><div class="footer-links"><a href="/tentang-kami">Tentang</a><a href="/proyek">Proyek</a><a href="/layanan">Layanan</a><a href="/mebel">Mebel</a><a href="/material">Material</a><a href="/kontak">Kontak</a></div><div class="footer-social"><a href="${siteData.facebook}" target="_blank" rel="noopener noreferrer" aria-label="Facebook ADAS Interior">Facebook</a><a href="${siteData.youtube}" target="_blank" rel="noopener noreferrer" aria-label="YouTube ADAS Interior">YouTube</a><a href="${siteData.instagram}" target="_blank" rel="noopener noreferrer" aria-label="Instagram @adasinterior">Instagram</a></div><div class="footer-areas"><strong>Area Layanan</strong><p>${siteData.serviceAreas.join(' · ')}</p></div><p class="footer-copy">© 2026 ADAS Interior</p></footer>`;
}

function createProjectCards(projects) {
  return projects.map((project) => `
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
}

function createProjectDetail(project, siteData) {
  const name = escapeHtml(project.name);
  const description = `Contoh konsep ${name} untuk inspirasi desain interior dan mebel ADAS Interior.`;
  const gallery = project.gallery || [{ image: project.image, alt: project.alt }];
  const galleryClass = gallery.length > 1 ? 'project-detail-gallery' : 'project-detail-gallery single';
  const galleryHtml = gallery.map((item) => `<img class="project-detail-image" src="${escapeHtml(item.image)}" alt="${escapeHtml(item.alt)}" loading="lazy">`).join('');
  return `<!DOCTYPE html><html lang="id"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${name} · Contoh Proyek ADAS Interior</title><meta name="description" content="${description}"><link rel="stylesheet" href="/styles.css"></head><body><header class="header" id="header" data-site-header></header><main><section class="page-hero"><p class="eyebrow"><span></span> CONTOH · ${escapeHtml(project.category)}</p><h1>${name}</h1><p>Visual inspirasi, bukan klaim proyek yang telah selesai.</p></section><section class="page-content project-detail-content"><div class="${galleryClass}">${galleryHtml}</div><div class="project-detail-caption"><span class="placeholder-label">CONTOH</span><p>${escapeHtml(project.name)} · Lokasi: [ISI LOKASI]</p><a class="button-dark" href="https://wa.me/${siteData.whatsapp}?text=${encodeURIComponent(`Halo ADAS Interior, saya ingin meminta desain serupa untuk konsep ${project.name}`)}" target="_blank" rel="noopener noreferrer">Minta Desain Serupa <span>↗</span></a></div></section></main><footer data-site-footer></footer><script src="/script.js"></script></body></html>`;
}

function createBusinessSchema(siteData) {
  return '<script type="application/ld+json">' + JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'LocalBusiness',
    'name': 'ADAS Interior',
    'telephone': '+6289663363038',
    'sameAs': [siteData.facebook, siteData.youtube, siteData.instagram],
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
    }],
    'areaServed': siteData.serviceAreas
  }) + '</script>';
}

function renderHtml(html, sitePath, siteData, projects, basePath) {
  const header = createHeader(sitePath);
  let updated = html
    .replace(/<header\b[^>]*data-site-header[^>]*><\/header>/, header)
    .replace('<footer data-site-footer></footer>', createFooter(siteData));

  if (sitePath === '/proyek') updated = updated.replace('<!-- PROJECTS -->', createProjectCards(projects));
  if (!updated.includes('rel="icon"')) {
    updated = updated.replace('<head>', '<head><link rel="icon" href="/assets/adas-interior-logo.png">');
  }
  if (!updated.includes('application/ld+json')) {
    updated = updated.replace('</head>', `${createBusinessSchema(siteData)}</head>`);
  }
  const whatsappButton = `<a class="whatsapp-float" href="https://wa.me/${siteData.whatsapp}?text=${encodeURIComponent('Halo ADAS Interior, saya ingin konsultasi layanan ADAS Interior')}" target="_blank" rel="noopener noreferrer" aria-label="Chat WhatsApp ADAS Interior">WA</a>`;
  updated = updated.replace('</body>', `${whatsappButton}</body>`);

  const banner = bannerImages[sitePath];
  if (banner) {
    const sectionStart = `<section class="${banner.selector}"`;
    if (!updated.includes(sectionStart)) throw new Error(`Banner section not found for ${sitePath}`);
    updated = updated.replace(
      sectionStart,
      `<section class="${banner.selector} with-banner" style="--banner-image: url('${banner.image}')"`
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
    for (const file of pageFiles) {
      if (file === '404.html') continue;
      const detail = /^(blog|mebel|proyek)-(.+)\.html$/.exec(file);
      const route = detail ? `/${detail[1]}/${detail[2]}` : `/${path.basename(file, '.html')}`;
      routeFolders.add(route.slice(1).split('/')[0]);
    }
    for (const folder of routeFolders) {
      fs.rmSync(path.join(root, folder), { recursive: true, force: true });
    }
  } else {
    fs.rmSync(outputDir, { recursive: true, force: true });
  }
  fs.mkdirSync(outputDir, { recursive: true });

  for (const file of ['styles.css', 'material-catalog.css', 'script.js']) {
    const source = fs.readFileSync(path.join(sourceDirectory, file), 'utf8');
    const type = file.endsWith('.css') ? 'css' : 'js';
    const output = prefixRootPaths(source, basePath, type);
    fs.writeFileSync(path.join(outputDir, file), output);
  }
  if (outputDir !== root) {
    const siteDataSource = fs.readFileSync(path.join(root, 'site-data.json'), 'utf8');
    const siteDataOutput = prefixRootPaths(siteDataSource, basePath, 'json');
    fs.writeFileSync(path.join(outputDir, 'site-data.json'), siteDataOutput);
    fs.copyFileSync(path.join(root, 'material-library.json'), path.join(outputDir, 'material-library.json'));
  }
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
    const html = renderHtml(source, sitePath, siteData, projects, basePath);
    fs.writeFileSync(path.join(outputDir, file), html);
    const hasGeneratedProjectDetail = detail && detail[1] === 'proyek' && projects.some((project) => project.slug === detail[2]);
    if (file !== '404.html' && (routeByFile.has(file) || (detail && !hasGeneratedProjectDetail))) {
      writeRoute(outputDir, sitePath, html);
    }
  }

  for (const project of projects) {
    const sitePath = `/proyek/${project.slug}`;
    const html = renderHtml(createProjectDetail(project, siteData), sitePath, siteData, projects, basePath);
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

if (require.main === module) buildSite();

module.exports = { buildSite };
