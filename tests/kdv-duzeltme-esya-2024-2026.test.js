import test from 'node:test';
import assert from 'node:assert/strict';
import { kdvKarari, reviewedImportRate, vatGuidance } from '../modules/ithalat-otv-kdv.js';
import { donemBul, donemKodlari } from '../modules/donem.js';
import { KDV_ARAC_2024, KDV_ARAC_2025, KDV_ESYA } from '../data/kdv-duzeltme-esya-2024-2026.js';

const GUNLER = ['2024-06-03', '2025-06-30', '2026-12-31'];
const oran = (k, g) => reviewedImportRate('KDV', k, g)?.percent ?? null;
const secenek = (k, g) => vatGuidance(k, g).choices.map(x => x.percent);
const baslayan = (g, ...p) => [...donemKodlari(donemBul(g))].filter(k => p.some(x => k.startsWith(x)));

test('her önek üç yılın cetvelinde bir koda denk gelir', () => {
  for (const g of GUNLER) for (const [onekler] of [...KDV_ESYA, ...KDV_ARAC_2024, ...KDV_ARAC_2025]) for (const p of onekler.split(' ')) assert.ok(baslayan(g, p).length, p + ' ' + g);
});

test('istisnası açıklanan kodlarda oran da seçenek de gelmez', () => {
  for (const g of GUNLER) for (const k of baslayan(g, '4901', '4902', '4903', '4904', '490520', '4907', '7101', '7102', '710310', '710391', '710399000019', '8713', '902140', '902190900014', '8908', '9704')) {
    assert.equal(oran(k, g), null, k + ' ' + g);
    assert.equal(kdvKarari(k, g).durum, 'ozel', k + ' ' + g);
    assert.match(vatGuidance(k, g).message, /istisna/, k + ' ' + g);
  }
});

test('belge, madde veya kullanım sorulan kodlar', () => {
  for (const g of GUNLER) {
    for (const k of [...baslayan(g, '3003', '3004', '940440', '940490'), '300212000012', '330610000000', '400700000000', '940430000000', '960629000000'].filter(x => donemKodlari(donemBul(g)).has(x))) {
      assert.equal(oran(k, g), null, k + ' ' + g);
      assert.deepEqual(secenek(k, g), ['10', '20'], k + ' ' + g);
    }
    for (const k of baslayan(g, '870191100000', '870192100000', '870193100000', '870194100000', '870195100000')) assert.deepEqual(secenek(k, g), ['10', '1'], k + ' ' + g);
    for (const k of baslayan(g, '8601', '8602', '8603', '8605', '8606', '8901', '8907', '890323', '890333', '880240')) {
      assert.equal(oran(k, g), null, k + ' ' + g);
      assert.deepEqual(secenek(k, g), ['20'], k + ' ' + g);
      assert.match(vatGuidance(k, g).message, /EK:6A/, k + ' ' + g);
    }
  }
});

test('kesin oranlar: LPG ithali %20, aşı ve kan %10, komşu kodlar değişmez', () => {
  for (const g of GUNLER) {
    for (const k of ['271119000011', '710399000011', '860400000011', '880100100000', '870191900000'].filter(x => donemKodlari(donemBul(g)).has(x))) assert.equal(oran(k, g), '20', k + ' ' + g);
    for (const k of [...baslayan(g, '300241', '300242', '300290100000'), '940410000000', '940421100000', '870110000000', '960621000000']) assert.equal(oran(k, g), '10', k + ' ' + g);
  }
});

test('m.13/a kapsamı dışındaki araç: 2025’ten beri %20, 2024’te iki dönemin metni ayrı yazılır', () => {
  const kodlar = g => baslayan(g, ...KDV_ARAC_2025.flatMap(r => r[0].split(' ')));
  assert.equal(kodlar('2025-06-30').length, 13);
  for (const g of ['2025-01-02', '2026-12-31']) {
    for (const k of kodlar(g)) assert.equal(oran(k, g), '20', k + ' ' + g);
    // Motorbot ve kanoda 24 metre tek başına yetmez: koşul sorulur.
    for (const k of ['890331000000', '890332100000', '890393100000', '890399100011', '890323100000']) {
      assert.equal(oran(k, g), null, k + ' ' + g);
      assert.match(vatGuidance(k, g).message, /Boy tek başına yetmez/, k + ' ' + g);
      assert.doesNotMatch(vatGuidance(k, g).message, /önceki işlemde/, k + ' ' + g);
    }
  }
  for (const g of ['2024-01-02', '2024-10-30', '2024-10-31', '2024-12-31']) for (const k of baslayan(g, '8802', '8901', '8903', '8905', '8907')) {
    assert.equal(oran(k, g), null, k + ' ' + g);
    assert.deepEqual(secenek(k, g), ['20'], k + ' ' + g);
    assert.match(vatGuidance(k, g).message, /önceki işlemde gemi, yat, kotra.*sürat motoru, yelkenli tekne, motorlu paraşüt ve balon kapsam dışıdır\. 31\.10\.2024’ten itibaren: /, k + ' ' + g);
  }
});

test('açıklamalar: kitapta %10 ihtimali, kaplamalı mensucat, hurda gemi ölçütü, eski damga pulu, otogaz', () => {
  for (const g of GUNLER) {
    for (const k of baslayan(g, '4901', '4903', '4904')) assert.match(vatGuidance(k, g).message, /\(II\) 14 gereği %10, değilse %20.*poşetle satılanlarda genel oran %20/, k + ' ' + g);
    assert.match(vatGuidance('940430000000', g).message, /dantela, kordela, kordon.*kaplanmış veya lamine mensucat da buna girer/, g);
    assert.match(vatGuidance('890800001000', g).message, /tek başına istisna sağlamaz.*söküm sonrası çıkan parçalar/, g);
    assert.match(vatGuidance('970400000000', g).message, /kullanılmış veya koleksiyonluk damga pulu kendiliğinden istisna sayılmaz/, g);
    assert.match(kdvKarari('271119000011', g).dayanak, /otogaz dışı LPG teslimini/, g);
  }
});

test('ilaçta 2024’te özel tıbbi amaçlı gıdanın tarihi yazılır', () => {
  assert.match(vatGuidance('300420000000', '2024-06-03').message, /15\.11\.2024’te eklendi/);
});
