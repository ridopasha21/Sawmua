import test from 'node:test';
import assert from 'node:assert/strict';
import { kdvKarari, reviewedImportRate, vatGuidance } from '../modules/ithalat-otv-kdv.js';
import { donemBul, donemKodlari } from '../modules/donem.js';
import { KDV_DUZELTME } from '../data/kdv-duzeltme-2024-2026.js';

const GUNLER = ['2024-11-20', '2025-06-30', '2026-12-31'];
const oran = (k, g) => reviewedImportRate('KDV', k, g)?.percent ?? null;

test('2024–2026 KDV düzeltmesi: kesin %20 ve koşullu kodlar', () => {
  for (const g of GUNLER) {
    for (const k of ['550340000011', '420292150000', '720450001000', '720450009000']) assert.equal(oran(k, g), '20', k + ' ' + g);
    for (const k of ['590210100000', '590220100000', '410390000011', '410390000012', '410390000013', '410390000019']) {
      assert.equal(oran(k, g), null, k + ' ' + g);
      assert.deepEqual(vatGuidance(k, g).choices.map(x => x.percent), ['10', '20'], k + ' ' + g);
    }
    // Komşu kodlar değişmedi.
    for (const k of ['550340000019', '590210901000', '420292110000']) assert.equal(oran(k, g), '10', k + ' ' + g);
    for (const k of ['410320000000', '410330000000', '760110100000', '810199100000']) assert.equal(oran(k, g), '20', k + ' ' + g);
  }
});

test('2024–2026 metal hurdada oran kendiliğinden gelmez, istisna açıklanır', () => {
  const onekler = KDV_DUZELTME.filter(r => r[1].ozel).flatMap(r => r[0].split(' '));
  for (const g of GUNLER) {
    const kodlar = [...donemKodlari(donemBul(g))].filter(k => !k.startsWith('720450') && onekler.some(p => k.startsWith(p)));
    assert.equal(kodlar.length, 73, g);
    for (const p of onekler) assert.ok(kodlar.some(k => k.startsWith(p)), p + ' ' + g);
    for (const k of kodlar) {
      assert.equal(oran(k, g), null, k + ' ' + g);
      assert.equal(kdvKarari(k, g).durum, 'ozel', k + ' ' + g);
      assert.match(vatGuidance(k, g).message, /istisna/, k + ' ' + g);
    }
  }
});
