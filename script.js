const basePath = new URL(document.querySelector('base')?.href || '/Adas-interior/', window.location.origin).pathname.replace(/Adas-interior/\/+$/, '');
const path = window.location.pathname.slice(basePath.length).replace(/Adas-interior/\/+$/, '') || '/Adas-interior/';
const header = document.querySelector('#header');
const menuButton = document.querySelector('#menuButton');
const nav = document.querySelector('#nav');

if (menuButton && nav) {
  menuButton.addEventListener('click', () => {
    const isOpen = nav.classList.toggle('open');
    menuButton.setAttribute('aria-expanded', String(isOpen));
  });
}

window.addEventListener('scroll', () => {
  if (header && path === '/Adas-interior/') {
    header.style.background = window.scrollY > 100 ? 'rgba(255,252,246,.96)' : 'transparent';
  }
});

const track = document.querySelector('#projectTrack');
document.querySelector('#nextProject')?.addEventListener('click', () => track.scrollBy({ left: 380, behavior: 'smooth' }));
document.querySelector('#prevProject')?.addEventListener('click', () => track.scrollBy({ left: -380, behavior: 'smooth' }));

document.querySelectorAll('[data-demo-form]').forEach((form) => {
  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (!form.reportValidity()) return;
    const site = await fetch('/Adas-interior/site-data.json').then((response) => response.json());
    const fields = [...new FormData(form).entries()].map(([key, value]) => `${key}: ${value}`).join('\n');
    const context = form.closest('main')?.querySelector('h1')?.textContent.trim().replace(/Adas-interior/\s+/g, ' ') || 'Konsultasi';
    const text = `Halo ADAS Interior, saya mengisi form ${context}\n${fields}`;
    const message = form.querySelector('[data-form-success]');
    if (message) {
      message.hidden = false;
      message.textContent = 'Data belum dikirim atau disimpan di server. Klik tombol WhatsApp untuk membuka percakapan dengan pesan yang telah divalidasi.';
    }
    window.open(`https://wa.me/${site.whatsapp}?text=${encodeURIComponent(text)}`, '_blank', 'noopener,noreferrer');
  });
});
