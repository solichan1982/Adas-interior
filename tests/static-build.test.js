const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const vm = require('node:vm');
const { test } = require('node:test');
const { buildSite } = require('../scripts/build-static');
const { createRABCatalog } = require('../lib/rab-catalog');

const root = path.resolve(__dirname, '..');

function listHtmlFiles(directory) {
  return fs.readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const file = path.join(directory, entry.name);
    if (entry.isDirectory()) return listHtmlFiles(file);
    return file.endsWith('.html') ? [file] : [];
  });
}

test('builds root-relative pages for local preview', () => {
  const temporaryDirectory = fs.mkdtempSync(path.join(root, '.static-build-local-test-'));
  try {
    const result = buildSite({
      basePath: '',
      outputDir: path.join(temporaryDirectory, 'site')
    });
    const material = fs.readFileSync(path.join(result.outputDir, 'material', 'index.html'), 'utf8');
    const materialData = JSON.parse(fs.readFileSync(path.join(result.outputDir, 'material-library.json'), 'utf8'));

    assert.equal(result.basePath, '');
    assert.doesNotMatch(material, /<base href=/);
    assert.match(material, /href="\/styles\.css"/);
    assert.match(material, /fetch\('\/material-library\.json'\)/);
    assert.ok(fs.existsSync(path.join(result.outputDir, 'assets', 'projects', 'Matrial Taco', 'Essensial HPL', 'Pattern', 'TH 612 BR.jpg')));
    assert.ok(materialData.some((item) => item.foto === '/assets/projects/Matrial Taco/Essensial HPL/Pattern/TH 612 BR.jpg'));
    const tacoItems = materialData.filter((item) => item.merek === 'TACO' && item.foto?.startsWith('/assets/projects/Matrial Taco/'));
    assert.equal(tacoItems.length, 287);
    assert.ok(tacoItems.every((item) => fs.existsSync(path.join(result.outputDir, decodeURIComponent(item.foto.slice(1))))), 'all TACO catalog images are copied with their source folder paths');
  } finally {
    fs.rmSync(temporaryDirectory, { recursive: true, force: true });
  }
});

test('builds static multi-page routes with the GitHub Pages base path', async () => {
  const temporaryDirectory = fs.mkdtempSync(path.join(root, '.static-build-test-'));
  const outputDirectory = path.join(temporaryDirectory, 'site');
  try {
    const result = buildSite({
      basePath: '/Adas-interior',
      siteUrl: 'https://solichan1982.github.io/Adas-interior',
      outputDir: outputDirectory
    });
    const read = (file) => fs.readFileSync(path.join(outputDirectory, file), 'utf8');
    const home = read('index.html');
    const about = read(path.join('tentang-kami', 'index.html'));
    const material = read(path.join('material', 'index.html'));
    const services = read(path.join('layanan', 'index.html'));
    const contact = read(path.join('kontak', 'index.html'));
    const partnership = read(path.join('partnership', 'index.html'));
    const mebel = read(path.join('mebel', 'index.html'));
    const studentChair = read(path.join('mebel', 'student-chair', 'index.html'));
    const booking = read(path.join('booking-survey', 'index.html'));
    const blog = read(path.join('blog', 'index.html'));
    const blogArticle = read(path.join('blog', 'memilih-material-tahan-lama', 'index.html'));
    const product = read(path.join('mebel', 'kitchen-set', 'index.html'));
    const rab = read(path.join('rab-online', 'index.html'));
    const project = read(path.join('proyek', 'kitchen-set-abu-countertop-hitam', 'index.html'));
    const materialData = read('material-library.json');
    const materialItems = JSON.parse(materialData);
    const officialReferences = materialItems.filter((item) => item.referensi);
    const script = read('script.js');
    const sitemap = read('sitemap.xml');
    const siteData = JSON.parse(read('site-data.json'));

    assert.equal(result.routes.length, 50);
    assert.equal(siteData.domain, null);
    assert.equal(siteData.email, null);
    assert.equal(siteData.officeHours, null);
    assert.match(home, /<base href="\/Adas-interior\/">/);
    assert.match(home, /href="styles\.css"/);
    assert.match(home, /<title>ADAS INTERIOR \| DESAIN, RENOVASI &amp; BANGUN RUMAH<\/title>/);
    assert.match(home, /Ruang Impian Anda,<br><em>Kami Rencanakan<\/em><br>dan Wujudkan\./);
    assert.match(home, /name="twitter:title" content="ADAS INTERIOR \| DESAIN, RENOVASI &amp; BANGUN RUMAH"/);
    assert.match(home, /property="og:description" content="Layanan desain rumah, arsitektur, pembangunan dari nol, renovasi, desain interior, dan furnitur custom untuk hunian, kantor, serta bangunan komersial\."/);
    const serviceSchemaJson = home.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)?.[1]?.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)?.[1];
    assert.ok(serviceSchemaJson);
    assert.equal(JSON.parse(serviceSchemaJson)['@type'], 'Service');
    assert.match(home, /Ruang Impian Anda,/);
    assert.match(home, /class="whatsapp-float"[^>]*aria-label="Hubungi ADAS Interior melalui WhatsApp"><svg[^>]*viewBox="0 0 24 24"/);
    assert.doesNotMatch(home, /class="whatsapp-float"[^>]*>WA<\/a>/);
    assert.match(about, /href="\/Adas-interior\/styles\.css"/);
    assert.match(home, /class="active" href="\/Adas-interior\/"/);
    assert.match(about, /Inspired by Nature, Designed with Purpose/);
    assert.match(about, /Character · Karakter/);
    assert.match(about, /class="page-hero with-banner video-banner" style="--banner-image: url\('\/Adas-interior\/assets\/projects\/bedroom-wardrobe-soft\.jpeg'\)"/);
    assert.match(about, /src="\/Adas-interior\/assets\/videos\/desi\.mp4"/);
    assert.ok(fs.existsSync(path.join(outputDirectory, 'assets', 'videos', 'desi.mp4')));
    assert.match(services, /class="page-hero with-banner video-banner" style="--banner-image: url\('\/Adas-interior\/assets\/projects\/tim-adas-konsultasi\.jpeg'\)"/);
    assert.match(services, /<video class="banner-video" autoplay muted loop playsinline preload="metadata"/);
    assert.match(services, /src="\/Adas-interior\/assets\/videos\/layanan-banner\.mp4"/);
    assert.ok(fs.existsSync(path.join(outputDirectory, 'assets', 'videos', 'layanan-banner.mp4')));
    assert.match(booking, /class="page-hero with-banner video-banner"/);
    assert.match(booking, /src="\/Adas-interior\/assets\/videos\/booking-banner\.mp4"/);
    assert.match(script, /querySelectorAll\('\[data-banner-video-open\]'\)/);
    assert.match(booking, /<title>Booking Konsultasi &amp; Survei Interior \| ADAS Interior<\/title>/);
    assert.ok(fs.existsSync(path.join(outputDirectory, 'assets', 'videos', 'booking-banner.mp4')));
    assert.equal((home.match(/class="social-link social-link--(?:facebook|youtube|instagram)"/g) || []).length, 3);
    assert.match(home, /aria-label="Facebook ADAS Interior"/);
    assert.match(home, /aria-label="YouTube ADAS Interior"/);
    assert.match(home, /aria-label="Instagram @adasinterior"/);
    assert.doesNotMatch(home, /\/Adas-interior\/>/);
    assert.match(contact, /class="contact-hero with-banner"/);
    assert.match(partnership, /class="active" href="\/Adas-interior\/partnership"/);
    assert.match(booking, /class="active" href="\/Adas-interior\/booking-survey"/);
    assert.match(read(path.join('desain-interior-bogor', 'index.html')), /class="active" href="\/Adas-interior\/layanan"/);
    assert.match(read(path.join('desain-interior-purbalingga', 'index.html')), /class="active" href="\/Adas-interior\/layanan"/);
    assert.match(read(path.join('mebel-custom-bekasi', 'index.html')), /class="active" href="\/Adas-interior\/mebel"/);
    assert.match(partnership, /Formulir Pengajuan Kerja Sama/);
    assert.equal((partnership.match(/class="partnership-card"/g) || []).length, 6);
    assert.match(partnership, /class="partnership-steps"/);
    assert.match(partnership, /Formulir ini menyiapkan draf pesan di WhatsApp/);
    assert.equal((blog.match(/class="journal-card"/g) || []).length, 6);
    assert.match(blog, /VISUAL INSPIRASI/);
    assert.match(blogArticle, /class="page-content journal-article"/);
    assert.match(blogArticle, /Periksa spesifikasi dan perawatan/);
    const stylesheet = read('styles.css');
    assert.match(stylesheet, /\.partnership-grid/);
    assert.match(stylesheet, /\.journal-grid/);
    assert.match(stylesheet, /\.material-reference-label/);
    assert.match(stylesheet, /\.external-product-reference/);
    assert.match(stylesheet, /\.project-card\.project-large/);
    assert.match(product, /Kitchen Set/);
    assert.match(product, /Visual inspirasi, bukan foto produk/);
    assert.equal((mebel.match(/data-product-group=/g) || []).length, 25);
    assert.equal((mebel.match(/class="page-card inspiration-card"/g) || []).length, 9);
    assert.equal((mebel.match(/data-product-group="residential"/g) || []).length, 10);
    assert.equal((mebel.match(/data-product-group="office"/g) || []).length, 10);
    assert.equal((mebel.match(/data-product-group="school"/g) || []).length, 5);
    assert.equal((mebel.match(/Foto produk belum tersedia/g) || []).length, 1);
    for (const image of ['school-classroom-desks.jpeg', 'school-student-desk.jpg', 'school-teacher-desk.png', 'school-library-furniture.png', 'school-laboratory-furniture.png']) {
      assert.ok(mebel.includes(`/Adas-interior/assets/projects/${image}`), `${image} is rendered on the school furniture page`);
      assert.ok(fs.existsSync(path.join(outputDirectory, 'assets', 'projects', image)), `${image} is copied to the static build`);
    }
    const inspirationImages = [
      'inspiration-home-blue-sofa.jpg',
      'inspiration-home-lounge-set.jpg',
      'inspiration-home-accent-chair.jpg',
      'inspiration-home-loveseat.jpg',
      'inspiration-office-open-plan.png',
      'inspiration-office-workstation-divider.png',
      'inspiration-office-desk.jpg',
      'inspiration-office-reception.png',
      'inspiration-office-meeting-room.png'
    ];
    for (const image of inspirationImages) {
      assert.ok(mebel.includes(`/Adas-interior/assets/projects/${image}`), `${image} is rendered on the furniture page`);
      assert.ok(fs.existsSync(path.join(outputDirectory, 'assets', 'projects', image)), `${image} is copied to the static build`);
    }
    assert.match(mebel, /https:\/\/siplah\.tokoladang\.co\.id\/produk\/kursi-siswa\.7687874/);
    assert.match(studentChair, /Referensi pihak ketiga dari SIPLah Toko Ladang/);
    assert.match(studentChair, /https:\/\/siplah\.tokoladang\.co\.id\/produk\/kursi-siswa\.7687874/);
    assert.match(rab, /Pilih uraian pekerjaan AHSP/);
    assert.match(rab, /Asisten AI RAB/);
    assert.match(rab, /Hitung dengan AI/);
    assert.match(rab, /Periksa RAB dengan AI/);
    assert.match(rab, /Terapkan ke RAB/);
    assert.match(rab, /id="rabAiFiles" type="file"/);
    assert.match(rab, /Lampirkan file\/foto/);
    assert.match(rab, /id="rabAiSend"/);
    assert.match(rab, /id="rabAiChatLog"/);
    assert.doesNotMatch(rab, /<textarea id="rabAiChatInput"[^>]*disabled/);
    assert.doesNotMatch(rab, /<button class="button-outline" type="button" id="rabAiAttach" disabled/);
    assert.doesNotMatch(rab, /<button class="button-dark" type="button" id="rabAiSend" disabled/);
    const rabClient = fs.readFileSync(path.join(outputDirectory, 'rab-online.js'), 'utf8');
    assert.match(rabClient, /Harga dasar dapat diubah/);
    assert.match(rabClient, /ANTHROPIC_MODEL = 'claude-sonnet-5'/);
    assert.match(rabClient, /anthropic-dangerous-direct-browser-access/);
    assert.match(rabClient, /function snapshotCurrentLines/);
    assert.match(rabClient, /function sendAIChatMessage/);
    assert.match(rabClient, /application\/pdf/);
    assert.match(rabClient, /type: 'document'/);
    assert.match(rab, /data-charge="taxRate"/);
    assert.match(rab, /Web Share/);
    assert.ok(fs.existsSync(path.join(outputDirectory, 'rab-estimator.js')));
    assert.ok(fs.existsSync(path.join(outputDirectory, 'rab-online.js')));
    assert.ok(fs.existsSync(path.join(outputDirectory, 'vendor', 'jspdf.umd.min.js')));
    const rabCatalog = JSON.parse(fs.readFileSync(path.join(outputDirectory, 'data', 'rab-catalog.json'), 'utf8'));
    assert.equal(rabCatalog.jobs.length, 115);
    assert.equal(rabCatalog.categories.length, 10);
    assert.equal(rabCatalog.jobs.reduce((sum, job) => sum + job.components.length, 0), createRABCatalog(
      JSON.parse(fs.readFileSync(path.join(root, 'data', 'ahsp.json'), 'utf8')),
      JSON.parse(fs.readFileSync(path.join(root, 'data', 'harga-dasar.json'), 'utf8'))
    ).jobs.reduce((sum, job) => sum + job.components.length, 0));
    assert.match(rab, /\/Adas-interior\/vendor\/jspdf\.umd\.min\.js/);
    assert.equal((services.match(/<article class="page-card"><h2>\d{2}\./g) || []).length, 9);
    assert.equal((services.match(/Minta penawaran/g) || []).length, 9);
    assert.match(mebel, /id="quote-request"/);
    assert.match(about, /estimasi biaya\. HitungRAB membantu menyusun estimasi dari katalog AHSP/);
    assert.doesNotMatch(about, /masih dalam pengembangan/);
    assert.doesNotMatch(project, /\[ISI LOKASI\]/);
    assert.match(project, /DESIGN VISUALIZATION/);
    assert.match(project, /Lokasi tidak dicantumkan/);
    assert.match(home, /href="\/Adas-interior\/mebel\/kitchen-set"/);
    assert.match(home, /<link rel="canonical" href="https:\/\/solichan1982\.github\.io\/Adas-interior\/">/);
    assert.match(partnership, /property="og:title" content="Kemitraan &amp; Pengadaan Furniture \| ADAS Interior"/);
    assert.match(partnership, /name="twitter:description"/);
    assert.match(about, /"@type":"Organization","name":"ADAS Interior","url":"https:\/\/solichan1982\.github\.io\/Adas-interior\//);
    assert.match(about, /"telephone":"\+6289663363038"/);
    const schemaJson = about.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)?.[1];
    assert.ok(schemaJson);
    const schema = JSON.parse(schemaJson);
    assert.equal(schema['@type'], 'Organization');
    assert.deepEqual(schema.contactPoint.map((contact) => [contact.name, contact.telephone]), [
      ['Admin Desi', '+6289663363038'],
      ['Admin Anisa', '+6283194730465']
    ]);
    const contactPage = read(path.join('kontak', 'index.html'));
    assert.match(contactPage, /Admin Desi.*089663363038/);
    assert.match(contactPage, /Admin Anisa.*\+62 831-9473-0465/);
    assert.match(contactPage, /wa\.me\/6283194730465/);
    assert.deepEqual(schema.department.map((branch) => branch['@type']), ['LocalBusiness', 'LocalBusiness']);
    assert.doesNotMatch(home, /12\+|EST\. 2013|hello@adasinterior\.com|Testimoni/);
    const bannerCases = [
      ['tentang-kami/index.html', 'bedroom-wardrobe-soft.jpeg'],
      ['layanan/index.html', 'tim-adas-konsultasi.jpeg'],
      ['proyek/index.html', 'kitchen-set-grey-wide.png'],
      ['mebel/index.html', 'wardrobe-dual-volume.jpeg'],
      ['material/index.html', 'kitchen-set-black-countertop-closeup.png'],
      ['rab-online/index.html', 'tim-adas-interior.jpeg'],
      ['blog/index.html', 'ruang-keluarga-hangat.png'],
      ['kontak/index.html', 'tim-adas-konsultasi.jpeg'],
      ['desain-interior-bogor/index.html', 'ruang-keluarga-hangat.png'],
      ['mebel-custom-bekasi/index.html', 'kitchen-set-grey-wide.png'],
      ['desain-interior-purbalingga/index.html', 'bedroom-wardrobe-soft.jpeg'],
      ['blog/ruangan-lembut-hunian-modern/index.html', 'ruang-keluarga-hangat.png'],
      ['blog/memilih-material-tahan-lama/index.html', 'kitchen-set-counter-worktop-view.png'],
      ['blog/tata-ruang-yang-nyaman/index.html', 'ruang-keluarga-dapur-terbuka.png']
    ];
    for (const [file, image] of bannerCases) {
      assert.ok(read(file).includes(`--banner-image: url('/Adas-interior/assets/projects/${image}')`), `${file} has its local banner image`);
    }
    assert.match(about, /class="active" href="\/Adas-interior\/tentang-kami"/);
    assert.match(about, /class="whatsapp-float"/);
    assert.doesNotMatch(about, /data-site-header|data-site-footer/);
    assert.match(material, /fetch\('\/Adas-interior\/material-library\.json'\)/);
    assert.match(material, /materialBasePath/);
    assert.match(material, /new URL\(baseHref, window\.location\.origin\)/);
    assert.match(material, /material-folder-label/);
    assert.match(material, /<title>Material Interior: HPL, Plywood, Hardware &amp; Elektronik \| ADAS Interior<\/title>/);
    assert.match(material, /data-category="Plywood"/);
    assert.match(material, /belum dikonfirmasi sebagai merek yang digunakan ADAS Interior/);
    assert.match(material, /Marble &amp; Natural Stone/);
    assert.doesNotMatch(material, /property="og:title" content="Material Interior: HPL, Plywood, Hardware &amp;amp; Elektronik/);
    assert.equal(officialReferences.length, 10);
    assert.deepEqual([...new Set(officialReferences.map((item) => item.kategori))].sort(), ['Elektronik', 'HPL', 'Hardware', 'Plywood']);
    assert.ok(officialReferences.every((item) => item.sumber.startsWith('https://') && (!item.foto || item.foto.startsWith('/assets/material-references/'))));
    for (const item of officialReferences) {
      if (item.foto) {
        assert.ok(fs.existsSync(path.join(outputDirectory, decodeURIComponent(item.foto.slice(1)))), `${item.foto} is copied to the static build`);
      }
    }
    assert.ok(officialReferences.some((item) => item.merek === 'HOMEGA' && item.kode === 'HZ 111 HD'));
    assert.ok(officialReferences.some((item) => item.merek === 'Philips Hue' && item.kode === '8721103087836'));
    assert.ok(officialReferences.some((item) => item.merek === 'MODENA' && item.kode === 'BO 1662 BABK'));
    assert.ok(officialReferences.some((item) => item.merek === 'MODENA' && item.kode === 'MO 2305'));
    assert.match(materialData, /"foto":\s*"\/assets\//);
    assert.doesNotMatch(materialData, /"foto":\s*"\/Adas-interior\/assets\//);
    assert.doesNotThrow(() => new vm.Script(script));
    const materialScript = [...material.matchAll(/<script>([\s\S]*?)<\/script>/g)][0]?.[1];
    assert.ok(materialScript);
    assert.doesNotThrow(() => new vm.Script(materialScript));
    const materialGrid = { innerHTML: '' };
    const searchInput = {
      value: '',
      addEventListener(event, handler) {
        if (event === 'input') this.input = handler;
      }
    };
    const categories = ['Semua', 'Plywood'].map((value) => {
      const button = {
        dataset: { category: value },
        classList: { add() {}, remove() {} },
        addEventListener(event, handler) {
          if (event === 'click') this.click = handler;
        }
      };
      return button;
    });
    const materialDocument = {
      body: { dataset: { whatsapp: '6289663363038' } },
      querySelector(selector) {
        if (selector === '#materialGrid') return materialGrid;
        if (selector === '#materialSearch') return searchInput;
        if (selector === 'base') return { href: 'https://adas.test/Adas-interior/' };
        return null;
      },
      querySelectorAll() {
        return categories;
      }
    };
    vm.runInNewContext(materialScript, {
      document: materialDocument,
      encodeURIComponent,
      fetch: () => Promise.resolve({
        json: () => Promise.resolve([
          { nama: 'Sample plywood', kategori: 'Plywood', merek: 'KTI', foto: 'https://www.kti.co.id/sample.jpg', sumber: 'https://www.kti.co.id/en/plywood/' },
          { nama: 'Sample HPL', kategori: 'HPL', merek: 'TACO', foto: '/assets/sample.jpg', source: { asset: '/assets/projects/Matrial Taco/Essensial HPL/Pattern/sample.jpg' } },
          { nama: 'Sample root TACO', kategori: 'HPL', merek: 'TACO', foto: '/assets/root-sample.jpg', source: { asset: '/assets/projects/Matrial Taco/TV 5524 SPC - Cocoa Oak.jpg' } },
          { nama: 'Sample strip light', kategori: 'Elektronik', merek: 'Philips Hue', foto: null, referensi: true, sumber: 'https://www.philips-hue.com/en-gb/products/smart-light-strips', sumber_nama: 'Situs resmi Philips Hue' }
        ])
      }),
      URL,
      window: { location: { origin: 'https://adas.test' } }
    });
    await new Promise((resolve) => setImmediate(resolve));
    assert.match(materialGrid.innerHTML, /src="https:\/\/www\.kti\.co\.id\/sample\.jpg"/);
    assert.match(materialGrid.innerHTML, /href="https:\/\/www\.kti\.co\.id\/en\/plywood\/"/);
    assert.match(materialGrid.innerHTML, /src="\/Adas-interior\/assets\/sample\.jpg"/);
    assert.match(materialGrid.innerHTML, /Folder katalog: Essensial HPL \/ Pattern/);
    assert.match(materialGrid.innerHTML, /Folder katalog: Katalog utama/);
    assert.match(materialGrid.innerHTML, /Sample strip light/);
    assert.match(materialGrid.innerHTML, /href="https:\/\/www\.philips-hue\.com\/en-gb\/products\/smart-light-strips"/);
    categories.find((button) => button.dataset.category === 'Plywood').click();
    assert.match(materialGrid.innerHTML, /Sample plywood/);
    assert.doesNotMatch(materialGrid.innerHTML, /Sample HPL/);
    categories.find((button) => button.dataset.category === 'Semua').click();
    searchInput.value = 'Essensial HPL';
    searchInput.input();
    assert.match(materialGrid.innerHTML, /Sample HPL/);
    assert.doesNotMatch(materialGrid.innerHTML, /Sample plywood/);
    assert.match(script, /window\.location\.pathname\.slice\(basePath\.length\)/);
    assert.equal((project.match(/class="project-detail-image"/g) || []).length, 4);
    assert.ok(fs.existsSync(path.join(outputDirectory, 'mebel-custom-bekasi', 'index.html')));
    assert.ok(fs.existsSync(path.join(outputDirectory, 'blog', 'ruangan-lembut-hunian-modern', 'index.html')));
    assert.ok(fs.existsSync(path.join(outputDirectory, 'partnership', 'index.html')));
    assert.ok(fs.existsSync(path.join(outputDirectory, 'mebel', 'student-desk', 'index.html')));
    assert.ok(fs.existsSync(path.join(outputDirectory, 'mebel', 'library-furniture', 'index.html')));
    assert.ok(!fs.existsSync(path.join(outputDirectory, 'mebel', 'arc-lounge-chair', 'index.html')));
    assert.ok(fs.existsSync(path.join(outputDirectory, 'proyek', 'juniper-suite', 'index.html')));
    assert.ok(fs.existsSync(path.join(outputDirectory, 'proyek', 'serene-residence', 'index.html')));
    assert.ok(fs.existsSync(path.join(outputDirectory, 'proyek', 'urban-apartment', 'index.html')));
    assert.match(sitemap, /https:\/\/solichan1982\.github\.io\/Adas-interior\/proyek\/kitchen-set-abu-countertop-hitam\//);
    assert.match(sitemap, /https:\/\/solichan1982\.github\.io\/Adas-interior\/partnership\//);
    assert.match(sitemap, /https:\/\/solichan1982\.github\.io\/Adas-interior\/mebel\/student-desk\//);
    assert.doesNotMatch(sitemap, /\/mebel\/custom-bekasi\//);
    assert.match(read('robots.txt'), /https:\/\/solichan1982\.github\.io\/Adas-interior\/sitemap\.xml/);

    for (const file of listHtmlFiles(outputDirectory)) {
      const html = fs.readFileSync(file, 'utf8');
      assert.match(html, /<title>[^<]+<\/title>/, `${path.relative(outputDirectory, file)} has a title`);
      assert.match(html, /<meta name="description" content="[^"]+"/, `${path.relative(outputDirectory, file)} has a description`);
      assert.match(html, /<h1\b/, `${path.relative(outputDirectory, file)} has an H1`);
      assert.match(html, /<link rel="canonical" href="https:\/\/solichan1982\.github\.io\/Adas-interior\//, `${path.relative(outputDirectory, file)} has a canonical URL`);
      assert.match(html, /property="og:title"/, `${path.relative(outputDirectory, file)} has an Open Graph title`);
      for (const [, target] of html.matchAll(/(?:href|src)="([^"]+)"/g)) {
        const pagePath = target.split(/[?#]/, 1)[0];
        if (!pagePath.startsWith('/Adas-interior/')) continue;
        const relative = decodeURIComponent(pagePath.slice('/Adas-interior/'.length));
        const targetFile = path.extname(relative)
          ? path.join(outputDirectory, relative)
          : path.join(outputDirectory, relative, 'index.html');
        assert.ok(fs.existsSync(targetFile), `${path.relative(outputDirectory, file)} references missing ${target}`);
      }
    }
    const routeTitles = new Set();
    const routeHeadings = new Set();
    for (const route of result.routes) {
      const file = route === '/' ? 'index.html' : path.join(route.slice(1), 'index.html');
      const html = read(file);
      const title = html.match(/<title>([\s\S]*?)<\/title>/i)?.[1];
      const heading = html.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/i)?.[1]?.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
      assert.ok(title && heading, `${route} has SEO title and H1`);
      assert.ok(!routeTitles.has(title), `Duplicate title on ${route}`);
      assert.ok(!routeHeadings.has(heading), `Duplicate H1 on ${route}`);
      routeTitles.add(title);
      routeHeadings.add(heading);
    }
  } finally {
    fs.rmSync(temporaryDirectory, { recursive: true, force: true });
  }
});
