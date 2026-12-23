// Oyunların DOM’suz katmanı. Sorular sitenin kendi verisinden kurulur; rastgelelik dışarıdan verilebilir (test için).
import { hazirHesap, hazirListe } from './hazir-esya.js';
import { AYRIM } from '../data/oyun-ayrim.js';
import { ESYA_GORSEL } from '../data/oyun-gorsel.js';

export const karistir = (dizi, r = Math.random) => { const a = [...dizi]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
export const kisalt = (m, n = 120) => m.length <= n ? m : m.slice(0, n).replace(/\s+\S*$/, '') + '…';
export const noktali4 = k => k.slice(0, 2) + '.' + k.slice(2);
const poz = x => x.gtip.slice(0, 4);
// GTİP’i tartışmalı işaretlenen hazır eşya soru yapılmaz.
const guvenli = hazirListe.filter(x => !x.kontrol);
const gorseller = new Map(Object.entries(ESYA_GORSEL).flatMap(([id, nolar]) => nolar.map(no => [no, id])));
/** Eşyanın temsilî çizimi (oyunlar/gorsel.svg kimliği); yoksa boş. */
export const gorselBul = no => gorseller.get(no) ?? '';

const GORULEN = 'sawmua-oyun-gorulen-v1';
/** Oyun başına, bir kez doğru bilinen soruların kimlikleri. */
export function gorulenler(depo = globalThis.localStorage) { try { const v = JSON.parse(depo.getItem(GORULEN) ?? '{}'); return v && typeof v === 'object' && !Array.isArray(v) ? v : {}; } catch { return {}; } }
const gorulenListe = (oyun, depo) => { const v = gorulenler(depo)[oyun]; return Array.isArray(v) ? v : []; };
/** Bilinen soru sona gider; yanılınan soru yeniden sorulur. */
export function gorulenYaz(oyun, kimlik, bildi, depo = globalThis.localStorage) {
  const eski = gorulenListe(oyun, depo).filter(x => x !== kimlik);
  try { depo.setItem(GORULEN, JSON.stringify({ ...gorulenler(depo), [oyun]: bildi ? [...eski, kimlik] : eski })); } catch { /* Kayıt kapalıysa oyun yine oynanır. */ }
}
export const yeniOnce = (dizi, kimlik, gorulen) => { const g = new Set(gorulen); return [...dizi.filter(x => !g.has(kimlik(x))), ...dizi.filter(x => g.has(kimlik(x)))]; };

// Birbiriyle karıştırılan pozisyonlar: “Hangisi, neden?” çiftleri iki yönde kullanılır.
const karisan = new Map();
for (const { dogru, yanlis } of AYRIM) for (const [a, b] of [[dogru, yanlis], [yanlis, dogru]]) karisan.set(a, (karisan.get(a) ?? new Set()).add(b));
/** Doğru cevaba en çok benzeyen üç pozisyon: önce bilinen karışan biri, sonra aynı faslın komşuları, yetmezse başka fasıl. */
export function yanilticilar(dogru, pozisyonlar, r = Math.random) {
  const no = Number(dogru), cift = karistir([...(karisan.get(dogru) ?? [])], r).slice(0, 1);
  const komsu = pozisyonlar.filter(k => k !== dogru && k.slice(0, 2) === dogru.slice(0, 2) && !cift.includes(k)).sort((a, b) => Math.abs(a - no) - Math.abs(b - no)).slice(0, 5);
  const secim = [...cift, ...karistir(komsu, r)].slice(0, 3);
  return [...secim, ...karistir(pozisyonlar.filter(k => k.slice(0, 2) !== dogru.slice(0, 2) && !secim.includes(k)), r)].slice(0, 3);
}
/** Eşyanın dört haneli pozisyonu: bir doğru, üç yanıltıcı. oncelik: önce sorulacak fasıllar. */
export function gtipSorulari(adet = 10, r = Math.random, oncelik = [], pozisyonlar = [...new Set(guvenli.map(poz))], gorulen = []) {
  const alinan = new Set();
  const sira = yeniOnce(karistir(guvenli, r), x => x.no, gorulen).filter(x => !alinan.has(poz(x)) && alinan.add(poz(x)));
  const once = x => oncelik.includes(x.gtip.slice(0, 2)), secim = [...sira.filter(once), ...sira.filter(x => !once(x))].slice(0, adet);
  return karistir(secim, r).map(x => {
    const d = poz(x);
    return { no: x.no, soru: x.ad, gorsel: gorselBul(x.no), gtip: x.gtip, dogru: d, secenekler: karistir([d, ...yanilticilar(d, pozisyonlar, r)], r) };
  });
}

/** “Hangisi, neden?” konuları, doğru cevabın faslına göre. */
export const KONULAR = Object.freeze([['Gıda ve içecek', 1, 24], ['Kimya, kozmetik, plastik', 25, 40], ['Deri, kâğıt, giyim', 41, 67], ['Makine, elektronik, taşıt', 84, 89], ['Ev, takı, oyun ve diğer', 0, 0]]);
export const konusu = x => { const f = Number(x.dogru.slice(0, 2)), i = KONULAR.findIndex(([, a, b]) => f >= a && f <= b); return i < 0 ? KONULAR.length - 1 : i; };
export const ayrimHavuzu = (konu = -1) => AYRIM.filter(x => konu < 0 || konusu(x) === konu);
export const ayrimSorulari = (adet = 10, r = Math.random, konu = -1, gorulen = []) => karistir(yeniOnce(karistir(ayrimHavuzu(konu), r), x => x.esya, gorulen).slice(0, adet), r).map(x => ({ ...x, secenekler: karistir([x.dogru, x.yanlis], r) }));

/** Aynı kıymette (1.000 TL CIF) hangi eşyanın vergisi çok? Hesabı tamamlanmayan ve ölçüye bağlı ÖTV’li eşya sorulmaz. */
export const DUELLO_KIYMET = '1000';
export function vergiSorulari(tarih, adet = 10, r = Math.random) {
  const havuz = [], sorular = [], sira = karistir(guvenli.filter(x => x.grup !== 'Alkol ve tütün'), r);
  for (const x of sira) {
    if (havuz.length >= adet * 4) break;
    const s = hazirHesap(x, tarih, '1', DUELLO_KIYMET);
    if (s.tamam) havuz.push({ ad: x.ad, gorsel: gorselBul(x.no), gtip: x.gtip, vergi: s.toplam, satirlar: s.satirlar.filter(t => t.tutar > 0n).map(t => t.ad + ' ' + t.oranMetni) });
  }
  // Eş, vergisi en yakın olandır; ama fark en az 50 TL olsun, başa baş soru sorulmaz.
  while (sorular.length < adet && havuz.length > 1) {
    const y = havuz.shift(), fark = z => z.vergi > y.vergi ? z.vergi - y.vergi : y.vergi - z.vergi;
    const z = havuz.filter(x => fark(x) >= 5000n).reduce((en, x) => !en || fark(x) < fark(en) ? x : en, null);
    if (!z) continue;
    havuz.splice(havuz.indexOf(z), 1);
    sorular.push({ secenekler: karistir([y, z], r), dogru: y.vergi > z.vergi ? y.gtip + y.ad : z.gtip + z.ad });
  }
  return sorular;
}

/** Fasıl eşleştirme kartları. Fasıllar aynı bölümden ikişer ikişer gelir ki başlıklar birbirine benzesin. */
export function fasilKartlari(genel, adet = 6, r = Math.random) {
  const olur = x => !['77', '98', '99'].includes(x.no) && x.baslik, secim = [];
  for (const b of karistir(genel.bolumler, r)) {
    const f = b.fasillar.filter(olur); if (f.length < 2 || secim.length >= adet) continue;
    const i = Math.floor(r() * (f.length - 1)); secim.push(f[i], f[i + 1]);
  }
  return karistir(secim.slice(0, adet).flatMap(x => [{ no: x.no, tur: 'no', metin: x.no }, { no: x.no, tur: 'ad', metin: kisalt(x.baslik, 70) }]), r);
}

// Adından son haneye inilemeyen eşya (yağ oranı, ambalaj ağırlığı, iç taban boyu, desen gibi ek bilgi ister) yapbozda sorulmaz.
const YAPBOZ_DISI = new Set([36, 51, 61, 83, 89, 126, 128, 129, 140, 141, 144, 145, 146, 147, 176, 177, 188, 204, 205, 206, 207, 208, 209, 210, 211, 212, 213, 253, 301, 309, 314, 315, 316, 320, 321, 322, 323, 324, 326, 329, 330, 334, 343, 348, 349, 351, 358, 360, 361, 362, 363, 365, 366, 367, 368, 370, 378, 381, 383, 392]);
export const YAPBOZ_EN_COK = 6; // Bundan çok kararı olan kod tek ekranda uzar.
/** Yapboz: kod, pozisyondan 12 haneye basamak basamak kurulur. Her adımda seçenekler cetveldeki gerçek kardeş satırlardır. */
export function yapboz(agac, esya, r = Math.random) {
  const t = agac.satirlar, ata = [], yigin = [];
  t.forEach(([, duzey], i) => { while (yigin.length && t[yigin.at(-1)][1] >= duzey) yigin.pop(); ata[i] = yigin.at(-1) ?? -1; yigin.push(i); });
  const kod = esya.gtip.replaceAll('.', ''), yol = [];
  for (let i = t.findIndex(s => s[0] === kod); i >= 0; i = ata[i]) yol.unshift(i);
  if (yol.length < 2) return null;
  const adimlar = yol.map((i, n) => {
    const kardes = t.map((_, j) => j).filter(j => ata[j] === ata[i] && j !== i && t[j][2] !== t[i][2]);
    // En yakın üç satır; ekranda cetveldeki sırasıyla durur.
    const yakin = karistir(kardes, r).sort((a, b) => Math.abs(a - i) - Math.abs(b - i)).slice(0, 3);
    const alt = t.filter((_, j) => { for (let k = j; k >= 0; k = ata[k]) if (k === i) return true; return false; }).map(s => s[0]).filter(Boolean);
    const bas = t[i][0] || alt.reduce((o, k) => { let m = 0; while (m < o.length && o[m] === k[m]) m++; return o.slice(0, m); });
    return { kod: n === 0 ? kod.slice(0, 4) : bas, metin: t[i][2], secenekler: [i, ...yakin].sort((a, b) => a - b).map(j => ({ metin: t[j][2], dogru: j === i })) };
  });
  const karar = adimlar.filter(a => a.secenekler.length > 1).length;
  return karar < 3 || karar > YAPBOZ_EN_COK ? null : { no: esya.no, ad: esya.ad, gorsel: gorselBul(esya.no), gtip: esya.gtip, adimlar };
}
export const yapbozAdaylari = (r = Math.random, gorulen = []) => yeniOnce(karistir(guvenli.filter(x => !YAPBOZ_DISI.has(x.no)), r), x => x.no, gorulen);
/** Kurulan kısmı yazan, kalan haneleri boş bırakan kod: 8517.13.··.··.·· */
export const kodIskeleti = bas => { const k = bas.padEnd(12, '·'); return k.slice(0, 4) + '.' + k.slice(4).match(/../g).join('.'); };

/** Verilen fasıllardan sorulabilecek farklı pozisyon sayısı. */
export const soruSayisi = fasillar => new Set(guvenli.filter(x => fasillar.includes(x.gtip.slice(0, 2))).map(poz)).size;

const REKOR = 'sawmua-oyun-rekor-v1';
export function rekorlar(depo = localStorage) { try { const v = JSON.parse(depo.getItem(REKOR) ?? '{}'); return v && typeof v === 'object' && !Array.isArray(v) ? v : {}; } catch { return {}; } }
/** Yeni rekorsa saklar ve true döner. azIyi: hamle sayısı gibi küçük olanın iyi olduğu oyunlar. */
export function rekorYaz(oyun, puan, azIyi = false, depo = localStorage) {
  const r = rekorlar(depo), eski = Number.isFinite(r[oyun]) ? r[oyun] : null;
  if (eski !== null && (azIyi ? puan >= eski : puan <= eski)) return false;
  try { depo.setItem(REKOR, JSON.stringify({ ...r, [oyun]: puan })); } catch { return false; }
  return true;
}
