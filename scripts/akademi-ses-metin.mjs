// Akademi derslerinin okunacak paragraflarını sayfanın kendisinden çıkarır; sesi scripts/akademi-ses.py üretir.
// Kullanım: node scripts/akademi-ses-metin.mjs <playwright klasörü> <çıktı.json> <ders-konu>…
import { spawn } from 'node:child_process';
import { writeFileSync } from 'node:fs';
import { okunus, parcala } from '../modules/sesli-metin.js';
import { metinIzi } from '../modules/sesli.js';

const BIR = ['', 'bir', 'iki', 'üç', 'dört', 'beş', 'altı', 'yedi', 'sekiz', 'dokuz'], ON = ['', 'on', 'yirmi', 'otuz', 'kırk', 'elli', 'altmış', 'yetmiş', 'seksen', 'doksan'];
const uclu = n => [n > 199 ? BIR[Math.floor(n / 100)] : '', n > 99 ? 'yüz' : '', ON[Math.floor(n / 10) % 10], BIR[n % 10]].filter(Boolean).join(' ');
export function sayi(n) {
  if (n === 0) return 'sıfır'; const L = [];
  for (const [b, ad] of [[1e9, 'milyar'], [1e6, 'milyon'], [1e3, 'bin'], [1, '']]) { const x = Math.floor(n / b); n %= b; if (x) L.push(b === 1e3 && x === 1 ? 'bin' : uclu(x) + (ad ? ' ' + ad : '')); }
  return L.join(' ');
}
const SIRA = { bir: 'birinci', iki: 'ikinci', üç: 'üçüncü', dört: 'dördüncü', beş: 'beşinci', altı: 'altıncı', yedi: 'yedinci', sekiz: 'sekizinci', dokuz: 'dokuzuncu', on: 'onuncu', yirmi: 'yirminci', otuz: 'otuzuncu', kırk: 'kırkıncı', elli: 'ellinci', altmış: 'altmışıncı', yetmiş: 'yetmişinci', seksen: 'sekseninci', doksan: 'doksanıncı', yüz: 'yüzüncü', bin: 'bininci', milyon: 'milyonuncu', milyar: 'milyarıncı' };
const sirali = n => sayi(n).replace(/\S+$/, x => SIRA[x]);
const KISALTMA = { AYM: 'a ye me', CIF: 'sif', TIR: 'tır', İL: 'il' };
const isaretler = s => s.replace(/ \+ /g, ' artı ').replace(/ = /g, ' eşittir ').replace(/(?<!\p{L})(?:AYM|CIF|TIR|İL)(?!\p{L})/gu, x => KISALTMA[x]).replace(/(?<!\p{L})\p{Lu}{2}(?=\p{Ll})/gu, x => x[0] + x[1].toLocaleLowerCase('tr'));
/** Ses modeli için: sayılar ve işaretler yazıyla, kesme işaretsiz. */
export const sesMetni = s => isaretler(okunus(s)).replace(/(\d+)(?:\.(?=\s+\p{Ll})|\s?['’]?(?:inci|ıncı|uncu|üncü|nci|ncı|ncu|ncü)(?!\p{L}))/gu, (_, n) => sirali(+n)).replace(/\d+/g, n => n.length > 12 ? [...n].map(x => sayi(+x)).join(' ') : sayi(+n)).replace(/(\p{L})['’](?=\p{Ll})/gu, '$1');

if (process.argv[1]?.endsWith('akademi-ses-metin.mjs')) {
  const [pw, cikti, ...konular] = process.argv.slice(2), { chromium } = await import(pw + '/index.mjs'), PORT = 8131;
  const sunucu = spawn('python3', ['-m', 'http.server', String(PORT), '--bind', '127.0.0.1'], { stdio: 'ignore' }); await new Promise(r => setTimeout(r, 800));
  try {
    const b = await chromium.launch(), p = await b.newPage({ serviceWorkers: 'block' }), S = {}; await p.goto(`http://127.0.0.1:${PORT}/akademi/`);
    for (const k of konular) {
      // Eski dersin son bölümü silinir; yoksa yeni ders yüklenmeden öncekinin metni alınır.
      const i = k.indexOf('-'); await p.evaluate(h => { document.querySelector('#b11')?.remove(); location.hash = h; }, `#/ders/${k.slice(0, i)}/${k.slice(i + 1)}`); await p.waitForFunction(h => document.querySelector('#b11') && location.hash === h, `#/ders/${k.slice(0, i)}/${k.slice(i + 1)}`);
      const L = await p.evaluate(async () => { const { paragraflar } = await import('../modules/sesli.js'); [...document.querySelectorAll('.ak-duzeyler button')].find(x => x.dataset.s === 'anlatim').click(); return [...document.querySelectorAll('.ak-ders-bolum:not(#b6,#b9,#b10,#b11)')].flatMap(paragraflar).map(x => ({ metin: x.metin, baslik: /^H/.test(x.el.tagName) })); });
      S[k] = L.map(x => ({ iz: metinIzi(x.metin), baslik: x.baslik, soz: parcala(sesMetni(x.metin)) }));
    }
    const ayni = Object.keys(S).filter((k, i, A) => A.slice(0, i).some(o => JSON.stringify(S[o]) === JSON.stringify(S[k]))); if (ayni.length) throw Error('Aynı metin iki derste: ' + ayni.join(', '));
    await b.close(); writeFileSync(cikti, JSON.stringify(S));
  } finally { sunucu.kill(); }
}
