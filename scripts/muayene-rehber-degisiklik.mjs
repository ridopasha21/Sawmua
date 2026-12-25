// Muayene Rehberi'nin andığı maddelerin son değişiklik tarihini resmî metindeki notlardan çıkarır.
// Kullanım: node scripts/muayene-rehber-degisiklik.mjs   (Kanun, yönetmelik veya tebliğ metni yenilenince)
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { BELGELER, maddeAnahtarlari } from '../modules/muayene-atif.js';
import { kitapMaddesi } from '../modules/madde-metni.js';

const kok = new URL('../', import.meta.url);
const NOT = /\([^()]*?(?:Değişik|Ek|Mülga|Yeniden düzenleme)[^()\d]*?(?:R\.?G\.?\s*-\s*)?(\d{1,2})\/(\d{1,2})\/(\d{4})/g;
const metinler = {};
const oku = id => metinler[id] ??= (j => Array.isArray(j) ? j : j.maddeler)(JSON.parse(readFileSync(new URL(`data/mevzuat/metin/${BELGELER[id].dosya}.json`, kok), 'utf8')));

/** Bir maddenin metnindeki en yeni değişiklik tarihi (YYYY-MM-DD) ya da null. */
export const sonDegisiklik = metin => [...String(metin ?? '').matchAll(NOT)].map(([, g, a, y]) => `${y}-${a.padStart(2, '0')}-${g.padStart(2, '0')}`).sort().at(-1) ?? null;

const topla = (x, out = []) => { if (typeof x === 'string') out.push(x); else if (x && typeof x === 'object') Object.values(x).forEach(v => topla(v, out)); return out; };

export function degisiklikler(...veriler) {
  const sonuc = {};
  for (const k of [...new Set(maddeAnahtarlari(...topla(veriler)))].sort((a, b) => a.localeCompare(b, 'tr', { numeric: true }))) {
    const [id, no] = k.split(':'), son = sonDegisiklik(kitapMaddesi(oku(id), no));
    if (son) sonuc[k] = son;
  }
  return sonuc;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const { DERSLER } = await import('../data/muayene-rehber/ihracat-dersler.js');
  const d = degisiklikler(DERSLER);
  writeFileSync(new URL('data/muayene-rehber/ihracat-degisiklik.js', kok), `// scripts/muayene-rehber-degisiklik.mjs üretir; elle değiştirme. Maddenin resmî metnindeki en yeni değişiklik notu.\nexport const DEGISIKLIK = ${JSON.stringify(d, null, 1)};\n`);
  console.log(Object.keys(d).length, 'madde');
}
