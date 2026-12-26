// Bölümler arası geçiş: açılış sahnesindeki uçak ekranı geçer, arkasındaki gece örtüsü yeni sayfada açılır.
// Yeni sayfadaki yarısını panel.css yapar (::view-transition-old). Ana sayfanın kendi açılışı olduğu için oraya giderken oynamaz.
const kok = new URL('../', import.meta.url), resim = new URL('./gecis-ucagi.webp', import.meta.url).href;
const SURE = 520;   // örtü kapanır kapanmaz yola çıkılır
const oynar = () => !globalThis.sahneKapali && !matchMedia('(prefers-reduced-motion:reduce)').matches && !navigator.connection?.saveData;
let ortu = null, zaman = 0;

/** Bağlantı sitenin başka bir bölümüne mi gidiyor? */
export function bolumMu(hedef, burasi, site = kok.href) {
  const h = new URL(hedef, burasi), yol = u => new URL(u).pathname.replace(/index\.html$/, '');
  return h.href.startsWith(site) && /(\/|\.html)$/.test(h.pathname) && yol(h) !== yol(burasi) && yol(h) !== yol(site);
}
function kaldir() { clearTimeout(zaman); ortu?.remove(); ortu = null; }
function gec(adres) {
  const og = (ad, at) => Object.assign(document.createElement(ad), at);
  ortu = og('div', { className: 'gecis no-print', ariaHidden: 'true' });
  ortu.append(og('div', { className: 'gecis-gok' }), og('img', { className: 'gecis-ucak', src: resim, alt: '' }));
  document.body.append(ortu);
  let gitti = false; const git = () => { if (gitti) return; gitti = true; clearTimeout(zaman); location.assign(adres); zaman = setTimeout(kaldir, 6000); };
  ortu.addEventListener('click', git);   // beklemek istemeyen dokunup geçer
  fetch(adres).catch(() => {});          // sayfa, uçak geçerken yola çıkar
  zaman = setTimeout(git, SURE);
}
if (globalThis.document) {
  document.addEventListener('click', e => {
    const a = e.target.closest?.('a[href]');
    if (!a || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || a.hasAttribute('download') || (a.target && a.target !== '_self')) return;
    if (ortu) return e.preventDefault();
    if (!oynar() || !bolumMu(a.href, location.href)) return;
    e.preventDefault(); gec(a.href);
  });
  addEventListener('pageshow', e => { if (e.persisted) kaldir(); });   // geri dönüldüğünde örtü kalmasın
  if (oynar()) (globalThis.requestIdleCallback ?? setTimeout)(() => { new Image().src = resim; });
}
