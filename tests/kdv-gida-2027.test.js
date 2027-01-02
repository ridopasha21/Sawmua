import test from 'node:test';
import assert from 'node:assert/strict';
import { donemBul, donemKodlari } from '../modules/donem.js';
import { kdvKarari, otvKarari, reviewedImportRate, vatGuidance } from '../modules/ithalat-otv-kdv.js';

const gun = '2027-01-01';
const kodlar = [...donemKodlari(donemBul(gun))];
const kdv = (d, t = gun) => reviewedImportRate('KDV', d, t);
for (const [f, ornek, adet, otomatik] of [
  [16,'160100100000',142,135], [17,'170490300000',62,61], [18,'180400000000',28,28],
  [19,'190120001000',85,81], [20,'200110000000',387,281], [21,'210111001000',61,55],
]) test('2027 gıda KDV · fasıl ' + f, () => {
  const satirlar = kodlar.filter(d => d.startsWith(f));
  assert.equal(satirlar.length, adet);
  assert.equal(satirlar.filter(d => kdv(d)).length, otomatik);
  for (const d of satirlar) {
    const o = otvKarari(d, gun);
    assert.equal(o?.oran ?? o?.durum, /^16043[12]/.test(d) ? '20' : d.startsWith('2009') ? 'secim' : 'yok', d);
    const r = kdv(d);
    if (!r) {
      assert.equal(kdvKarari(d, gun), null);
      assert.ok(vatGuidance(d, gun)?.message, d);
    } else {
      assert.equal(r.percent, ['160431000000','160432000000'].includes(d) ? '10' : '1', d);
      assert.match(r.authority, new RegExp('A/' + (f - 4) + '\\b'));
      assert.equal(vatGuidance(d, gun), null);
    }
  }
  assert.equal(kdv(ornek).percent, '1');
  assert.equal(kdv(ornek, '2027-12-31').percent, '1');
  assert.equal(kdv(ornek, '2028-01-01'), null);
  assert.equal(kdv(ornek, '2027-02-29'), null);
  assert.equal(kdv(f + '9999999999'), null);
  assert.notEqual(kdv(ornek,'2026-12-31').verifiedOn, gun);
});

test('A/13-b, m.1/3, eski kod ve ürün koşulları', () => {
  assert.match(kdv('170490300000').authority, /13-b/);
  for (const d of ['160431000000','160432000000']) assert.match(kdv(d).authority, /m.1\/3/);
  for (const d of ['160430100000','160430900000','200899990000']) assert.equal(kdv(d), null);
  for (const d of ['200899990011','200899990019']) assert.equal(kdv(d).percent, '1', d);
  for (const d of ['160100910011','160100990021','160290990019']) { const g = vatGuidance(d,gun); assert.match(g.message, /Böcekten.*doğrulanmadı.*elle girin/); assert.deepEqual(g.choices.map(c => c.percent), ['1']); assert.equal(kdv(d), null, d); }
  for (const d of ['170290500011','190110001100','210610200011','210690980016']) assert.match(vatGuidance(d,gun).message,/mama/);
  const meyve = kodlar.filter(d => d.startsWith('2009'));
  assert.equal(meyve.length, 102);
  for (const d of meyve) {
    assert.equal(kdv(d), null);
    assert.match(vatGuidance(d,gun).message, /toptan.*%10.*Sebze.*%100.*%1/);
  }
});
