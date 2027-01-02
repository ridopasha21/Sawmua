// Sınıflandırma için tarihin kendi cetveli: ağaç, notlar ve yorum kuralları (data/tarife/yillar.json).
// Yıl, vergi dönemlerinden bağımsız olarak cetvel arşivinden seçilir. Sitede olmayan metin başka yıldan
// doldurulmaz; eksik olan “doğrulanmadı” diye bildirilir.
import { veriOku } from './korelasyon.js';

const tr = s => s.split('-').reverse().join('.');
// Yıl içinde kod değiştiren kararların yürürlük günleri; yillar.json ile aynı olduğunu test denetler.
export const YIL_ICI = ['2020-05-13', '2020-06-01', '2021-03-20', '2024-10-10', '2026-07-11'];
/** Aynı anahtar, aynı cetvel demektir. */
export const cetvelAnahtari = tarih => tarih.slice(0, 4) + '-' + YIL_ICI.filter(g => g.slice(0, 4) === tarih.slice(0, 4) && g <= tarih).length;

/**
 * Dönüş: { yil, agac, fas, genel, hata, uyari: [metin] }. agac null ise o tarihin cetveli okunamamıştır;
 * hata true ise yükleme yarım kaldı (yeniden denenebilir), değilse kayıt sitede yoktur.
 */
export async function cetvelDonemi(tarih, kod, oku = veriOku) {
  const yil = tarih.slice(0, 4), f = kod.slice(0, 2), poz = kod.slice(0, 4);
  const sonuc = { yil, agac: null, fas: null, genel: null, hata: false, uyari: [] };
  const al = yol => oku(yol).catch(() => { sonuc.hata = true; return null; });
  const liste = await al('tarife/yillar.json'), y = liste?.yillar.find(x => String(x.yil) === yil);
  if (!liste) { sonuc.uyari.push('Cetvel yüklenemedi; ' + tr(tarih) + ' için doğrulanmadı.'); return sonuc; }
  if (!y) { sonuc.uyari.push(yil + ' cetveli sitede yok; ' + tr(tarih) + ' için doğrulanmadı.'); return sonuc; }
  // Fasıl notu dosyaları 2026'dan başlar; önceki yılların arşivinde yalnız ağaç vardır.
  const notVar = y.yil >= 2026;
  // Arşivdeki ağaç yıl sonu hâlidir: bu tarihten sonra yürürlüğe giren yıl içi değişiklikler ayrıca aranır.
  const sonraki = liste.gecisler.filter(g => String(g.eski) === yil && g.eski === g.yeni && tarih < g.yururluk);
  const gecis = sonraki.length && liste.fasillar.includes(f) ? al('tarife/korelasyon/fasil/' + f + '.json') : {};
  const [agac, genel, fas, degisim] = await Promise.all([al(y.agac + f + '.json'), al(y.genel), notVar ? al(y.agac.replace(/agac\/$/, 'fasil/') + f + '.json') : null, gecis]);
  Object.assign(sonuc, { agac, genel, fas });
  if (!agac) sonuc.uyari.push(yil + ' tarife ağacı yüklenemedi; doğrulanmadı.');
  if (y.not) sonuc.uyari.push(yil + ' cetveli: ' + y.not);
  if (!notVar) sonuc.uyari.push(yil + ' bölüm ve fasıl notları ile yorum kurallarının metni sitede yok; doğrulanmadı. Resmî Gazete’deki cetvelden oku.');
  else if (!fas || !genel) sonuc.uyari.push(yil + ' notları yüklenemedi; not yok anlamına gelmez.');
  if (!degisim) sonuc.uyari.push(yil + ' içindeki kod değişiklikleri yüklenemedi; ' + tr(tarih) + ' için doğrulanmadı.');
  else for (const g of sonraki) {
    const d = degisim[g.id], kodlar = d ? [...Object.keys(d.eklenen ?? {}), ...Object.keys(d.kalkan ?? {}), ...(d.degisen ?? []).flatMap(x => x.k)] : [];
    if (kodlar.some(k => k.startsWith(poz))) sonuc.uyari.push(poz.slice(0, 2) + '.' + poz.slice(2) + ' pozisyonu ' + tr(g.yururluk) + ' tarihinde değişti. Gösterilen ağaç yıl sonuna ait; ' + tr(tarih) + ' için doğrulanmadı.');
  }
  return sonuc;
}
