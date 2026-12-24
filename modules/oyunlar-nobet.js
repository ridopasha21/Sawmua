// “Kapı Nöbeti” ve “Bavul Röntgeni” oyunlarının DOM’suz katmanı.
import { SURE_SORULARI } from '../data/oyun-mevzuat.js';
import { ayrimHavuzu, karistir, noktali4, yeniOnce } from './oyunlar.js';
import { konuluSorular } from './oyunlar-mevzuat.js';
import { ek9Degerlendir } from './yolcu.js';
import { EK9 } from '../data/yolcu/esya.js';

export const HAK = 3;
/** Kim ne sorar: her maskotun kendi işi var. */
export const SORANLAR = Object.freeze({ konteyner: 'Konteyner · rejimler', kase: 'Kaşe · genelgeler', kopek: 'Arama köpeği · GTİP', etiket: 'Etiket · süreler, cezalar, sınırlar' });
/** Bütün soruların ortak biçimi: {maskot, kimlik, soru, dogru, yanlis, secenekler, bilgi, …}. Maskotlar sırayla değil, dörtlü kümeler hâlinde karışık gelir. */
export function nobetSorulari({ rejim, genelge }, r = Math.random, gorulen = []) {
  const konulu = (maskot, banka) => konuluSorular(banka).map(x => ({ ...x, maskot, kimlik: maskot + ':' + x.kimlik }));
  const havuz = {
    konteyner: konulu('konteyner', rejim), kase: konulu('kase', genelge),
    kopek: ayrimHavuzu().map(x => ({ maskot: 'kopek', kimlik: 'kopek:' + x.esya, soru: x.esya + ' hangi pozisyonda?', dogru: noktali4(x.dogru), yanlis: noktali4(x.yanlis), bilgi: x.neden, dayanak: x.dayanak, gorsel: x.gorsel, pozisyon: true })),
    etiket: SURE_SORULARI.map(x => ({ maskot: 'etiket', kimlik: 'etiket:' + x.soru, soru: x.soru, dogru: x.dogru, yanlis: karistir(x.yanlis, r)[0], belge: x.belge, madde: x.madde, alinti: x.alinti, bilgi: '' })),
  };
  const sira = Object.values(havuz).map(h => yeniOnce(karistir(h, r), x => x.kimlik, gorulen)), out = [];
  for (let i = 0; sira.some(h => i < h.length); i++) out.push(...karistir(sira.filter(h => i < h.length).map(h => h[i]), r));
  return out.map(x => ({ ...x, secenekler: karistir([x.dogru, x.yanlis], r) }));
}
/** Nöbet sonunda verilen ad; kurumdaki unvanlarla karışmasın diye oyuna özgü. */
export const nobetAdi = n => [[40, 'Kapının efsanesi'], [25, 'Gece kuşu'], [15, 'Kartal göz'], [7, 'Dikkatli nöbetçi'], [0, 'Çaylak nöbetçi']].find(([a]) => n >= a)[1];

// Bavuldaki eşya: [Ek-9 satırı, ad, çizim, röntgen rengi (o: organik, m: metal), birlikte gelmeyecek küme, sınır içindeki miktarlar, sınırı aşan miktarlar]
const E = (ek9, ad, gorsel, renk, kume, icinde, asan) => Object.freeze({ ek9, ad, gorsel, renk, kume, icinde, asan });
export const BAVUL_ESYASI = Object.freeze([
  E('sigara', 'Sigara', 'f-cigarette', 'o', 'tutun', [['200', '1 karton (200 adet)'], ['400', '2 karton (400 adet)'], ['600', '3 karton (600 adet)']], [['800', '4 karton (800 adet)'], ['1000', '5 karton (1.000 adet)']]),
  E('puro', 'Puro', 'puro', 'o', 'tutun', [['25', '25 adet'], ['50', '50 adet']], [['60', '60 adet'], ['75', '75 adet']]),
  E('pipo', 'Pipo tütünü', 'pipotutun', 'o', 'tutun', [['100', '100 gram'], ['250', '250 gram']], [['300', '300 gram'], ['500', '500 gram']]),
  E('alkol-yuksek', 'Viski (%40)', 'viski', 'o', 'alkol', [['0,7', '1 şişe (0,7 litre)'], ['1', '1 şişe (1 litre)']], [['1,4', '2 şişe (1,4 litre)'], ['2', '2 şişe (2 litre)']]),
  E('alkol-dusuk', 'Bira (%5)', 'f-beer-mug', 'o', 'alkol', [['1', '2 kutu (1 litre)'], ['2', '4 kutu (2 litre)']], [['3', '6 kutu (3 litre)'], ['4', '8 kutu (4 litre)']]),
  E('parfum', 'Parfüm', 'parfum', 'm', 'parfum', [['100', '100 ml'], ['300', '3 şişe (300 ml)'], ['600', '6 şişe (600 ml)']], [['700', '7 şişe (700 ml)'], ['1000', '10 şişe (1.000 ml)']]),
  E('cilt-bakim', 'Ruj', 'f-lipstick', 'm', 'cilt', [['3', '3 adet'], ['5', '5 adet']], [['6', '6 adet'], ['9', '9 adet']]),
  E('cay', 'Çay', 'siyahcay', 'o', 'cay', [['0,5', 'yarım kilo'], ['1', '1 kilo']], [['1,5', '1,5 kilo'], ['2', '2 kilo']]),
  E('kahve', 'Kahve', 'kahvecekirdek', 'o', 'kahve', [['0,5', 'yarım kilo'], ['1', '1 kilo']], [['1,5', '1,5 kilo'], ['3', '3 kilo']]),
  E('hazir-kahve', 'Hazır kahve', 'hazirkahve', 'o', 'kahve', [['0,4', '400 gram'], ['1', '1 kilo']], [['1,2', '1,2 kilo'], ['2', '2 kilo']]),
  E('cikolata', 'Çikolata', 'cikolata', 'o', 'tatli', [['0,5', 'yarım kilo'], ['1', '1 kilo']], [['1,5', '1,5 kilo'], ['2', '2 kilo']]),
  E('seker', 'Şeker', 'f-candy', 'o', 'tatli', [['0,5', 'yarım kilo'], ['1', '1 kilo']], [['1,5', '1,5 kilo'], ['3', '3 kilo']]),
  E('bilgisayar', 'Dizüstü bilgisayar', 'f-laptop', 'm', 'bilgisayar', [['1', '1 adet']], [['2', '2 adet'], ['3', '3 adet']]),
  E('fotograf', 'Fotoğraf makinesi', 'aynasiz', 'm', 'fotograf', [['1', '1 adet']], [['2', '2 adet']]),
  E('kamera', 'Video kamera', 'f-video-camera', 'm', 'kamera', [['1', '1 adet']], [['2', '2 adet']]),
  E('oyun', 'Oyun konsolu', 'elkonsolu', 'm', 'oyun', [['1', '1 adet']], [['2', '2 adet'], ['3', '3 adet']]),
  E('radyo', 'Radyo', 'f-radio', 'm', 'radyo', [['1', '1 adet']], [['2', '2 adet']]),
]);
const sinirMetni = (x, yazi) => { const { sinir, birim } = EK9.find(e => e.id === x.ek9); return x.ad + ': sınır ' + sinir.toLocaleString('tr-TR') + ' ' + birim.replace('gr', 'gram').replace('kg', 'kilo') + ', bavulda ' + yazi + ' var.'; };
const degerlendir = (x, miktar, yas) => ek9Degerlendir({ ek9: x.ek9, miktar, yas });
/** Bir bavulda altı eşya vardır; en çok biri muafiyetin dışındadır. Küçük yaştaki yolcuda tütün ve içkinin kendisi dışarıda kalır. */
export function bavullar(adet = 10, r = Math.random) {
  // Turda üç temiz bavul ve iki küçük yolcu; yerleri karışık.
  const turler = karistir([...Array(adet)].map((_, i) => i < 3 ? 'temiz' : i < 5 ? 'kucuk' : 'asan'), r); let onceki = '';
  return turler.map(tur => {
    const yas = tur === 'kucuk' ? 16 + Math.floor(r() * 2) : 19 + Math.floor(r() * 50), kume = new Set(), sec = [], yasli = x => ['tutun', 'alkol'].includes(x.kume);
    const suclu = tur === 'temiz' ? null : karistir(BAVUL_ESYASI.filter(x => x.ek9 !== onceki && (tur !== 'kucuk' || yasli(x))), r)[0];
    for (const x of [...(suclu ? [suclu] : []), ...karistir(BAVUL_ESYASI, r)]) { if (sec.length === 6) break; if (kume.has(x.kume) || (tur === 'kucuk' && x !== suclu && yasli(x))) continue; kume.add(x.kume); sec.push(x); }
    if (suclu) onceki = suclu.ek9;
    const esya = karistir(sec, r).map(x => { const [miktar, yazi] = karistir(x === suclu && tur === 'asan' ? x.asan : x.icinde, r)[0], d = degerlendir(x, miktar, yas); return { ek9: x.ek9, ad: x.ad, gorsel: x.gorsel, renk: x.renk, yazi, disinda: d.durum !== 'icinde', metin: d.durum === 'asim' ? sinirMetni(x, yazi) : d.metin }; });
    return { yas, esya, dogru: suclu?.ek9 ?? 'temiz' };
  });
}
