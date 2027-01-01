// Asgari Ücret Tarifesi Tebliği'nin 2027 değişikliği (RG 30.12.2026/33476).
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { guncelMi, metinBul, tarihSonucu } from '../modules/mevzuat-gecmis.js';

const oku = y => JSON.parse(readFileSync(new URL('../data/' + y, import.meta.url), 'utf8'));
const ID = '9.5.21333', m5 = oku(`mevzuat/metin/${ID}.json`).find(x => x.n === '5').t, L = oku(`mevzuat-gecmis/${ID}.json`).maddeler['5'];

test('müşavirlik asgari ücret: 2027 metni ve 2026 işleminin eski metni', () => {
  assert.match(m5, /\nb\) [^\n]*% 15 oranında/); assert.match(m5, /\nç\) [^\n]*101\.400 TL[^\n]*33\.800 TL/);
  assert.doesNotMatch(m5, /78\.000|26\.000|% 20 /);
  assert.ok(guncelMi(L, m5));
  const eski = metinBul(L, '2026-12-31').t;
  assert.match(eski, /\nb\) [^\n]*% 20 oranında/); assert.match(eski, /\nç\) [^\n]*78\.000 TL[^\n]*26\.000 TL/);
  assert.equal(tarihSonucu(L, '2027-01-01', { bugun: '2027-01-02', guncel: true }).kod, 'bugunku');
  assert.equal(metinBul(L, '2025-12-31'), null);
  const ayikla = t => t.replace(/\(Değişik ibare:RG-30\/12\/202\d-\d+\)\(\d+\) (% \d+|[\d.]+)/g, '#');
  assert.equal(ayikla(eski), ayikla(m5));   // üç ibare dışında fark yok
});

test('müşavirlik asgari ücret: 2027 tarifesinin Resmî Gazete eki bağlı', () => {
  assert.deepEqual(oku('mevzuat/dizin.json').belgeler.find(b => b.i === ID).ek, [['2027 ücret tarifesi (Ek-1 ve Ek-2)', 'https://www.resmigazete.gov.tr/eskiler/2026/12/20261230-10-1.pdf']]);
  assert.deepEqual(L.map(x => [x.bas, ...x.ek]), [
    ['2026-01-01', '2026 ücret tarifesi (Ek-1 ve Ek-2)', 'https://www.resmigazete.gov.tr/eskiler/2025/12/20251230-17-1.pdf'],
    ['2027-01-01', '2027 ücret tarifesi (Ek-1 ve Ek-2)', 'https://www.resmigazete.gov.tr/eskiler/2026/12/20261230-10-1.pdf'],
  ]);
});
