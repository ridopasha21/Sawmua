import { DONEMLER } from '../data/donemler.js';
import { GECMISI_OLAN } from './mevzuat-gecmis.js';
import { IZAHNAME, IZAHNAME_BOLUMLERI } from './izahname.js';

const tarife = ['avci', 'gtip', 'hesap', 'karsilastir-tarih', 'kart', 'muayene-kontrol', 'tarife', 'tanitim'];
const kod = [...tarife, '', 'alkol-tutun', 'kemt', 'oyunlar', 'vergi'];
const emsal = ['gtip', 'kart'];
const kitaplik = ['kart', 'mevzuat'];
const root = new URL('../', import.meta.url);
const url = path => new URL(path, root);
const indeks = 'data/tarife/genel.json', btbIndeks = 'data/btb/index.json';
const mvz = 'data/mevzuat/';
const ulkeler = ['avci', 'gtip', 'hesap', 'karsilastir-tarih', 'kart', 'muayene-kontrol', 'tarife'];
const gecerliKimlik = id => /^[\p{L}\d._-]+$/u.test(id) && !/^\.\.?$/.test(id);

export function aracPaketi(ad) {
  const ilk = [url(ad ? ad + '/' : '')];
  const ekle = (...dizi) => ilk.push(...dizi.map(url));
  if (kod.includes(ad)) ekle(indeks, ...Array.from({ length: 10 }, (_, n) => 'data/tgtc/' + n + '.json'));
  if (ulkeler.includes(ad)) ekle('data/arsiv/2026/kosullu.json', 'data/gumruk/kosullu.json', ...DONEMLER.flatMap(d => [d.ulkeler, d.igvUlkeler]).filter(Boolean).map(p => 'data/' + p));
  if (['avci', 'gtip', 'kart', 'karsilastir-tarih', 'muayene-kontrol'].includes(ad)) ekle(btbIndeks);
  if (ad === 'avci') ekle('data/tarife/karistirma.json', 'data/ebti/index.json', 'data/cross/kararlar.json');
  if (emsal.includes(ad)) ekle('data/ebti/index.json', 'data/ebti/fotograf.json', 'data/cross/kararlar.json');
  if (kitaplik.includes(ad)) ekle(mvz + 'dizin.json');
  if (ad === 'mevzuat') ekle(mvz + 'iliski.json', mvz + 'madde.json', mvz + 'is.json', 'data/mevzuat-kaldiran.json', ...GECMISI_OLAN.map(b => 'data/mevzuat-gecmis/' + b + '.json'));
  if (ad === 'oyunlar') ekle('data/tarife/oyun-pozisyon.json', 'data/mevzuat-soru/rejim.json', 'data/mevzuat-soru/genelge.json', 'oyunlar/gorsel.svg');
  if (ad === 'kart') ekle(...IZAHNAME.fasillar.map(f => 'data/tarife/izahname/' + f + '.json'), ...['gyk', ...IZAHNAME_BOLUMLERI.map(b => b[1])].map(f => 'data/tarife/izahname-genel/' + f + '.json'));
  if (ad === 'tanitim' || ad === 'kart') ekle('oyunlar/gorsel.svg');
  // Ortak üst şeridin yazı logosu çevrimdışı da bulunmalı.
  ekle('assets/marka/logo-koyu.svg', 'assets/marka/logo-acik.svg', 'assets/marka/favicon.svg');
  if (['kart', 'tarife-yil'].includes(ad)) ekle('data/tarife/yillar.json');
  if (!ad) ekle('ay.webp', 'dayanisma.jpg', 'dayanisma-zemin.jpg', 'anasayfa-yolculuk.js', 'modules/yolculuk.js', 'modules/yolculuk-isci.js');
  const ekler = async json => {
    const dosya = [];
    const oku = p => json(url(p));
    // Yıllar arası kod değişikliği; yıl sayfasında ayrıca her yılın ağacı.
    if (['kart', 'tarife-yil'].includes(ad)) {
      const y = await oku('data/tarife/yillar.json');
      if (ad === 'tarife-yil') dosya.push(...y.gecisler.map(g => 'data/' + g.dosya));
      else dosya.push(...y.fasillar.map(f => 'data/tarife/korelasyon/fasil/' + f + '.json'));
      if (ad === 'kart') {
        const arsiv = y.yillar.find(x => x.yil === 2026 && x.agac.startsWith('arsiv/'));
        if (arsiv) dosya.push('data/' + arsiv.genel, ...y.fasillar.flatMap(f => [
          'data/' + arsiv.agac + f + '.json', 'data/arsiv/2026/tarife/fasil/' + f + '.json'
        ]));
      }
      if (ad === 'tarife-yil') for (const x of y.yillar) {
        const g = await oku('data/' + x.genel);
        dosya.push('data/' + x.genel, ...g.bolumler.flatMap(b => b.fasillar).filter(f => f.dosya && !/saklı tutulmuştur/.test(f.baslik)).map(f => 'data/' + x.agac + f.no + '.json'));
      }
    }
    if (kod.includes(ad)) {
      const g = await oku(indeks);
      const f = g.bolumler.flatMap(b => b.fasillar).filter(f => f.dosya && !/saklı tutulmuştur/.test(f.baslik) && /^\d{2}$/.test(f.no));
      if (f.length < 90) throw new Error('Tarife dizini eksik.');
      dosya.push(...f.map(x => 'data/tarife/agac/' + x.no + '.json'));
      if (tarife.includes(ad)) dosya.push(...f.map(x => 'data/tarife/fasil/' + x.no + '.json'));
    }
    if (emsal.includes(ad) || ad === 'avci') {
      const b = await oku(btbIndeks);
      const f = [...new Set(Object.keys(b.kodlar).filter(x => /^\d{12}$/.test(x)).map(x => x.slice(0, 2)))];
      dosya.push(...f.map(x => 'data/btb/' + x + '.json'));
      if (ad !== 'avci') dosya.push(...Array.from({ length: 20 }, (_, i) => 'data/ebti/kart-' + String(i * 5).padStart(2, '0') + '.json'));
    }
    if (kitaplik.includes(ad)) {
      const d = await oku(mvz + 'dizin.json');
      dosya.push(...d.belgeler.filter(b => b.x && gecerliKimlik(b.i)).map(b => mvz + 'metin/' + b.i + '.json'));
      if (ad === 'mevzuat') {
        dosya.push(...d.ara.filter(gecerliKimlik).map(p => mvz + 'ara/' + p + '.json'));
        const m = await oku(mvz + 'madde.json');
        dosya.push(...m.ara.filter(gecerliKimlik).map(p => mvz + 'ara-madde/' + p + '.json'));
      }
    }
    return dosya.map(url);
  };
  return { ilk, ekler };
}
