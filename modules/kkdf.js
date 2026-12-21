import { ACIK_KORELASYON, KKDF_KAPSAM, KORELASYON_GEREKEN, SIFIR_KAPSAMI } from '../data/kkdf-vadeli.js';

import { TGTC_KODLARI } from '../data/tgtc-kodlari.js';

let bilinenKodlar;
const kodVar = d => (bilinenKodlar ??= new Set(TGTC_KODLARI.split('|').flatMap(g => {
  const [bas, sonlar] = g.split(':');
  return sonlar.split(',').map(s => bas + s);
}))).has(d);

const OLD_YUZDE_ALTI = 'alti';

/**
 * 2015 ekinde altı hane düzeyinde kesin olarak kapsam dışında mı?
 * Bir alt ulusal açılımın kapsama girmesi/çıkması mümkünse tahmin etme.
 */
function ekDurumu(hs6) {
  for (const [dahil, haric] of SIFIR_KAPSAMI) {
    if (hs6.startsWith(dahil)) {
      if (haric.some(k => hs6.startsWith(k))) return OLD_YUZDE_ALTI;
      if (haric.some(k => k.startsWith(hs6))) return 'belirsiz';
      return 'sifir';
    }
    if (dahil.startsWith(hs6)) return 'belirsiz';
  }
  return OLD_YUZDE_ALTI;
}

/** Normal, istisnasız vadeli ithalat için eşya bazında doğrulanmış pozitif KKDF rozeti. */
export function kkdfRozeti(gtip, tarih, genelOran) {
  const kod = String(gtip ?? '').replace(/[.\s]/g, '');
  if (!/^\d{12}$/.test(kod) || !/^\d{4}-\d{2}-\d{2}$/.test(tarih ?? '') ||
      tarih < KKDF_KAPSAM.baslangic || tarih > KKDF_KAPSAM.bitis ||
      !genelOran || !(Number(genelOran) > 0) || !kodVar(kod)) return null;
  // 2004/7668 m.2: buğday, arpa, petrol, gübre ve gübre hammaddesi. Petrol ve
  // gübre ekte de kapsanır; 11. fasıldaki tahıl ürünleriyle 25. fasıldaki mineral
  // gübre hammaddelerini otomatik ayırma. DİR ve tarımsal amaç işlem bazında incelenir.
  // 2017/10640 kıymetli taşları işlem bazında kapsayabildiği için 71. faslı otomatik işaretleme.
  if (['1001', '1003', '11', '25', '71', '99'].some(k => kod.startsWith(k))) return null;
  const hs = kod.slice(0, 6);
  const eski = ACIK_KORELASYON[hs] ?? (KORELASYON_GEREKEN.has(hs) ? [] : [hs]);
  if (!eski.length || !eski.every(k => ekDurumu(k) === OLD_YUZDE_ALTI)) return null;
  return {
    oran: String(genelOran),
    ipucu: 'Genel vadeli ithalatta %' + genelOran + ' (kabul kredili, vadeli akreditif veya mal mukabili). Belgelenmiş peşin ödeme, dahilde işleme ve gübre hammaddesinde tarımsal amaç gibi işlem bazlı istisnalar ayrıca değerlendirilir.',
  };
}
