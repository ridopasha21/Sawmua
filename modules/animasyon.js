// Animasyon tercihi: yalnız bu tarayıcıda durur ("kapali" ya da hiç). Cihazda hareketi azalt açıksa animasyonlar zaten kapalıdır.
const ANAHTAR = 'sawmua-animasyon';
const oku = () => { try { return localStorage.getItem(ANAHTAR); } catch { return null; } };
let kapali = oku() === 'kapali';   // depo yazılamazsa tercih bu sayfada geçerli kalır
export const cihazAzaltti = () => matchMedia('(prefers-reduced-motion:reduce)').matches;
export const animasyonAcik = () => !kapali && !cihazAzaltti();
/** Uzun ya da büyük olanlar: açılış ve bölüm geçişi. Veri tasarrufunda da oynamaz. */
export const sahneOynar = () => animasyonAcik() && !globalThis.sahneKapali && !globalThis.navigator?.connection?.saveData;
export function animasyonYaz(acik) {
  kapali = !acik;
  try { acik ? localStorage.removeItem(ANAHTAR) : localStorage.setItem(ANAHTAR, 'kapali'); } catch {}
  document.documentElement.classList.toggle('animasyonsuz', kapali);
  dispatchEvent(new Event('animasyon-tercihi'));
}
if (globalThis.document) document.documentElement.classList.toggle('animasyonsuz', kapali);
