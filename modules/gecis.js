// Bölümler arası geçiş: dönerek gelen dünya, altın Türkiye, altın tozlu yollarda giden ve gelen uçaklar; araştırma bölümlerinde tarama kapısından geçen çekici. Yarısı eski sayfada, yarısı yeni sayfada oynar:
// yeni sayfadaki yarısını panel.css yapar (::view-transition-old). Tarayıcı bunu bilmiyorsa çıkış da eski sayfada oynar, sonra yola çıkılır.
import { sahneOynar } from './animasyon.js';

const kok = new URL('../', import.meta.url), YER = { ucak: './gecis-ucak-ust.webp', ay: '../ay.webp' }, RESIM = {};
const cozul = ad => { const r = resim(ad); return r.decode().then(() => r); }, resim = ad => RESIM[ad] ??= og('img', { src: new URL(YER[ad], import.meta.url).href, alt: '' });
const ARASTIRMA = new Set(['kart', 'sorf', 'avci', 'tarife-yil', 'tarife', 'gtip', 'karsilastir-tarih']);
// Sahne görünmeye başladıktan bu kadar sonra yola çıkılır; yeni sayfa bu sırada iner. Süre sahneye göredir: uçaklar iner kalkar, çekici kapıdan bütünüyle geçer.
const SURE = { dunya: 6400, rontgen: 4900 }, CIKIS = 500, GORULDU = 'sawmua-gecis', BEKLE = 2500, IKI_SAYFA = 'CSSViewTransitionRule' in globalThis;
// Aynı ziyarette ikinci uçaklı geçişten sonra sahnenin başlayacağı an (sn): 0 her seferinde baştan, 2.6 dünya Türkiye'ye dönmüşken.
export const TEKRAR_BAS = 0;
let ortu = null, zaman = 0, kare = 0, birak;

const bolumAdi = (u, site = kok.href) => new URL(u).pathname.slice(new URL(site).pathname.length).replace(/index\.html$/, '').replace(/\/$/, '');
/** Bağlantı sitenin başka bir bölümüne gidiyorsa geçişin adı, değilse null. */
export function gecisTuru(hedef, burasi, site = kok.href) {
  const h = new URL(hedef, burasi);
  if (!h.href.startsWith(site) || !/(\/|\.html)$/.test(h.pathname) || bolumAdi(h, site) === bolumAdi(burasi, site)) return null;
  return ARASTIRMA.has(bolumAdi(h, site)) ? 'rontgen' : 'dunya';
}
const og = (ad, at = {}, ...c) => { const e = Object.assign(document.createElement(ad), at); e.append(...c); return e; };
function kaldir() { clearTimeout(zaman); cancelAnimationFrame(kare); birak?.(); birak = null; ortu?.remove(); ortu = null; }
// Önce zemin gelir; sahne hazır olunca tuvali eklenir, süre o an başlar.
const CIZ = {
  async dunya(bas, tuval, ...olcu) { const [m, ucak, ay] = await Promise.all([import('./gecis-dunya.js'), cozul('ucak'), cozul('ay')]); return m.dunya(tuval, ...olcu, { ucak, ay, bas }); },
  async rontgen(bas, tuval, ...olcu) { const [m, ay] = await Promise.all([import('./gecis-rontgen.js'), cozul('ay')]); return m.rontgen(tuval, ...olcu, { ay }); },
};
const SINIF = { dunya: ['gecis-uzay', 'gecis-dunya'], rontgen: ['gecis-gok', 'gecis-tarama'] };
async function sahne(o, tur, basAn) {
  let ciz = null, tuval; const olcu = [innerWidth, innerHeight, Math.min(2, devicePixelRatio || 1)];
  for (const t of new Set([tur, 'dunya'])) { tuval = og('canvas', { className: SINIF[tur][1] }); ciz = await CIZ[t](basAn, tuval, ...olcu).catch(() => null); if (ciz) break; }   // röntgen çizilemiyorsa dünya
  if (!ciz) throw 0;
  if (ortu !== o) return ciz.birak?.();
  let bas = 0; const f = t => { bas ||= t; ciz((t - bas) / 1000); kare = requestAnimationFrame(f); }; ciz(0); kare = requestAnimationFrame(f); birak = ciz.birak;
  return tuval;
}
const gorulduMu = () => { try { const g = sessionStorage.getItem(GORULDU); sessionStorage.setItem(GORULDU, '1'); return !!g; } catch { return false; } };
function gec(adres, tur) {
  const o = ortu = og('div', { className: 'gecis no-print', ariaHidden: 'true' }, og('div', { className: SINIF[tur][0] })); document.body.append(o);
  let gitti = false; const git = () => { if (gitti) return; gitti = true; clearTimeout(zaman); location.assign(adres); zaman = setTimeout(kaldir, 6000); };
  o.addEventListener('click', git);   // beklemek istemeyen dokunup geçer
  fetch(adres).catch(() => {});
  zaman = setTimeout(git, BEKLE);
  const basAn = tur === 'dunya' && gorulduMu() ? TEKRAR_BAS : 0;
  sahne(o, tur, basAn).then(tuval => { if (gitti || ortu !== o) return; o.append(tuval); clearTimeout(zaman); zaman = setTimeout(IKI_SAYFA ? git : () => { o.classList.add('gecis-cikis'); zaman = setTimeout(git, CIKIS); }, SURE[tur] - basAn * 1000); }).catch(git);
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
  if (sahneOynar()) (globalThis.requestIdleCallback ?? setTimeout)(() => { for (const ad in YER) resim(ad); import('./gecis-dunya.js').then(m => m.hazirla()).catch(() => {}); import('./gecis-rontgen.js').catch(() => {}); });
}
