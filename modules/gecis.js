// Bölümler arası geçiş: ticaret yollarıyla dünya; araştırma bölümlerinde çekicinin röntgeni. Yarısı eski sayfada, yarısı yeni sayfada oynar:
// yeni sayfadaki yarısını panel.css yapar (::view-transition-old). Tarayıcı bunu bilmiyorsa çıkış da eski sayfada oynar, sonra yola çıkılır.
import { sahneOynar } from './animasyon.js';

const kok = new URL('../', import.meta.url), YER = { ucak: './gecis-ucak-ust.webp', ay: '../ay.webp', tir: './gecis-tir.webp', rontgen: './gecis-rontgen.webp' }, RESIM = {};
const resim = ad => RESIM[ad] ??= og('img', { src: new URL(YER[ad], import.meta.url).href, alt: '' }), cozul = ad => { const r = resim(ad); return r.decode().then(() => r); };
const ARASTIRMA = new Set(['kart', 'sorf', 'avci', 'tarife-yil', 'tarife', 'gtip', 'karsilastir-tarih']);
// Geçiş görünmeye başladıktan bu kadar sonra yola çıkılır; yeni sayfa bu sırada iner. Çekicinin gelişi (panel.css: gecis-sur) bundan kısa olmalı ki ortada bütünüyle görünsün.
const SURE = { dunya: 2200, rontgen: 1500 }, CIKIS = 500, BEKLE = 1200, IKI_SAYFA = 'CSSViewTransitionRule' in globalThis;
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
// Önce zemin gelir; resimler hazır olunca geçişin kendisi eklenir, süre o an başlar.
const KUR = {
  async dunya() {
    const [m, ucak, ay] = await Promise.all([import('./gecis-dunya.js'), cozul('ucak'), cozul('ay')]); if (!ortu) return;
    const tuval = og('canvas', { className: 'gecis-dunya' }), ciz = m.dunya(tuval, innerWidth, innerHeight, Math.min(2, devicePixelRatio || 1), { ucak, ay }); let bas = 0;
    const f = t => { bas ||= t; ciz((t - bas) / 1000); kare = requestAnimationFrame(f); }; kare = requestAnimationFrame(f);
    return [tuval];
  },
  async rontgen() {
    const l = await Promise.all(['tir', 'rontgen'].map(cozul)), yari = (ad, r) => og('div', { className: 'gecis-yari gecis-yari-' + ad }, r.cloneNode());
    return [og('div', { className: 'gecis-tarama' }, yari('tir', l[0]), yari('rontgen', l[1]), og('i', { className: 'gecis-isin' }))];
  },
};
function gec(adres, tur) {
  const o = ortu = og('div', { className: 'gecis no-print', ariaHidden: 'true' }, og('div', { className: tur === 'dunya' ? 'gecis-uzay' : 'gecis-gok' })); document.body.append(o);
  let gitti = false; const git = () => { if (gitti) return; gitti = true; clearTimeout(zaman); location.assign(adres); zaman = setTimeout(kaldir, 6000); };
  o.addEventListener('click', git);   // beklemek istemeyen dokunup geçer
  fetch(adres).catch(() => {});
  zaman = setTimeout(git, BEKLE);
  KUR[tur]().then(l => { if (gitti || ortu !== o) return; o.append(...l); clearTimeout(zaman); zaman = setTimeout(IKI_SAYFA ? git : () => { o.classList.add('gecis-cikis'); zaman = setTimeout(git, CIKIS); }, SURE[tur]); }).catch(git);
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
  if (sahneOynar()) (globalThis.requestIdleCallback ?? setTimeout)(() => { for (const ad in YER) resim(ad); import('./gecis-dunya.js').then(m => m.hazirla()).catch(() => {}); });
}
