import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { BELGE_ADI, MADDE_IKILEM, MADDE_KONULARI, SURE_GRUPLARI, SURE_SORULARI } from '../data/oyun-mevzuat.js';
import { dayanakHavuzu, dayanakSorulari, maddeHavuzu, maddeSorulari, sureHavuzu, sureSorulari } from '../modules/oyunlar-mevzuat.js';

const oku = y => JSON.parse(readFileSync(new URL('../data/mevzuat/' + y, import.meta.url), 'utf8'));
const tohum = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
const duz = s => s.replace(/\[\d+\]/g, '').replace(/[’‘´]/g, "'").replace(/\s+/g, ' ');

test('Mevzuat soruları: her alıntı, gösterilen maddenin resmî metninde birebir geçer', () => {
  const metin = Object.fromEntries(Object.keys(BELGE_ADI).map(i => [i, oku(`metin/${i}.json`)]));
  for (const x of [...MADDE_IKILEM, ...SURE_SORULARI]) {
    const m = metin[x.belge].filter(y => y.n === x.madde).map(y => duz(y.t)).join(' ');
    assert.ok(m.includes(duz(x.alinti)), `${x.olay ?? x.soru} → m.${x.madde}: ${x.alinti}`);
  }
});
test('Mevzuat soruları: seçenekler farklı, sorular tekil, her konu bir tura yeter', () => {
  for (const x of MADDE_IKILEM) { assert.notEqual(x.dogru[0], x.yanlis[0], x.olay); assert.ok(x.neden.length > 20); }
  for (const x of SURE_SORULARI) assert.equal(new Set([x.dogru, ...x.yanlis]).size, 4, x.soru);
  assert.equal(new Set(MADDE_IKILEM.map(x => x.olay)).size, MADDE_IKILEM.length);
  assert.equal(new Set(SURE_SORULARI.map(x => x.soru)).size, SURE_SORULARI.length);
  MADDE_KONULARI.forEach((k, i) => assert.ok(maddeHavuzu(i).length >= 8, k));
  SURE_GRUPLARI.forEach((k, i) => assert.ok(sureHavuzu(i).length >= 10, k));
  assert.equal(maddeSorulari(10, tohum(3)).length, 10); assert.equal(sureSorulari(10, tohum(3)).length, 10);
});
test('Bilinen mevzuat sorusu sona kalır', () => {
  const ilk = maddeSorulari(10, tohum(5)).map(x => x.olay);
  assert.ok(!maddeSorulari(10, tohum(5), -1, ilk).some(x => ilk.includes(x.olay)));
});
test('Dayanak Avcısı: doğru cevap gerçek dayanak, yanlışların belgeyle hiçbir bağı yok', () => {
  const dizin = oku('dizin.json'), iliski = oku('iliski.json'), h = dayanakHavuzu(dizin, iliski), sira = new Map(dizin.belgeler.map((b, i) => [b.i, i]));
  assert.ok(h.sorular.length > 100, String(h.sorular.length));
  for (let s = 1; s < 15; s++) {
    const q = dayanakSorulari(h, 10, tohum(s * 31)); assert.equal(q.length, 10);
    for (const x of q) {
      assert.equal(new Set(x.secenekler.map(y => y.i)).size, 4); const a = sira.get(x.belge.i);
      for (const y of x.secenekler) { const b = sira.get(y.i), bag = iliski.filter(z => (z[0] === a && z[3] === b) || (z[0] === b && z[3] === a)); if (y.i === x.dogru) assert.ok(bag.some(z => z[0] === a && z[1] === 'd')); else assert.equal(bag.length, 0); }
    }
  }
});
