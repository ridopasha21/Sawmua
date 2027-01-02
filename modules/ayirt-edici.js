// Ayırt edici sorular: elde kod yokken “eşyaya ne sormalıyım?” sorusunun cevabı.
// Pozisyonun altındaki ayrımlar resmî cetvelin ağacından (data/tarife/agac) gelir; sınıflandırmada her ayrım,
// vergi karşılaştırmasında yalnız vergiyi, belgeyi veya önlemi değiştiren ayrım sorulur. Soru cümlesi cetvel metninden güvenle çıkmıyorsa uydurulmaz, cetvelin kendi metni sorulur.
import { vergiOzeti, TURLER } from './gtip-karti.js';
import { kodProfili } from './saptirma.js';
import { izinBul } from './ithalat-izin.js';
import { donemDisi } from './liste-donemi.js';

const rakam = g => String(g ?? '').replace(/\D/g, '');

/** Cetvel satırlarını [kod, tire, metin] iç içe düğümlere çevirir. */
export function dugumler(satirlar, bas = 0, son = satirlar.length) {
  const out = [];
  for (let i = bas; i < son;) {
    let j = i + 1; while (j < son && satirlar[j][1] > satirlar[i][1]) j++;
    out.push({ kod: satirlar[i][0], metin: satirlar[i][2], cocuk: dugumler(satirlar, i + 1, j) });
    i = j;
  }
  return out;
}
/** Dört haneli pozisyonun kök düğümü; pozisyon cetvelde yoksa null. */
export function pozisyonAgaci(satirlar, poz) {
  const p = rakam(poz).slice(0, 4), var_ = d => d.kod.startsWith(p) || d.cocuk.some(var_);
  if (p.length !== 4) return null;
  const tepe = dugumler(satirlar).filter(var_);
  if (!tepe.length) return null;
  return tepe.length === 1 ? tepe[0] : { kod: p, metin: tepe[0].metin, cocuk: tepe };
}
/** Düğümün altındaki 12 haneli kodlar. */
export const yapraklar = d => [...(d.kod.length === 12 ? [d.kod] : []), ...d.cocuk.flatMap(yapraklar)];

/** Bir kodun karşılaştırılan sonucu: vergiler ve (yüklenebildiyse) belge ve önlemler. Bilinmeyen kayıt kendi adıyla kalır, sıfır sayılmaz. */
export function kodSonucu(kod, tarih, veri = {}) {
  const ozet = vergiOzeti(kod, tarih), p = kodProfili(kod, tarih, veri), vergi = {};
  for (const t of TURLER) vergi[t] = ozet[t].metin;
  // Kaydı veya hesabı bilinmeyen iki kod “aynı” sayılamaz: anahtara kodun kendisi girer, soru sonuna kadar sürer.
  const bilinmeyen = TURLER.filter(t => ozet[t].durum === 'yok' || ozet[t].metin === 'özel hesap');
  if (p.emy) vergi.EMY = '%' + String(p.emy).replace('.', ',');
  else if (p.emyDipnot.length) vergi.EMY = p.emyDipnot.join(' ');
  if (p.trt) vergi.TRT = 'bandrol listesinde';
  const belge = [];
  const ekle = (ad, liste) => { if (liste?.length) belge.push({ ad, metin: [...new Set(liste)].join('; ') }); };
  ekle('Gözetim', p.gozetim); ekle('Damping veya telafi edici vergi', p.damping); ekle('Korunma önlemi', p.korunma);
  ekle('İhtisas gümrüğü', p.ihtisas); ekle('Uygunluk denetimi', p.ugd?.denetim); ekle('İthal yasağı', p.ugd?.yasak);
  if (veri.izin && !donemDisi(veri.izin, tarih)) ekle('İzin', izinBul(veri.izin, kod).map(k => k.teblig.ad + ' (' + k.teblig.no + ')'));
  const vergiAnahtari = JSON.stringify([vergi, bilinmeyen.length ? kod : '']);
  return { kod, vergi, yuk: p.yuk, belge, bilinmeyen, vergiAnahtari, anahtar: JSON.stringify([vergiAnahtari, belge]) };
}

const DIGER = /^diğer(leri)?\b[^a-zçğıöşü]*$/i;
const BIRIM = [[/^kw/i, 'kW'], [/^watt|^w\b/i, 'watt'], [/^kva/i, 'kVA'], [/^volt|^v\b/i, 'volt'], [/^cm\s?3/i, 'cm³'], [/^cm/i, 'cm'], [/^mm/i, 'mm'], [/^desiteks/i, 'desiteks'],
  [/^kg|^kilogram/i, 'kilogram'], [/^gr/i, 'gram'], [/^ton/i, 'ton'], [/^(litre|lt)/i, 'litre'], [/^m\b/i, 'metre']];
// Ölçü yalnız metnin başındaysa ve başka koşul eklenmemişse soru olur: “Genişliği 500 mm.yi geçenler”.
const OLCU = /^((?:[a-zçğıöşü]+ ){0,2}(?:genişliği|kalınlığı|çapı|uzunluğu|yüksekliği|hacmi|gücü|gerilimi|kapasitesi|ağırlığı))\s*(?:en az\s*)?([\d.,]+)\s*([a-zçğıöşü]+\.?\s?3?)/i;
const olcuOku = x => /;|\sve\s/.test(x) || !/(geçmeyenler|geçenler|olanlar|bulunanlar|\baz|fazla|halinde)\.?$/i.test(x.trim()) ? null : OLCU.exec(x.trim());
const oranli = /%\s*\d/;
const baslikYap = s => s.charAt(0).toLocaleUpperCase('tr-TR') + s.slice(1).toLocaleLowerCase('tr-TR');

/**
 * Kardeş ayrımların metninden soru cümlesi. Yalnız “Diğerleri” dışındaki bütün seçenekler aynı ölçüte dayanıyorsa özel cümle
 * kurulur; yoksa genel cümle döner (ozel: false).
 */
export function soruCumlesi(metinler) {
  const m = metinler.filter(x => !DIGER.test(x.trim())), hepsi = r => m.length > 0 && m.every(x => r.test(x));
  const genel = { soru: 'Eşya bunlardan hangisine uyuyor?', ozel: false };
  if (!m.length) return genel;
  const ozel = soru => ({ soru, ozel: true });
  if (m.length === 1 && hepsi(/sivil hava taşıt/i)) return ozel('Sivil hava taşıtında mı kullanılacak?');
  if (hepsi(/m2\.?\s*(ağırlığı|'?nin ağırlığı)/i)) return ozel('Metrekare ağırlığı kaç gram?');
  const olcu = m.map(olcuOku);
  if (olcu.every(Boolean)) {
    const ad = new Set(olcu.map(o => o[1].toLocaleLowerCase('tr-TR').trim())), birim = new Set(olcu.map(o => BIRIM.find(([r]) => r.test(o[3]))?.[1] ?? ''));
    if (ad.size === 1 && birim.size === 1 && !birim.has('')) return ozel(baslikYap([...ad][0]) + ' kaç ' + [...birim][0] + '?');
  }
  if (hepsi(oranli)) {
    if (hepsi(/alkol derecesi/i)) return ozel('Alkol derecesi yüzde kaç?');
    for (const [r, ad] of [[/yağ oranı/i, 'Yağ oranı'], [/karbon içer/i, 'Karbon oranı'], [/nikel içer/i, 'Nikel oranı']])
      if (hepsi(r)) return ozel(ad + ' yüzde kaç?');
  }
  if (hepsi(/\b(erkek|kadın|kız)/i) && m.some(x => /erkek/i.test(x)) && m.some(x => /kadın|kız/i.test(x)) && !m.some(x => /erkek/i.test(x) && /kadın|kız/i.test(x))) return ozel('Erkek için mi, kadın için mi?');
  if (m.length === metinler.length && m.length === 2 && m.filter(x => /^aksam/i.test(x)).length === 1) return ozel('Eşyanın kendisi mi, parçası mı?');
  if (m.length === 1 && hepsi(/^tohumluk/i)) return ozel('Tohumluk mu?');
  if (hepsi(/örme|dokuma/i) && m.some(x => /örme/i.test(x)) && m.some(x => /dokuma/i.test(x)) && !m.some(x => /elverişli/i.test(x))) return ozel('Örme mi, dokuma mı?');
  if (m.length > 1 && hepsi(/^(taze|soğutulmuş|dondurulmuş|kurutulmuş|konserve|tuzlanmış|tütsülenmiş|pişirilmiş|kavrulmuş|kavrulmamış)/i)) return ozel('Hangi hâlde getirilmiş?');
  if (hepsi(/(yünden|pamuktan|ipekten|liflerden|filamentlerden|maddelerden|plastikten|plastiklerden|kauçuktan|deriden|kürkten|ahşaptan|kağıttan|camdan|çelikten|demirden|bakırdan|alüminyumdan|aluminyumdan|altından|gümüşten|platinden|metallerden|metalden|kıllarından|seramikten|porselenden)(\s+olanlar|\s+mamul|\s*\(|\s*$|,)/i)) return ozel('Hangi maddeden yapılmış?');
  if (hepsi(/(mahsus|kullanıl(an|acak)|kullanılmaya)/i)) return ozel('Nerede veya ne için kullanılıyor?');
  return genel;
}

const aralik = l => { const y = l.map(x => x.yuk); return y.some(v => v === null) ? null : [Math.min(...y), Math.max(...y)]; };
const ozet = (dugum, sonuc) => {
  const kodlar = yapraklar(dugum), l = kodlar.map(sonuc), farkli = new Set(l.map(x => x.anahtar));
  return { dugum, kodlar, sonuclar: farkli.size, vergiSonuclari: new Set(l.map(x => x.vergiAnahtari)).size, bilinmeyen: l.filter(x => x.bilinmeyen.length).length, yuk: aralik(l), ornek: l[0], anahtarlar: [...farkli].sort().join('\n') };
};
/**
 * Sıradaki soru. sonuc: kod → kodSonucu. Altındaki bütün kodların sonucu aynıysa soru sorulmaz ({ bitti: true }).
 * hepsi: sınıflandırma modu. Vergi eşitliği teknik ayrımı kaldırmaz; soru tek koda kadar sürer (GYK 6).
 * tekBasina: cevap sonucu doğrudan değiştiriyor mu, yoksa yalnız sonraki soruya mı götürüyor.
 */
export function sonrakiSoru(dugum, sonuc, { hepsi = false } = {}) {
  let d = dugum;
  while (d.cocuk.length === 1 && d.kod.length !== 12) d = d.cocuk[0];
  const o = ozet(d, sonuc);
  if ((hepsi ? o.kodlar.length : o.sonuclar) <= 1 || !d.cocuk.length) return { bitti: true, ...o };
  const secenekler = d.cocuk.map(c => ozet(c, sonuc)).filter(x => x.kodlar.length);
  const yalnizBelge = o.vergiSonuclari <= 1;
  return { bitti: false, ...o, ...soruCumlesi(secenekler.map(x => x.dugum.metin)), secenekler, yalnizBelge,
    tekBasina: new Set(secenekler.map(x => x.anahtarlar)).size > 1 };
}
