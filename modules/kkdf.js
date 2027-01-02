import { ACIK_KORELASYON, KKDF_KAPSAM, KKDF_2027, TANIMI_DEGISEN_2027, KORELASYON_GEREKEN, SIFIR_KAPSAMI } from '../data/kkdf-vadeli.js';

import { donemBul, donemKodlari } from './donem.js';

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
  const kapsam = tarih >= KKDF_2027.baslangic ? KKDF_2027 : KKDF_KAPSAM;
  if (!/^\d{12}$/.test(kod) || !/^\d{4}-\d{2}-\d{2}$/.test(tarih ?? '') ||
      tarih < kapsam.baslangic || tarih > kapsam.bitis ||
      !Number.isFinite(Date.parse(tarih)) || new Date(tarih).toISOString().slice(0, 10) !== tarih ||
      String(genelOran) !== '6' || !donemKodlari(donemBul(tarih)).has(kod)) return null;
  if (kapsam === KKDF_2027 && (TANIMI_DEGISEN_2027.has(kod) ||
      !donemKodlari(donemBul(KKDF_KAPSAM.bitis)).has(kod))) return null;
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
