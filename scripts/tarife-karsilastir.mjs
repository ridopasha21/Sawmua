// İki tarife ağacını karşılaştırıp geçiş dosyası yazan ortak işlevler (tarife-yili.mjs ve tarife-gecmis.mjs kullanır).
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { fasilKarsilastir } from '../modules/korelasyon.js';

export const veri = fileURLToPath(new URL('../data/', import.meta.url)), liste = join(veri, 'tarife/yillar.json');
export const json = yol => JSON.parse(readFileSync(yol, 'utf8'));
export const yaz = (yol, v, bosluk) => { mkdirSync(dirname(yol), { recursive: true }); writeFileSync(yol, JSON.stringify(v, null, bosluk) + '\n'); };
export const dur = m => { throw new Error(m); };

/** Faslın son satırına yapışmış dipnotları ayırır (import-tarife-agac.py ile aynı kural). Dönüş: { satirlar, dipnot? } */
export function dipnotAyir(satirlar) {
  const [kod, tire, metin] = satirlar.at(-1), m = metin.match(/^(.+?) (\(1\) [A-ZÇĞİÖŞÜ0-9].*)$/);
  return m ? { satirlar: [...satirlar.slice(0, -1), [kod, tire, m[1]]], dipnot: m[2].split(/ (?=\(\d\) )/).map(d => d.replace('15 0C', '15 °C')) } : { satirlar };
}

export function karsilastir(eskiDizin, yeniDizin, cikti, resmiYol) {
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

/** GTİP kartı için geçişlerin fasıl fasıl kopyası: { "geçiş": { kalkan, eklenen, degisen } }. Yıl listesine fasılları da yazar. */
export function fasilDizini() {
  const l = json(liste), hepsi = l.gecisler.map(g => [g.id, json(join(veri, g.dosya))]);
  l.fasillar = [...new Set(l.yillar.flatMap(y => readdirSync(join(veri, y.agac))))].filter(f => /^\d\d\.json$/.test(f)).map(f => f.slice(0, 2)).sort();
  for (const f of l.fasillar) {
    const bu = o => Object.fromEntries(Object.entries(o).filter(([k]) => k.startsWith(f))), out = {};
    for (const [id, d] of hepsi) {
      const p = { resmi: d.resmi, kalkan: bu(d.kalkan), eklenen: bu(d.eklenen), degisen: d.degisen.filter(x => x.k[0].startsWith(f)) };
      if (Object.keys(p.kalkan).length + Object.keys(p.eklenen).length + p.degisen.length) out[id] = p;
    }
    yaz(join(veri, 'tarife/korelasyon/fasil', f + '.json'), out);
  }
  yaz(liste, l, 1);
}
