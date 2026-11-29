const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const vm = require('node:vm');
const { test } = require('node:test');
const { buildSite } = require('../scripts/build-static');

const root = path.resolve(__dirname, '..');

function listHtmlFiles(directory) {
  return fs.readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const file = path.join(directory, entry.name);
    if (entry.isDirectory()) return listHtmlFiles(file);
    return file.endsWith('.html') ? [file] : [];
  });
}

test('builds static multi-page routes with the GitHub Pages base path', () => {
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
    const project = read(path.join('proyek', 'kitchen-set-abu-countertop-hitam', 'index.html'));
    const materialData = read('material-library.json');
    const script = read('script.js');
    const sitemap = read('sitemap.xml');

    assert.equal(result.routes.length, 33);
    assert.match(home, /<base href="\/Adas-interior\/">/);
    assert.match(home, /href="styles\.css"/);
    assert.match(about, /href="\/Adas-interior\/styles\.css"/);
    assert.match(home, /class="active" href="\/Adas-interior\/"/);
    assert.match(about, /Inspired by Nature, Designed with Purpose/);
    assert.match(about, /class="page-hero with-banner" style="--banner-image: url\('\/Adas-interior\/assets\/projects\/bedroom-wardrobe-soft\.jpeg'\)"/);
    assert.match(services, /class="page-hero with-banner" style="--banner-image: url\('\/Adas-interior\/assets\/projects\/tim-adas-konsultasi\.jpeg'\)"/);
    assert.match(contact, /class="contact-hero with-banner"/);
    const bannerCases = [
      ['tentang-kami/index.html', 'bedroom-wardrobe-soft.jpeg'],
      ['layanan/index.html', 'tim-adas-konsultasi.jpeg'],
      ['proyek/index.html', 'kitchen-set-grey-wide.png'],
      ['mebel/index.html', 'wardrobe-dual-volume.jpeg'],
      ['material/index.html', 'kitchen-set-black-countertop-closeup.png'],
      ['rab-online/index.html', 'tim-adas-interior.jpeg'],
      ['blog/index.html', 'ruang-keluarga-hangat.png'],
      ['kontak/index.html', 'tim-adas-konsultasi.jpeg']
    ];
    for (const [file, image] of bannerCases) {
      assert.ok(read(file).includes(`--banner-image: url('/Adas-interior/assets/projects/${image}')`), `${file} has its local banner image`);
    }
    assert.match(about, /class="active" href="\/Adas-interior\/tentang-kami"/);
    assert.match(about, /class="whatsapp-float"/);
    assert.doesNotMatch(about, /data-site-header|data-site-footer/);
    assert.match(material, /fetch\('\/Adas-interior\/material-library\.json'\)/);
    assert.match(material, /materialBasePath/);
    assert.match(materialData, /"foto":\s*"\/assets\//);
    assert.doesNotMatch(materialData, /"foto":\s*"\/Adas-interior\/assets\//);
    assert.doesNotThrow(() => new vm.Script(script));
    const materialScript = [...material.matchAll(/<script>([\s\S]*?)<\/script>/g)][0]?.[1];
    assert.ok(materialScript);
    assert.doesNotThrow(() => new vm.Script(materialScript));
    assert.match(script, /window\.location\.pathname\.slice\(basePath\.length\)/);
    assert.equal((project.match(/class="project-detail-image"/g) || []).length, 4);
    assert.ok(fs.existsSync(path.join(outputDirectory, 'mebel-custom-bekasi', 'index.html')));
    assert.ok(fs.existsSync(path.join(outputDirectory, 'blog', 'ruangan-lembut-hunian-modern', 'index.html')));
    assert.ok(fs.existsSync(path.join(outputDirectory, 'proyek', 'juniper-suite', 'index.html')));
    assert.ok(fs.existsSync(path.join(outputDirectory, 'proyek', 'serene-residence', 'index.html')));
    assert.ok(fs.existsSync(path.join(outputDirectory, 'proyek', 'urban-apartment', 'index.html')));
    assert.match(sitemap, /https:\/\/solichan1982\.github\.io\/Adas-interior\/proyek\/kitchen-set-abu-countertop-hitam\//);
    assert.doesNotMatch(sitemap, /\/mebel\/custom-bekasi\//);
    assert.match(read('robots.txt'), /https:\/\/solichan1982\.github\.io\/Adas-interior\/sitemap\.xml/);

    for (const file of listHtmlFiles(outputDirectory)) {
      const html = fs.readFileSync(file, 'utf8');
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
  } finally {
    fs.rmSync(temporaryDirectory, { recursive: true, force: true });
  }
});
