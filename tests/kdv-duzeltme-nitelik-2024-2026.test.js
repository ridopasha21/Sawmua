import test from 'node:test';
import assert from 'node:assert/strict';
import { kdvKarari, kulceDusumluKdv, otvKarari, reviewedImportRate, vatGuidance } from '../modules/ithalat-otv-kdv.js';
import { donemBul, donemKodlari } from '../modules/donem.js';
import { KDV_NITELIK, KDV_NITELIK_2024 } from '../data/kdv-duzeltme-nitelik-2024-2026.js';

const GUNLER = ['2024-06-03', '2024-12-02', '2025-06-30', '2026-12-31'];
const oran = (k, g) => reviewedImportRate('KDV', k, g)?.percent ?? null;
const secenek = (k, g) => vatGuidance(k, g).choices.map(x => x.percent);
const var_ = (k, g) => donemKodlari(donemBul(g)).has(k);
const kodlar = KDV_NITELIK.flatMap(([k]) => k.split(' '));

test('kodlar 12 haneli, tekrarsız ve en az bir eski cetvelde var', () => {
  assert.equal(new Set(kodlar).size, kodlar.length);
  for (const k of kodlar) { assert.match(k, /^\d{12}$/); assert.ok(GUNLER.some(g => var_(k, g)), k); }
  for (const [k] of KDV_NITELIK_2024) for (const x of k.split(' ')) assert.ok(var_(x, '2024-06-03'), x);
});

test('listedeki hiçbir kodda 2024–2026’da oran kendiliğinden gelmez', () => {
  for (const g of GUNLER) for (const [onek, sonuc] of KDV_NITELIK) for (const k of onek.split(' ').filter(x => var_(x, g))) {
    assert.equal(oran(k, g), null, k + ' ' + g);
    if (sonuc.ozel) assert.match(vatGuidance(k, g).message, /elle girin/, k); 
    else assert.deepEqual(secenek(k, g), sonuc.secim.map(s => s.oran), k + ' ' + g);
  }
});

test('grupların seçenekleri', () => {
  const bekle = { '294200000029': ['10', '20'], '293623000011': ['10', '20'], '420292981000': ['10', '20'], '420292989000': ['10', '20'], '530110000000': ['10', '20'], '901050000000': ['10', '20'],
    '120190000000': ['1'], '281410000000': ['20'], '210690980019': ['1', '10'], '160100910011': ['1'], '051199859018': ['1', '20'], '271600000000': ['20'] };
  for (const g of GUNLER) for (const [k, s] of Object.entries(bekle)) if (var_(k, g)) assert.deepEqual(secenek(k, g), s, k + ' ' + g);
});

test('15.11.2024 değişikliği eski işleme o günden beri geçerliymiş gibi yazılmaz', () => {
  for (const [, s] of [...KDV_NITELIK, ...KDV_NITELIK_2024]) {
    const not = s.secim ? s.not : s.ozel ?? '';
    if (/85\.17|[öÖ]zel tıbbi amaçlı gıda/.test(not)) assert.match(not, /15\.11\.2024’ten beri/);
  }
});

test('14.11.2024 ve 15.11.2024: mama iki günde de %10, özel tıbbi gıdanın başlangıcı seçenekte yazar', () => {
  for (const g of ['2024-11-14', '2024-11-15']) for (const k of ['160210000000', '170290500011', '200510000000', '210690980019']) {
    assert.equal(oran(k, g), null, k + ' ' + g);
    assert.deepEqual(vatGuidance(k, g).choices, [{ percent:'1', label:'Diğer gıda' }, { percent:'10', label:'Mama veya 15.11.2024’ten beri özel tıbbi amaçlı gıda' }], k + ' ' + g);
  }
});

test('mama seçeneği sunulan gıdalar ÖTV’ye tabi değil', () => {
  for (const g of GUNLER) for (const k of ['160210000000', '170290500011', '200510000000', '200710100000', '210690980019']) assert.equal(otvKarari(k, g).durum, 'yok', k);
});

test('2024’te 30. fasıl: belge sorulur, atık ilaç %20', () => {
  for (const g of ['2024-06-03', '2024-12-02']) {
    for (const k of ['300510000000', '300630000011', '300660000000', '300190981000']) assert.deepEqual(secenek(k, g), ['10', '20'], k);
    assert.equal(oran('300692000000', g), '20');
  }
});

test('komşu kodlar ve külçe düşümü değişmez', () => {
  for (const g of GUNLER) {
    for (const [k, o] of [['293149100000', '20'], ['841410891000', '20'], ['730890510000', '20'], ['030289310000', '1']]) assert.equal(oran(k, g), o, k + ' ' + g);
    assert.equal(kulceDusumluKdv('711890000000', g)?.percent, '20', g);
    assert.match(vatGuidance('711890000000', g).message, /Tedavüldeki para KDV’den istisnadır/);
    assert.equal(kdvKarari('711810001000', g).durum, 'secim');
  }
});
