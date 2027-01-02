import test from 'node:test';
import assert from 'node:assert/strict';
import { donemBul, donemKodlari } from '../modules/donem.js';
import { kdvKarari, kulceDusumluKdv, reviewedImportRate, vatGuidance } from '../modules/ithalat-otv-kdv.js';
import { KDV_MALZEME_SATIR } from '../data/kdv-malzeme-2027.js';
import { TANIM_DEGISEN_2027 } from '../data/2027-kdv-otv-kismi.js';

const gun = '2027-01-01';
const kodlar = [...donemKodlari(donemBul(gun))], onceki = donemKodlari(donemBul('2026-12-31'));
const kdv = (d, t = gun) => reviewedImportRate('KDV', d, t);

// [fasıl, GTİP, %10, %20, koşullu, istisnası açıklanan, yeni veya tanımı değişen kod]
for (const [f, adet, on, yirmi, kosul, istisna, yeni] of [
  [39,324,0,264,38,12,10], [40,151,1,127,14,5,4], [44,311,0,303,2,0,6], [45,14,0,14,0,0,0], [46,29,0,25,4,0,0], [47,25,0,19,0,6,0], [48,273,11,188,74,0,0],
  [49,28,0,9,4,15,0], [66,9,0,8,1,0,0], [67,17,0,17,0,0,0], [68,90,0,87,3,0,0], [69,80,0,78,2,0,0], [70,201,2,183,10,2,4], [71,101,0,56,13,32,0],
]) test('2027 malzeme KDV · fasıl ' + f, () => {
  const say = { on:0, yirmi:0, kosul:0, istisna:0, yeni:0 };
  const satirlar = kodlar.filter(d => d.startsWith(f));
  for (const d of satirlar) {
    const r = kdv(d), g = vatGuidance(d, gun);
    if (r) {
      assert.equal(g, null, d);
      if (r.percent === '20') assert.match(r.authority, /m\.1\/1-a.*standart ithalat; özel koşullar hariç.*oran elle değiştirilebilir/, d);
      else assert.match(r.authority, /\(II\) (3|5|13|14)\b/, d);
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

test('aynı fasıldaki indirimli ve genel oranlı eşya ayrılır', () => {
  for (const [d, oran] of [['480100001000','10'],['480255151000','10'],['480300900000','20'],['481190001000','20'],['482010900011','10'],['482010300000','20'],
    ['401692000000','10'],['401691000000','20'],['701810190000','10'],['701890100011','20'],['701963000000','20'],['392020210011','20'],
    ['392321000001','20'],['392530000019','20'],['442110000000','20'],['711711000000','20'],['711790005000','20'],['700100910000','20']]) assert.equal(kdv(d)?.percent, oran, d);
});
test('niteliğe bağlı eşyada oran kendiliğinden gelmez', () => {
  for (const d of ['400700000000','392113100000','392190600013','391890000000','392610000000','390599900011','480255159919','482020000000','401512000011','701510000000','460219909000']) {
    assert.equal(kdv(d), null, d);
    assert.deepEqual(vatGuidance(d, gun).choices.map(c => c.percent), ['10','20'], d);
  }
});
test('hurda, basılı kitap, külçe ve kıymetli taşta oran sunulmaz, istisna açıklanır', () => {
  for (const [d, madde] of [['391510100000',/m\.17\/4-g/],['400400000019',/m\.17\/4-g/],['470710000000',/m\.17\/4-g/],['700100100000',/m\.17\/4-g/],['711291000000',/m\.17\/4-g/],
    ['490199000019',/m\.13\/n/],['490290000000',/m\.13\/n/],['490700300000',/m\.17\/4-g/],['710812000013',/m\.17\/4-g/],['710239000000',/m\.17\/4-g/]]) {
    const g = vatGuidance(d, gun);
    assert.equal(kdv(d), null, d); assert.equal(g.choices, undefined, d); assert.match(g.authority, madde, d);
  }
  assert.match(vatGuidance('710239000000', gun).message, /borsalarda işlem görmek üzere/);
  assert.match(vatGuidance('490199000019', gun).message, /1117 sayılı Kanun/);
});
test('kıymetli metalde oran ile matrah ayrılır, külçe kendiliğinden düşülmez', () => {
  // altın ziynet ve gümüş eşya: düşüm koşulu yazar; platin eşya: genel matrah
  for (const [d, metin] of [['711319000011',/Altın ziynette külçe altın bedeli KDV matrahına girmez/],['711419000011',/ziynet niteliğindeyse/],['711590000021',/ziynet niteliğindeyse/],
    ['711411000000',/külçe gümüş bedeli KDV matrahına girmez/],['711590000022',/külçe gümüş bedeli/],['711810009000',/altın parayı kapsamaz/],
    ['711319000019',/Platin.*matrah genel kurala göre/],['711419000019',/Platin.*matrah genel kurala göre/]]) {
    const g = vatGuidance(d, gun);
    assert.equal(kdv(d), null, d); assert.deepEqual(g.choices.map(c => c.percent), ['20'], d);
    assert.match(g.message, metin, d); assert.match(g.message, /Oranı seçmek matrahı değiştirmez/, d); assert.equal(kulceDusumluKdv(d, gun), null, d);
  }
  assert.match(kdv('711320000000').authority, /külçe bedeli kendiliğinden düşülmez/);
  assert.match(kdv('711610000011').authority, /ithalatta matrahtan düşülmez/);
  for (const d of ['710692000000','710813800000','711230000000']) assert.match(vatGuidance(d, gun).message, /Oran ile matrah ayrıdır/, d);
});
test('boyama albümünde ISBN, kauçuk granülde hurda niteliği sorulur', () => {
  for (const d of ['490300001000','490300009000']) assert.match(vatGuidance(d, gun).message, /ISBN.*“kitap ve benzeri yayın” niteliğindeyse \(II\) 14 gereği %10, değilse %20.*poşetle satılanlarda genel oran %20/, d);
  for (const d of ['490199000019','490400000000','490520000000']) assert.match(vatGuidance(d, gun).message, /\(II\) 14 gereği %10, değilse %20/, d);
  assert.match(vatGuidance('400400000013', gun).message, /yalnız boyutunun küçültülmesi istisnayı kaldırmaz/);
});
test('her önek cetvelde karşılık bulur, tekildir ve dönem dışına taşmaz', () => {
  assert.equal(new Set(KDV_MALZEME_SATIR.map(([o]) => o)).size, KDV_MALZEME_SATIR.length);
  for (const [o] of KDV_MALZEME_SATIR) assert.ok(kodlar.some(d => d.startsWith(o)), o);
  assert.equal(kdv('392020210011', '2028-01-01'), null);
});
