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

/** Eşyanın dört haneli pozisyonu: bir doğru, üç yanlış. Yanlışların en az biri aynı fasıldan gelir (varsa). oncelik: önce sorulacak fasıllar. */
export function gtipSorulari(adet = 10, r = Math.random, oncelik = []) {
  const tum = [...new Set(guvenli.map(poz))], gorulen = new Set();
  const sira = karistir(guvenli, r).filter(x => !gorulen.has(poz(x)) && gorulen.add(poz(x)));
  const once = x => oncelik.includes(x.gtip.slice(0, 2)), secim = [...sira.filter(once), ...sira.filter(x => !once(x))].slice(0, adet);
  return (oncelik.length ? karistir(secim, r) : secim).map(x => {
    const d = poz(x), yakin = karistir(tum.filter(k => k !== d && k.slice(0, 2) === d.slice(0, 2)), r).slice(0, 2);
    const uzak = karistir(tum.filter(k => k.slice(0, 2) !== d.slice(0, 2)), r).slice(0, 3 - yakin.length);
    return { soru: x.ad, gorsel: gorselBul(x.no), gtip: x.gtip, dogru: d, secenekler: karistir([d, ...yakin, ...uzak], r) };
  });
}
export const ayrimSorulari = (adet = 10, r = Math.random) => karistir(AYRIM, r).slice(0, adet).map(x => ({ ...x, secenekler: karistir([x.dogru, x.yanlis], r) }));

/** Aynı kıymette (1.000 TL CIF) hangi eşyanın vergisi çok? Hesabı tamamlanmayan ve ölçüye bağlı ÖTV’li eşya sorulmaz. */
export const DUELLO_KIYMET = '1000';
export function vergiSorulari(tarih, adet = 10, r = Math.random) {
  const havuz = [], sorular = [], sira = karistir(guvenli.filter(x => x.grup !== 'Alkol ve tütün'), r);
  for (const x of sira) {
    if (sorular.length === adet) break;
    const s = hazirHesap(x, tarih, '1', DUELLO_KIYMET);
    if (!s.tamam) continue;
    const y = { ad: x.ad, gorsel: gorselBul(x.no), gtip: x.gtip, vergi: s.toplam, satirlar: s.satirlar.filter(t => t.tutar > 0n).map(t => t.ad + ' ' + t.oranMetni) };
    // Fark en az 50 TL olsun; başa baş soru sorulmaz.
    const i = havuz.findIndex(z => { const f = z.vergi - y.vergi; return (f < 0n ? -f : f) >= 5000n; });
    if (i < 0) { havuz.push(y); continue; }
    const [z] = havuz.splice(i, 1);
    sorular.push({ secenekler: karistir([y, z], r), dogru: y.vergi > z.vergi ? y.gtip + y.ad : z.gtip + z.ad });
  }
  return sorular;
}

/** Fasıl eşleştirme kartları: her fasıl için numara ve başlık. */
export function fasilKartlari(genel, adet = 6, r = Math.random) {
  const f = genel.bolumler.flatMap(b => b.fasillar).filter(x => !['77', '98', '99'].includes(x.no) && x.baslik);
  return karistir(karistir(f, r).slice(0, adet).flatMap(x => [{ no: x.no, tur: 'no', metin: x.no }, { no: x.no, tur: 'ad', metin: kisalt(x.baslik, 70) }]), r);
}

/** 12 haneli kodun cetveldeki basamakları, yukarıdan aşağıya: [{kod, metin}]. */
export function zincir(agac, kod) {
  const i = agac.satirlar.findIndex(s => s[0] === kod);
  if (i < 0) return [];
  const yol = [agac.satirlar[i]];
  for (let j = i - 1; j >= 0 && yol[0][1] > 0; j--) if (agac.satirlar[j][1] < yol[0][1]) yol.unshift(agac.satirlar[j]);
  return yol.map(([k, , metin]) => ({ kod: k, metin }));
}
/** Yapboz: karışık basamaklar. Aynı metinli iki parça (“Diğerleri”) birbirinin yerine geçer. */
export function yapboz(agac, fasilAdi, esya, r = Math.random) {
  const kod = esya.gtip.replaceAll('.', ''), z = zincir(agac, kod);
  if (z.length < 3) return null;
  const sira = [{ kod: kod.slice(0, 2), metin: 'Fasıl ' + kod.slice(0, 2) + ': ' + fasilAdi }, ...z].map(p => ({ ...p, metin: kisalt(p.metin) }));
  let parcalar; do parcalar = karistir(sira, r); while (parcalar.every((p, i) => p.metin === sira[i].metin));
  return { ad: esya.ad, gorsel: gorselBul(esya.no), gtip: esya.gtip, sira, parcalar };
}
export const yapbozAdaylari = (r = Math.random) => karistir(guvenli, r);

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
