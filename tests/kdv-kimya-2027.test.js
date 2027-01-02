import test from 'node:test';
import assert from 'node:assert/strict';
import { donemBul, donemKodlari } from '../modules/donem.js';
import { exciseGuidance, kdvKarari, otvKarari, requiresSpecialExcise, reviewedImportRate, vatGuidance } from '../modules/ithalat-otv-kdv.js';
import { KDV_KIMYA_SATIR } from '../data/kdv-kimya-2027.js';
import { TANIM_DEGISEN_2027 } from '../data/2027-kdv-otv-kismi.js';

const gun = '2027-01-01';
const kodlar = [...donemKodlari(donemBul(gun))], onceki = donemKodlari(donemBul('2026-12-31'));
const kdv = (d, t = gun) => reviewedImportRate('KDV', d, t);

// [fasıl, GTİP, %1, %10, %20, koşullu, istisnası açıklanan, yeni veya tanımı değişen kod]
for (const [f, adet, bir, on, yirmi, kosul, istisna, yeni] of [
  [25,140,1,0,136,3,0,0], [26,51,0,0,30,0,21,0], [27,199,1,0,195,3,0,0], [28,578,0,0,562,16,0,0], [29,1797,0,0,1424,373,0,0], [30,91,0,13,1,77,0,0], [31,50,0,0,0,0,50,0],
  [32,103,0,0,101,2,0,0], [33,72,0,1,68,3,0,0], [34,56,0,0,52,4,0,0], [35,54,0,0,51,3,0,0], [36,22,0,0,22,0,0,0], [37,44,0,0,42,2,0,0], [38,307,0,0,253,52,0,2],
]) test('2027 mineral ve kimya KDV · fasıl ' + f, () => {
  const say = { bir:0, on:0, yirmi:0, kosul:0, istisna:0, yeni:0 };
  const satirlar = kodlar.filter(d => d.startsWith(f));
  for (const d of satirlar) {
    const r = kdv(d), g = vatGuidance(d, gun);
    if (r) {
      assert.equal(g, null, d);
      if (r.percent === '20') assert.match(r.authority, /m\.1\/1-a.*standart ithalat; özel koşullar hariç.*oran elle değiştirilebilir/, d);
      else assert.match(r.authority, r.percent === '1' ? /\(I\) (A\/20|B\/10)\b/ : /\(II\) (17|37)\b/, d);
      say[{ 1:'bir', 10:'on', 20:'yirmi' }[r.percent]]++;
      continue;
    }
    assert.equal(kdvKarari(d, gun), null, d);
    if (g?.choices) say.kosul++;
    else if (/^KDV Kanunu m\.1[36]\//.test(g?.authority)) {
      assert.match(g.source, /1\.5\.3065/, d); assert.match(g.message, /istisna.*%20.*KDV’yi elle girin/, d); say.istisna++;
    } else { assert.match(g?.message, /2027’de açıldı veya tanımı değişti/, d); assert.ok(!onceki.has(d) || TANIM_DEGISEN_2027.includes(d), d); say.yeni++; }
  }
  assert.equal(satirlar.length, adet);
  assert.deepEqual(say, { bir, on, yirmi, kosul, istisna, yeni });
});

test('aynı pozisyondaki indirimli ve genel oranlı eşya ayrılır', () => {
  for (const [d, oran] of [['250100910000','1'],['250100510000','20'],['250100991000','20'],['271320000011','1'],['271320000012','20'],['300241902011','10'],['300242000000','10'],['300290100000','10'],
    ['300692000000','20'],['330620000000','10'],['330300100000','20'],['330510000000','20'],['340120909011','20'],['340700009012','20'],['382219000011','20'],['283630000000','20']]) assert.equal(kdv(d)?.percent, oran, d);
});
test('LPG ithali genel oranda, lisanslı dağıtıcı indirimi yalnız teslimdedir', () => {
  const r = kdv('271119000011'); assert.equal(r.percent, '20'); assert.match(r.authority, /\(II\) 31 yalnız lisanslı dağıtıcının.*otogaz dışı LPG.*otogaz dahil/);
  assert.deepEqual(vatGuidance('271600000000', gun).choices.map(c => c.percent), ['20']);
});
test('ilaç, etkin madde ve tıbbi cihaz statüsü GTİP’ten varsayılmaz', () => {
  for (const d of ['300490000019','300390000000','292429700011','294130000011','293627000011','280440000000','284443200011','300590100011','300650000000','370110000000','382219000012','380891900019','380894900019','330690000000','252020001000']) {
    assert.equal(kdv(d), null, d); assert.deepEqual(vatGuidance(d, gun).choices.map(c => c.percent), ['10','20'], d);
  }
  assert.match(kdv('291521000011').authority, /etkin maddesi.*\(II\) 18–20.*m\.13\/ı/);
});
test('ÖTV’ye tabi malda tıbbi cihaz indirimi sunulmaz', () => {
  assert.equal(otvKarari('330790009011', gun).oran, '20');
  const r = kdv('330790009011'); assert.equal(r.percent, '20'); assert.match(r.authority, /ÖTV’ye tabi malları kapsamaz \(9126/);
  const g = vatGuidance('330790009019', gun); assert.match(g.authority, /\(II\) 18 ve 20/); assert.doesNotMatch(g.message, /cihaz/);
  for (const d of ['370110000000','901890840019','382219000012']) { const t = vatGuidance(d, gun);
    assert.equal(otvKarari(d, gun).durum, 'yok', d); assert.match(t.message, /ÖTV’ye tabi mallar ve 85\.17/, d); assert.deepEqual(t.choices.map(c => c.percent), ['10','20'], d); }
  // Bütün 2027 cetveli: ÖTV oranı olan malda ve 85.17'de %10, (II) 22'ye dayanmaz.
  for (const d of kodlar) {
    const t = vatGuidance(d, gun), dayanak = t?.authority ?? kdv(d)?.authority ?? '', on = t?.choices ? t.choices.some(c => c.percent === '10') : kdv(d)?.percent === '10';
    if (!on || !/\(II\)[^·]*\b22\b/.test(dayanak)) continue;
    assert.ok(!d.startsWith('8517'), d); assert.equal(otvKarari(d, gun)?.durum, 'yok', d);
  }
  for (const d of kodlar.filter(d => d.startsWith('8517'))) assert.ok(kdv(d)?.percent !== '10' && !vatGuidance(d, gun)?.choices?.some(c => c.percent === '10'), d);
});
test('3824.99’da yalnız 3824.99.96.90.68 maktu ÖTV’ye tabidir', () => {
  const grup = kodlar.filter(d => d.startsWith('382499'));
  assert.deepEqual(grup.filter(d => otvKarari(d, gun).durum !== 'yok'), ['382499969068']);
  assert.deepEqual(grup.filter(d => requiresSpecialExcise(d, gun)), ['382499969068']);
  assert.match(exciseGuidance('382499969068', gun).message, /maktu/);
  const r = reviewedImportRate('ÖTV', '382499640000', gun); assert.ok(r.notApplicable); assert.match(r.authority, /yalnız 3824\.99\.96\.90\.68/);
  assert.match(vatGuidance('382499640000', gun).authority, /\(II\) 18 ve 22/);
  for (const [d, beklenen] of [['381400100000', true], ['271012450011', true], ['382600100011', true]]) assert.equal(requiresSpecialExcise(d, gun), beklenen, d);
  assert.equal(otvKarari('382499640000', '2026-12-31').durum, 'ozel');
});
test('sabun ve deterjan açıklaması 34. fasıl genel kuralının altında kalmaz', () => {
  for (const d of ['340111001000','340120909011','340231000000','330510000000']) assert.match(kdv(d)?.authority ?? '', /\(II\) 37’de sayılmaz/, d);
});
test('kan ürünü, protein, doğalgaz ve 2530.90 koşulu sorulur', () => {
  for (const d of ['300212000021','300212000022','300212000023','350400900011']) assert.deepEqual(vatGuidance(d, gun).choices.map(c => c.percent), ['10','20'], d);
  assert.match(vatGuidance('300212000021', gun).message, /İnsan ve hayvan sağlığı için/);
  for (const d of ['271111000000','271121000000','253090700000']) { const t = vatGuidance(d, gun);
    assert.deepEqual(t.choices.map(c => c.percent), ['20'], d); assert.match(t.message, /lisanslı.*faal.*Ek 23A.*Ek 23B.*iki aylık.*kapasitesini aşamaz.*eki listede/, d); }
  assert.match(vatGuidance('271111000000', gun).message, /ısınma ve enerji/);
  assert.doesNotMatch(kdv('253090400000').authority, /leonardit/);
});
test('gübre ve metal cürufunda oran sunulmaz, gübre hammaddesinde yalnız genel oran seçilir', () => {
  for (const [d, madde] of [['310210190000',/m\.13\/ı/],['310520100000',/m\.13\/ı/],['261800000000',/m\.17\/4-g/],['261900970013',/m\.17\/4-g/],['262019000000',/336/],['262099950000',/m\.17\/4-g/]]) {
    const g = vatGuidance(d, gun);
    assert.equal(kdv(d), null, d); assert.equal(g.choices, undefined, d); assert.match(g.authority, madde, d);
  }
  for (const d of ['281410000000','281420000000','280800000012']) assert.deepEqual(vatGuidance(d, gun).choices.map(c => c.percent), ['20'], d);
});
test('her önek cetvelde karşılık bulur, tekildir ve dönem dışına taşmaz', () => {
  assert.equal(new Set(KDV_KIMYA_SATIR.map(([o]) => o)).size, KDV_KIMYA_SATIR.length);
  for (const [o] of KDV_KIMYA_SATIR) assert.ok(kodlar.some(d => d.startsWith(o)), o);
  assert.equal(kdv('330300100000', '2028-01-01'), null);
});
