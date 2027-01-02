// Sınıflandırma için tarihin kendi cetveli: ağaç, notlar ve yorum kuralları (data/tarife/yillar.json).
// Sitede olmayan yılın metni başka yıldan doldurulmaz; eksik olan “doğrulanmadı” diye bildirilir.
import { cetvelBul } from './donem.js';
import { veriOku } from './korelasyon.js';

const tr = s => s.split('-').reverse().join('.');
// Yıl içi değişiklikten önceki günler, aynı yılın sonraki günlerinden ayrı cetvel sayılır.
const yilIciOnce = (donem, tarih) => Boolean(donem.degisiklik?.yururluk) && tarih < donem.degisiklik.yururluk;
/** Aynı anahtar, aynı cetvel demektir. */
export const cetvelAnahtari = tarih => tarih.slice(0, 4) + (yilIciOnce(cetvelBul(tarih), tarih) ? '-once' : '');

/**
 * Dönüş: { yil, agac, fas, genel, hata, uyari: [metin] }. agac null ise o tarihin cetveli okunamamıştır;
 * hata true ise yükleme yarım kaldı (yeniden denenebilir), değilse kayıt sitede yoktur.
 */
export async function cetvelDonemi(tarih, kod, oku = veriOku) {
  const donem = cetvelBul(tarih), yil = tarih.slice(0, 4), f = kod.slice(0, 2), poz = kod.slice(0, 4);
  const sonuc = { yil, agac: null, fas: null, genel: null, hata: false, uyari: [] };
  const al = yol => oku(yol).catch(() => { sonuc.hata = true; return null; });
  const liste = await al('tarife/yillar.json'), y = liste?.yillar.find(x => String(x.yil) === yil);
  if (!liste) { sonuc.uyari.push('Cetvel yüklenemedi; ' + tr(tarih) + ' için doğrulanmadı.'); return sonuc; }
  if (!y || String(donem.yil) !== yil) { sonuc.uyari.push(yil + ' cetveli sitede yok; ' + tr(tarih) + ' için doğrulanmadı.'); return sonuc; }
  // Fasıl notu dosyaları 2026'dan başlar; önceki yılların arşivinde yalnız ağaç vardır.
  const notVar = y.yil >= 2026;
  [sonuc.agac, sonuc.genel, sonuc.fas] = await Promise.all([al(y.agac + f + '.json'), al(y.genel), notVar ? al(y.agac.replace(/agac\/$/, 'fasil/') + f + '.json') : null]);
  if (!sonuc.agac) sonuc.uyari.push(yil + ' tarife ağacı yüklenemedi; doğrulanmadı.');
  if (!notVar) sonuc.uyari.push(yil + ' bölüm ve fasıl notları ile yorum kurallarının metni sitede yok; doğrulanmadı. Resmî Gazete’deki cetvelden oku.');
  else if (!sonuc.fas || !sonuc.genel) sonuc.uyari.push(yil + ' notları yüklenemedi; not yok anlamına gelmez.');
  if (yilIciOnce(donem, tarih)) {
    const g = donem.degisiklik, etkili = [...g.eklenen, ...Object.keys(g.kaldirilan)].some(k => k.startsWith(poz));
    if (etkili) sonuc.uyari.push(poz.slice(0, 2) + '.' + poz.slice(2) + ' pozisyonunda ' + tr(g.yururluk) + ' tarihinde kod değişti. Gösterilen ağaç yıl sonuna ait; ' + tr(tarih) + ' için doğrulanmadı.');
  }
  return sonuc;
}
