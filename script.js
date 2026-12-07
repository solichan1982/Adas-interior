const basePath = new URL(document.querySelector('base')?.href || '/', window.location.origin).pathname.replace(/\/+$/, '');
const path = window.location.pathname.slice(basePath.length).replace(/\/+$/, '') || '/';
const header = document.querySelector('#header');
const menuButton = document.querySelector('#menuButton');
const nav = document.querySelector('#nav');
const requestedType = new URLSearchParams(window.location.search).get('jenis');

// Legacy generated pages may still contain the old navigation label.
// Normalize the visible top-bar item to the current Furniture Custom route.
const furnitureNav = nav?.querySelector('a[data-nav$="/mebel"], a[href$="/mebel"]');
if (furnitureNav) {
  furnitureNav.textContent = 'Furniture Custom';
  furnitureNav.href = `${basePath}/furniture-custom` || '/furniture-custom';
  furnitureNav.dataset.nav = furnitureNav.href;
  furnitureNav.classList.toggle('active', path === '/furniture-custom' || path.startsWith('/furniture-custom/'));
}
if (requestedType) {
  const typeField = document.querySelector('[name="Jenis pekerjaan"]');
  const notesField = document.querySelector('[name="Deskripsi kebutuhan"]');
  if (typeField) {
    const requestedLabel = requestedType.replace(/-/g, ' ').toLowerCase();
    const option = [...typeField.options].find((item) => item.textContent.trim().toLowerCase() === requestedLabel);
    typeField.value = option ? option.value : 'Lainnya';
  }
  if (notesField) notesField.value = `Kebutuhan terkait: ${requestedType.replace(/-/g, ' ')}`;
}

if (menuButton && nav) {
  menuButton.addEventListener('click', () => {
    const isOpen = nav.classList.toggle('open');
    menuButton.setAttribute('aria-expanded', String(isOpen));
  });
}

const track = document.querySelector('#projectTrack');
document.querySelector('#nextProject')?.addEventListener('click', () => track.scrollBy({ left: 380, behavior: 'smooth' }));
document.querySelector('#prevProject')?.addEventListener('click', () => track.scrollBy({ left: -380, behavior: 'smooth' }));

const productFilters = document.querySelectorAll('[data-product-filter]');
const productCards = document.querySelectorAll('[data-product-group]');
productFilters.forEach((button) => {
  button.addEventListener('click', () => {
    const filter = button.dataset.productFilter;
    productFilters.forEach((item) => item.classList.toggle('active', item === button));
    productCards.forEach((card) => {
      card.hidden = filter !== 'all' && card.dataset.productGroup !== filter;
    });
  });
});

document.querySelectorAll('[data-banner-video-open]').forEach((trigger) => {
  const dialog = trigger.parentElement.querySelector('.banner-video-dialog');
  const player = dialog?.querySelector('[data-banner-video-player]');
  const closeButton = dialog?.querySelector('[data-banner-video-close]');
  if (!dialog || !player) return;

  trigger.addEventListener('click', async () => {
    dialog.showModal();
    player.muted = false;
    try {
      await player.play();
    } catch {
      player.focus();
    }
  });
  closeButton?.addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', (event) => {
    if (event.target === dialog) dialog.close();
  });
  dialog.addEventListener('close', () => {
    player.pause();
    player.currentTime = 0;
  });
});

document.querySelectorAll('[data-demo-form]').forEach((form) => {
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    if (!form.reportValidity()) return;
    const whatsapp = document.body.dataset.whatsapp;
    if (!whatsapp) throw new Error('Nomor WhatsApp tidak tersedia pada halaman ini.');
    const fields = [...new FormData(form).entries()].map(([key, value]) => `${key}: ${value}`).join('\n');
    const context = form.closest('main')?.querySelector('h1')?.innerText.trim().replace(/\s+/g, ' ') || 'Konsultasi';
    const text = `Halo ADAS Interior, saya mengisi form ${context}\n${fields}`;
    const message = form.querySelector('[data-form-success]');
    if (message) {
      message.hidden = false;
      message.textContent = 'Membuka WhatsApp dengan draf pesan. Anda HARUS menekan tombol KIRIM di WhatsApp agar kami menerima permintaan. Situs tidak menyimpan data Anda.';
    }
    window.location.assign(`https://wa.me/${whatsapp}?text=${encodeURIComponent(text)}`);
  });
});
