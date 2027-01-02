import test from 'node:test';
import assert from 'node:assert/strict';
import { donemBul, donemKodlari } from '../modules/donem.js';
import { kdvKarari, reviewedImportRate, vatGuidance } from '../modules/ithalat-otv-kdv.js';
import { KDV_TEKSTIL_SATIR } from '../data/kdv-tekstil-2027.js';

const gun = '2027-01-01';
const kodlar = [...donemKodlari(donemBul(gun))];
const kdv = (d, t = gun) => reviewedImportRate('KDV', d, t);

// [fasıl, GTİP, %10, %20, koşullu, yeni kod]
for (const [f, adet, on, yirmi, kosul, yeni] of [
  [50,33,29,0,4,0], [51,83,68,0,15,0], [52,202,202,0,0,0], [53,49,23,0,26,0], [54,231,227,0,4,0],
  [55,159,158,1,0,0], [56,104,66,0,38,0], [58,87,86,0,1,0], [59,79,22,0,57,0], [60,118,118,0,0,0],
]) test('2027 tekstil KDV · fasıl ' + f, () => {
  const say = { on:0, yirmi:0, kosul:0, yeni:0 };
  const satirlar = kodlar.filter(d => d.startsWith(f));
  for (const d of satirlar) {
    const r = kdv(d), g = vatGuidance(d, gun);
    if (r) {
      assert.equal(g, null, d);
      assert.match(r.authority, r.percent === '10' ? /\(II\) [1349]\b/ : /m\.1\/1-a.*özelgesi/, d);
      say[{ 10:'on', 20:'yirmi' }[r.percent]]++;
    } else {
      assert.equal(kdvKarari(d, gun), null, d);
      assert.ok(g?.message, d);
      if (g.choices) { assert.deepEqual(g.choices.map(c => c.percent), ['10','20'], d); say.kosul++; }
      else say.yeni++;
    }
  }
  assert.equal(satirlar.length, adet);
  assert.deepEqual(say, { on, yirmi, kosul, yeni });
});

test('özelgeyle genel orana bağlanan kod ve komşuları', () => {
  assert.equal(kdv('550340000011').percent, '20');
  assert.equal(kdv('550340000019').percent, '10');
  for (const d of ['590210100000','590220100000']) {
    assert.equal(kdv(d), null, d);
    const g = vatGuidance(d, gun);
    assert.match(g.message, /%20/, d);
    assert.deepEqual(g.choices, [{ percent:'10', label:'(II) 4 kapsamı doğrulanmış, özelgedeki ürün dışındaki mensucat' }, { percent:'20', label:'Kauçuk emdirilmiş otomobil lastiği kord bezi veya genel oran' }], d);
  }
  for (const d of kodlar.filter(k => k.startsWith('5902'))) assert.doesNotMatch(vatGuidance(d, gun).choices[0].label, /Kaplanmış|sentetik/, d);
});
test('ürün niteliğine bağlı satırlarda oran kendiliğinden gelmez', () => {
  for (const d of ['500200000000','530110000000','530129000000','560122100011','560500009000','540490900000','560749190000','560749900000','590410000000','591190990019']) assert.equal(kdv(d), null, d);
  assert.match(vatGuidance('560500009000', gun).message, /Gerçek metalize.*püskürtülmesiyle/);
  for (const d of ['550410000000','550490000013']) assert.equal(kdv(d).percent, '10', d);
});
test('her önek cetvelde karşılık bulur, dönem dışına taşmaz', () => {
  assert.equal(new Set(KDV_TEKSTIL_SATIR.map(([o]) => o)).size, KDV_TEKSTIL_SATIR.length);
  for (const [o] of KDV_TEKSTIL_SATIR) assert.ok(kodlar.some(d => d.startsWith(o)), o);
  assert.equal(kdv('520100900011', '2028-01-01'), null);
  assert.notEqual(kdv('520100900011', '2026-12-31').verifiedOn, gun);
});
