// Otomatik oranların doğrulandığı tarih aralığı ve aralık dışı uyarısı.
// Her dönemin kendi aralığı vardır (data/donemler.js); yeni yılın dönemi eklenince bu modül kendiliğinden uyar.
import { CETVEL } from '../data/cetvel.js';
import { donemBul, SON_DONEM } from './donem.js';
import { ilkGun } from './gumruk-tablosu.js';

const tr = iso => iso.split('-').reverse().join('.');
const kapsam = d => Object.freeze({
  // ÖTV ve KDV kendi kontrol sınırını uygular. GV/İGV dönemini kapatmaz.
  bitis: [d.gumruk.META.gv.bitis, d.gumruk.META.igv.bitis].sort()[0],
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
    const durum = tarih.slice(0, 4) === String(CETVEL.yil)
      ? 'tarife cetveli hazır, vergi oranları henüz doğrulanmadı'
      : 'yeni yılın kararları ve cetveli henüz işlenmedi';
    return 'Otomatik oranlar ' + tr(k.bitis) + ' tarihine kadar doğrulandı. ' + tr(tarih) +
      ' için ' + durum + '. Oranlar kendiliğinden gelmez ve önceki yıldan taşınmaz. TARA’dan doğrula.';
  }
  if (tarih < k.gvBaslangic) {
    return 'Bu tarih için GV oranları işlenmedi: GV ' + tr(k.gvBaslangic) + ', İGV ' + tr(k.igvBaslangic) +
      ' tarihinden itibaren otomatik gelir. Eski tarihli işlemde oranı o tarihteki karardan doğrula.';
  }
  return '';
}

/** Görüntüleme amaçlı kısmi kapsam notu. GV/İGV doldurmayı engellemez. */
export function vergiKapsamNotu(tarih) {
  const uyari = kapsamUyarisi(tarih);
  if (uyari || !tarih) return uyari;
  const bitis = donemBul(tarih).otvKdv.KONTROL.checkedThrough;
  const notlar = [];
  if (tarih > bitis) notlar.push('ÖTV ve KDV’nin önceki tam listeleri ' + tr(bitis) + ' tarihine kadar doğrulandı; 2027 için resmî kaynaktan yeniden doğrulanan kısmi oranlar gösterilir. Eksik oranları ayrıca doğrula.');
  if (tarih >= '2027-01-01' && tarih <= '2027-01-31') notlar.push('31 Ocak 2027 dahil tescillerde GV, EMY ve İGV artışları ile yeni EMY ve İGV için 12203 ve 12204 sayılı kararların geçici 1. maddeleri uygulanır. Değişen GTİP ve koşullu oranları ayrıca kontrol et.');
  return notlar.join(' ');
}
