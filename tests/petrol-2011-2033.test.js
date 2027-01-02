import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { AKARYAKIT } from '../data/petrol-2011-2033.js';
import { ihracatBul, ihracatOzeti } from '../modules/ihracat-kontrol.js';

const agac = new URL('../data/tarife/agac/', import.meta.url);
const kodlar = readdirSync(agac).flatMap(f => JSON.parse(readFileSync(new URL(f, agac))).satirlar).map(r => r[0]).filter(k => k.length === 12);
const s = (g, t) => ihracatBul(g, t).filter(r => r.tur === 'tasima'), o = (g, t) => ihracatOzeti(s(g, t));

test('2011/2033: EPDK 13070’teki 40 kod cetvelde ve kısıtlı; asfalt ve LPG de', () => {
  assert.equal(AKARYAKIT.length, 40); assert.equal(new Set(AKARYAKIT.map(x => x[0])).size, 40);
  for (const [k] of AKARYAKIT) { assert.ok(kodlar.includes(k), k); assert.equal(o(k), 'karayolu ve demiryolu kısıtı', k); }
  for (const k of ['271320000011', '271320000012', '271320000019']) assert.equal(o(k), 'karayolu ve demiryolu kısıtı');
  for (const k of ['271112110000', '271113970000', '271119000011']) assert.equal(o(k), 'şartlı karayolu ve demiryolu kısıtı');
});

test('2011/2033: EPDK’nin yazmadığı akaryakıt benzeri kod ve LPG benzeri gaz doğrulanmadı', () => {
  for (const k of ['271012410000', '271012150019', '271019440029', '271019670049', '271020320019', '382600100019', '271114000012', '271119000019']) { assert.equal(s(k)[0].durum, 'dogrulanmadi', k); assert.equal(o(k), 'karayolu ve demiryolu kısıtı olabilir'); }
});

test('2011/2033: madeni yağ, baz yağ, solvent, doğal gaz, petrol koku ve tabii asfaltta satır yok', () => {
  for (const k of ['271019810000', '271019990025', '271019990011', '271019710000', '271019750000', '271012210000', '271012900011', '271020900000', '271111000000', '271129000011', '271311000000', '271390900011', '271490000012', '271500000000', '382600900011', '290919900013']) { assert.ok(kodlar.includes(k), k); assert.deepEqual(s(k), [], k); }
  for (const k of kodlar.filter(k => s(k).length)) assert.match(k, /^(2709|2710(12|19|20)|2711(12|13|14|19)|271320|382600)/);
});

test('2011/2033: tarih sınırları', () => {
  assert.deepEqual(s('271320000011', '2020-02-19'), []); assert.equal(s('271320000011', '2020-02-20')[0].durum, 'listede');
  assert.equal(s('271019440011', '2024-12-31')[0].durum, 'dogrulanmadi'); assert.equal(s('271019440011', '2025-01-01')[0].durum, 'listede');
  assert.equal(s('271119000011', '2019-02-06')[0].durum, 'dogrulanmadi'); assert.equal(s('271119000011', '2019-02-07')[0].durum, 'listede');
  assert.deepEqual(s('270900900000', '2011-11-10'), []);
  assert.match(s('271019440011')[0].not, /31\.12\.2030.*Irak/); assert.match(s('271320000011')[0].neden, /2713\.20/);
  for (const k of ['271019440011', '271119000011', '271320000011']) assert.match(s(k)[0].not, /kendiliğinden izin sayılmaz.*ve\/veya taşıyıcı.*ruhsat/);
});
