(function () {
  'use strict';

  const STORAGE_KEY = 'adas-interior-rab-draft-v1';
  const NUMBER_KEY = 'adas-interior-rab-numbers-v1';
  const AI_KEY_STORAGE = 'adas-interior-rab-anthropic-key-v1';
  const ANTHROPIC_MODEL = 'claude-sonnet-5';
  const AI_SYSTEM_PROMPT = `Kamu adalah asisten RAB konstruksi dan interior di Indonesia. Gunakan referensi AHSP dan harga dasar yang diberikan sebagai acuan utama; jangan mengarang data sumber. Jika harga tak tersedia, sebutkan sebagai estimasi yang harus dicek di lapangan. Jika membaca ukuran dari gambar/denah dan skalanya tidak jelas, tanyakan dulu dan jangan menebak; tandai volume hasil bacaan sebagai perkiraan untuk diverifikasi. Untuk susun/perbaiki RAB, jawab ringkas dalam bahasa Indonesia lalu sertakan blok JSON: {"judul":"...","proyek":"...","item":[{"no":"1","uraian":"...","satuan":"m2","volume":0,"harga_satuan":0,"keterangan":"..."}]}. JSON hanya memiliki uraian, satuan, volume, harga_satuan, keterangan; jangan menghitung jumlah/subtotal/total.`;
  const form = document.querySelector('#rabForm');
  if (!form) return;

  const byId = (id) => document.getElementById(id);
  const siteBaseUrl = new URL(document.querySelector('base')?.href || '/', window.location.origin);
  const catalogUrl = new URL('data/rab-catalog.json', siteBaseUrl);
  const logoUrl = new URL('assets/adas-interior-logo.png', siteBaseUrl);
  const currency = new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 2 });
  const linesElement = byId('rabLines');
  const categorySelect = byId('rabCategory');
  const subcategorySelect = byId('rabSubcategory');
  const jobSelect = byId('rabJob');
  const searchInput = byId('rabSearch');
  const selectedJobElement = byId('rabSelectedJob');
  const noticeElement = byId('rabSourceNotice');
  const calculationMessage = byId('rabCalculationMessage');
  const actionNotice = byId('rabActionNotice');
  const documentNumberElement = byId('rabDocumentNumber');
  let catalog = null;
  let jobsById = new Map();
  let selectedJobId = '';
  let result = null;
  let documentNumber = '';
  let documentDate = '';
  let logoDataUrl = '';
  let logoReady = false;
  let pdfUrl = '';
  let pdfBlob = null;
  let pdfFileName = '';
  let aiDraft = null;
  let aiUndoSnapshot = null;
  let aiBusy = false;
  let aiConversation = [];
  let aiPendingFiles = [];
  const AI_MAX_FILES = 5;
  const AI_MAX_UPLOAD_BYTES = 10 * 1024 * 1024;

  function escapeHtml(value) {
    return String(value ?? '').replace(/[&<>"']/g, (character) => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    })[character]);
  }

  function money(value) { return currency.format(Number(value) || 0); }

  function getCurrentRABForAI() {
    const rows = [...linesElement.querySelectorAll('[data-rab-line]')].map((row) => {
      const description = row.dataset.mode === 'manual'
        ? row.querySelector('[data-manual-description]')?.value.trim()
        : jobsById.get(row.dataset.jobId)?.description;
      const unitPrice = row.dataset.mode === 'manual'
        ? Number(row.querySelector('[data-manual-price]')?.value || 0)
        : Number(row.querySelector('[data-line-unit-price]')?.textContent.replace(/[^0-9,-]/g, '').replace(/\./g, '').replace(',', '.') || 0);
      return { uraian: description || '', satuan: row.querySelector('[data-line-unit]')?.value.trim() || '', volume: Number(row.querySelector('[data-line-quantity]')?.value || 0), harga_satuan: unitPrice, mode: row.dataset.mode };
    });
    return { identitas: Object.fromEntries([...document.querySelectorAll('[data-project-field]')].map((input) => [input.dataset.projectField, input.value.trim()])), item: rows };
  }

  function relevantAIReferences(query) {
    if (!catalog) return { source: null, jobs: [], baseRates: { materials: [], labor: [], equipment: [] } };
    const words = String(query).toLowerCase().split(/[^a-z0-9]+/).filter((word) => word.length > 2);
    const score = (text) => words.reduce((total, word) => total + (text.toLowerCase().includes(word) ? 1 : 0), 0);
    const jobs = catalog.jobs.map((job) => ({ job, score: score(`${job.code} ${job.description} ${job.unit} ${job.categoryId}`) })).filter((entry) => entry.score).sort((a, b) => b.score - a.score).slice(0, 10).map(({ job }) => ({ kode: job.code, uraian: job.description, satuan: job.unit, harga_acuan: job.workbookUnitPrice, koefisien: job.components.map((component) => ({ uraian: component.description, satuan: component.unit, koefisien: component.coefficient, harga_dasar: component.sourceUnitPrice })), sumber: job.source }));
    const rates = {};
    for (const group of ['materials', 'labor', 'equipment']) {
      rates[group] = catalog.baseRates[group].map((item) => ({ item, score: score(`${item.name} ${item.code} ${item.unit}`) })).filter((entry) => entry.score).sort((a, b) => b.score - a.score).slice(0, 8).map(({ item }) => ({ nama: item.name, kode: item.code, satuan: item.unit, harga: item.basePrice ?? item.dailyPrice ?? item.hourlyPrice, sumber: item.source }));
    }
    return { source: catalog.source, jobs, baseRates: rates };
  }

  function setAIStatus(message, error = false) {
    const status = byId('rabAiStatus');
    status.textContent = message;
    status.classList.toggle('is-error', error);
  }

  function readAIKey() {
    try { return localStorage.getItem(AI_KEY_STORAGE) || ''; } catch { return ''; }
  }

  function updateAIAvailability() {
    const hasKey = Boolean(readAIKey());
    const enabled = hasKey && !aiBusy;
    byId('rabAiCalculate').disabled = !enabled;
    byId('rabAiReview').disabled = !enabled;
    byId('rabAiKeyClear').hidden = !hasKey;
    byId('rabAiUndo').disabled = !aiUndoSnapshot || aiBusy;
    byId('rabAiKeySave').disabled = aiBusy;
    byId('rabAiChatInput').disabled = aiBusy;
    byId('rabAiFiles').disabled = aiBusy;
    byId('rabAiAttach').disabled = aiBusy;
    byId('rabAiSend').disabled = aiBusy || (!byId('rabAiChatInput').value.trim() && !aiPendingFiles.length);
    byId('rabAiNewChat').disabled = aiBusy;
  }

  function renderAIChatMessage(role, text, files = []) {
    const empty = byId('rabAiChatEmpty');
    empty.hidden = true;
    const bubble = document.createElement('article');
    bubble.className = `rab-ai-chat-message ${role === 'user' ? 'is-user' : 'is-assistant'}`;
    const label = document.createElement('strong');
    label.textContent = role === 'user' ? 'Anda' : 'Asisten AI';
    bubble.append(label);
    if (text) {
      const body = document.createElement('p');
      body.textContent = text;
      bubble.append(body);
    }
    files.forEach((file) => {
      const chip = document.createElement('span');
      chip.className = 'rab-ai-chat-attachment';
      chip.textContent = `📎 ${file.name}`;
      bubble.append(chip);
    });
    byId('rabAiChatLog').append(bubble);
    byId('rabAiChatLog').scrollTop = byId('rabAiChatLog').scrollHeight;
    return bubble;
  }

  function renderPendingAIFileList() {
    const list = byId('rabAiFileList');
    list.replaceChildren();
    aiPendingFiles.forEach((file, index) => {
      const chip = document.createElement('div');
      chip.className = 'rab-ai-file-chip';
      if (file.type.startsWith('image/')) {
        const preview = document.createElement('img');
        preview.src = URL.createObjectURL(file);
        preview.alt = `Pratinjau ${file.name}`;
        preview.onload = () => URL.revokeObjectURL(preview.src);
        chip.append(preview);
      } else {
        const icon = document.createElement('span');
        icon.className = 'rab-ai-file-icon';
        icon.textContent = file.type === 'application/pdf' ? 'PDF' : 'TXT';
        chip.append(icon);
      }
      const name = document.createElement('span');
      name.textContent = `${file.name} · ${(file.size / 1024 / 1024).toFixed(2)} MB`;
      const remove = document.createElement('button');
      remove.type = 'button';
      remove.dataset.removeAiFile = String(index);
      remove.setAttribute('aria-label', `Hapus lampiran ${file.name}`);
      remove.textContent = '×';
      chip.append(name, remove);
      list.append(chip);
    });
    updateAIAvailability();
  }

  function acceptAIFiles(fileList) {
    const accepted = [];
    const allowed = new Set(['image/jpeg', 'image/png', 'image/gif', 'image/webp', 'application/pdf', 'text/plain', 'text/csv', 'text/markdown']);
    for (const file of fileList) {
      const extension = file.name.split('.').pop().toLowerCase();
      const mime = file.type || ({ txt: 'text/plain', csv: 'text/csv', md: 'text/markdown' }[extension] || '');
      if (!allowed.has(mime)) { setAIStatus(`Format “${file.name}” belum didukung. Pilih foto, PDF, TXT, CSV, atau MD.`, true); continue; }
      if (file.size <= 0) { setAIStatus(`File “${file.name}” kosong.`, true); continue; }
      if (file.size > AI_MAX_UPLOAD_BYTES) { setAIStatus(`File “${file.name}” melebihi batas 10 MB.`, true); continue; }
      if (aiPendingFiles.length + accepted.length >= AI_MAX_FILES) { setAIStatus('Maksimal 5 lampiran untuk satu pesan.', true); break; }
      const currentTotal = aiPendingFiles.reduce((sum, item) => sum + item.size, 0) + accepted.reduce((sum, item) => sum + item.size, 0);
      if (currentTotal + file.size > AI_MAX_UPLOAD_BYTES) { setAIStatus('Total lampiran per pesan maksimal 10 MB.', true); break; }
      try { Object.defineProperty(file, 'aiMimeType', { value: mime }); } catch { /* MIME can be derived again from its filename below. */ }
      accepted.push(file);
    }
    aiPendingFiles = [...aiPendingFiles, ...accepted];
    byId('rabAiFiles').value = '';
    renderPendingAIFileList();
    if (accepted.length) setAIStatus(`${accepted.length} lampiran siap dikirim ke Anthropic saat Anda menekan Kirim.`);
  }

  async function fileAsBase64(file) {
    const bytes = new Uint8Array(await file.arrayBuffer());
    let binary = '';
    const chunkSize = 0x8000;
    for (let offset = 0; offset < bytes.length; offset += chunkSize) binary += String.fromCharCode(...bytes.subarray(offset, offset + chunkSize));
    return btoa(binary);
  }

  function aiMimeType(file) {
    return file.aiMimeType || file.type || ({ txt: 'text/plain', csv: 'text/csv', md: 'text/markdown' }[file.name.split('.').pop().toLowerCase()] || 'application/octet-stream');
  }

  async function buildChatContent(text, files) {
    const content = [];
    const current = getCurrentRABForAI();
    const refs = relevantAIReferences(`${text} ${JSON.stringify(current)}`);
    const context = `Data RAB saat ini (format baca-saja): ${JSON.stringify(current)}\nAcuan AHSP/harga dasar relevan (harga perlu verifikasi): ${JSON.stringify(refs)}`;
    if (text.trim()) content.push({ type: 'text', text: `${text.trim()}\n\n${context}` });
    else content.push({ type: 'text', text: `Mohon analisa lampiran berikut dalam konteks RAB. ${context}` });
    for (const file of files) {
      const mime = aiMimeType(file);
      if (mime.startsWith('image/')) {
        content.push({ type: 'image', source: { type: 'base64', media_type: mime, data: await fileAsBase64(file) } });
      } else if (mime === 'application/pdf') {
        content.push({ type: 'document', source: { type: 'base64', media_type: 'application/pdf', data: await fileAsBase64(file) } });
      } else {
        content.push({ type: 'text', text: `Isi lampiran ${file.name}:\n${await file.text()}` });
      }
    }
    return content;
  }

  async function sendAIChatMessage() {
    const input = byId('rabAiChatInput');
    const text = input.value.trim();
    const files = [...aiPendingFiles];
    if (!text && !files.length) return;
    if (!readAIKey()) {
      setAIStatus('Simpan API key Anthropic terlebih dahulu. Pesan dan lampiran Anda tetap siap; belum ada yang dikirim.', true);
      byId('rabAiKey').focus();
      return;
    }
    setAIBusy(true, 'Asisten AI sedang menganalisa pesan dan lampiran…');
    try {
      const content = await buildChatContent(text, files);
      const nextHistory = [...aiConversation, { role: 'user', content }];
      const requestBody = { model: ANTHROPIC_MODEL, max_tokens: 5000, system: AI_SYSTEM_PROMPT, messages: nextHistory };
      const serialized = JSON.stringify(requestBody);
      if (new Blob([serialized]).size > 28 * 1024 * 1024) throw new Error('Percakapan dan lampiran melebihi batas aman. Mulai Percakapan baru atau kurangi ukuran file.');
      const userBubble = renderAIChatMessage('user', text, files);
      const waiting = renderAIChatMessage('assistant', 'Sedang menganalisa…');
      const response = await fetch('https://api.anthropic.com/v1/messages', { method: 'POST', headers: { 'content-type': 'application/json', 'x-api-key': readAIKey(), 'anthropic-version': '2023-06-01', 'anthropic-dangerous-direct-browser-access': 'true' }, body: serialized });
      if (response.status === 401) throw new Error('API key ditolak. Periksa key Anthropic Anda.');
      if (response.status === 402 || response.status === 429) throw new Error('Saldo atau batas pemakaian Anthropic tidak mencukupi. Periksa Billing dan spending limit.');
      if (response.status === 413) throw new Error('Ukuran lampiran/percakapan terlalu besar untuk Anthropic. Kurangi ukuran file lalu kirim ulang.');
      if (!response.ok) {
        let detail = '';
        try { detail = (await response.json()).error?.message || ''; } catch { /* Keep the friendly status below. */ }
        throw new Error(`Anthropic gagal memproses pesan (${response.status})${detail ? `: ${detail}` : '.'}`);
      }
      const data = await response.json();
      const answer = (data.content || []).filter((part) => part.type === 'text').map((part) => part.text).join('\n').trim();
      if (!answer) throw new Error('AI mengirim jawaban kosong. Silakan coba lagi.');
      waiting.remove();
      renderAIChatMessage('assistant', answer);
      aiConversation = [...nextHistory, { role: 'assistant', content: answer }];
      userBubble.dataset.savedMessage = 'true';
      aiPendingFiles = [];
      renderPendingAIFileList();
      input.value = '';
      input.style.height = '';
      setAIStatus('Jawaban diterima. Lampiran hanya dikirim ke Anthropic untuk permintaan ini.');
    } catch (error) {
      if (error instanceof TypeError) error = new Error('Koneksi ke Anthropic gagal. Periksa internet dan izin koneksi browser, lalu coba lagi.');
      const waiting = byId('rabAiChatLog').lastElementChild;
      if (waiting?.classList.contains('is-assistant') && waiting.textContent.includes('Sedang menganalisa')) waiting.remove();
      const pendingUser = [...byId('rabAiChatLog').querySelectorAll('.rab-ai-chat-message.is-user')].at(-1);
      if (pendingUser && pendingUser.dataset.savedMessage !== 'true') pendingUser.remove();
      renderAIChatMessage('assistant', error.message || 'Pesan gagal diproses. Silakan coba lagi.');
      setAIStatus(error.message || 'Pesan gagal diproses. Silakan coba lagi.', true);
    } finally {
      setAIBusy(false);
      updateAIAvailability();
    }
  }

  function validateAIItems(payload) {
    if (!payload || !Array.isArray(payload.item) || !payload.item.length) throw new Error('Respons AI tidak memuat daftar item RAB yang valid. Coba perjelas instruksi Anda.');
    return payload.item.map((item, index) => {
      const description = String(item.uraian || '').trim();
      const unit = String(item.satuan || '').trim();
      const quantity = Number(item.volume);
      const unitPrice = Number(item.harga_satuan);
      if (!description || !unit || !Number.isFinite(quantity) || quantity < 0 || !Number.isFinite(unitPrice) || unitPrice < 0) throw new Error(`Item AI nomor ${index + 1} tidak lengkap atau berisi angka yang tidak valid.`);
      return { description, unit, quantity, unitPrice, note: String(item.keterangan || '') };
    });
  }

  function parseAIJSON(text) {
    const match = String(text).match(/```json\s*([\s\S]*?)```/i);
    if (!match) throw new Error('Draf belum memiliki blok JSON RAB. Minta AI menyusun RAB dalam format item terstruktur.');
    let parsed;
    try { parsed = JSON.parse(match[1]); } catch { throw new Error('Format JSON dari AI tidak valid. Coba ulangi permintaan dengan uraian lebih sederhana.'); }
    return parsed;
  }

  async function callRABAI(task, prompt, currentRAB) {
    const key = readAIKey();
    if (!key) throw new Error('Simpan API key Anthropic terlebih dahulu.');
    const context = relevantAIReferences(`${prompt} ${JSON.stringify(currentRAB)}`);
    const userContent = `${task}\n\nInstruksi pengguna:\n${prompt || '(Gunakan RAB yang sedang terisi.)'}\n\nData RAB saat ini (format adapter; baca saja):\n${JSON.stringify(currentRAB)}\n\nReferensi katalog AHSP dan harga dasar yang cocok (nilai sumber perlu verifikasi):\n${JSON.stringify(context)}\n\nJika tugas menyusun RAB, sertakan blok JSON sesuai format sistem. Jangan mengisi subtotal atau total.`;
    const response = await fetch('https://api.anthropic.com/v1/messages', { method: 'POST', headers: { 'content-type': 'application/json', 'x-api-key': key, 'anthropic-version': '2023-06-01', 'anthropic-dangerous-direct-browser-access': 'true' }, body: JSON.stringify({ model: ANTHROPIC_MODEL, max_tokens: 5000, system: AI_SYSTEM_PROMPT, messages: [{ role: 'user', content: userContent }] }) });
    if (response.status === 401) throw new Error('API key ditolak. Periksa key Anthropic Anda, lalu simpan kembali.');
    if (response.status === 402 || response.status === 429) throw new Error('Saldo atau batas penggunaan Anthropic tidak mencukupi. Periksa Billing dan spending limit akun Anda.');
    if (response.status === 413) throw new Error('Permintaan terlalu besar untuk diproses. Ringkas perintah atau kurangi jumlah item RAB.');
    if (!response.ok) {
      let detail = '';
      try { detail = (await response.json()).error?.message || ''; } catch { /* Non-JSON API error. */ }
      throw new Error(`Anthropic gagal memproses permintaan (${response.status})${detail ? `: ${detail}` : '.'}`);
    }
    const data = await response.json();
    const answer = (data.content || []).filter((part) => part.type === 'text').map((part) => part.text).join('\n').trim();
    if (!answer) throw new Error('AI mengirim jawaban kosong. Silakan coba lagi.');
    return answer;
  }

  function setAIBusy(busy, message = '') {
    aiBusy = busy;
    if (message) setAIStatus(message);
    updateAIAvailability();
  }

  function showAIError(error) {
    const message = error instanceof TypeError
      ? 'Koneksi ke Anthropic gagal. Periksa internet dan izin koneksi browser, lalu coba lagi.'
      : (error.message || 'Permintaan AI gagal diproses. Silakan coba lagi.');
    setAIStatus(message, true);
  }

  function showAIPreview(answer) {
    const payload = parseAIJSON(answer);
    aiDraft = { title: String(payload.judul || 'Draf RAB AI'), project: String(payload.proyek || ''), items: validateAIItems(payload.item) };
    byId('rabAiPreviewHeading').textContent = aiDraft.title;
    byId('rabAiPreviewNote').textContent = 'Tinjau dan verifikasi semua angka. Tekan “Terapkan ke RAB” hanya jika Anda setuju; kalkulator halaman akan menghitung jumlah dan total.';
    byId('rabAiPreviewRows').innerHTML = aiDraft.items.map((item) => `<tr><td>${escapeHtml(item.description)}</td><td>${escapeHtml(item.unit)}</td><td>${escapeHtml(item.quantity)}</td><td>${escapeHtml(money(item.unitPrice))}</td><td>${escapeHtml(item.note)}</td></tr>`).join('');
    byId('rabAiPreview').hidden = false;
    byId('rabAiFindings').hidden = true;
    byId('rabAiPreview').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    setAIStatus('Pratinjau tersedia. RAB Anda belum diubah.');
  }

  function runAICalculation() {
    const prompt = byId('rabAiPrompt').value.trim();
    const current = getCurrentRABForAI();
    if (!prompt && !current.item.length) { setAIStatus('Tulis perintah singkat atau isi data RAB sebelum meminta draf.', true); return; }
    byId('rabAiCalculate').disabled = true;
    setAIBusy(true, 'AI sedang menyusun draf. RAB aktif belum berubah…');
    callRABAI('Susun draf item pekerjaan, satuan, volume, dan harga satuan. Jika RAB sudah berisi data, jadikan data tersebut konteks; jangan menganggap permintaan ini sebagai persetujuan mengubahnya.', prompt, current)
      .then(showAIPreview)
      .catch(showAIError)
      .finally(() => setAIBusy(false));
  }

  function reviewRABWithAI() {
    let current;
    try { current = getCurrentRABForAI(); } catch (error) { setAIStatus(error.message, true); return; }
    if (!current.item.length) { setAIStatus('Belum ada item untuk diperiksa. Tambahkan item RAB terlebih dahulu.', true); return; }
    setAIBusy(true, 'AI sedang memeriksa RAB. Data tidak akan diubah…');
    callRABAI('Periksa RAB secara read-only: cari volume janggal, kewajaran harga terhadap referensi yang diberikan, dan pekerjaan penting yang mungkin terlewat. Jangan menyusun JSON dan jangan mengubah data. Jelaskan asumsi dan temuan secara spesifik.', byId('rabAiPrompt').value.trim(), current)
      .then((answer) => { const panel = byId('rabAiFindings'); panel.textContent = answer; panel.hidden = false; byId('rabAiPreview').hidden = true; setAIStatus('Pemeriksaan selesai. RAB tidak diubah.'); })
      .catch(showAIError)
      .finally(() => setAIBusy(false));
  }

  function snapshotCurrentLines() {
    return [...linesElement.querySelectorAll('[data-rab-line]')].map((row) => row.dataset.mode === 'manual'
      ? { mode: 'manual', description: row.querySelector('[data-manual-description]').value, quantity: row.querySelector('[data-line-quantity]').value, unit: row.querySelector('[data-line-unit]').value, unitPrice: row.querySelector('[data-manual-price]').value }
      : { mode: 'ahsp', jobId: row.dataset.jobId, quantity: row.querySelector('[data-line-quantity]').value, priceOverrides: Object.fromEntries([...row.querySelectorAll('[data-component-rate]')].map((input) => [input.dataset.componentId, input.value])) });
  }

  function restoreLineSnapshot(snapshot) {
    linesElement.replaceChildren();
    byId('rabEmptyState').hidden = snapshot.length > 0;
    snapshot.forEach((line) => {
      if (line.mode === 'manual') addManualRow(line);
      else { const job = jobsById.get(line.jobId); if (job) addAhspRow(job, line.quantity, line.priceOverrides || {}); }
    });
    refresh();
  }

  function pdfText(value) {
    return String(value ?? '')
      .normalize('NFKD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[\u2010-\u2015\u2212]/g, '-')
      .replace(/[\u00d7]/g, 'x')
      .replace(/[\uFFFD]/g, '?')
      .replace(/[^\x20-\xFF]/g, '?');
  }

  function basePriceData(job, component) {
    const pool = component.categoryCode === 'A' ? catalog.baseRates.labor
      : component.categoryCode === 'B' ? catalog.baseRates.materials
        : catalog.baseRates.equipment;
    const normalizedName = String(component.description).trim().toLowerCase().replace(/\s+/g, ' ');
    const normalizedUnit = String(component.unit).trim().toLowerCase();
    return pool.find((item) => String(item.name).trim().toLowerCase().replace(/\s+/g, ' ') === normalizedName
      && String(item.unit).trim().toLowerCase() === normalizedUnit);
  }

  function populateCategories() {
    categorySelect.innerHTML = '<option value="">Semua kategori</option>' + catalog.categories
      .map((category) => `<option value="${escapeHtml(category.id)}">${escapeHtml(category.name)} (${category.subcategories.reduce((count, subcategory) => count + subcategory.jobIds.length, 0)})</option>`)
      .join('');
  }

  function populateSubcategories() {
    const category = catalog.categories.find((item) => item.id === categorySelect.value);
    const options = category?.subcategories || [];
    subcategorySelect.innerHTML = '<option value="">Semua subkategori</option>' + options
      .map((item) => `<option value="${escapeHtml(item.id)}">${escapeHtml(item.name)} (${item.jobIds.length})</option>`)
      .join('');
    subcategorySelect.disabled = !category;
    refreshJobResults();
  }

  function refreshJobResults() {
    const query = searchInput.value.trim().toLowerCase();
    const categoryId = categorySelect.value;
    const subcategoryId = subcategorySelect.value;
    const hasFilter = Boolean(query || categoryId || subcategoryId);
    const matches = !hasFilter ? [] : catalog.jobs.filter((job) => {
      if (categoryId && job.categoryId !== categoryId) return false;
      if (subcategoryId && job.subcategoryId !== subcategoryId) return false;
      if (!query) return true;
      return `${job.code} ${job.description} ${job.unit}`.toLowerCase().includes(query);
    });
    const shown = matches.slice(0, 30);
    jobSelect.innerHTML = shown.length
      ? '<option value="">Pilih pekerjaan</option>' + shown.map((job) => `<option value="${escapeHtml(job.id)}">${escapeHtml(job.code)} - ${escapeHtml(job.description)} · ${escapeHtml(job.unit)}</option>`).join('')
      : `<option value="">${hasFilter ? 'Tidak ada hasil yang cocok' : 'Pilih kategori atau cari pekerjaan'}</option>`;
    selectedJobId = '';
    byId('addAhspJob').disabled = true;
    selectedJobElement.hidden = true;
    if (matches.length > 30) {
      selectedJobElement.hidden = false;
      selectedJobElement.textContent = `Menampilkan 30 dari ${matches.length} hasil. Tambahkan kata pencarian untuk mempersempit daftar.`;
    }
  }

  function showSelectedJob() {
    const job = jobsById.get(jobSelect.value);
    selectedJobId = job?.id || '';
    byId('addAhspJob').disabled = !job;
    if (!job) {
      selectedJobElement.hidden = true;
      return;
    }
    selectedJobElement.hidden = false;
    const ahspRate = job.overheadProfitKind === 'percent' ? job.overheadProfit : job.overheadProfit * 100;
    selectedJobElement.innerHTML = `<strong>${escapeHtml(job.code)} · ${escapeHtml(job.unit)}</strong><span>${escapeHtml(job.description)}</span><small>${job.components.length} komponen analisis · Overhead &amp; profit AHSP ${ahspRate.toLocaleString('id-ID')}% · harga sumber perlu diverifikasi</small>`;
  }

  function addAhspRow(job, quantity = '', overrides = {}) {
    const ahspRate = job.overheadProfitKind === 'percent' ? job.overheadProfit : job.overheadProfit * 100;
    const componentRows = job.components.map((component) => {
      const matchedBase = basePriceData(job, component);
      const rateSource = matchedBase
        ? `Daftar ${component.categoryCode === 'A' ? 'Upah' : component.categoryCode === 'B' ? 'Bahan' : 'Alat'} · baris ${matchedBase.source?.row ?? '?'}`
        : `AHSP2016 · baris ${component.source?.row ?? '?'}`;
      const initialPrice = Object.prototype.hasOwnProperty.call(overrides, component.id)
        ? overrides[component.id]
        : component.sourceUnitPrice;
      return `<tr data-rab-component><td>${escapeHtml(component.category)}</td><td><strong>${escapeHtml(component.description)}</strong><small>${escapeHtml(component.coefficient)} ${escapeHtml(component.unit)} × harga dasar <span>${escapeHtml(rateSource)}</span></small></td><td><input data-component-rate data-component-id="${escapeHtml(component.id)}" aria-label="Harga dasar ${escapeHtml(component.description)}" type="number" min="0" step="any" value="${escapeHtml(initialPrice)}" required></td><td data-component-amount>—</td></tr>`;
    }).join('');
    const row = document.createElement('article');
    row.className = 'rab-line-card';
    row.dataset.rabLine = '';
    row.dataset.mode = 'ahsp';
    row.dataset.jobId = job.id;
    row.innerHTML = `<header class="rab-line-header"><div><span class="rab-source-tag">PILIHAN AHSP · HARGA SUMBER PERLU DIVERIFIKASI</span><h3>${escapeHtml(job.description)}</h3><p>${escapeHtml(job.code)} · Sumber ${escapeHtml(job.source?.file)} / ${escapeHtml(job.source?.sheet)} baris ${escapeHtml(job.source?.row)} · satuan ${escapeHtml(job.unit)}</p></div><button type="button" class="rab-remove" data-remove-line aria-label="Hapus ${escapeHtml(job.description)}">×</button></header><div class="rab-line-inputs"><label>Volume pekerjaan<input data-line-quantity type="number" min="0.000001" step="any" value="${escapeHtml(quantity)}" required></label><label>Satuan<input data-line-unit value="${escapeHtml(job.unit)}" readonly></label><label>Harga satuan pekerjaan<strong class="rab-line-unit-price" data-line-unit-price>—</strong><small>Koefisien × harga dasar + OH&amp;P AHSP</small></label><label>Jumlah biaya pekerjaan<strong data-line-total>—</strong><small>Volume × harga satuan</small></label></div><details class="rab-component-details"><summary>Rincian koefisien dan harga dasar (${job.components.length} komponen)</summary><div class="rab-component-table-wrap"><table class="rab-component-table"><thead><tr><th>Jenis</th><th>Komponen AHSP &amp; koefisien</th><th>Harga dasar dapat diubah (Rp)</th><th>Jumlah komponen (Rp)</th></tr></thead><tbody>${componentRows}</tbody></table></div><p class="rab-source-warning">Harga awal berasal dari workbook. Wilayah dan tanggal harga tidak tersedia; verifikasi harga sebelum memakai hasil untuk penawaran.</p><p class="rab-ahsp-overhead">AHSP menyimpan OH&amp;P ${ahspRate.toLocaleString('id-ID')}% pada analisis pekerjaan ini; nilai tersebut sudah masuk ke harga satuan dan tidak dihitung ulang pada overhead tambahan RAB.</p></details>`;
    linesElement.append(row);
    byId('rabEmptyState').hidden = true;
    refresh();
  }

  function addManualRow(data = {}) {
    const row = document.createElement('article');
    row.className = 'rab-line-card rab-manual-line';
    row.dataset.rabLine = '';
    row.dataset.mode = 'manual';
    row.innerHTML = `<header class="rab-line-header"><div><span class="rab-manual-tag">PEKERJAAN MANUAL · BUKAN PILIHAN LANGSUNG DATABASE AHSP</span><h3>Pekerjaan khusus/manual</h3></div><button type="button" class="rab-remove" data-remove-line aria-label="Hapus pekerjaan manual">×</button></header><div class="rab-line-inputs rab-manual-inputs"><label>Uraian pekerjaan<input data-manual-description value="${escapeHtml(data.description || '')}" required></label><label>Volume<input data-line-quantity type="number" min="0" step="any" value="${escapeHtml(data.quantity ?? '')}" required></label><label>Satuan<input data-line-unit value="${escapeHtml(data.unit || '')}" maxlength="20" required></label><label>Harga satuan input Anda (Rp)<input data-manual-price type="number" min="0" step="any" value="${escapeHtml(data.unitPrice ?? '')}" required></label><label>Jumlah biaya pekerjaan<strong data-line-total>—</strong><small>Volume × harga satuan input</small></label></div>`;
    linesElement.append(row);
    byId('rabEmptyState').hidden = true;
    refresh();
  }

  function loadSampleRAB() {
    const hasContent = [...document.querySelectorAll('[data-project-field]')].some((input) => input.value.trim())
      || linesElement.querySelectorAll('[data-rab-line]').length > 0;
    if (hasContent && !window.confirm('Isi form dan draft RAB saat ini akan diganti dengan data contoh. Lanjutkan?')) return;

    document.querySelector('[data-project-field="customer"]').value = 'CONTOH / DATA DUMMY';
    document.querySelector('[data-project-field="phone"]').value = '';
    document.querySelector('[data-project-field="project"]').value = 'Contoh Renovasi Kitchen Set Rumah Tinggal';
    document.querySelector('[data-project-field="location"]').value = 'Bogor (lokasi dummy)';
    form.querySelectorAll('[data-charge]').forEach((input) => { input.value = '0'; });
    linesElement.replaceChildren();
    documentNumber = '';
    documentDate = '';
    documentNumberElement.textContent = 'Nomor dokumen dibuat saat RAB siap.';

    [
      { description: 'Pembongkaran kitchen set lama dan pembersihan area', quantity: 4, unit: 'm1', unitPrice: 150000 },
      { description: 'Pembuatan kabinet bawah kitchen set multipleks finishing HPL', quantity: 4, unit: 'm1', unitPrice: 2750000 },
      { description: 'Pembuatan kabinet atas kitchen set multipleks finishing HPL', quantity: 3, unit: 'm1', unitPrice: 2400000 },
      { description: 'Pengadaan dan pemasangan top table granit', quantity: 2.4, unit: 'm2', unitPrice: 1250000 },
      { description: 'Pemasangan backsplash dinding area kitchen', quantity: 2.4, unit: 'm2', unitPrice: 350000 },
      { description: 'Penyesuaian instalasi titik lampu area kitchen', quantity: 4, unit: 'titik', unitPrice: 175000 }
    ].forEach((item) => addManualRow(item));

    byId('rabPdfTemplate').value = 'professional';
    refresh();
    actionNotice.textContent = 'Data contoh berhasil dimuat. Semua baris bertanda pekerjaan manual dan seluruh harga hanya angka dummy untuk pengujian.';
    document.querySelector('.rab-project-card')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  function clearRABForm() {
    const hasContent = [...document.querySelectorAll('[data-project-field]')].some((input) => input.value.trim())
      || linesElement.querySelectorAll('[data-rab-line]').length > 0;
    if (hasContent && !window.confirm('Kosongkan seluruh identitas, rincian pekerjaan, dan draft RAB yang tersimpan di browser ini?')) return;
    document.querySelectorAll('[data-project-field]').forEach((input) => { input.value = ''; });
    form.querySelectorAll('[data-charge]').forEach((input) => { input.value = '0'; });
    linesElement.replaceChildren();
    documentNumber = '';
    documentDate = '';
    documentNumberElement.textContent = 'Nomor dokumen dibuat saat RAB siap.';
    try { localStorage.removeItem(STORAGE_KEY); } catch { /* The visible form can still be cleared. */ }
    refresh();
    actionNotice.textContent = 'Form RAB dan draft lokal telah dikosongkan.';
  }

  function readLines() {
    return [...linesElement.querySelectorAll('[data-rab-line]')].map((row, index) => {
      const quantityField = row.querySelector('[data-line-quantity]');
      const quantityRaw = quantityField?.value.trim() ?? '';
      if (quantityRaw === '') throw new TypeError(`Isi volume pekerjaan ${index + 1}.`);
      const quantity = Number(quantityRaw);
      if (!Number.isFinite(quantity) || quantity <= 0) throw new RangeError(`Volume pekerjaan ${index + 1} harus lebih besar dari nol.`);
      if (row.dataset.mode === 'manual') {
        const description = row.querySelector('[data-manual-description]').value.trim();
        const unit = row.querySelector('[data-line-unit]').value.trim();
        const priceRaw = row.querySelector('[data-manual-price]').value.trim();
        if (!description || !unit || priceRaw === '') throw new TypeError(`Lengkapi uraian, satuan, dan harga pekerjaan manual ke-${index + 1}.`);
        const unitPrice = Number(priceRaw);
        if (!Number.isFinite(unitPrice) || unitPrice < 0) throw new RangeError(`Harga pekerjaan manual ke-${index + 1} harus nol atau lebih.`);
        return { row, mode: 'manual', description, unit, quantity, unitPrice, jobId: null };
      }
      const job = jobsById.get(row.dataset.jobId);
      if (!job) throw new Error('Pilihan pekerjaan AHSP tidak ditemukan di katalog.');
      const priceOverrides = {};
      row.querySelectorAll('[data-component-rate]').forEach((input) => {
        const raw = input.value.trim();
        if (raw === '') throw new TypeError(`Isi harga dasar ${input.getAttribute('aria-label')}.`);
        const value = Number(raw);
        if (!Number.isFinite(value) || value < 0) throw new RangeError(`Harga dasar ${input.getAttribute('aria-label')} harus nol atau lebih.`);
        priceOverrides[input.dataset.componentId] = value;
      });
      const analysis = ADASRAB.calculateAhspUnitPrice(job, priceOverrides);
      const description = job.description;
      return { row, mode: 'ahsp', description, unit: job.unit, quantity, unitPrice: analysis.unitPrice, jobId: job.id, job, analysis };
    });
  }

  function currentCharges() {
    const values = {};
    form.querySelectorAll('[data-charge]').forEach((input) => { values[input.dataset.charge] = input.value.trim() === '' ? '' : Number(input.value); });
    return values;
  }

  function updateDocumentNumber() {
    if (!documentNumber) return;
    documentNumberElement.textContent = `Nomor dokumen: ${documentNumber} · ${documentDate}`;
  }

  function getDocumentIdentity() {
    if (!documentNumber) {
      const now = new Date();
      documentDate = new Intl.DateTimeFormat('id-ID', { dateStyle: 'long' }).format(now);
      const year = now.getFullYear();
      let suffix = '';
      try { suffix = crypto.randomUUID().replace(/-/g, '').slice(0, 10).toUpperCase(); }
      catch { suffix = `${now.getTime().toString(36)}${Math.random().toString(36).slice(2, 9)}`.toUpperCase(); }
      let used = [];
      try { used = JSON.parse(localStorage.getItem(NUMBER_KEY) || '[]'); } catch { used = []; }
      let candidate = '';
      let attempts = 0;
      do {
        const sequence = String(used.length + 1).padStart(4, '0');
        candidate = `ADAS/RAB/${year}/${sequence}-${suffix}`;
        if (used.includes(candidate)) {
          try { suffix = crypto.randomUUID().replace(/-/g, '').slice(0, 10).toUpperCase(); }
          catch { suffix = `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 9)}`.toUpperCase(); }
        }
        attempts += 1;
      } while (used.includes(candidate) && attempts < 10);
      if (used.includes(candidate)) throw new Error('Nomor dokumen unik tidak dapat dibuat. Muat ulang halaman dan coba lagi.');
      documentNumber = candidate;
      used.push(documentNumber);
      try { localStorage.setItem(NUMBER_KEY, JSON.stringify(used)); }
      catch { throw new Error('Penyimpanan nomor dokumen lokal penuh/tidak tersedia; hapus data situs atau gunakan perangkat/browser lain sebelum membuat RAB.'); }
      updateDocumentNumber();
      saveDraft();
    }
    return { number: documentNumber, date: documentDate };
  }

  function readIdentityFields() {
    const fields = {};
    document.querySelectorAll('[data-project-field]').forEach((input) => { fields[input.dataset.projectField] = input.value.trim(); });
    if (!fields.customer || !fields.project) throw new TypeError('Isi nama pelanggan dan nama proyek sebelum membuat dokumen.');
    return fields;
  }

  function readDocumentData() {
    const identityFields = readIdentityFields();
    const read = readLines();
    if (!read.length) throw new TypeError('Tambahkan minimal satu pekerjaan sebelum membuat RAB.');
    const charges = currentCharges();
    const calculation = ADASRAB.calculateDetailedRAB(read, charges);
    return { identityFields, rows: read, charges, calculation, identity: getDocumentIdentity() };
  }

  function refresh() {
    byId('rabLineCount').textContent = `${linesElement.querySelectorAll('[data-rab-line]').length} pekerjaan`;
    byId('rabEmptyState').hidden = linesElement.querySelectorAll('[data-rab-line]').length > 0;
    calculationMessage.textContent = '';
    result = null;
    let rows;
    try {
      rows = readLines();
      const calculation = ADASRAB.calculateDetailedRAB(rows, currentCharges());
      result = { rows, calculation };
      calculation.items.forEach((item, index) => {
        const row = rows[index].row;
        const unitPrice = row.querySelector('[data-line-unit-price]');
        if (unitPrice) unitPrice.textContent = money(item.unitPrice);
        row.querySelector('[data-line-total]').textContent = money(item.subtotal);
        row.querySelectorAll('[data-component-rate]').forEach((input) => {
          const component = rows[index].analysis.components.find((part) => part.id === input.dataset.componentId);
          if (component) input.closest('tr').querySelector('[data-component-amount]').textContent = money(component.amount);
        });
      });
      byId('rabSubtotal').textContent = money(calculation.subtotal);
      byId('rabOverhead').textContent = `${money(calculation.overhead)} (${calculation.overheadRate}%)`;
      byId('rabProfit').textContent = `${money(calculation.profit)} (${calculation.profitRate}%)`;
      byId('rabDirectCost').textContent = money(calculation.directAdditionalCost);
      byId('rabTax').textContent = `${money(calculation.tax)} (${calculation.taxRate}%)`;
      byId('rabTotal').textContent = money(calculation.total);
    } catch (problem) {
      calculationMessage.textContent = problem.message;
      if (!linesElement.querySelector('[data-rab-line]')) {
        ['rabSubtotal', 'rabOverhead', 'rabProfit', 'rabDirectCost', 'rabTax', 'rabTotal'].forEach((id) => { byId(id).textContent = '—'; });
      } else {
        byId('rabTotal').textContent = '—';
      }
    }
    const ready = Boolean(result && document.querySelector('[data-project-field="customer"]').value.trim() && document.querySelector('[data-project-field="project"]').value.trim());
    byId('previewRab').disabled = !ready;
    byId('downloadRab').disabled = !ready;
    byId('shareRab').disabled = !ready;
    saveDraft();
  }

  function saveDraft() {
    const draft = {
      documentNumber,
      documentDate,
      identity: Object.fromEntries([...document.querySelectorAll('[data-project-field]')].map((input) => [input.dataset.projectField, input.value])),
      charges: Object.fromEntries([...form.querySelectorAll('[data-charge]')].map((input) => [input.dataset.charge, input.value])),
      lines: [...linesElement.querySelectorAll('[data-rab-line]')].map((row) => row.dataset.mode === 'manual'
        ? { mode: 'manual', description: row.querySelector('[data-manual-description]').value, quantity: row.querySelector('[data-line-quantity]').value, unit: row.querySelector('[data-line-unit]').value, unitPrice: row.querySelector('[data-manual-price]').value }
        : { mode: 'ahsp', jobId: row.dataset.jobId, quantity: row.querySelector('[data-line-quantity]').value, priceOverrides: Object.fromEntries([...row.querySelectorAll('[data-component-rate]')].map((input) => [input.dataset.componentId, input.value])) })
    };
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(draft)); } catch { /* Keep active values in the page if storage is unavailable. */ }
  }

  function getPdfFileName(number) {
    return `${number.replace(/[^A-Z0-9-]+/gi, '-')}.pdf`;
  }

  function drawPdf(data) {
    const { jsPDF } = window.jspdf || {};
    if (!jsPDF) throw new Error('Pemuat PDF tidak tersedia. Muat ulang halaman dan coba kembali.');
    const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4', compress: true });
    const pageWidth = 210;
    const left = 14;
    const right = 196;
    const bottom = 278;
    const template = byId('rabPdfTemplate')?.value || 'professional';
    const accent = template === 'minimal' ? [74, 83, 91] : template === 'detail' ? [39, 92, 83] : [143, 112, 71];
    const charcoal = [39, 42, 36];
    const muted = [103, 107, 99];
    const identity = data.identity;
    const calculation = data.calculation;

    doc.setFillColor(37, 40, 35);
    doc.rect(0, 0, pageWidth, 4, 'F');
    if (logoDataUrl) {
      try { doc.addImage(logoDataUrl, 'PNG', left, 10, 26, 26); }
      catch { doc.setTextColor(...accent); doc.setFontSize(13); doc.setFont('helvetica', 'bold'); doc.text('ADAS INTERIOR', left, 22); }
    } else {
      doc.setTextColor(...accent); doc.setFontSize(13); doc.setFont('helvetica', 'bold'); doc.text('ADAS INTERIOR', left, 22);
    }
    doc.setTextColor(...charcoal);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(17);
    doc.text(template === 'minimal' ? 'RINGKASAN ANGGARAN BIAYA' : 'RENCANA ANGGARAN BIAYA', 48, 17);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(...muted);
    doc.text(template === 'minimal' ? 'Ringkasan estimasi pekerjaan' : template === 'detail' ? 'Rincian pekerjaan dan analisis harga satuan' : 'Estimasi pekerjaan berbasis analisis AHSP', 48, 23);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(...accent);
    doc.text(pdfText(data.identity.number), 48, 31);
    doc.setDrawColor(...accent);
    doc.setLineWidth(.45);
    doc.line(left, 40, right, 40);

    let y = 47;
    doc.setTextColor(...charcoal);
    doc.setFontSize(8.5);
    doc.setFont('helvetica', 'bold');
    doc.text('PELANGGAN', left, y);
    doc.text('PROYEK', 107, y);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    doc.text(pdfText(identity.customer), left, y + 5);
    doc.text(pdfText(identity.phone || '-'), left, y + 10);
    doc.text(pdfText(identity.project), 107, y + 5, { maxWidth: 88 });
    doc.text(pdfText(identity.location || '-'), 107, y + 10, { maxWidth: 88 });
    doc.setFontSize(8);
    doc.setTextColor(...muted);
    doc.text(`Tanggal: ${pdfText(data.identity.date)}`, left, y + 17);
    y += 26;

    const columns = template === 'detail' ? { no: 15, code: 23, description: 56, volume: 121, unit: 135, price: 149, amount: 175 } : { no: 15, code: 23, description: 31, volume: 126, unit: 140, price: 153, amount: 178 };
    const drawTableHeader = () => {
      doc.setFillColor(239, 235, 226);
      doc.rect(left, y - 4, right - left, 8, 'F');
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(7.2);
      doc.setTextColor(...charcoal);
      doc.text('NO', columns.no, y + 1);
      if (template === 'detail') doc.text('KODE AHSP / SUMBER', columns.code, y + 1);
      doc.text('URAIAN PEKERJAAN', columns.description, y + 1);
      doc.text('VOLUME', columns.volume, y + 1);
      doc.text('SAT.', columns.unit, y + 1);
      doc.text('HARGA SATUAN', columns.price, y + 1);
      doc.text('JUMLAH', columns.amount, y + 1);
      y += 9;
    };
    drawTableHeader();
    calculation.items.forEach((item, index) => {
      const sourceRow = data.rows[index];
      const code = sourceRow.mode === 'ahsp' ? sourceRow.job.code : 'MANUAL';
      const description = pdfText(item.description);
      const descriptionLines = doc.splitTextToSize(description, template === 'detail' ? 62 : 88);
      const codeLines = doc.splitTextToSize(pdfText(code), 30);
      const rowHeight = Math.max(descriptionLines.length, template === 'detail' ? codeLines.length : 1, 1) * 4 + 5;
      if (y + rowHeight > bottom) {
        doc.addPage();
        y = 17;
        drawTableHeader();
      }
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(7.1);
      doc.setTextColor(...charcoal);
      doc.text(String(index + 1), columns.no, y);
      if (template === 'detail') doc.text(codeLines, columns.code, y);
      doc.text(descriptionLines, columns.description, y);
      doc.text(pdfText(item.quantity), columns.volume, y, { maxWidth: 12 });
      doc.text(pdfText(item.unit), columns.unit, y, { maxWidth: 12 });
      doc.text(pdfText(money(item.unitPrice)), columns.price, y, { maxWidth: 24 });
      doc.text(pdfText(money(item.subtotal)), columns.amount, y, { maxWidth: 24 });
      y += rowHeight;
      doc.setDrawColor(226, 224, 217);
      doc.line(left, y - 2, right, y - 2);
    });

    const summary = [
      ['Subtotal pekerjaan', calculation.subtotal],
      [`Overhead tambahan (${calculation.overheadRate}%)`, calculation.overhead],
      [`Keuntungan tambahan (${calculation.profitRate}%)`, calculation.profit],
      ['Biaya langsung tambahan', calculation.directAdditionalCost],
      [`Pajak (${calculation.taxRate}%)`, calculation.tax]
    ];
    if (y + summary.length * 6 + 26 > bottom) { doc.addPage(); y = 20; }
    y += 4;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.5);
    summary.forEach(([label, amount]) => {
      doc.setTextColor(...muted);
      doc.text(pdfText(label), 119, y);
      doc.setTextColor(...charcoal);
      doc.text(pdfText(money(amount)), right, y, { align: 'right' });
      y += 6;
    });
    doc.setFillColor(37, 40, 35);
    doc.roundedRect(111, y, right - 111, 11, 1.2, 1.2, 'F');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10);
    doc.setTextColor(255, 255, 255);
    doc.text('TOTAL ESTIMASI', 115, y + 7);
    doc.text(pdfText(money(calculation.total)), right - 3, y + 7, { align: 'right' });
    y += 18;
    if (y + 35 > bottom) { doc.addPage(); y = 20; }
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8);
    doc.setTextColor(...accent);
    doc.text(template === 'minimal' ? 'INFORMASI' : 'CATATAN & KETENTUAN', left, y);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.4);
    doc.setTextColor(...muted);
    const notes = [
      'Dokumen ini adalah estimasi awal berdasarkan data dan harga yang dimasukkan atau dipilih pelanggan.',
      'Data harga dari workbook tidak mencantumkan tanggal maupun wilayah; verifikasi ulang sebelum menjadi penawaran.',
      'Pajak dan biaya tambahan hanya diterapkan sesuai persentase/nilai yang dimasukkan pada form.',
      'Pekerjaan berlabel MANUAL bukan pilihan langsung dari database AHSP.',
      'Konfirmasi spesifikasi, ketersediaan, lingkup pekerjaan, dan harga akhir bersama ADAS Interior.'
    ];
    const noteLines = doc.splitTextToSize(pdfText(notes.join(' ')), right - left);
    doc.text(noteLines, left, y + 5);
    y += 7 + noteLines.length * 3.5;
    if (y + 22 > bottom) { doc.addPage(); y = 20; }
    const totalPages = doc.getNumberOfPages();
    for (let page = 1; page <= totalPages; page += 1) {
      doc.setPage(page);
      doc.setDrawColor(...accent);
      doc.line(left, 280, right, 280);
      doc.setFontSize(8);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(...charcoal);
      doc.text('ADAS INTERIOR · Design · Plan · Build.', left, 285);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(7.5);
      doc.setTextColor(...muted);
      doc.text('Admin Desi 089663363038 · Admin Anisa +62 831-9473-0465', left, 289);
      doc.text('www.adasinterior.com', left, 293);
      doc.text(`Dokumen ${pdfText(data.identity.number)} · ${page}/${totalPages}`, right, 293, { align: 'right' });
    }
    return doc;
  }

  function createPdfBlob(data) { return drawPdf(data).output('blob'); }

  function downloadBlob(blob, name) {
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = name;
    link.style.display = 'none';
    document.body.append(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 60000);
  }

  function makeWhatsAppMessage(data) {
    const summary = data.calculation.items.slice(0, 6).map((item, index) => `${index + 1}. ${item.description} — ${item.quantity} ${item.unit} = ${money(item.subtotal)}`);
    if (data.calculation.items.length > 6) summary.push(`… dan ${data.calculation.items.length - 6} pekerjaan lainnya`);
    return [
      'Halo ADAS Interior, saya ingin konsultasi RAB berikut.',
      `Pelanggan: ${data.identityFields.customer}`,
      `No. RAB: ${data.identity.number}`,
      `Proyek: ${data.identityFields.project}`,
      `Lokasi: ${data.identityFields.location || '-'}`,
      `Total estimasi: ${money(data.calculation.total)}`,
      'Ringkasan pekerjaan:',
      ...summary,
      'PDF RAB sudah dibuat. Jika lampiran belum ikut terbagi, saya akan melampirkan file PDF yang telah diunduh.'
    ].join('\n');
  }

  function showPdfPreview() {
    const data = readDocumentData();
    const blob = createPdfBlob(data);
    if (pdfUrl) URL.revokeObjectURL(pdfUrl);
    pdfBlob = blob;
    pdfFileName = getPdfFileName(data.identity.number);
    pdfUrl = URL.createObjectURL(blob);
    byId('rabPdfPreview').src = pdfUrl;
    byId('openRabPdfTab').href = pdfUrl;
    byId('rabPreviewDialog').showModal();
    actionNotice.textContent = 'Pratinjau PDF dibuat. Jika tidak tampil di kotak ini, tekan “Buka PDF di tab baru”.';
  }

  function downloadPreviewPdf() {
    if (!pdfBlob || !pdfFileName) throw new Error('Buat pratinjau PDF terlebih dahulu.');
    downloadBlob(pdfBlob, pdfFileName);
    actionNotice.textContent = 'PDF yang sedang Anda lihat telah dikirim ke browser untuk diunduh. Periksa folder Download perangkat Anda.';
  }

  function downloadPdf() {
    const data = readDocumentData();
    downloadBlob(createPdfBlob(data), getPdfFileName(data.identity.number));
    actionNotice.textContent = 'File PDF telah dibuat dan perintah unduh dikirim ke browser. Periksa folder Download perangkat Anda.';
  }

  function encodeSharedRAB(data) {
    const rowData = [];
    for (let i = 0; i < data.calculation.items.length; i += 1) {
      const item = data.calculation.items[i];
      const sourceRow = data.rows[i];
      rowData.push({
        description: item.description,
        unit: item.unit,
        quantity: item.quantity,
        unitPrice: item.unitPrice,
        subtotal: item.subtotal,
        code: sourceRow.mode === 'ahsp' ? sourceRow.job.code : 'MANUAL'
      });
    }
    const calc = data.calculation;
    const snapshot = {
      version: 1,
      identityFields: data.identityFields,
      identity: data.identity,
      template: byId('rabPdfTemplate') ? byId('rabPdfTemplate').value : 'professional',
      rows: rowData,
      calculation: {
        items: rowData.map(function (row) {
          return {
            description: row.description,
            unit: row.unit,
            quantity: row.quantity,
            unitPrice: row.unitPrice,
            subtotal: row.subtotal
          };
        }),
        subtotal: calc.subtotal,
        overheadRate: calc.overheadRate,
        overhead: calc.overhead,
        profitRate: calc.profitRate,
        profit: calc.profit,
        directAdditionalCost: calc.directAdditionalCost,
        taxRate: calc.taxRate,
        tax: calc.tax,
        total: calc.total
      }
    };
    return btoa(unescape(encodeURIComponent(JSON.stringify(snapshot))));
  }

  function decodeSharedRAB(encoded) {
    const snapshot = JSON.parse(decodeURIComponent(escape(atob(decodeURIComponent(encoded)))));
    if (snapshot.version !== 1 || !snapshot.identityFields || !Array.isArray(snapshot.rows)
      || !snapshot.calculation || !Array.isArray(snapshot.calculation.items)
      || snapshot.rows.length !== snapshot.calculation.items.length) {
      throw new Error('Tautan RAB tidak valid atau versinya tidak didukung.');
    }
    return snapshot;
  }

  function renderSharedRAB(snapshot) {
    document.querySelector('.rab-user-guide')?.remove();
    document.querySelector('.rab-workspace')?.remove();
    const main = document.querySelector('main');
    const section = document.createElement('section');
    section.className = 'page-content page-card';
    section.style.maxWidth = '1100px';
    section.style.margin = '36px auto';
    const identity = snapshot.identityFields;
    const rows = snapshot.rows;
    section.innerHTML = `
      <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:14px">
        <div><p class="eyebrow">ADAS INTERIOR · RAB ONLINE</p><h1 style="margin:0">Rencana Anggaran Biaya</h1><p>Salinan RAB yang dibagikan. Angka dan rincian mengikuti dokumen saat tautan dibuat.</p></div>
        <button class="button-dark" type="button" id="sharedRabDownload">Unduh PDF lengkap ↓</button>
      </div>
      <hr>
      <div class="rab-project-grid">
        <p><strong>Pelanggan</strong><br>${escapeHtml(identity.customer || '-')}</p>
        <p><strong>Proyek</strong><br>${escapeHtml(identity.project || '-')}</p>
        <p><strong>Telepon</strong><br>${escapeHtml(identity.phone || '-')}</p>
        <p><strong>Lokasi</strong><br>${escapeHtml(identity.location || '-')}</p>
        <p><strong>Nomor RAB</strong><br>${escapeHtml(snapshot.identity.number || '-')}</p>
        <p><strong>Tanggal</strong><br>${escapeHtml(snapshot.identity.date || '-')}</p>
      </div>
      <div style="overflow-x:auto;margin-top:24px"><table style="width:100%;border-collapse:collapse;min-width:650px">
        <thead><tr><th>No.</th><th>Uraian pekerjaan</th><th>Volume</th><th>Satuan</th><th>Harga satuan</th><th>Jumlah</th></tr></thead>
        <tbody>${rows.map((row, index) => `<tr><td>${index + 1}</td><td>${escapeHtml(row.description)}</td><td>${escapeHtml(row.quantity)}</td><td>${escapeHtml(row.unit)}</td><td>${escapeHtml(money(row.unitPrice))}</td><td>${escapeHtml(money(row.subtotal))}</td></tr>`).join('')}</tbody>
      </table></div>
      <div style="max-width:460px;margin:22px 0 0 auto">
        <p>Subtotal pekerjaan <strong style="float:right">${money(snapshot.calculation.subtotal)}</strong></p>
        <p>Overhead tambahan <strong style="float:right">${money(snapshot.calculation.overhead)}</strong></p>
        <p>Keuntungan tambahan <strong style="float:right">${money(snapshot.calculation.profit)}</strong></p>
        <p>Biaya langsung tambahan <strong style="float:right">${money(snapshot.calculation.directAdditionalCost)}</strong></p>
        <p>Pajak <strong style="float:right">${money(snapshot.calculation.tax)}</strong></p>
        <hr><h2>Total estimasi <span style="float:right">${money(snapshot.calculation.total)}</span></h2>
      </div>
      <p class="location-copy">Dokumen ini merupakan estimasi. Pastikan spesifikasi, volume, harga, dan lingkup pekerjaan dikonfirmasi sebelum menjadi penawaran final.</p>
    `;
    main.replaceChildren(section);
    byId('sharedRabDownload').addEventListener('click', () => {
      try {
        const sharedData = {
          identityFields: snapshot.identityFields,
          identity: snapshot.identity,
          rows: snapshot.rows.map((row) => ({ mode: 'manual' })),
          calculation: snapshot.calculation
        };
        const blob = createPdfBlob(sharedData);
        downloadBlob(blob, getPdfFileName(snapshot.identity.number || 'ADAS-RAB'));
      } catch (error) {
        window.alert(error.message || 'PDF belum dapat dibuat pada perangkat ini.');
      }
    });
    const template = document.createElement('input');
    template.type = 'hidden';
    template.id = 'rabPdfTemplate';
    template.value = snapshot.template || 'professional';
    document.body.append(template);
    actionNotice.textContent = 'Anda sedang melihat salinan RAB yang dibagikan.';
  }

  function initializeSharedLogo() {
    const image = new Image();
    image.onload = () => {
      try {
        const canvas = document.createElement('canvas');
        canvas.width = image.naturalWidth;
        canvas.height = image.naturalHeight;
        canvas.getContext('2d').drawImage(image, 0, 0);
        logoDataUrl = canvas.toDataURL('image/png');
      } catch { logoDataUrl = ''; }
      logoReady = true;
    };
    image.onerror = () => { logoReady = true; };
    image.src = logoUrl.href;
  }

  function shareOrSendWhatsApp() {
    const data = readDocumentData();
    const encoded = encodeSharedRAB(data);
    const shareUrl = new URL(window.location.pathname, window.location.origin);
    shareUrl.hash = 'shared=' + encodeURIComponent(encoded);
    const message = [
      'Berikut halaman RAB ADAS Interior untuk Anda lihat:',
      shareUrl.toString(),
      'Buka tautan untuk melihat rincian lengkap dan mengunduh PDF.'
    ].join('\\n');
    window.location.href = 'https://wa.me/?text=' + encodeURIComponent(message);
    actionNotice.textContent = 'Membuka WhatsApp dengan tautan RAB. Pilih kontak tujuan untuk mengirimkannya.';
  }

  function hydrateDraftLines(draft) {
    (draft.lines || []).forEach((line) => {
      if (line.mode === 'manual') addManualRow(line);
      else {
        const job = jobsById.get(line.jobId);
        if (job) addAhspRow(job, line.quantity, line.priceOverrides || {});
      }
    });
  }

  function initializeLogo() {
    const image = new Image();
    image.onload = () => {
      try {
        const canvas = document.createElement('canvas');
        canvas.width = image.naturalWidth;
        canvas.height = image.naturalHeight;
        canvas.getContext('2d').drawImage(image, 0, 0);
        logoDataUrl = canvas.toDataURL('image/png');
      } catch { logoDataUrl = ''; }
      logoReady = true;
      refresh();
    };
    image.onerror = () => { logoReady = true; refresh(); };
    image.src = logoUrl.href;
  }

  const sharedMatch = window.location.hash.match(/^#shared=(.+)$/);
  if (sharedMatch) {
    try {
      const snapshot = decodeSharedRAB(sharedMatch[1]);
      renderSharedRAB(snapshot);
      initializeSharedLogo();
      return;
    } catch (error) {
      actionNotice.textContent = error.message || 'Tautan RAB tidak dapat dibuka.';
    }
  }

  categorySelect.addEventListener('change', populateSubcategories);
  subcategorySelect.addEventListener('change', refreshJobResults);
  searchInput.addEventListener('input', refreshJobResults);
  jobSelect.addEventListener('change', showSelectedJob);
  byId('addAhspJob').addEventListener('click', () => {
    const job = jobsById.get(selectedJobId);
    if (job) addAhspRow(job);
  });
  byId('addManualJob').addEventListener('click', () => addManualRow());
  byId('loadRabSample').addEventListener('click', loadSampleRAB);
  byId('clearRabForm').addEventListener('click', clearRABForm);
  linesElement.addEventListener('input', refresh);
  linesElement.addEventListener('change', refresh);
  linesElement.addEventListener('click', (event) => {
    const button = event.target.closest('[data-remove-line]');
    if (button) { button.closest('[data-rab-line]').remove(); refresh(); }
  });
  form.querySelectorAll('[data-charge]').forEach((input) => {
    input.addEventListener('input', refresh);
    input.addEventListener('change', refresh);
  });
  document.querySelectorAll('[data-project-field]').forEach((input) => {
    input.addEventListener('input', refresh);
    input.addEventListener('change', refresh);
  });
  byId('previewRab').addEventListener('click', () => {
    try { showPdfPreview(); } catch (error) { actionNotice.textContent = error.message; }
  });
  byId('downloadRab').addEventListener('click', () => {
    try { downloadPdf(); } catch (error) { actionNotice.textContent = error.message; }
  });
  byId('shareRab').addEventListener('click', () => {
    try { shareOrSendWhatsApp(); } catch (error) { actionNotice.textContent = error.message; }
  });
  byId('rabAiKeySave').addEventListener('click', () => {
    const keyInput = byId('rabAiKey');
    const key = keyInput.value.trim();
    if (!key) { setAIStatus('Tempel API key Anthropic terlebih dahulu.', true); return; }
    try { localStorage.setItem(AI_KEY_STORAGE, key); keyInput.value = ''; setAIStatus('API key tersimpan hanya di browser ini.'); updateAIAvailability(); }
    catch { setAIStatus('Browser tidak dapat menyimpan key. Periksa pengaturan penyimpanan browser.', true); }
  });
  byId('rabAiKeyClear').addEventListener('click', () => {
    localStorage.removeItem(AI_KEY_STORAGE);
    byId('rabAiKey').value = '';
    setAIStatus('API key dihapus dari browser ini.');
    updateAIAvailability();
  });
  byId('rabAiCalculate').addEventListener('click', runAICalculation);
  byId('rabAiReview').addEventListener('click', reviewRABWithAI);
  byId('rabAiAttach').addEventListener('click', () => byId('rabAiFiles').click());
  byId('rabAiFiles').addEventListener('change', (event) => acceptAIFiles(event.target.files));
  byId('rabAiFileList').addEventListener('click', (event) => {
    const remove = event.target.closest('[data-remove-ai-file]');
    if (!remove) return;
    aiPendingFiles.splice(Number(remove.dataset.removeAiFile), 1);
    renderPendingAIFileList();
  });
  byId('rabAiChatInput').addEventListener('input', (event) => {
    event.target.style.height = 'auto';
    event.target.style.height = `${Math.min(event.target.scrollHeight, 160)}px`;
    updateAIAvailability();
  });
  byId('rabAiChatInput').addEventListener('keydown', (event) => {
    if (event.key === 'Enter' && !event.shiftKey) { event.preventDefault(); if (!byId('rabAiSend').disabled) sendAIChatMessage(); }
  });
  byId('rabAiSend').addEventListener('click', sendAIChatMessage);
  byId('rabAiNewChat').addEventListener('click', () => {
    aiConversation = [];
    aiPendingFiles = [];
    byId('rabAiChatInput').value = '';
    byId('rabAiChatLog').querySelectorAll('.rab-ai-chat-message').forEach((message) => message.remove());
    byId('rabAiChatEmpty').hidden = false;
    byId('rabAiChatEmpty').textContent = 'Percakapan baru. Ketik pertanyaan atau lampirkan file/foto untuk memulai.';
    renderPendingAIFileList();
    setAIStatus('Percakapan baru siap.');
  });
  updateAIAvailability();
  byId('rabAiCancel').addEventListener('click', () => { aiDraft = null; byId('rabAiPreview').hidden = true; setAIStatus('Pratinjau dibatalkan. RAB Anda tidak berubah.'); });
  byId('rabAiApply').addEventListener('click', () => {
    if (!aiDraft || !window.confirm(`Terapkan ${aiDraft.items.length} item draf AI ke RAB? Baris RAB saat ini akan diganti dan dapat dipulihkan dengan tombol Urungkan.`)) return;
    aiUndoSnapshot = snapshotCurrentLines();
    linesElement.replaceChildren();
    byId('rabEmptyState').hidden = true;
    aiDraft.items.forEach((item) => addManualRow({ description: item.description, unit: item.unit, quantity: item.quantity, unitPrice: item.unitPrice }));
    aiDraft = null;
    byId('rabAiPreview').hidden = true;
    updateAIAvailability();
    setAIStatus('Draf diterapkan sebagai pekerjaan manual. Jumlah dan total dihitung oleh kalkulator. Gunakan Urungkan untuk memulihkan RAB sebelumnya.');
  });
  byId('rabAiUndo').addEventListener('click', () => {
    if (!aiUndoSnapshot) return;
    const snapshot = aiUndoSnapshot;
    aiUndoSnapshot = null;
    restoreLineSnapshot(snapshot);
    updateAIAvailability();
    setAIStatus('Baris RAB sebelum penerapan AI telah dipulihkan.');
  });
  byId('downloadRabPreview').addEventListener('click', () => {
    try { downloadPreviewPdf(); } catch (error) { actionNotice.textContent = error.message; }
  });
  byId('closeRabPreview').addEventListener('click', () => byId('rabPreviewDialog').close());
  byId('rabPreviewDialog').addEventListener('close', () => {
    byId('rabPdfPreview').removeAttribute('src');
    byId('openRabPdfTab').removeAttribute('href');
    if (pdfUrl) URL.revokeObjectURL(pdfUrl);
    pdfUrl = '';
    pdfBlob = null;
    pdfFileName = '';
  });
  byId('rabPreviewDialog').addEventListener('click', (event) => {
    if (event.target === byId('rabPreviewDialog')) byId('rabPreviewDialog').close();
  });

  fetch(catalogUrl)
    .then((response) => {
      if (!response.ok) throw new Error(`Katalog AHSP gagal dimuat (${response.status}).`);
      return response.json();
    })
    .then((data) => {
      catalog = data;
      updateAIAvailability();
      jobsById = new Map(data.jobs.map((job) => [job.id, job]));
      populateCategories();
      noticeElement.textContent = `Data sumber: ${data.source.file} · ${data.source.ahspSheet}. ${data.jobs.length} uraian analisis pada ${data.categories.length} kategori dan ${data.categories.reduce((sum, category) => sum + category.subcategories.length, 0)} subkategori. Daftar harga: ${data.baseRates.materials.length} bahan, ${data.baseRates.labor.length} upah, ${data.baseRates.equipment.length} alat. ${data.source.notice}`;
      let draft;
      try { draft = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null'); } catch { draft = null; }
      if (draft) {
        Object.entries(draft.identity || {}).forEach(([key, value]) => {
          const input = document.querySelector(`[data-project-field="${key}"]`);
          if (input) input.value = value;
        });
        Object.entries(draft.charges || {}).forEach(([key, value]) => {
          const input = document.querySelector(`[data-charge="${key}"]`);
          if (input) input.value = value;
        });
        documentNumber = draft.documentNumber || '';
        documentDate = draft.documentDate || '';
        updateDocumentNumber();
        hydrateDraftLines(draft);
      }
      refreshJobResults();
      refresh();
    })
    .catch((error) => {
      noticeElement.textContent = `${error.message} Pekerjaan berbasis AHSP belum tersedia; coba muat ulang halaman.`;
      noticeElement.classList.add('rab-load-error');
    });

  initializeLogo();
})();
