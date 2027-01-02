import test from 'node:test';
import assert from 'node:assert/strict';
import { donemBul, donemKodlari } from '../modules/donem.js';
import { kdvKarari, otvKarari, reviewedImportRate, vatGuidance } from '../modules/ithalat-otv-kdv.js';
import { KDV_TARIM_SATIR, tarimKdv2027 } from '../data/kdv-tarim-2027.js';

const gun = '2027-01-01';
const kodlar = [...donemKodlari(donemBul(gun))];
const kdv = (d, t = gun) => reviewedImportRate('KDV', d, t);
const secim = d => vatGuidance(d, gun).choices.map(c => c.percent);

// [fasıl, GTİP, %1, %10, %20, koşullu, istisnası açıklanan]. 05.04 ile 01–04 ve 09'un önceki satırları da sayılır.
for (const [f, adet, bir, on, yirmi, kosul, istisna] of [
  ['01',102,81,2,13,6,0], ['02',262,260,0,0,2,0], ['03',482,477,0,2,3,0], ['04',207,203,0,4,0,0], ['05',36,5,0,21,10,0], ['06',60,13,0,19,28,0], ['09',61,59,0,0,2,0],
  ['12',134,51,0,6,77,0], ['13',34,1,0,27,6,0], ['14',22,3,1,15,3,0], ['15',225,19,0,67,139,0], ['22',235,12,4,212,7,0], ['23',82,0,0,22,60,0], ['24',37,0,0,37,0,0], ['99',14,0,0,0,0,14],
]) test('2027 gıda ve tarım KDV · fasıl ' + f, () => {
  const say = { bir:0, on:0, yirmi:0, kosul:0, istisna:0 };
  const satirlar = kodlar.filter(d => d.startsWith(f));
  for (const d of satirlar) {
    const r = kdv(d), g = vatGuidance(d, gun);
    if (r) {
      assert.equal(g, null, d);
      if (r.percent === '20') assert.match(r.authority, /m\.1\/1-a.*standart ithalat; özel koşullar hariç.*oran elle değiştirilebilir/, d);
      else assert.match(r.authority, r.percent === '1' ? /\(I\) [AB]\// : /\(II\) 1,|\(II\) 19,|m\.1\/3/, d);
      say[{ 1:'bir', 10:'on', 20:'yirmi' }[r.percent]]++;
      continue;
    }
    assert.equal(kdvKarari(d, gun), null, d);
    if (g?.choices) say.kosul++;
    else { assert.match(g?.authority, /KDV Kanunu m\.(16\/1-b|11\/1-a ve m\.12|1, m\.11 ve m\.12)/, d); assert.match(g.source, /1\.5\.3065/, d); say.istisna++; }
  }
  assert.equal(satirlar.length, adet);
  assert.deepEqual(say, { bir, on, yirmi, kosul, istisna });
});

test('2027 cetvelinde her kodda KDV oranı, açıklama ya da doğrulanmadı uyarısı vardır', () => {
  assert.deepEqual(kodlar.filter(d => !kdv(d) && !vatGuidance(d, gun)), []);
});
test('aynı pozisyondaki indirimli ve genel oranlı eşya ayrılır', () => {
  for (const [d, oran] of [['010641009000','1'],['010649000011','10'],['010649000019','20'],['010632000000','20'],['010690009019','20'],['030111000000','20'],['040811200000','20'],['060290300000','1'],['060311000000','20'],
    ['120110000000','1'],['120890000019','1'],['120750900000','1'],['120991800012','1'],['121190860018','1'],['121130000000','20'],['121299950012','20'],['130212000000','1'],['130120000000','20'],['140420000000','10'],['140490009212','1'],['140490009100','20'],
    ['150920000011','1'],['151710900000','1'],['150710100000','20'],['151620950011','20'],['152190910011','20'],['220190000011','1'],['220210000013','10'],['220291000000','10'],['220430980000','1'],['220300010000','20'],['220900110000','20'],['220900910000','1'],
    ['230310110011','20'],['230330000000','20'],['230910110000','20'],['230990969013','20'],['240220900018','20'],['240411000000','20']]) assert.equal(kdv(d)?.percent, oran, d);
});
test('gıda, sertifika ve kullanım niteliği GTİP’ten varsayılmaz', () => {
  for (const d of ['010639809000','051110000000','051199859018','060240000000','120241000000','120600990019','120799960019','120921000000','121221009000','130190003900','140490009213','150420900000','150790900000','151211910011','151590990000']) assert.deepEqual(secim(d), ['1','20'], d);
  assert.deepEqual(secim('130211001000'), ['10','20']);
  for (const d of ['220210000019','220299190000']) { assert.deepEqual(secim(d), ['10','1'], d); assert.equal(otvKarari(d, gun).durum, 'secim', d); }
  for (const d of ['220210000011','220291000000']) assert.ok(Number(otvKarari(d, gun).oran) > 0, d);
});
test('22.02’de ÖTV dışı içecek ile gazoz ayrılır, KDV ve ÖTV seçimleri çelişmez', () => {
  for (const d of ['220210000019','220299190000']) {
    const g = vatGuidance(d, gun), o = otvKarari(d, gun);
    for (const metin of [g.message, o.not ?? JSON.stringify(o)]) { assert.match(metin, /[Dd]oğal mineralli doğal maden suyu ile üretilmiş/, d); assert.match(metin, /şalgam suyu/, d); }
    assert.match(g.choices.find(c => c.percent === '1').label, /\(II\) 17–18 dışında.*şalgam suyu.*maden suyu/, d);
    assert.match(g.choices.find(c => c.percent === '10').label, /mama veya belgeli özel tıbbi amaçlı gıda/, d);
    assert.match(g.message, /ithaline izin verilen özel tıbbi amaçlı gıda \(II\) 18/, d);
  }
  assert.equal(kdv('220210000013').percent, '10'); assert.equal(otvKarari('220210000013', gun).oran, '35');
});
test('12. fasılda %1 yalnız sayılan ürüne önerilir; yem ve yağda nitelik aranır', () => {
  for (const d of ['120241000000','120600910011','121190860039']) { const g = vatGuidance(d, gun); assert.match(g.message, /gıda olarak kullanılabilmesi tek başına yetmez/, d); assert.match(g.choices[0].label, /A\/10’da sayılan/, d); }
  for (const d of ['120190000000','120810000011','120810000012']) { assert.equal(kdv(d), null, d); assert.deepEqual(secim(d), ['1'], d); assert.match(vatGuidance(d, gun).message, /fullfat/, d); }
  assert.match(vatGuidance('151590990000', gun).message, /kullanım beyanı tek başına yetmez/);
  for (const d of ['130211001000','130219701000']) assert.match(vatGuidance(d, gun).message, /ithaline izin verilen/, d);
});
test('99. fasılda m.167 muafiyeti ile taşıt ve açık deniz teslimi ayrılır', () => {
  for (const d of ['990500000000','991900000016']) assert.match(vatGuidance(d, gun).authority, /m\.16\/1-b/, d);
  for (const d of ['993024000000','993099000000','993124000000','993199000000']) { const g = vatGuidance(d, gun); assert.match(g.message, /m\.167 muafiyeti değildir/, d); assert.match(g.message, /malın kendi GTİP/, d); assert.doesNotMatch(g.authority, /m\.16/, d); }
});
test('2027 cetvelinin tamamında oran sayacı', () => {
  const say = { oran:0, secim:0, istisna:0, dogrulanmadi:0 };
  for (const d of kodlar) { const g = vatGuidance(d, gun); say[kdv(d) ? 'oran' : g?.choices ? 'secim' : /doğrulan[ma]*dı|2027’de açıldı/.test(g?.message ?? 'doğrulanmadı') ? 'dogrulanmadi' : 'istisna']++; }
  assert.deepEqual(say, { oran:13769, secim:1567, istisna:363, dogrulanmadi:139 });
});
test('yem istisnası açıklanır, istisna dışında yalnız kesin oran seçilir', () => {
  for (const d of ['121300000000','121410000000','230120000011','230230100011','230400000000','230990510000','230990969011']) { assert.equal(kdv(d), null, d); assert.match(vatGuidance(d, gun).authority, /m\.13\/ı.*II\/B-11\.3/, d); assert.deepEqual(secim(d), ['20'], d); }
  assert.match(vatGuidance('230990969011', gun).message, /Premiks ve flake 01\.02\.2026/);
  for (const d of ['230690110000','230690190000']) assert.deepEqual(secim(d), ['1'], d);
});
test('2027’de açılan kodda oran kendiliğinden gelmez, listenin oranı seçime sunulur', () => {
  for (const d of ['020130100000','020130900000','030289310000','030389310000','030489210000','090961000011','090961000019']) { assert.equal(kdv(d), null, d); assert.deepEqual(secim(d), ['1'], d); assert.match(vatGuidance(d, gun).message, /2027’de açıldı/, d); }
});
test('her önek cetvelde karşılık bulur, tekildir, önceki satırları değiştirmez ve dönem dışına taşmaz', () => {
  assert.equal(new Set(KDV_TARIM_SATIR.map(([o]) => o)).size, KDV_TARIM_SATIR.length);
  for (const [o] of KDV_TARIM_SATIR) assert.ok(kodlar.some(d => d.startsWith(o)), o);
  for (const d of ['010229100000','020711900000','030213000000','040120110011','050400009010','070200000011','100199000011','160100990000','210690980019']) assert.equal(tarimKdv2027(d), null, d);
  assert.equal(kdv('150920000011', '2028-01-01'), null);
});
