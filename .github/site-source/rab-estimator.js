(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.ADASRAB = api;
}(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  function roundCurrency(value) {
    return Math.round((value + Number.EPSILON) * 100) / 100;
  }

  function calculateRAB(items, overheadRate) {
    if (!Array.isArray(items)) throw new TypeError('Daftar pekerjaan harus berupa array.');
    const rate = Number(overheadRate);
    if (!Number.isFinite(rate) || rate < 0) throw new RangeError('Persentase biaya tambahan harus angka nol atau lebih.');

    const calculatedItems = items.map((item, index) => {
      const description = String(item.description || '').trim();
      const quantity = Number(item.quantity);
      const unitPrice = Number(item.unitPrice);
      if (!description) throw new TypeError(`Uraian pekerjaan ke-${index + 1} wajib diisi.`);
      if (!Number.isFinite(quantity) || quantity < 0) throw new RangeError(`Volume pekerjaan ke-${index + 1} tidak valid.`);
      if (!Number.isFinite(unitPrice) || unitPrice < 0) throw new RangeError(`Harga satuan pekerjaan ke-${index + 1} tidak valid.`);
      return {
        description,
        quantity,
        unit: String(item.unit || ''),
        unitPrice,
        subtotal: roundCurrency(quantity * unitPrice)
      };
    });

    const subtotal = roundCurrency(calculatedItems.reduce((sum, item) => sum + item.subtotal, 0));
    const overhead = roundCurrency(subtotal * rate / 100);
    return {
      items: calculatedItems,
      subtotal,
      overheadRate: rate,
      overhead,
      total: roundCurrency(subtotal + overhead)
    };
  }

  function calculateAhspUnitPrice(job, priceOverrides = {}) {
    if (!job || !Array.isArray(job.components)) throw new TypeError('Pilihan AHSP tidak memiliki komponen analisis yang valid.');
    const components = job.components.map((component) => {
      const hasOverride = Object.prototype.hasOwnProperty.call(priceOverrides, component.id);
      const unitPrice = hasOverride ? Number(priceOverrides[component.id]) : Number(component.sourceUnitPrice);
      if (!Number.isFinite(unitPrice) || unitPrice < 0) {
        throw new RangeError(`Harga dasar "${component.description}" perlu diisi dengan angka nol atau lebih.`);
      }
      const coefficient = Number(component.coefficient);
      if (!Number.isFinite(coefficient) || coefficient < 0) {
        throw new RangeError(`Koefisien "${component.description}" dari sumber tidak valid.`);
      }
      return { ...component, unitPrice, amount: roundCurrency(coefficient * unitPrice) };
    });
    const componentSubtotal = roundCurrency(components.reduce((sum, component) => sum + component.amount, 0));
    const overheadProfitRate = Number(job.overheadProfit);
    if (!Number.isFinite(overheadProfitRate) || overheadProfitRate < 0) throw new RangeError('Overhead & profit AHSP dari sumber tidak valid.');
    const ohpFactor = job.overheadProfitKind === 'percent' ? overheadProfitRate / 100 : overheadProfitRate;
    const ahspOverheadProfit = roundCurrency(componentSubtotal * ohpFactor);
    const beforeRounding = roundCurrency(componentSubtotal + ahspOverheadProfit);
    const unitPrice = String(job.roundingFormula || '').includes('INT(')
      ? Math.floor(beforeRounding + Number.EPSILON * Math.max(1, Math.abs(beforeRounding)))
      : beforeRounding;
    const categories = components.reduce((totals, component) => {
      totals[component.categoryCode] = roundCurrency((totals[component.categoryCode] || 0) + component.amount);
      return totals;
    }, {});
    return { components, categories, componentSubtotal, overheadProfitRate, ahspOverheadProfit, beforeRounding, unitPrice };
  }

  function calculateDetailedRAB(items, charges = {}) {
    if (!Array.isArray(items) || items.length === 0) throw new TypeError('Tambahkan minimal satu pekerjaan ke RAB.');
    const calculatedItems = items.map((item, index) => {
      const description = String(item.description || '').trim();
      const unit = String(item.unit || '').trim();
      const quantity = Number(item.quantity);
      const unitPrice = Number(item.unitPrice);
      if (!description) throw new TypeError(`Uraian pekerjaan ke-${index + 1} wajib diisi.`);
      if (!unit) throw new TypeError(`Satuan pekerjaan ke-${index + 1} wajib diisi.`);
      if (!Number.isFinite(quantity) || quantity < 0) throw new RangeError(`Volume pekerjaan ke-${index + 1} tidak valid.`);
      if (!Number.isFinite(unitPrice) || unitPrice < 0) throw new RangeError(`Harga satuan pekerjaan ke-${index + 1} tidak valid.`);
      return { ...item, description, unit, quantity, unitPrice, subtotal: roundCurrency(quantity * unitPrice) };
    });
    const percent = (value, name) => {
      const number = Number(value ?? 0);
      if (!Number.isFinite(number) || number < 0) throw new RangeError(`${name} harus angka nol atau lebih.`);
      return number;
    };
    const subtotal = roundCurrency(calculatedItems.reduce((sum, item) => sum + item.subtotal, 0));
    const overheadRate = percent(charges.overheadRate, 'Overhead');
    const overhead = roundCurrency(subtotal * overheadRate / 100);
    const profitRate = percent(charges.profitRate, 'Keuntungan');
    const profit = roundCurrency(roundCurrency(subtotal + overhead) * profitRate / 100);
    const directAdditionalCost = Number(charges.directAdditionalCost ?? 0);
    if (!Number.isFinite(directAdditionalCost) || directAdditionalCost < 0) throw new RangeError('Biaya tambahan langsung harus angka nol atau lebih.');
    const taxRate = percent(charges.taxRate, 'Pajak');
    const taxBase = roundCurrency(subtotal + overhead + profit + directAdditionalCost);
    const tax = roundCurrency(taxBase * taxRate / 100);
    return {
      items: calculatedItems,
      subtotal,
      overheadRate,
      overhead,
      profitRate,
      profit,
      directAdditionalCost: roundCurrency(directAdditionalCost),
      taxRate,
      tax,
      total: roundCurrency(taxBase + tax)
    };
  }

  return { calculateRAB, calculateAhspUnitPrice, calculateDetailedRAB };
}));
