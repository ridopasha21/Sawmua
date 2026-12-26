// Animasyon tercihi: yalnız bu tarayıcıda durur ("kapali", "acik" ya da hiç). Tercih yoksa cihazın “hareketi azalt” ayarına uyulur; ziyaretçinin sözü ondan önce gelir.
const ANAHTAR = 'sawmua-animasyon';
const oku = () => { try { return localStorage.getItem(ANAHTAR); } catch { return null; } };
let tercih = oku();   // depo yazılamazsa tercih bu sayfada geçerli kalır
export const cihazAzaltti = () => matchMedia('(prefers-reduced-motion:reduce)').matches;
export const animasyonAcik = () => tercih !== 'kapali' && (tercih === 'acik' || !cihazAzaltti());
/** Uzun ya da büyük olanlar: açılış ve bölüm geçişi. */
export const sahneOynar = () => animasyonAcik() && !globalThis.sahneKapali;
const sinif = () => document.documentElement.classList.toggle('animasyonsuz', tercih === 'kapali');
export function animasyonYaz(acik) {
  tercih = !acik ? 'kapali' : cihazAzaltti() ? 'acik' : null;
  try { tercih ? localStorage.setItem(ANAHTAR, tercih) : localStorage.removeItem(ANAHTAR); } catch {}
  sinif(); dispatchEvent(new Event('animasyon-tercihi'));
}
if (globalThis.document) sinif();
