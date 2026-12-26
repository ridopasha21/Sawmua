// Otomatik oranların doğrulandığı tarih aralığı ve aralık dışı uyarısı.
// Her dönemin kendi aralığı vardır (data/donemler.js); yeni yılın dönemi eklenince bu modül kendiliğinden uyar.
import { donemBul, SON_DONEM } from './donem.js';
import { ilkGun } from './gumruk-tablosu.js';

const tr = iso => iso.split('-').reverse().join('.');
const kapsam = d => Object.freeze({
  // GV, İGV, ÖTV ve KDV'nin hepsi bu güne kadar doğrulandı
  bitis: [d.gumruk.META.gv.bitis, d.gumruk.META.igv.bitis, d.otvKdv.KONTROL.checkedThrough].sort()[0],
  gvBaslangic: ilkGun(d.gumruk, 'GV'),
  igvBaslangic: ilkGun(d.gumruk, 'İGV'),
});

// En yeni dönemin aralığı
export const KAPSAM = kapsam(SON_DONEM);

/**
 * Tarih otomatik oranların doğrulama aralığı dışındaysa kısa uyarı, içindeyse ''.
 * Aralık dışı oran tahmin edilmez ve önceki yıldan taşınmaz.
 */
export function kapsamUyarisi(tarih) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(tarih ?? '')) return '';
  const k = kapsam(donemBul(tarih));
  if (tarih > k.bitis) {
    return 'Otomatik oranlar ' + tr(k.bitis) + ' tarihine kadar doğrulandı. ' + tr(tarih) +
      ' için yeni yılın kararları ve cetveli henüz işlenmedi; oranlar kendiliğinden gelmez ve önceki yıldan taşınmaz. TARA’dan doğrula.';
  }
  if (tarih < k.gvBaslangic) {
    return 'Bu tarih için GV oranları işlenmedi: GV ' + tr(k.gvBaslangic) + ', İGV ' + tr(k.igvBaslangic) +
      ' tarihinden itibaren otomatik gelir. Eski tarihli işlemde oranı o tarihteki karardan doğrula.';
  }
  return '';
}
