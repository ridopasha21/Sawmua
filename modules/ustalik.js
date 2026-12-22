// Ustalık haritası: oyunlardaki cevaplardan fasıl fasıl başarı. Yalnız bu tarayıcıda tutulur.
const ANAHTAR = 'sawmua-ustalik-v1';
export const SON = 10;      // Fasıl başına son 10 cevap sayılır; eski yanlışlar zamanla silinir.
export const EN_AZ = 2;     // İki cevaptan önce fasıl zayıf ya da iyi sayılmaz.
export const ESIK = 0.7;

export function ustalik(depo = globalThis.localStorage) {
  try {
    const v = JSON.parse(depo.getItem(ANAHTAR) ?? '{}');
    return v && typeof v === 'object' && !Array.isArray(v) ? Object.fromEntries(Object.entries(v).filter(([k, s]) => /^\d{2}$/.test(k) && /^[01]{1,10}$/.test(s))) : {};
  } catch { return {}; }
}
export function cevapYaz(fasil, bildi, depo = globalThis.localStorage) {
  if (!/^\d{2}$/.test(fasil)) return;
  const u = ustalik(depo); u[fasil] = ((u[fasil] ?? '') + (bildi ? '1' : '0')).slice(-SON);
  try { depo.setItem(ANAHTAR, JSON.stringify(u)); } catch { /* Kayıt kapalıysa oyun yine oynanır. */ }
}
export function ustalikSil(depo = globalThis.localStorage) { try { depo.removeItem(ANAHTAR); } catch { /* yok */ } }

/** Fasıl listesi: önce zayıflar (oranı düşük olan başta), sonra az denenen, sonra iyi olanlar. */
export function harita(u) {
  const sira = { zayif: 0, az: 1, iyi: 2 };
  return Object.entries(u).map(([fasil, s]) => {
    const dogru = [...s].filter(x => x === '1').length, oran = dogru / s.length;
    return { fasil, dogru, toplam: s.length, oran, durum: s.length < EN_AZ ? 'az' : oran < ESIK ? 'zayif' : 'iyi' };
  }).sort((a, b) => sira[a.durum] - sira[b.durum] || a.oran - b.oran || a.fasil.localeCompare(b.fasil));
}
export const zayifFasillar = u => harita(u).filter(x => x.durum === 'zayif').map(x => x.fasil);
