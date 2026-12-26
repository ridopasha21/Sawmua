// “Nasıl kullanılır?” anlatımı: seçili işin dört adımı sırayla oynar.
// Hareketi azalt ayarı açıksa kendiliğinden oynamaz; bütün adımlar açık durur, adıma dokununca o an gösterilir.
const kok = document.getElementById('nasil');
const sekmeler = [...kok.querySelectorAll('[role=tab]')], durdur = document.getElementById('anlatim-durdur');
const azHareket = matchMedia('(prefers-reduced-motion:reduce)');
const SURE = 2600, SON = 4200;
let oynuyor = !azHareket.matches, gorunur = false, zaman = 0;

const sahne = () => kok.querySelector('.anlatim-sahne:not([hidden])');
function goster(adim) {
  const s = sahne(); s.dataset.adim = adim; kok.dataset.adim = adim;   // maskot da adıma uyar
  s.querySelectorAll('[data-git]').forEach(b => Number(b.dataset.git) === adim ? b.setAttribute('aria-current', 'step') : b.removeAttribute('aria-current'));
}
function bastan() {
  goster(0); void sahne().offsetWidth;   // geçişler sıfırdan başlasın
  goster(1);
}
function kur() {
  clearTimeout(zaman);
  durdur.textContent = oynuyor ? 'Durdur' : 'Oynat';
  if (!oynuyor || !gorunur || document.hidden) return;
  const adim = Number(sahne().dataset.adim);
  zaman = setTimeout(() => { adim >= 4 ? bastan() : goster(adim + 1); kur(); }, adim >= 4 ? SON : SURE);
}
function sec(sekme, odak = false) {
  for (const t of sekmeler) {
    const secili = t === sekme;
    t.setAttribute('aria-selected', secili); t.tabIndex = secili ? 0 : -1;
    document.getElementById(t.getAttribute('aria-controls')).hidden = !secili;
  }
  kok.dataset.is = sekme.id.replace('sekme-', '');   // her işin maskotu ayrı
  if (odak) sekme.focus();
  if (azHareket.matches) goster(4); else bastan();
  kur();
}
sekmeler.forEach((t, i) => {
  t.addEventListener('click', () => sec(t));
  t.addEventListener('keydown', e => {
    const yon = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
    if (yon) { e.preventDefault(); sec(sekmeler.at((i + yon) % sekmeler.length), true); }
  });
});
kok.addEventListener('click', e => {
  const b = e.target.closest('[data-git]'); if (!b) return;
  oynuyor = false; goster(Number(b.dataset.git)); kur();
});
durdur.addEventListener('click', () => { oynuyor = !oynuyor; if (oynuyor && sahne().dataset.adim === '4') bastan(); kur(); });
document.addEventListener('visibilitychange', kur);
azHareket.addEventListener('change', () => { oynuyor = !azHareket.matches; if (!oynuyor) goster(4); kur(); });
durdur.hidden = false;
if (oynuyor) goster(1);
new IntersectionObserver(([g]) => { if (g.isIntersecting && !gorunur && oynuyor) bastan(); gorunur = g.isIntersecting; kur(); }, { threshold: .3 }).observe(kok);

// Açılış sahnesi: ana sayfaya her gelişte oynar (karar: index.html başındaki betik), dokununca sayfaya dönüşür.
const kapak = document.documentElement.classList;
const sahneAc = () => import('./anasayfa-yolculuk.js').then(m => m.oynat()).catch(() => kapak.remove('acilis'));
// Sayfa geç yüklendiyse sahne araya girmez.
if (kapak.contains('acilis')) performance.now() - globalThis.sahneBasi < 3500 ? sahneAc() : kapak.remove('acilis');
// Tarayıcının geri düğmesi sayfayı bellekten getirir; o zaman da oynar.
addEventListener('pageshow', e => { if (e.persisted && globalThis.sahneOynar?.()) { kapak.add('acilis'); sahneAc(); } });
