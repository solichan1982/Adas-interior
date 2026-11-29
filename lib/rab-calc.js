'use strict';

const COMPONENT_CATEGORIES = Object.freeze({
  A: 'upah',
  B: 'bahan',
  C: 'alat'
});

function requireFiniteNumber(value, label) {
  if (typeof value !== 'number' || !Number.isFinite(value)) {
    throw new TypeError(`${label} must be a finite number`);
  }
}

function calculateUnitPrice(job) {
  if (!job || !Array.isArray(job.komponen)) {
    throw new TypeError('job.komponen must be an array');
  }
  requireFiniteNumber(job.overheadProfit, 'job.overheadProfit');

  const totals = { upah: 0, bahan: 0, alat: 0 };
  for (const component of job.komponen) {
    const category = COMPONENT_CATEGORIES[component.kategori];
    if (!category) {
      throw new TypeError(`Unsupported component category: ${component.kategori}`);
    }
    requireFiniteNumber(component.koefisien, 'component.koefisien');
    requireFiniteNumber(component.hargaSatuan, 'component.hargaSatuan');
    totals[category] += component.koefisien * component.hargaSatuan;
  }

  const subtotal = totals.upah + totals.bahan + totals.alat;
  const overhead = subtotal * job.overheadProfit;
  const beforeRounding = subtotal + overhead;
  const roundingFormula = job.formulaPembulatan || '';
  const precisionGuard = Number.EPSILON * Math.max(1, Math.abs(beforeRounding));
  const unitPrice = roundingFormula.includes('INT(')
    ? Math.floor(beforeRounding + precisionGuard)
    : beforeRounding;

  return {
    upah: totals.upah,
    bahan: totals.bahan,
    alat: totals.alat,
    subtotal,
    overhead,
    overheadProfit: job.overheadProfit,
    beforeRounding,
    unitPrice
  };
}

function calculateRekap(divisions) {
  if (!Array.isArray(divisions)) {
    throw new TypeError('divisions must be an array');
  }

  const results = divisions.map((division) => {
    if (!division || typeof division.name !== 'string' || !Array.isArray(division.items)) {
      throw new TypeError('Each division requires a name and items array');
    }
    const amount = division.items.reduce((sum, item) => {
      requireFiniteNumber(item.quantity, 'item.quantity');
      requireFiniteNumber(item.unitPrice, 'item.unitPrice');
      return sum + item.quantity * item.unitPrice;
    }, 0);
    return { name: division.name, amount };
  });

  return {
    divisions: results,
    total: results.reduce((sum, division) => sum + division.amount, 0),
    ppn: null
  };
}

module.exports = { calculateUnitPrice, calculateRekap };
