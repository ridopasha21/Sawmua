// Yıl seçmeli tarife ağacı ve kod değişiklikleri (tarife-yil/). Sıra docs/yillik-guncelleme.md içinde.
//   node scripts/tarife-yili.mjs arsivle 2026
//     Yeni cetvel yazılmadan ÖNCE: data/tarife/agac ve genel.json → data/arsiv/2026/tarife/; yillar.json oraya bakar.
//   node scripts/tarife-yili.mjs ekle 2027 [resmi-tablo.json]
//     Yeni cetvel data/tarife/ altına yazıldıktan sonra: 2027'yi yıl listesine ekler, 2026 → 2027 farkını üretir.
//     Resmî korelasyon tablosu varsa: { "kaynak": { "ad", "url" }, "eslesme": { "eski 12 hane": ["yeni 12 hane", …] } }
//   node scripts/tarife-yili.mjs karsilastir <eski ağaç klasörü> <yeni ağaç klasörü> <çıktı.json> [resmi-tablo.json]
import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { fasilKarsilastir } from '../modules/korelasyon.js';

const veri = fileURLToPath(new URL('../data/', import.meta.url)), liste = join(veri, 'tarife/yillar.json');
const json = yol => JSON.parse(readFileSync(yol, 'utf8'));
const yaz = (yol, v, bosluk) => { mkdirSync(dirname(yol), { recursive: true }); writeFileSync(yol, JSON.stringify(v, null, bosluk) + '\n'); };
const dur = m => { throw new Error(m); };

function karsilastir(eskiDizin, yeniDizin, cikti, resmiYol) {
  const resmi = resmiYol ? json(resmiYol) : null;
  if (resmi && !(resmi.kaynak?.ad && /^https:\/\//.test(resmi.kaynak.url ?? ''))) dur('Resmî tablonun kaynağı (ad, https adresi) yazılmalı.');
  const fasillar = [...new Set([eskiDizin, yeniDizin].flatMap(d => readdirSync(d)))].filter(f => /^\d\d\.json$/.test(f)).sort();
  const satirlar = (d, f) => existsSync(join(d, f)) ? json(join(d, f)).satirlar : [];
  const out = { resmi: resmi?.kaynak ?? null, kalkan: {}, eklenen: {}, degisen: [] }, yeniKodlar = new Set();
  for (const f of fasillar) {
    const yeni = satirlar(yeniDizin, f), r = fasilKarsilastir(satirlar(eskiDizin, f), yeni, resmi?.eslesme);
    for (const [k] of yeni) if (k.length === 12) yeniKodlar.add(k);
    Object.assign(out.kalkan, r.kalkan); Object.assign(out.eklenen, r.eklenen); out.degisen.push(...r.degisen);
  }
  for (const k of Object.values(resmi?.eslesme ?? {}).flat()) if (!yeniKodlar.has(k)) dur('Resmî tablodaki yeni kod cetvelde yok: ' + k);
  yaz(cikti, out);
  const say = d => Object.values(out.kalkan).filter(x => x.d === d).length;
  console.log(`Kaldırılan ${Object.keys(out.kalkan).length} (resmî ${say('resmi')}, bölünen ${say('bolunen')}, tanımı aynı ${say('ayni')}, aday ${say('aday')}, karşılıksız ${say('yok')}) · açılan ${Object.keys(out.eklenen).length} · metni değişen ${out.degisen.reduce((t, x) => t + x.k.length, 0)}`);
}

const [komut, ...arg] = process.argv.slice(2);
if (komut === 'karsilastir') {
  if (arg.length < 3) dur('Eski klasör, yeni klasör ve çıktı dosyası gerekir.');
  karsilastir(...arg);
} else if (['arsivle', 'ekle'].includes(komut)) {
  const [yilMetni, resmi] = arg, yil = Number(yilMetni);
  if (!/^20\d\d$/.test(yilMetni ?? '')) dur('Yıl yaz: node scripts/tarife-yili.mjs ' + komut + ' 2027');
  const l = json(liste), son = l.yillar.at(-1), genelYil = Number(json(join(veri, 'tarife/genel.json')).kaynak.yururluk.slice(0, 4));
  if (genelYil !== yil) dur(`data/tarife/ ${genelYil} cetvelini taşıyor, ${yil} değil.`);
  if (komut === 'arsivle') {
    if (son.yil !== yil || son.agac !== 'tarife/agac/') dur(yil + ' zaten arşivde ya da son yıl değil.');
    const hedef = `arsiv/${yil}/tarife/`;
    if (existsSync(join(veri, hedef))) dur('data/' + hedef + ' var; üzerine yazılmaz.');
    cpSync(join(veri, 'tarife/agac'), join(veri, hedef, 'agac'), { recursive: true });
    cpSync(join(veri, 'tarife/genel.json'), join(veri, hedef, 'genel.json'));
    Object.assign(son, { agac: hedef + 'agac/', genel: hedef + 'genel.json' });
    yaz(liste, l, 1);
    console.log(`${yil} ağacı data/${hedef} altına alındı. Şimdi yeni cetveli yaz, sonra: node scripts/tarife-yili.mjs ekle ${yil + 1}`);
  } else {
    if (son.yil !== yil - 1) dur(`Son yıl ${son.yil}; ${yil} eklenemez.`);
    if (son.agac === 'tarife/agac/') dur(`Önce ${son.yil} arşive alınmalı: node scripts/tarife-yili.mjs arsivle ${son.yil}`);
    const k = json(join(veri, 'tarife/genel.json')).kaynak, id = `${yil - 1}-${yil}`, dosya = `tarife/korelasyon/${id}.json`;
    karsilastir(join(veri, son.agac), join(veri, 'tarife/agac'), join(veri, dosya), resmi);
    l.yillar.push({ yil, agac: 'tarife/agac/', genel: 'tarife/genel.json' });
    l.gecisler.push({ id, ad: `${yil - 1} → ${yil}`, eski: yil - 1, yeni: yil, yururluk: k.yururluk, karar: k.karar, rg: k.rg, url: k.url, dosya });
    yaz(liste, l, 1);
    console.log(`${yil} yıl listesine eklendi.`);
  }
} else dur('Komut: arsivle, ekle ya da karsilastir.');
