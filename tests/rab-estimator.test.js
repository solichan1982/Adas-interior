const assert = require('node:assert/strict');
const { test } = require('node:test');
const { calculateRAB } = require('../.github/site-source/rab-estimator');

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
