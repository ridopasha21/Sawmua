import { decimal, add, mul, divideBy, fixed } from './decimal.js';

// USD bazlı, nispi GV ve varsa TL olarak doğrulanmış TKF. Kapsam/oran tespiti yapmaz.
export function tevAnapara(kur, kalemler) {
  const satis = decimal(kur, 'TCMB USD satış kuru', { positive: true });
  if (!kalemler.length) throw new Error('En az bir girdi kalemi ekleyin.');
  let toplamKurus = 0n;
  const satirlar = kalemler.map(({ kiymet, oran, fon }, i) => {
    try {
      const usd = decimal(kiymet, 'TEV’e konu girdi kıymeti', { positive: true });
      const gv = decimal(oran, 'uygulanacak GV oranı');
      const tkf = decimal(fon, 'TKF tutarı (yoksa 0)');
      const tutar = fixed(add(divideBy(mul(mul(usd, gv), satis), 100), tkf));
      toplamKurus += BigInt(tutar.replace('.', ''));
      return tutar;
    } catch (e) {
      throw new Error((i + 1) + '. satır: ' + e.message);
    }
  });
  return { satirlar, toplam: fixed([toplamKurus, 100n]) };
}
