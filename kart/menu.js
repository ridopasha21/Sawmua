// Bu üst menü dar ekranlarda açılır; JavaScript yoksa bağlantılar görünür kalır.
const dugme = document.getElementById('kart-menu');
const menu = document.getElementById('kart-moduller');
const muayene = menu.querySelector('.kart-muayene');
const genis = matchMedia('(min-width: 960px)');

function gorunum(acik) {
  dugme.hidden = genis.matches;
  dugme.setAttribute('aria-expanded', String(!genis.matches && acik));
  menu.hidden = !genis.matches && !acik;
}

dugme.addEventListener('click', () => gorunum(dugme.getAttribute('aria-expanded') !== 'true'));
genis.addEventListener('change', () => {
  const odak = document.activeElement;
  gorunum(false);
  if (!genis.matches && menu.contains(odak)) dugme.focus();
  if (genis.matches && odak === dugme) menu.querySelector('a').focus();
});
// Geniş ekranda Muayene listesi açılır kutudur; dışına dokununca ya da Escape ile kapanır.
document.addEventListener('pointerdown', olay => { if (genis.matches && !muayene.contains(olay.target)) muayene.open = false; });
document.querySelector('.kart-ust').addEventListener('keydown', olay => {
  if (olay.key === 'Escape' && genis.matches && muayene.open) {
    muayene.open = false;
    muayene.querySelector('summary').focus();
  }
  if (olay.key === 'Escape' && dugme.getAttribute('aria-expanded') === 'true') {
    gorunum(false);
    dugme.focus();
  }
});
gorunum(false);
