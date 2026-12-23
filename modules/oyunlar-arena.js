// GTİP Arena: soru seçimi, puan ve oyun içi unvanlar. Arayüz oyunlar/arena.js, sorular data/oyun-arena.js.
import { ARENA, AYRIM_KOLAY, AYRIM_ZOR } from '../data/oyun-arena.js';
import { AYRIM } from '../data/oyun-ayrim.js';
import { hazirListe } from './hazir-esya.js';
import { gorselBul, karistir, yanilticilar } from './oyunlar.js';

export const ADET = 10;
export const SORU_SURESI = 30; // saniye, süreli oyunda soru başına
export const ZORLUK = Object.freeze({ karisik: 'Karışık', 1: 'Kolay', 2: 'Orta', 3: 'Zor' });
/** Unvanlar oyuna özgüdür; resmî rütbe ya da yeterlilik değildir. en: o unvan için gereken en az doğru sayısı. */
export const UNVANLAR = Object.freeze([
  { kod: 'nisa', en: 0, ad: 'NİSA', simge: '🐣', mesaj: 'GTİP dünyasına hoş geldin. Daha yolun başındayız!' },
  { kod: 'stajyer', en: 1, ad: 'STAJYER', simge: '📚', mesaj: 'Tarifeyi aç, izahnameyi oku. Potansiyel var!' },
  { kod: 'uzman', en: 6, ad: 'UZMAN MUAYENE', simge: '🔎', mesaj: 'Eşyayı tanıyorsun, tarife senden sorulur!' },
  { kod: 'bas', en: 9, ad: 'BAŞMUAYENE', simge: '🏅', mesaj: 'Rıdopasha olmana yalnızca bir doğru kaldı!' },
  { kod: 'ridopasha', en: 10, ad: 'RIDOPASHA', simge: '👑', mesaj: 'TARİFENİN EFENDİSİ! 10/10 KUSURSUZ SINIFLANDIRMA!' },
]);
export function unvan(dogru) {
  if (!Number.isInteger(dogru) || dogru < 0 || dogru > ADET) throw new RangeError('Doğru sayısı 0 ile ' + ADET + ' arasında olmalı.');
  return UNVANLAR.findLast(u => dogru >= u.en);
}
/** Bir üst unvan ve ona kalan doğru sayısı; en üstteyse null. */
export function siradaki(dogru) { const u = UNVANLAR[UNVANLAR.indexOf(unvan(dogru)) + 1]; return u ? { ad: u.ad, kalan: u.en - dogru } : null; }
/** Verilen cevaplardan puan: her doğru 1, boş ve yanlış 0. */
export const puanla = (sorular, cevaplar) => sorular.reduce((t, s, i) => t + (cevaplar[i] === s.dogru ? 1 : 0), 0);

const esya = new Map(hazirListe.map(x => [x.no, x])), kodMu = x => /^\d{4}$/.test(x);
const zorluk = e => AYRIM_KOLAY.includes(e) ? 1 : AYRIM_ZOR.includes(e) ? 3 : 2;
/** Bütün sorular tek biçimde. ÖTV sorusunda çizim cevabı ele vereceği için konmaz. gtip: ilgili 12 haneli kod varsa o, yoksa doğru cevabın dört hanesi. */
export const havuz = Object.freeze([
  ...ARENA.map(x => ({ ...x, gorsel: x.no && !x.otv ? gorselBul(x.no) : '', gtip: x.gtip ?? (x.no && esya.get(x.no).gtip.replaceAll('.', '')) ?? (kodMu(x.dogru) ? x.dogru : '') })),
  ...AYRIM.map(x => ({ tur: 'gtip', zorluk: zorluk(x.esya), soru: x.esya, dogru: x.dogru, tek: x.yanlis, neden: x.neden, dayanak: x.dayanak, alinti: x.alinti ?? '', gorsel: x.gorsel ?? '', gtip: x.dogru })),
].map(x => Object.freeze({ ...x, kod: kodMu(x.dogru) })));

const DAGILIM = [1, 1, 1, 2, 2, 2, 2, 3, 3, 3]; // Karışık yarışma: kolaydan zora
/** On farklı soru. Aynı türden en çok iki soru gelir; önce görülmemişler. seviye: 'karisik', 1, 2 veya 3. */
export function arenaSorulari(pozisyonlar, { seviye = 'karisik', gorulen = [], r = Math.random } = {}) {
  const eski = new Set(gorulen), sira = karistir(havuz, r), sayi = {}, alinan = new Set(), kodlar = new Set();
  const uygun = (x, z) => x.zorluk === z && !alinan.has(x) && (sayi[x.tur] ?? 0) < 2 && !(x.kod && kodlar.has(x.dogru));
  const turSay = x => sayi[x.tur] ?? 0;
  const secim = (seviye === 'karisik' ? DAGILIM : Array(ADET).fill(Number(seviye))).map(z => {
    // Görülmemiş soru varken eskisi gelmez. Türler dönüşümlüdür: önce bu yarışmada hiç çıkmamış tür, aralarında rastgele.
    const hepsi = sira.filter(x => uygun(x, z)), yeni = hepsi.filter(x => !eski.has(x.soru)), adaylar = yeni.length ? yeni : hepsi, enAz = Math.min(...adaylar.map(turSay)), turler = karistir([...new Set(adaylar.filter(x => turSay(x) === enAz).map(x => x.tur))], r);
    const x = adaylar.find(y => y.tur === turler[0]); alinan.add(x); if (x.kod) kodlar.add(x.dogru); sayi[x.tur] = turSay(x) + 1; return x;
  });
  return secim.map(x => ({ ...x, secenekler: karistir([x.dogru, ...(x.yanlis ?? [x.tek, ...yanilticilar(x.dogru, pozisyonlar, r).filter(k => k !== x.tek).slice(0, 2)])], r) }));
}
