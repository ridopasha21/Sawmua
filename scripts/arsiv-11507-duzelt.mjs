// 11507, RG 11.07.2026 / 33307, ek s. 8. Yeni alt açılımı olmayan iki pozisyon
// scripts/apply-tgtc-11507.py'nin yalnız yeni koda bakan taramasına girmemişti.
// 2026 iki arşivi alındıktan sonra bir kere uygulanır. Bir sonraki yıla ait işlem değildir.
import { readFileSync, writeFileSync } from 'node:fs';
import { TGTC_DEGISIKLIK } from '../data/arsiv/2026/tgtc-degisiklik.js';
import { TGTC_KODLARI } from '../data/arsiv/2026/tgtc-kodlari.js';
import { kodlariCoz } from '../modules/kod-paketi.js';
import { kodYollari } from '../modules/korelasyon.js';
import { fasilDizini, json, veri, yaz } from './tarife-karsilastir.mjs';
import { join } from 'node:path';

const dizin = join(veri, 'arsiv/2026'), agac = join(dizin, 'tarife/agac/39.json');
const dosya = join(veri, 'tarife/korelasyon/2026-ici.json');
const f = json(agac), g = json(dosya), yollar = kodYollari(f.satirlar);
const kaldirilan = ['391732002000', '391732003000', '391732004000', '391739003000', '391739004000'];
const tumu = kodlariCoz(TGTC_KODLARI);
const yeni = structuredClone(TGTC_DEGISIKLIK);
for (const k of kaldirilan) {
  if (!yollar.has(k) || !tumu.includes(k) || g.kalkan[k] || yeni.kaldirilan[k]) throw new Error('Beklenmeyen 2026 arşivi: ' + k);
  g.kalkan[k] = { t: yollar.get(k).join(' › '), d: 'yok', y: [] };
  yeni.kaldirilan[k] = [];
}
f.satirlar = f.satirlar.filter(([k]) => !kaldirilan.includes(k));
const kalan = tumu.filter(k => !kaldirilan.includes(k));
const gruplar = new Map();
for (const k of kalan) {
  const p = k.slice(0, 4);
  if (!gruplar.has(p)) gruplar.set(p, []);
  gruplar.get(p).push(k.slice(4));
}
const paket = [...gruplar].map(([p, s]) => p + ':' + s.join(',')).join('|');
const js = (ad, deger) => {
  const yol = join(dizin, ad);
  writeFileSync(yol, readFileSync(yol, 'utf8').replace(/ = .*;/, ' = ' + JSON.stringify(deger) + ';')
    .replace(/\d+ adet 12 haneli/, kalan.length + ' adet 12 haneli'));
};
js('tgtc-kodlari.js', paket);
js('tgtc-degisiklik.js', yeni);
yaz(agac, f);
yaz(dosya, g);
fasilDizini();
