'use strict';

const CATEGORY_DEFINITIONS = [
  ['A.2.2', 'Pekerjaan Persiapan & Pembongkaran'],
  ['A.2.3', 'Pekerjaan Tanah'],
  ['A.3.2', 'Pekerjaan Pondasi'],
  ['A.4.1', 'Beton, Pembesian & Bekisting'],
  ['A.4.2', 'Struktur Baja & Hollow'],
  ['A.4.4', 'Dinding, Plesteran & Lantai'],
  ['A.4.5', 'Plafon & Atap'],
  ['A.4.6', 'Pekerjaan Kayu'],
  ['A.4.7', 'Pengecatan'],
  ['A.5.5', 'Plumbing & Sanitasi']
];

const SUBCATEGORY_NAMES = {
  'A.2.2.1': 'Persiapan, pengukuran & pembongkaran',
  'A.2.3.1': 'Galian, urugan & pemadatan tanah',
  'A.3.2.1': 'Pondasi pasangan & sumuran',
  'A.4.1.1': 'Beton, pembesian & bekisting',
  'A.4.2.1': 'Besi profil, hollow & rangka atap',
  'A.4.4.1': 'Dinding pasangan',
  'A.4.4.2': 'Plesteran & acian',
  'A.4.4.3': 'Lantai, plint & dinding keramik',
  'A.4.5.1': 'Langit-langit & plafon',
  'A.4.5.2': 'Penutup atap',
  'A.4.6.1': 'Kuda-kuda, lambrisering & listplank',
  'A.4.7.1': 'Pengecatan tembok',
  'A.5.5.1': 'Perlengkapan sanitasi & pipa'
};

const COMPONENT_NAMES = { A: 'Tenaga kerja', B: 'Bahan', C: 'Peralatan' };

function normalizedCode(value) {
  return String(value || '')
    .replace(/^\s*AHSP\s*/i, '')
    .replace(/^A\.\s*/, 'A.')
    .replace(/\.+$/, '')
    .replace(/\s+/g, '');
}

function createRABCatalog(ahspData, priceData, importReport = {}) {
  if (!ahspData || !Array.isArray(ahspData.pekerjaan)) throw new TypeError('AHSP data must contain pekerjaan[].');
  if (!priceData || !Array.isArray(priceData.bahan) || !Array.isArray(priceData.upah)) {
    throw new TypeError('Price data must contain bahan[] and upah[].');
  }

  const categoryByPrefix = new Map(CATEGORY_DEFINITIONS);
  const incompleteRows = (importReport.failedRows || []).filter((row) => row.sheet === 'AHSP2016' && row.reason === 'Komponen tidak memiliki kategori, uraian, atau harga satuan numerik tersimpan');
  const categories = new Map();
  const jobs = ahspData.pekerjaan.map((job) => {
    const code = normalizedCode(job.kode);
    const segments = code.split('.');
    const categoryId = segments.slice(0, 3).join('.');
    const subcategoryId = segments.slice(0, 4).join('.');
    const categoryName = categoryByPrefix.get(categoryId);
    const subcategoryName = SUBCATEGORY_NAMES[subcategoryId];
    if (!categoryName || !subcategoryName) throw new Error(`Unmapped AHSP code prefix: ${job.kode}`);

    if (!categories.has(categoryId)) categories.set(categoryId, { id: categoryId, name: categoryName, subcategories: new Map() });
    const category = categories.get(categoryId);
    if (!category.subcategories.has(subcategoryId)) {
      category.subcategories.set(subcategoryId, { id: subcategoryId, name: subcategoryName, jobIds: [] });
    }
    category.subcategories.get(subcategoryId).jobIds.push(job.id);

    return {
      id: job.id,
      categoryId,
      subcategoryId,
      code: job.kode,
      description: job.uraian,
      unit: job.satuan,
      reference: job.acuan,
      overheadProfit: job.overheadProfit,
      overheadProfitKind: 'factor',
      roundingFormula: job.formulaPembulatan || '',
      workbookUnitPrice: job.hargaSatuanExcel,
      source: job.source,
      components: job.komponen.map((component, index) => ({
        id: `${job.id}-component-${index + 1}`,
        categoryCode: component.kategori,
        category: COMPONENT_NAMES[component.kategori] || component.kategori,
        description: component.uraian,
        unit: component.satuan,
        coefficient: component.koefisien,
        sourceUnitPrice: component.hargaSatuan,
        sourceAmount: component.jumlah,
        sourceFormula: component.formulaJumlah || null,
        source: component.source
      }))
    };
  });

  return {
    schemaVersion: 1,
    source: {
      file: ahspData.source?.file || priceData.source?.file || 'Ahsp 2024.xlsx',
      ahspSheet: 'AHSP2016',
      workbookSheetLabel: 'AHSP2016',
      claimedPriceYear: null,
      region: null,
      priceDate: null,
      notice: 'Nama file memuat 2024, sedangkan sheet AHSP bernama AHSP2016. Tahun harga, wilayah, dan tanggal harga tidak tersedia; semua harga sumber perlu diverifikasi.'
    },
    categories: [...categories.values()].map((category) => ({
      id: category.id,
      name: category.name,
      subcategories: [...category.subcategories.values()]
    })),
    jobs,
    baseRates: {
      materials: priceData.bahan.map((item) => ({
        id: item.id,
        name: item.nama,
        code: item.kode,
        unit: item.satuan,
        basePrice: item.hargaDasar,
        workbookAddedAmount: item.tambahan,
        workbookUnitPrice: item.hargaSatuan,
        note: item.keterangan,
        source: item.source
      })),
      labor: priceData.upah.map((item) => ({
        id: item.id,
        name: item.nama,
        code: item.kode,
        unit: item.satuan,
        hourlyPrice: item.hargaPerJam,
        dailyPrice: item.hargaPerHari,
        source: item.source
      })),
      equipment: (priceData.alat || []).map((item) => ({
        id: item.id,
        name: item.nama,
        code: item.kode,
        unit: item.satuan,
        basePrice: item.hargaDasar ?? item.hargaSatuan ?? null,
        source: item.source
      }))
    },
    excludedIncompleteAnalysisRows: incompleteRows
  };
}

module.exports = { createRABCatalog, normalizedCode };
