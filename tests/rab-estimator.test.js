const assert = require('node:assert/strict');
const { test } = require('node:test');
const { calculateRAB, calculateAhspUnitPrice, calculateDetailedRAB } = require('../.github/site-source/rab-estimator');
const { createRABCatalog } = require('../lib/rab-catalog');
const fs = require('node:fs');
const path = require('node:path');

test('calculates one work item from entered volume and rate', () => {
  const result = calculateRAB([{ description: 'Kabinet', quantity: 2.5, unit: 'm', unitPrice: 1000000 }], 0);
  assert.equal(result.subtotal, 2500000);
  assert.equal(result.overhead, 0);
  assert.equal(result.total, 2500000);
});

test('adds configurable overhead to the subtotal', () => {
  const result = calculateRAB([{ description: 'Pekerjaan', quantity: 3, unit: 'unit', unitPrice: 120000 }], 10);
  assert.equal(result.subtotal, 360000);
  assert.equal(result.overhead, 36000);
  assert.equal(result.total, 396000);
});

test('sums separate items before calculating overhead', () => {
  const result = calculateRAB([
    { description: 'A', quantity: 2, unit: 'm²', unitPrice: 100.25 },
    { description: 'B', quantity: 1.5, unit: 'unit', unitPrice: 200 }
  ], 5);
  assert.equal(result.subtotal, 500.5);
  assert.equal(result.overhead, 25.03);
  assert.equal(result.total, 525.53);
});

test('rejects missing descriptions and negative amounts', () => {
  assert.throws(() => calculateRAB([{ description: '', quantity: 1, unitPrice: 10 }], 0), /wajib diisi/);
  assert.throws(() => calculateRAB([{ description: 'A', quantity: -1, unitPrice: 10 }], 0), /tidak valid/);
  assert.throws(() => calculateRAB([{ description: 'A', quantity: 1, unitPrice: -10 }], 0), /tidak valid/);
});

test('rejects a negative or non-numeric additional-cost rate', () => {
  assert.throws(() => calculateRAB([], -1), /nol atau lebih/);
  assert.throws(() => calculateRAB([], 'invalid'), /nol atau lebih/);
});

test('builds categorized AHSP selections and retains source coefficients and price lists', () => {
  const root = path.join(__dirname, '..');
  const ahsp = JSON.parse(fs.readFileSync(path.join(root, 'data/ahsp.json'), 'utf8'));
  const prices = JSON.parse(fs.readFileSync(path.join(root, 'data/harga-dasar.json'), 'utf8'));
  const report = JSON.parse(fs.readFileSync(path.join(root, 'data/import-report.json'), 'utf8'));
  const catalog = createRABCatalog(ahsp, prices, report);
  assert.equal(catalog.categories.length, 10);
  assert.equal(catalog.categories.reduce((count, category) => count + category.subcategories.length, 0), 13);
  assert.equal(catalog.jobs.length, 115);
  assert.equal(catalog.baseRates.materials.length, 152);
  assert.equal(catalog.baseRates.labor.length, 23);
  assert.equal(catalog.baseRates.equipment.length, 0);
  assert.ok(catalog.jobs.every((job) => job.components.every((component) => Number.isFinite(component.coefficient))));
  assert.equal(catalog.source.claimedPriceYear, null);
  assert.equal(catalog.source.region, null);
  assert.equal(catalog.excludedIncompleteAnalysisRows.length, 40);
});

test('calculates AHSP component amounts, embedded overhead and editable source rates', () => {
  const root = path.join(__dirname, '..');
  const ahsp = JSON.parse(fs.readFileSync(path.join(root, 'data/ahsp.json'), 'utf8'));
  const prices = JSON.parse(fs.readFileSync(path.join(root, 'data/harga-dasar.json'), 'utf8'));
  const job = createRABCatalog(ahsp, prices).jobs.find((item) => item.code === 'AHSP A.2.2.1.2');
  const analysis = calculateAhspUnitPrice(job);
  assert.ok(Math.abs(analysis.unitPrice - 466839) < 0.000001);
  const alteredRate = calculateAhspUnitPrice(job, { [job.components[0].id]: job.components[0].sourceUnitPrice + 1000 });
  assert.notEqual(alteredRate.unitPrice, analysis.unitPrice);
  assert.equal(analysis.components[0].amount, Math.round(job.components[0].coefficient * job.components[0].sourceUnitPrice * 100) / 100);
});

test('keeps additional charges separate and rejects negative rates', () => {
  const result = calculateDetailedRAB([{ description: 'Pekerjaan', unit: 'm2', quantity: 2, unitPrice: 1000 }], {
    overheadRate: 5, profitRate: 10, directAdditionalCost: 50, taxRate: 11
  });
  assert.equal(result.subtotal, 2000);
  assert.equal(result.overhead, 100);
  assert.equal(result.profit, 210);
  assert.equal(result.directAdditionalCost, 50);
  assert.equal(result.tax, 259.6);
  assert.equal(result.total, 2619.6);
  assert.throws(() => calculateDetailedRAB([{ description: 'X', unit: 'm', quantity: 1, unitPrice: 1 }], { taxRate: -1 }), /nol atau lebih/);
});
