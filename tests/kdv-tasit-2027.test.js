import test from 'node:test';
import assert from 'node:assert/strict';
import { donemBul, donemKodlari } from '../modules/donem.js';
import { kdvKarari, reviewedImportRate, vatGuidance } from '../modules/ithalat-otv-kdv.js';
import { KDV_TASIT_SATIR } from '../data/kdv-tasit-2027.js';
import { TANIM_DEGISEN_2027 } from '../data/2027-kdv-otv-kismi.js';

const gun = '2027-01-01';
const kodlar = [...donemKodlari(donemBul(gun))], onceki = donemKodlari(donemBul('2026-12-31'));
const kdv = (d, t = gun) => reviewedImportRate('KDV', d, t);

// [fasıl, GTİP, %10, %20, koşullu, istisnası açıklanan, yeni veya tanımı değişen kod]
for (const [f, adet, on, yirmi, kosul, istisna, yeni] of [
  [86,43,0,24,19,0,0], [87,352,2,329,7,2,12], [88,45,0,37,8,0,0], [89,48,0,8,38,2,0], [90,353,0,201,148,2,2], [91,68,0,66,2,0,0],
  [92,30,0,30,0,0,0], [93,27,0,27,0,0,0], [94,116,49,48,15,0,4], [95,93,0,91,2,0,0], [96,106,29,65,7,0,5], [97,27,0,24,2,1,0],
]) test('2027 taşıt ve eşya KDV · fasıl ' + f, () => {
  const say = { on:0, yirmi:0, kosul:0, istisna:0, yeni:0 };
  const satirlar = kodlar.filter(d => d.startsWith(f));
  for (const d of satirlar) {
    const r = kdv(d), g = vatGuidance(d, gun);
    if (r) {
      assert.equal(g, null, d);
      if (r.percent === '20') assert.match(r.authority, /m\.1\/1-a.*standart ithalat; özel koşullar hariç.*oran elle değiştirilebilir/, d);
      else assert.match(r.authority, /\(II\) (5|14|28|33|37|38)\b/, d);
      say[{ 10:'on', 20:'yirmi' }[r.percent]]++;
      continue;
    }
    assert.equal(kdvKarari(d, gun), null, d);
    if (g?.choices) say.kosul++;
    else if (/KDV Kanunu m\.16\/1-a/.test(g?.authority)) {
      assert.match(g.source, /1\.5\.3065/, d); assert.match(g.message, /istisnadır.*KDV’yi elle girin/, d); assert.match(g.message, /%20/, d); say.istisna++;
    } else { assert.match(g?.message, /2027’de açıldı veya tanımı değişti/, d); assert.ok(!onceki.has(d) || TANIM_DEGISEN_2027.includes(d), d); say.yeni++; }
  }
  assert.equal(satirlar.length, adet);
  assert.deepEqual(say, { on, yirmi, kosul, istisna, yeni });
});

test('aynı pozisyondaki indirimli ve genel oranlı eşya ayrılır', () => {
  for (const [d, oran] of [['870110000000','10'],['870130000000','20'],['871620000000','10'],['871639300000','20'],['870323901200','20'],['940161000019','10'],['940120000000','20'],
    ['940199800000','20'],['940360909000','10'],['940391000000','20'],['860400000014','20'],['940429900000','10'],['960321000011','10'],['960329300000','20'],['960711000000','10'],['960840001000','20'],
    ['960910100000','10'],['960920000000','20'],['961900811000','10'],['961900309000','10'],['902219000011','20'],['950450000000','20'],['911390004000','20']]) assert.equal(kdv(d)?.percent, oran, d);
  assert.match(kdv('870323901200').authority, /m\.1\/5/);
});
test('zirai traktörde yeni ve kullanılmış ayrılır', () => {
  const g = vatGuidance('870193100000', gun);
  assert.equal(kdv('870193100000'), null); assert.deepEqual(g.choices.map(c => [c.percent, c.label]), [['10','Yeni traktör'],['1','Kullanılmış traktör']]);
});
test('tıbbi cihaz statüsü GTİP’ten varsayılmaz', () => {
  for (const d of ['901812000000','902214000000','902110100011','940290000013','901050000000','900130000000','950691100000']) {
    assert.equal(kdv(d), null, d); assert.deepEqual(vatGuidance(d, gun).choices.map(c => c.percent), ['10','20'], d);
  }
});
test('taşıma aracında istisna koşulu açıklanır, yalnız genel oran seçilir', () => {
  for (const d of ['860110000000','880220002000','880240001000','890110900011','890120100000','890323100000','890331000000','890332100000','890393900000','890399100011','890399990011','890520000000']) {
    const g = vatGuidance(d, gun);
    assert.equal(kdv(d), null, d); assert.deepEqual(g.choices.map(c => c.percent), ['20'], d); assert.match(g.authority, /m\.13\/a/, d); assert.match(g.message, /KDV mükellefinin ticari amaçla.*istisna belgesiyle KDV’den istisnadır.*gümrük idaresine ibraz.*Özel kullanımda/, d);
  }
});
test('uzay aracında gerekçe balon ve planörden ayrıdır', () => {
  const r = kdv('880260110000'); assert.equal(r.percent, '20'); assert.match(r.authority, /uydu, uzay aracı ve fırlatıcı/); assert.doesNotMatch(r.authority, /sayılmaz|balon/);
  assert.doesNotMatch(kdv('880100100000').authority, /uzay/);
});
test('istisna dışında sayılan hava ve deniz aracında genel oran gelir', () => {
  for (const d of ['880100100000','880220001000','890319000000','890322100000','890510100000']) { assert.equal(kdv(d)?.percent, '20', d); assert.match(kdv(d).authority, /m\.13\/a istisnası dışındadır/, d); }
});
test('yorgan, yastık ve uyku tulumunda madde sorulur', () => {
  for (const d of ['940430000000','940440900000','940490100000','940490900000']) { assert.equal(kdv(d), null, d); assert.match(vatGuidance(d, gun).message, /dantela, kordela, kordon ve işlemeden.*kaplanmış veya lamine mensucat/, d); assert.deepEqual(vatGuidance(d, gun).choices.map(c => c.percent), ['10','20'], d); }
});
test('engelli araç gerecinde ve sökülecek gemide oran sunulmaz', () => {
  for (const [d, madde] of [['871310000000',/m\.17\/4-s/],['902140000000',/m\.17\/4-s/],['890800001000',/m\.17\/4-g/],['970400000000',/m\.17\/4-g/]]) {
    const g = vatGuidance(d, gun);
    assert.equal(kdv(d), null, d); assert.equal(g.choices, undefined, d); assert.match(g.authority, madde, d);
  }
});
test('her önek cetvelde karşılık bulur, tekildir ve dönem dışına taşmaz', () => {
  assert.equal(new Set(KDV_TASIT_SATIR.map(([o]) => o)).size, KDV_TASIT_SATIR.length);
  for (const [o] of KDV_TASIT_SATIR) assert.ok(kodlar.some(d => d.startsWith(o)), o);
  assert.equal(kdv('940161000019', '2028-01-01'), null);
});
test('teknede 24 metre, sökülecek gemide kod ve eski damga pulu tek başına sonuç vermez', () => {
  assert.match(vatGuidance('890332100000', gun).message, /Boy tek başına yetmez/);
  for (const d of ['890311000000','890312000000','890319000000','890321000000','890322900000']) assert.equal(kdv(d)?.percent, '20', d);
  assert.match(vatGuidance('890800001000', gun).message, /kod tek başına istisna sağlamaz.*aynen veya onarılarak/);
  assert.match(vatGuidance('970400000000', gun).message, /koleksiyonluk damga pulu kendiliğinden istisna sayılmaz/);
});
