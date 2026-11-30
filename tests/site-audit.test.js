const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { test } = require('node:test');
const { buildSite } = require('../scripts/build-static');

function listHtmlFiles(directory) {
  return fs.readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const file = path.join(directory, entry.name);
    return entry.isDirectory() ? listHtmlFiles(file) : file.endsWith('.html') ? [file] : [];
  });
}

test('audits generated pages, local links, images, and project labels', () => {
  const temporaryDirectory = fs.mkdtempSync(path.join(rootDirectory(), '.site-audit-'));
  const outputDirectory = path.join(temporaryDirectory, 'site');
  const basePath = '/Adas-interior';
  try {
    const result = buildSite({
      basePath,
      siteUrl: 'https://solichan1982.github.io/Adas-interior',
      outputDir: outputDirectory
    });
    const htmlFiles = listHtmlFiles(outputDirectory);
    assert.equal(result.routes.length, 50);
    assert.ok(htmlFiles.length >= result.routes.length);

    for (const file of htmlFiles) {
      const html = fs.readFileSync(file, 'utf8');
      assert.match(html, /<title>[^<]+<\/title>/, `${path.relative(outputDirectory, file)} has a title`);
      assert.match(html, /<meta name="description" content="[^"]+"/, `${path.relative(outputDirectory, file)} has a description`);
      assert.match(html, /<h1\b[^>]*>[\s\S]*?<\/h1>/, `${path.relative(outputDirectory, file)} has an H1`);

      for (const imageMatch of html.matchAll(/<img\b[^>]*>/gi)) {
        assert.match(imageMatch[0], /\balt="[^"]+"/i, `${path.relative(outputDirectory, file)} has descriptive image alt text`);
      }

      const baseHref = html.match(/<base href="([^"]+)"/)?.[1] || `${basePath}/`;
      const pageUrl = new URL(baseHref, 'https://audit.example/');
      for (const match of html.matchAll(/\b(?:href|src|poster)="([^"]+)"/gi)) {
        const target = match[1];
        if (target.includes('${')) continue;
        if (/^(?:https?:|mailto:|tel:|data:|javascript:|#)/i.test(target)) continue;
        const targetUrl = new URL(target, pageUrl);
        if (!targetUrl.pathname.startsWith(`${basePath}/`) && targetUrl.pathname !== basePath) continue;
        const routePath = decodeURIComponent(targetUrl.pathname.slice(basePath.length)).replace(/^\/+/, '');
        const targetPath = path.join(outputDirectory, routePath);
        const candidates = targetUrl.pathname.endsWith('/') || !path.extname(routePath)
          ? [path.join(targetPath, 'index.html'), `${targetPath}.html`]
          : [targetPath];
        assert.ok(candidates.some((candidate) => fs.existsSync(candidate)), `${path.relative(outputDirectory, file)} has local target ${target}`);
      }
    }

    const projects = fs.readFileSync(path.join(outputDirectory, 'proyek', 'index.html'), 'utf8');
    assert.doesNotMatch(projects, /\[ISI LOKASI\]/);
    assert.match(projects, /DESIGN VISUALIZATION/);
    assert.doesNotMatch(projects, /COMPLETED PROJECT|PROYEK SELESAI/i);
  } finally {
    fs.rmSync(temporaryDirectory, { recursive: true, force: true });
  }
});

function rootDirectory() {
  return path.resolve(__dirname, '..');
}
