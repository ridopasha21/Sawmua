// Bölümler arası geçiş: yıldızlı uzayda dönen dünya, altın Türkiye, Türkiye'den yayılan ticaret yolları ve küçük uçaklar. Son bölümü yeni sayfada oynar:
// yeni sayfa sahnenin altından belirir (panel.css, ::view-transition-old). Tarayıcı bunu bilmiyorsa çıkış da eski sayfada oynar, sonra yola çıkılır.
import { sahneOynar } from './animasyon.js';

const kok = new URL('../', import.meta.url);
/** Dokunuştan açılan sayfaya bütün geçiş (ms). Süre yalnız buradan değişir. */
export const TOPLAM = 1200;
// Sahnenin payı: yola çıkış, sayfanın değişmesi ve belirmesi (panel.css, .25 sn) düşülür; yeni sayfa bu sırada iner. Sahne BEKLE içinde hazır olmazsa (ağır cihaz, yavaş ağ) beklenmez, sayfaya gidilir.
const sahneSuresi = toplam => toplam - 420, CIKIS = 250, BEKLE = 900, IKI_SAYFA = 'CSSViewTransitionRule' in globalThis;
let ortu = null, zaman = 0, kare = 0;

const bolumAdi = (u, site = kok.href) => new URL(u).pathname.slice(new URL(site).pathname.length).replace(/index\.html$/, '').replace(/\/$/, '');
/** Bağlantı sitenin başka bir bölümüne mi gidiyor? */
export function baskaBolum(hedef, burasi, site = kok.href) {
  const h = new URL(hedef, burasi);
  return h.href.startsWith(site) && /(\/|\.html)$/.test(h.pathname) && bolumAdi(h, site) !== bolumAdi(burasi, site);
}
const og = (ad, at = {}, ...c) => { const e = Object.assign(document.createElement(ad), at); e.append(...c); return e; };
function kaldir() { clearTimeout(zaman); cancelAnimationFrame(kare); ortu?.remove(); ortu = null; }
// Önce zemin gelir; sahne hazır olunca tuvali eklenir, süre o an başlar.
async function sahne(o, sure) {
  const tuval = og('canvas', { className: 'gecis-dunya' }), ciz = (await import('./gecis-dunya.js')).dunya(tuval, innerWidth, innerHeight, Math.min(2, devicePixelRatio || 1), (sure + 110) / 1000); if (ortu !== o) return;
  let bas = 0; const f = t => { bas ||= t; ciz((t - bas) / 1000); kare = requestAnimationFrame(f); }; ciz(0); kare = requestAnimationFrame(f);
  return tuval;
}
function gec(adres) {
  const o = ortu = og('div', { className: 'gecis no-print', ariaHidden: 'true' }, og('div', { className: 'gecis-uzay' })); document.body.append(o);
  const sure = sahneSuresi(TOPLAM); let gitti = false; const git = () => { if (gitti) return; gitti = true; clearTimeout(zaman); location.assign(adres); zaman = setTimeout(kaldir, 6000); };
  o.addEventListener('click', git);   // beklemek istemeyen dokunup geçer
  fetch(adres).catch(() => {});
  zaman = setTimeout(git, BEKLE);
  sahne(o, sure).then(tuval => { if (gitti || ortu !== o) return; o.append(tuval); clearTimeout(zaman); zaman = setTimeout(IKI_SAYFA ? git : () => { o.classList.add('gecis-cikis'); zaman = setTimeout(git, CIKIS); }, sure); }).catch(git);
}
if (globalThis.document) {
  document.addEventListener('click', e => {
    const a = e.target.closest?.('a[href]');
    if (!a || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || a.hasAttribute('download') || (a.target && a.target !== '_self')) return;
    if (ortu) return e.preventDefault();
    if (!sahneOynar() || !baskaBolum(a.href, location.href)) return;
    e.preventDefault(); gec(a.href);
  });
  addEventListener('pageshow', e => { if (e.persisted) kaldir(); });   // geri dönüldüğünde örtü kalmasın
  // Sahnenin hazırlığı sayfa açılıp geçiş bittikten sonra, kısa adımlarla yapılır: açılan sayfayı kilitlemez, dokununca sahne beklemeden başlar.
  const bosta = f => globalThis.requestIdleCallback ? requestIdleCallback(f, { timeout: 1500 }) : setTimeout(f, 40);
  const hazirla = async () => {
    const { adim } = await import('./gecis-dunya.js'), ilerle = () => new Promise(r => bosta(() => r(adim()))); while (!await ilerle());
  };
  const sayfaHazir = () => setTimeout(() => bosta(() => hazirla().catch(() => {})), 900);
  if (sahneOynar()) document.readyState === 'complete' ? sayfaHazir() : addEventListener('load', sayfaHazir, { once: true });
}
