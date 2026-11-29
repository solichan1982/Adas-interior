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

  return { calculateRAB };
}));
