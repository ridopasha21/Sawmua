import test from 'node:test';
import assert from 'node:assert/strict';
import { kdvKarari, kulceDusumluKdv, reviewedImportRate, vatGuidance } from '../modules/ithalat-otv-kdv.js';
import { donemBul, donemKodlari } from '../modules/donem.js';
import { KDV_DUZELTME } from '../data/kdv-duzeltme-2024-2026.js';

const GUNLER = ['2024-11-20', '2025-06-30', '2026-12-31'];
const oran = (k, g) => reviewedImportRate('KDV', k, g)?.percent ?? null;

test('2024–2026 KDV düzeltmesi: kesin %20 ve koşullu kodlar', () => {
  for (const g of GUNLER) {
    for (const k of ['550340000011', '420292150000', '720450001000', '720450009000']) assert.equal(oran(k, g), '20', k + ' ' + g);
    for (const k of ['590210100000', '590220100000', '410390000011', '410390000012', '410390000013', '410390000019']) {
      assert.equal(oran(k, g), null, k + ' ' + g);
      assert.deepEqual(vatGuidance(k, g).choices.map(x => x.percent), ['10', '20'], k + ' ' + g);
    }
    // Komşu kodlar değişmedi.
    for (const k of ['550340000019', '590210901000', '420292110000']) assert.equal(oran(k, g), '10', k + ' ' + g);
    for (const k of ['410320000000', '410330000000', '760110100000', '810199100000']) assert.equal(oran(k, g), '20', k + ' ' + g);
  }
});

test('2024–2026 hurdada oran kendiliğinden gelmez, istisna açıklanır', () => {
  const onekler = KDV_DUZELTME.filter(r => r[1].ozel && !r[0].startsWith('23')).flatMap(r => r[0].split(' '));
  for (const g of GUNLER) {
    const kodlar = [...donemKodlari(donemBul(g))].filter(k => !k.startsWith('720450') && onekler.some(p => k.startsWith(p)));
    assert.equal(kodlar.length, 120, g); // 73 metal (72–81, 85.49), 21 cüruf ve metal kalıntısı (26.18–26.20), 26 plastik, kauçuk, kâğıt, cam ve kıymetli metal
    for (const p of onekler) assert.ok(kodlar.some(k => k.startsWith(p)), p + ' ' + g);
    for (const k of kodlar) {
      assert.equal(oran(k, g), null, k + ' ' + g);
      assert.equal(kdvKarari(k, g).durum, 'ozel', k + ' ' + g);
      assert.match(vatGuidance(k, g).message, /istisna/, k + ' ' + g);
    }
  }
});

test('kord bezi: özelgedeki ürün %10 seçeneğinin dışında, seçim her tarihte oranı belirler', () => {
  for (const g of ['2024-01-02', ...GUNLER]) for (const k of ['590210100000', '590220100000']) {
    const r = vatGuidance(k, g), [on, yirmi] = ['10', '20'].map(y => r.choices.find(c => c.percent === y).label);
    assert.match(on, /özelgedeki ürün dışındaki/, k + ' ' + g);
    assert.match(yirmi, /Kauçuk emdirilmiş otomobil lastiği kord bezi/, k + ' ' + g);
    assert.match(r.message, /01\.03\.2017/, k + ' ' + g);
    assert.equal(oran(k, g), null, k + ' ' + g);
  }
});

test('85.49: 2026 özelgesi önceki yıllarda yalnız yorum örneği olarak anlatılır', () => {
  for (const g of GUNLER) assert.match(vatGuidance('854999000000', g).message, /30\.04\.2026 .*önceki tarihler için yalnız yorum örneğidir/, g);
});

test('2024–2026 hurda: işlenmiş granül açıklanır, külçe cam %20 kalır', () => {
  for (const g of GUNLER) {
    const granul = vatGuidance('400400000013', g).message;
    assert.match(granul, /hurda niteliğini kaybedip mamul niteliğinde hammaddeye dönüşmüş toz ve granülde ya da istisnadan vazgeçilmişse/, g);
    assert.match(granul, /yalnız boyutunun küçültülmesi istisnayı kaldırmaz/, g);
    for (const k of ['711230000000', '711291000000', '711292000000', '711299001000', '711299009000']) {
      assert.match(vatGuidance(k, g).message, /oran ile matrah ayrı incelenir.*külçe bedeli kendiliğinden düşülmez/, k + ' ' + g);
      assert.ok(!kulceDusumluKdv(k, g), k + ' ' + g);
    }
    for (const k of ['700100910000', '700100991000', '700100999000', '390110100000', '480511000000']) assert.equal(oran(k, g), '20', k + ' ' + g);
  }
});

test('26.20: çinko kalıntısında özelge, kalanında koşul açıklanır; 26.21 değişmez', () => {
  for (const g of GUNLER) {
    assert.match(vatGuidance('262019000000', g).message, /hangi işlemle elde edildiğine bakmadan KDV’den istisna saydı.*GTİP’i ve istisna koşullarını yeniden belirleyin; yalnız işlem türüne bakarak %20 uygulanmaz/, g);
    for (const k of ['262011000000', '262021000000', '262040000000', '262060000000', '262099950000']) assert.match(vatGuidance(k, g).message, /ayrı bir GİB görüşü bulunamadı.*hurda\/atık niteliğini kaybedip mamul niteliğinde hammaddeye dönüşmüşse/, k + ' ' + g);
    assert.equal(oran('262110000000', g), '20', g);
  }
});

test('26.18 ve 26.19: cürufta Tebliğ, öteki kodlarda imalat döküntüsü hükmü açıklanır', () => {
  for (const g of GUNLER) {
    assert.match(vatGuidance('261800000000', g).message, /Metal cürufu “hurda metal” sayılır.*granülasyonla mamul hammaddeye dönüşüp dönüşmediğini doğrulayın\. Granülasyon tek başına istisnayı kaldırmaz/, g);
    for (const k of ['261900970011', '261900970012']) assert.match(vatGuidance(k, g).message, /Metal cürufu “hurda metal” sayılır.*metal atığı niteliğini doğrulayın/, k + ' ' + g);
    for (const k of ['261900200000', '261900950000', '261900970013', '261900970019']) assert.match(vatGuidance(k, g).message, /imalat sırasında çıkan metal kırpıntı, döküntü ve talaşı ve metal cürufunu bu kapsamda sayar\. Tufal ve tozu adıyla anmaz/, k + ' ' + g);
  }
});

test('23. fasıl: m.13/ı’da sayılmayan kodda %20, premikste istisnanın bittiği gün açıklanır', () => {
  for (const g of GUNLER) {
    const kodlar = [...donemKodlari(donemBul(g))].filter(k => /^(230310|230330|2307)/.test(k));
    assert.equal(kodlar.length, 9, g);
    for (const k of kodlar) assert.equal(oran(k, g), '20', k + ' ' + g);
    for (const k of ['230990969011', '230990969013', '230990969019']) { assert.equal(oran(k, g), null, k + ' ' + g); assert.match(vatGuidance(k, g).message, /01\.02\.2026’dan itibaren.*o tarihte geçerli hükmü doğrulayın/, k + ' ' + g); }
    for (const k of ['230120000011', '230230100011', '230400000000']) { assert.equal(oran(k, g), null, k + ' ' + g); assert.match(vatGuidance(k, g).message, /m\.13\/ı/, k + ' ' + g); }
    for (const k of ['230690110000', '230690190000']) { const r = vatGuidance(k, g); assert.equal(oran(k, g), null, k + ' ' + g); assert.deepEqual(r.choices.map(c => c.percent), ['1'], k + ' ' + g); assert.match(r.choices[0].label, /yem istisnası yoksa/); assert.match(r.message, /KDV’den istisnadır/); }
    assert.equal(oran('230910110000', g), '20', g);
  }
});

test('premiks ve flake sınırı: 31.01 ve 01.02.2026’da oran kendiliğinden gelmez, öncesi istisna ilan edilmez', () => {
  for (const g of ['2026-01-31', '2026-02-01']) for (const k of ['230990969011', '230990969013']) {
    const r = vatGuidance(k, g);
    assert.equal(oran(k, g), null, k + ' ' + g);
    assert.equal(r.choices, undefined, k + ' ' + g);
    assert.match(r.message, /01\.02\.2026’dan itibaren karma yem sayılmaz/, k + ' ' + g);
    assert.doesNotMatch(r.message, /(önce|kadar)[^.]*istisnadır/, k + ' ' + g);
  }
});
