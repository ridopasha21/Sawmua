import test from 'node:test';
import assert from 'node:assert/strict';
import { donemBul, donemKodlari } from '../modules/donem.js';
import { kdvKarari, reviewedImportRate, vatGuidance } from '../modules/ithalat-otv-kdv.js';
import { KDV_SANAYI_SATIR } from '../data/kdv-sanayi-2027.js';
import { TANIM_DEGISEN_2027 } from '../data/2027-kdv-otv-kismi.js';

const gun = '2027-01-01';
const kodlar = [...donemKodlari(donemBul(gun))], onceki = donemKodlari(donemBul('2026-12-31'));
const kdv = (d, t = gun) => reviewedImportRate('KDV', d, t);

// [fasıl, GTİP, %10, %20, koşullu, hurda istisnası, yeni veya tanımı değişen kod]
for (const [f, adet, on, yirmi, kosul, istisna, yeni] of [
  [72,786,0,769,0,17,0], [73,340,0,331,0,0,9], [74,83,0,80,0,3,0], [75,30,0,28,0,2,0], [76,87,0,78,2,7,0], [78,11,0,10,0,1,0],
  [79,22,0,21,0,1,0], [80,18,0,17,0,1,0], [81,97,0,71,0,26,0], [82,168,1,155,0,0,12], [83,68,1,63,4,0,0],
  [84,1391,114,1237,20,0,20], [85,788,1,722,3,23,39],
]) test('2027 sanayi KDV · fasıl ' + f, () => {
  const say = { on:0, yirmi:0, kosul:0, istisna:0, yeni:0 };
  const satirlar = kodlar.filter(d => d.startsWith(f));
  for (const d of satirlar) {
    const r = kdv(d), g = vatGuidance(d, gun);
    if (r) {
      assert.equal(g, null, d);
      if (r.percent === '20') assert.match(r.authority, /standart ithalat; özel koşullar hariç.*oran elle değiştirilebilir/, d);
      assert.match(r.authority, r.percent === '10' ? /\(II\) (5|14|28|29)\b/ : /m\.1\/1-a/, d);
      say[{ 10:'on', 20:'yirmi' }[r.percent]]++;
      continue;
    }
    assert.equal(kdvKarari(d, gun), null, d);
    if (g?.choices) { assert.deepEqual(g.choices.map(c => c.percent), ['10','20'], d); say.kosul++; }
    else if (/m\.17\/4-g/.test(g?.authority)) { assert.match(g.source, /1\.5\.3065/); assert.doesNotMatch(g.authority, /13033/); say.istisna++; }
    else { assert.match(g?.message, /2027’de açıldı veya tanımı değişti/, d); assert.ok(!onceki.has(d) || TANIM_DEGISEN_2027.includes(d), d); say.yeni++; }
  }
  assert.equal(satirlar.length, adet);
  assert.deepEqual(say, { on, yirmi, kosul, istisna, yeni });
});

test('listede sayılan makineler ile aynı pozisyondaki diğer eşya ayrılır', () => {
  for (const [d, oran] of [['842482100000','10'],['842490800011','20'],['842890710000','10'],['842890790000','20'],['842952900011','10'],['842952900019','20'],
    ['843290000000','20'],['843280000012','20'],['843311100000','20'],['843320100000','10'],['843390002000','10'],['843490000000','10'],['843510000011','20'],
    ['843680100000','20'],['845221000000','10'],['845290009000','20'],['845811200011','10'],['846012000000','20'],['851020000011','20'],['851020000012','10'],
    ['821410000011','20'],['821410000012','10'],['830140900000','20'],['720851201011','20'],['851714000012','20']]) assert.equal(kdv(d)?.percent, oran, d);
});
test('hurda oran getirmez, hurdadan elde edilen külçe genel orandadır', () => {
  for (const d of ['720449900011','740400100000','760200300000','811100190000','854939000000']) {
    assert.equal(kdv(d), null, d);
    assert.match(vatGuidance(d, gun).message, /istisnadır/, d);
    assert.equal(vatGuidance(d, gun).choices, undefined, d);
  }
  for (const d of ['720450001000','811100110000','810610100011']) assert.equal(kdv(d).percent, '20', d);
});
test('tıbbi olabilen cihazda GTİP tek başına oran üretmez, finansal kiralama %1 getirmez', () => {
  for (const d of ['842310900011','842310900019','841410899011','841989989019','851310009000','853669900018','761699909019']) {
    assert.equal(kdv(d), null, d);
    const g = vatGuidance(d, gun);
    assert.match(g.authority, /\(II\) 22/, d);
    assert.match(g.message, /belgelenen.*GTİP tek başına yeterli değil/, d);
    assert.deepEqual(g.choices.map(c => c.percent), ['10','20'], d);
  }
  assert.equal(kdv('842310100000').percent, '20');
  for (const d of kodlar.filter(k => /^(7[2-689]|8[0-5])/.test(k))) {
    assert.notEqual(kdv(d)?.percent, '1', d);
    assert.ok(!vatGuidance(d, gun)?.choices?.some(c => c.percent === '1'), d);
  }
});
test('her önek cetvelde karşılık bulur, tekildir ve dönem dışına taşmaz', () => {
  assert.equal(new Set(KDV_SANAYI_SATIR.map(([o]) => o)).size, KDV_SANAYI_SATIR.length);
  for (const [o] of KDV_SANAYI_SATIR) assert.ok(kodlar.some(d => d.startsWith(o)), o);
  assert.equal(kdv('845811200011', '2028-01-01'), null);
});
