import test from 'node:test';
import assert from 'node:assert/strict';
import { donemBul, donemKodlari } from '../modules/donem.js';
import { kdvKarari, reviewedImportRate, vatGuidance } from '../modules/ithalat-otv-kdv.js';
import { KDV_DERI_SATIR } from '../data/kdv-deri-2027.js';

const gun = '2027-01-01';
const kodlar = [...donemKodlari(donemBul(gun))];
const kdv = (d, t = gun) => reviewedImportRate('KDV', d, t);

// [önek, GTİP, %10, %20, koşullu]
for (const [ad, desen, adet, on, yirmi, kosul] of [
  ['41', /^41/, 98,88,2,8], ['42', /^42/, 76,21,18,37], ['43', /^43/, 33,0,25,8],
  ['63.05–63.10', /^63(0[5-9]|10)/, 55,4,31,20], ['64.06', /^6406/, 18,0,0,18], ['65', /^65/, 25,10,0,15],
]) test('2027 deri, çanta ve hazır eşya KDV · ' + ad, () => {
  const say = { 10:0, 20:0, kosul:0 };
  const satirlar = kodlar.filter(d => desen.test(d));
  for (const d of satirlar) {
    const r = kdv(d), g = vatGuidance(d, gun);
    if (r) { assert.equal(g, null, d); assert.match(r.authority, r.percent === '10' ? /\(II\) [25678]/ : /m\.1\/1-a/, d); say[r.percent]++; }
    else {
      assert.equal(kdvKarari(d, gun), null, d);
      assert.deepEqual(g?.choices?.map(c => c.percent), ['10','20'], d);
      say.kosul++;
    }
  }
  assert.equal(satirlar.length, adet);
  assert.deepEqual(say, { 10:on, 20:yirmi, kosul });
});

test('örnek kararlar', () => {
  for (const [d, oran] of [['410120101000','10'],['410320000000','20'],['420100000000','20'],['420221000000','10'],['420231000000','20'],
    ['420330000011','10'],['430211000000','20'],['430230250000','20'],['630510102000','20'],['630622000000','20'],['630710100000','10'],['650500300000','10']])
    assert.equal(kdv(d).percent, oran, d);
  for (const d of ['410390000011','420500900011','420211900011','420212500000','430220000000','430230990019','430219800000','430310900016','630720000000','640610100000','650400000000']) assert.equal(kdv(d), null, d);
  // Bitişik fasıllardaki önceki kayıtlar değişmez
  for (const d of ['630221000011','640399930000']) assert.equal(kdv(d).percent, '10', d);
});
test('her önek cetvelde karşılık bulur, tekildir ve dönem dışına taşmaz', () => {
  assert.equal(new Set(KDV_DERI_SATIR.map(([o]) => o)).size, KDV_DERI_SATIR.length);
  for (const [o] of KDV_DERI_SATIR) assert.ok(kodlar.some(d => d.startsWith(o)), o);
  assert.equal(kdv('420221000000', '2028-01-01'), null);
});
