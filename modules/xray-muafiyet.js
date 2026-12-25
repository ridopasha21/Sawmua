// Bavul Röntgeni’nin asıl amacı: muafiyet kapsamında olmayan eşyayı bulmak (DOM’suz).
// Miktar sınırlarını modules/yolcu.js değerlendirir, kıymet sınırı data/yolcu/esya.js’ten okunur; burada yalnız bavula miktar ve kıymet dağıtılır.
import { ESYA } from '../data/xray/esyalar.js';
import { EK9, GRUPLAR, SINIRLAR } from '../data/yolcu/esya.js';
import { ek9Degerlendir } from './yolcu.js';

const BILGI = Object.fromEntries(ESYA.map(e => [e.id, e])), adet = (...n) => n.map(x => [String(x), x + ' adet']);
/** Ek-9 satırına giren eşya: [miktar, ekranda yazan] listeleri. ic sınırın içinde, dis dışında kalır; test ikisini de motorla doğrular. */
export const MIKTAR = Object.freeze({
  sigara: { ic: [['200', '1 karton (200 adet)'], ['400', '2 karton (400 adet)'], ['600', '3 karton (600 adet)']], dis: [['800', '4 karton (800 adet)'], ['1000', '5 karton (1.000 adet)']] },
  camsise: { ic: [['0,7', 'Viski (%40), 1 şişe (0,7 litre)'], ['1', 'Viski (%40), 1 şişe (1 litre)']], dis: [['1,4', 'Viski (%40), 2 şişe (1,4 litre)'], ['2', 'Viski (%40), 2 şişe (2 litre)']] },
  icecekkutusu: { ek9: 'alkol-dusuk', ic: [['1', 'Bira (%5), 2 kutu (1 litre)'], ['2', 'Bira (%5), 4 kutu (2 litre)']], dis: [['3', 'Bira (%5), 6 kutu (3 litre)'], ['4', 'Bira (%5), 8 kutu (4 litre)']] },
  parfum: { ic: [['100', '1 şişe (100 ml)'], ['600', '6 şişe (600 ml)']], dis: [['700', '7 şişe (700 ml)'], ['1000', '10 şişe (1.000 ml)']] },
  ruj: { ic: adet(3, 5), dis: adet(6, 9) }, krem: { ic: adet(2, 5), dis: adet(7, 12) },
  cay: { ic: [['0,5', 'Yarım kilo'], ['1', '1 kilo']], dis: [['1,5', '1,5 kilo'], ['2', '2 kilo']] }, kahve: { ic: [['0,5', 'Yarım kilo'], ['1', '1 kilo']], dis: [['1,5', '1,5 kilo'], ['3', '3 kilo']] }, cikolata: { ic: [['0,5', 'Yarım kilo'], ['1', '1 kilo']], dis: [['1,5', '1,5 kilo'], ['2', '2 kilo']] },
  laptop: { ic: adet(1), dis: adet(2, 3) }, kamera: { ic: adet(1), dis: adet(2) }, videokamera: { ic: adet(1), dis: adet(2) }, elkonsolu: { ic: adet(1), dis: adet(2, 3) },
  fon: { ic: adet(1), dis: adet(2, 3) }, duzlestirici: { ic: adet(1), dis: adet(2, 3) }, trasmakinesi: { ic: adet(1), dis: adet(2, 4) }, disfircasi: { ic: adet(1), dis: adet(2, 4) },
  telefon: { ic: [['1', '1 adet; yolcu son üç takvim yılında telefon getirmemiş', false]], dis: [['1', '1 adet; yolcu geçen yıl da muafiyetle telefon getirmiş', true]] },
});
/** Ek-9 dışında kalan, hediye olarak getirilebilecek eşya: [sınır içi, sınır dışı] kıymet, Avro. */
export const HEDIYE = Object.freeze({ tablet: [380, 700], objektif: [350, 900], drone: [410, 950], kulaklik: [250, 480], kolsaati: [300, 1200], ayakkabi: [120, 520], topuklu: [150, 600], mont: [200, 750], gozluk: [140, 460], durbun: [180, 650], kemer: [90, 460], lokma: [150, 520], araba: [60, 450], ssd: [160, 470], harddisk: [120, 440] });
/** Miktarı ne olursa olsun yolcu muafiyetiyle giremeyen eşya */
const GIREMEZ = Object.freeze({
  altinkulce: { yazi: 'Paketli külçe altın, 1 adet', neden: GRUPLAR.find(g => g.id === 'kulce').gosterge.replace(/^.*?: /, '').replace(/^i/, 'İ'), dayanak: '32 sayılı Karar m.7/2-b' },
  peynir: { yazi: '1 kilo', neden: 'Et ve süt ürünleri kişisel sevkiyat olarak getirilemez.', dayanak: 'Ticaret Bakanlığı Yolcu Muafiyetleri SSS 13' },
});
const SORULMAZ = { gida: 'Karar ürünün cinsine ve tarım mevzuatına bağlı; bu oyunda muafiyet kararı sorulmuyor.', ozel: 'Muafiyet kararı sorulmuyor; eşyanın niteliğini yetkili birim belirler.', tibbi: 'Tedavi için yanında taşıdığı ilaç ya da cihaz; bu oyunda muafiyet kararı sorulmuyor.', '': 'Yolcunun giderken yanında götürdüğü kendi eşyası; muafiyet kararı sorulmuyor.' };
export const muafiyetliMi = id => Boolean(MIKTAR[id] || HEDIYE[id] || GIREMEZ[id]);

const satirNo = id => MIKTAR[id].ek9 ?? BILGI[id].ek9;
const yasli = id => Boolean(MIKTAR[id] && EK9.find(x => x.id === satirNo(id)).yas);
/** Miktarı sınırla karşılaştırır; sonuç oyuncuya gösterilen gerekçedir. */
export function miktarKarari(id, [miktar, yazi, hak], yas) {
  const e = EK9.find(x => x.id === satirNo(id)), d = ek9Degerlendir({ ek9: e.id, miktar, yas, telefonHakkiKullanildi: hak }), birim = e.birim.replace('kg', 'kilo'), genc = d.durum === 'disinda' && e.yas;
  const neden = genc ? 'Tütün ve alkol muafiyeti 18 yaşın altındaki yolculara uygulanmaz; yolcu ' + yas + ' yaşında.' : e.id === 'telefon' ? 'Cep telefonunda sınır, üç takvim yılında bir adettir.' : 'Ek-9 sınırı ' + e.sinir.toLocaleString('tr-TR') + ' ' + birim + (e.id === 'kucuk-ev' ? ' (her tür küçük ev aletinden)' : '') + '.';
  return { yazi, disinda: d.durum !== 'icinde', neden, dayanak: '2009/15481 sayılı Karar m.58, m.60 ve Ek-9' };
}
const hediyeKarari = kiymet => ({ yazi: '1 adet, ' + kiymet.toLocaleString('tr-TR') + ' Avro; bavuldaki tek hediyelik eşya', disinda: kiymet > SINIRLAR.hediyelik, neden: 'Ek-9’da adı geçmez, hediyelik eşya sınırına bakılır: ' + SINIRLAR.hediyelik + ' Avro.', dayanak: '2009/15481 sayılı Karar m.59 ve m.61' });

/** Bavulda en az kaç eşya için karar sorulur */
export const EN_AZ = Object.freeze({ kolay: 2, orta: 3, zor: 5 });
const HEDEF = { kolay: [1, 1, 2], orta: [1, 2, 2], zor: [2, 3, 3] };
/** Bavuldaki her eşyaya miktar ya da kıymet verir. Karar tartışmasız olsun diye: aynı Ek-9 satırından bir eşya sorulur, bavulda en çok bir hediyelik eşya bulunur.
 *  Bavul karışıktır: kapsam dışı eşyanın yanında kapsamda olan da sorulur. Bu eşyalarla karışık bavul olmuyorsa null döner.
 *  Sonuç: { yas, esya: [{ sorulur, yazi, disinda, neden, dayanak }] }, sıra bavuldaki sıradır. */
export function muafiyetKur(idler, seviye, r = Math.random) {
  const sec = d => d[Math.floor(r() * d.length)], karisik = d => d.map(x => [r(), x]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
  const kucuk = idler.some(yasli) && idler.some(i => MIKTAR[i] && !yasli(i)) && r() < .3, yas = kucuk ? 16 + Math.floor(r() * 2) : 19 + Math.floor(r() * 50), satirlar = new Set(), hediye = karisik(idler.filter(i => HEDIYE[i]))[0];
  const aday = new Set(idler.filter(i => { if (GIREMEZ[i] || i === hediye) return true; if (!MIKTAR[i]) return false; const s = satirNo(i) === 'kucuk-ev' ? i : satirNo(i); return !satirlar.has(s) && satirlar.add(s); }));
  const zorunlu = [...aday].filter(i => GIREMEZ[i] || (kucuk && yasli(i))), disi = new Set([...zorunlu, ...karisik([...aday].filter(i => !zorunlu.includes(i))).slice(0, Math.max(0, Math.min(sec(HEDEF[seviye]), aday.size - 1) - zorunlu.length))]); if (!disi.size || disi.size === aday.size || aday.size < EN_AZ[seviye]) return null;
  return { yas, esya: idler.map(id => {
    if (!aday.has(id)) return { sorulur: false, yazi: SORULMAZ[BILGI[id].grup === 'gida' ? 'gida' : BILGI[id].kat === 'ozel' || id === 'madenipara' ? 'ozel' : BILGI[id].kat === 'tibbi' ? 'tibbi' : ''], disinda: false };
    if (GIREMEZ[id]) return { sorulur: true, disinda: true, ...GIREMEZ[id] }; if (id === hediye) return { sorulur: true, ...hediyeKarari(HEDIYE[id][disi.has(id) ? 1 : 0]) };
    return { sorulur: true, ...miktarKarari(id, sec(MIKTAR[id][disi.has(id) && !(kucuk && yasli(id)) ? 'dis' : 'ic']), yas) };
  }) };
}
