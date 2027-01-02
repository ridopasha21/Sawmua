import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { kimyasal, KIMYASAL_ADAY, KIMYASAL_BASKA } from '../data/kimyasal-silah-2017-7.js';
import { ihracatBul, ihracatOzeti } from '../modules/ihracat-kontrol.js';

const oku = y => JSON.parse(readFileSync(new URL(y, import.meta.url)));
const agac = new URL('../data/tarife/agac/', import.meta.url);
const kodlar = new Set(readdirSync(agac).flatMap(f => JSON.parse(readFileSync(new URL(f, agac))).satirlar).map(r => r[0]).filter(k => k.length === 12));
const izin = oku('../data/gumruk/ithalat-izin.json'), sira = izin.tebligler.findIndex(t => t.no === '2026/17');
const ithalat = new Map(izin.satirlar.filter(r => r[1] === sira).map(r => [r[0], r]));
const casler = s => String(s ?? '').match(/\d+-\d\d-\d+/g) ?? [];
const s = (g, t) => ihracatBul(g, t).filter(r => r.teblig === '2017/7'), bul = (g, no) => s(g).find(r => r.no === no);

test('2017/7: 94 satır; ek başına sayılar ve tekrarsız tebliğ kodu', () => {
  assert.deepEqual([1, 2, 3].map(e => kimyasal.filter(x => x[0] === e).length), [37, 41, 16]);
  assert.equal(new Set(kimyasal.map(x => x[1])).size, 94);
});

test('2017/7: bugünkü kod cetvelde var ve İthalat 2026/17’nin aynı ekinde aynı CAS ile yazılı', () => {
  for (const [ek, eski, kod, ad, cas, d] of kimyasal) {
    assert.ok(kodlar.has(kod), kod);
    assert.equal(ithalat.get(kod)?.[2], String(ek), kod);
    for (const c of casler(ad + ' ' + cas)) if (c !== '105-59-9') assert.ok(casler(ithalat.get(kod)[5]).includes(c), kod + ' ' + c);
    if (d === '') assert.equal(eski, kod); else assert.ok(!kodlar.has(eski) || eski === KIMYASAL_BASKA, eski);
  }
  assert.deepEqual([...ithalat.keys()].filter(k => !kimyasal.some(x => x[2] === k)), []);
});

test('2017/7: liste, yasak ve izin sonucunu belirler', () => {
  const o = g => ihracatOzeti(s(g));
  assert.equal(o('292119990033'), 'yasak, şartlı izin');
  assert.equal(o('293159900011'), 'yasak, izin olabilir'); // kod karşılığı başka listeden: kesin yazılmaz
  assert.equal(o('293339990039'), 'şartlı yasak, şartlı izin');
  assert.equal(o('293070000000'), 'şartlı yasak, izin');
  assert.equal(o('281219900000'), 'şartlı yasak, şartlı izin');
  assert.equal(o('292215000000'), 'izin');
});

test('2017/7: kodu değişen madde eski kodunu ve dayanağını yazar; yalnız “Diğerleri” yazan satır doğrulanmadı', () => {
  const sarin = bul('293159900011', 'S1');
  assert.equal(sarin.durum, 'listede'); assert.equal(sarin.kodDegisti, true); assert.match(sarin.neden, /2931\.39\.90\.00\.14.*2026\/17 Ek-1/);
  assert.match(sarin.neden, /teyit et/);
  for (const [ek, , kod, , , d] of kimyasal) if (d === 'K') assert.match(ihracatOzeti(s(kod)), /^yasak, izin olabilir$/, ek + ' ' + kod);
  assert.equal(bul('292119990033', 'S1').kodDegisti, false);
  assert.match(bul('293335000000', 'S2b').neden, /2933\.39\.99\.00\.17/);
  for (const k of ['293090959049', '293159900019', '293149800019', '293149800029']) assert.equal(bul(k, 'S1').durum, 'dogrulanmadi', k);
  assert.equal(bul('300249000000', 'S1').esya.length, 2);
});

test('2017/7: tebliğde yazmayan aday kod ve başka eşyaya geçen kod kesin yazılmaz', () => {
  for (const k of KIMYASAL_ADAY) { assert.equal(ihracatOzeti(s(k)), 'yasak, izin olabilir', k); assert.match(bul(k, 'S2').neden, /sitenin okumasıdır/); }
  assert.equal(ihracatOzeti(s(KIMYASAL_BASKA)), 'izin olabilir'); assert.match(bul(KIMYASAL_BASKA, 'S2b').neden, /Norfentanil/);
  assert.deepEqual(s('293090959052'), []); assert.deepEqual(s('292219000015'), []);
  assert.deepEqual(s('292215000000', '2017-08-03'), []); assert.equal(s('292215000000', '2020-09-17')[0].durum, 'dogrulanmadi');
});

test('2017/7: bugünkü kod karşılığı, karşılığın doğrulandığı günden önceye taşınmaz', () => {
  for (const [ek, , kod, , , d] of kimyasal) if (d === 'K') {
    for (const r of s(kod, '2025-12-31')) { assert.equal(r.durum, 'dogrulanmadi', ek + ' ' + kod); assert.ok(!r.kodDegisti); assert.match(r.neden, /seçilen tarihteki karşılığı doğrulanmadı/); }
    assert.equal(s(kod, '2026-01-01')[0].durum, 'listede', kod);
  }
  assert.equal(s('292215000000', '2025-12-31')[0].durum, 'listede');
});
