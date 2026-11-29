'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const { calculateRekap, calculateUnitPrice } = require('../lib/rab-calc');

const ahspPath = path.join(__dirname, '..', 'data', 'ahsp.json');
const ahsp = JSON.parse(fs.readFileSync(ahspPath, 'utf8'));
const sourceComparisons = [
  { code: 'AHSP A.2.2.1.2', matches: true },
  { code: 'AHSP A.2.2.1.9', matches: true },
  { code: 'AHSP A.2.3.1.3', matches: true },
  { code: 'AHSP A.3.2.1.2', matches: true },
  { code: 'AHSP A.4.2.1.22', matches: false }
].map(({ code, matches }) => {
  const job = ahsp.pekerjaan.find((item) => item.kode === code);
  assert.ok(job, `missing comparison job ${code}`);
  return { job, matches };
});

test('compares five representative calculations with cached AHSP workbook values', () => {
  assert.equal(sourceComparisons.length, 5, 'workbook must provide five comparable jobs');
  assert.ok(new Set(sourceComparisons.map(({ job }) => job.formulaPembulatan)).size > 1);
  for (const { job, matches } of sourceComparisons) {
    const actual = calculateUnitPrice(job).unitPrice;
    const difference = Math.abs(actual - job.hargaSatuanExcel);
    if (matches) {
      assert.ok(difference < 0.000001, `${job.kode}: expected ${job.hargaSatuanExcel}, received ${actual}`);
    } else {
      assert.ok(difference > 0.000001, `${job.kode}: expected documented source discrepancy`);
      assert.equal(job.hargaSatuanExcel, 243992);
      assert.equal(actual, 664553);
    }
  }
});

test('rolls up divisions and leaves PPN unset when source has no PPN rate', () => {
  const result = calculateRekap([
    { name: 'A', items: [{ quantity: 2, unitPrice: 125 }, { quantity: 1, unitPrice: 50 }] },
    { name: 'B', items: [{ quantity: 3, unitPrice: 100 }] }
  ]);
  assert.deepEqual(result, {
    divisions: [{ name: 'A', amount: 300 }, { name: 'B', amount: 300 }],
    total: 600,
    ppn: null
  });
});

test('rejects AHSP components without numeric values instead of using defaults', () => {
  assert.throws(
    () => calculateUnitPrice({
      overheadProfit: 0.1,
      komponen: [{ kategori: 'B', koefisien: 1, hargaSatuan: null }]
    }),
    /component\.hargaSatuan must be a finite number/
  );
});
