// Bölümler arası geçiş: ticaret yollarıyla dünya; araştırma bölümlerinde çekicinin röntgeni. Yarısı eski sayfada, yarısı yeni sayfada oynar:
// yeni sayfadaki yarısını panel.css yapar (::view-transition-old). Tarayıcı bunu bilmiyorsa yalnız ilk yarı görünür.
import { sahneOynar } from './animasyon.js';

const kok = new URL('../', import.meta.url), resim = ad => new URL('./gecis-' + ad + '.webp', import.meta.url).href;
const RESIM = { ucak: resim('ucak'), tir: resim('tir'), rontgen: resim('rontgen') };
const ARASTIRMA = new Set(['kart', 'sorf', 'avci', 'tarife-yil', 'tarife', 'gtip', 'karsilastir-tarih']);
const SURE = { dunya: 640, rontgen: 720 };   // bu kadar sonra yola çıkılır; sayfa bu sırada inmeye başlar
let ortu = null, zaman = 0, kare = 0;

const bolumAdi = (u, site = kok.href) => new URL(u).pathname.slice(new URL(site).pathname.length).replace(/index\.html$/, '').replace(/\/$/, '');
/** Bağlantı sitenin başka bir bölümüne gidiyorsa geçişin adı, değilse null. */
export function gecisTuru(hedef, burasi, site = kok.href) {
  const h = new URL(hedef, burasi);
  if (!h.href.startsWith(site) || !/(\/|\.html)$/.test(h.pathname) || bolumAdi(h, site) === bolumAdi(burasi, site)) return null;
  return ARASTIRMA.has(bolumAdi(h, site)) ? 'rontgen' : 'dunya';
}
const og = (ad, at = {}, ...c) => { const e = Object.assign(document.createElement(ad), at); e.append(...c); return e; };
function kaldir() { clearTimeout(zaman); cancelAnimationFrame(kare); ortu?.remove(); ortu = null; }
const KUR = {
  dunya() {
    const tuval = og('canvas', { className: 'gecis-dunya' });
    import('./gecis-dunya.js').then(m => { if (!ortu) return; const ciz = m.dunya(tuval, innerWidth, innerHeight, Math.min(2, devicePixelRatio || 1)); let bas = 0; const f = t => { bas ||= t; ciz((t - bas) / SURE.dunya); kare = requestAnimationFrame(f); }; kare = requestAnimationFrame(f); }).catch(() => {});
    return [og('div', { className: 'gecis-uzay' }), tuval, og('img', { className: 'gecis-ucak', src: RESIM.ucak, alt: '' })];
  },
  rontgen() {
    const tir = ad => og('div', { className: 'gecis-yari gecis-yari-' + ad }, og('img', { src: RESIM[ad], alt: '' }));
    return [og('div', { className: 'gecis-gok' }), og('div', { className: 'gecis-tarama' }, tir('tir'), tir('rontgen'), og('i', { className: 'gecis-isin' }))];
  },
};
function gec(adres, tur) {
  ortu = og('div', { className: 'gecis no-print', ariaHidden: 'true' });
  ortu.append(...KUR[tur]()); document.body.append(ortu);
  let gitti = false; const git = () => { if (gitti) return; gitti = true; clearTimeout(zaman); location.assign(adres); zaman = setTimeout(kaldir, 6000); };
  ortu.addEventListener('click', git);   // beklemek istemeyen dokunup geçer
  fetch(adres).catch(() => {});
  zaman = setTimeout(git, SURE[tur]);
}
if (globalThis.document) {
  document.addEventListener('click', e => {
    const a = e.target.closest?.('a[href]');
    if (!a || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || a.hasAttribute('download') || (a.target && a.target !== '_self')) return;
    if (ortu) return e.preventDefault();
    const tur = sahneOynar() && gecisTuru(a.href, location.href); if (!tur) return;
    e.preventDefault(); gec(a.href, tur);
  });
  addEventListener('pageshow', e => { if (e.persisted) kaldir(); });   // geri dönüldüğünde örtü kalmasın
  if (sahneOynar()) (globalThis.requestIdleCallback ?? setTimeout)(() => { for (const r of Object.values(RESIM)) new Image().src = r; import('./gecis-dunya.js').catch(() => {}); });
}
