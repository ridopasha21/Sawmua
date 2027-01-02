import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { harp } from '../data/harp-malzemesi.js';
import { KODSUZ } from '../data/ihracat-kontrol.js';
import { ihracatBul, ihracatOzeti } from '../modules/ihracat-kontrol.js';

const agac = new URL('../data/tarife/agac/', import.meta.url);
const kodlar = readdirSync(agac).flatMap(f => JSON.parse(readFileSync(new URL(f, agac))).satirlar).map(r => r[0]).filter(k => k.length === 12);
const s = (g, no, t) => ihracatBul(g, t).find(r => r.no === no), on = harp.flatMap(x => x[0]);

test('Harp malzemesi: liste kod yazmadığı için her kod cetvelde var ve doğrulanmadı; izin ile transit aynı kodlarda', () => {
  assert.equal(new Set(on).size, on.length);
  for (const p of on) assert.ok(kodlar.some(k => k.startsWith(p)), p);
  for (const k of kodlar) {
    const var_ = on.some(p => k.startsWith(p));
    for (const no of ['İ1', 'H1']) { const r = s(k, no); assert.equal(Boolean(r), var_, k + ' ' + no); if (r) { assert.equal(r.durum, 'dogrulanmadi'); assert.match(r.neden, /MSB listesi kod yazmıyor.*m\.1\/1-/); } }
  }
  assert.equal(ihracatOzeti(ihracatBul('930200000000')), 'izin, transitte uygunluk yazısı olabilir');
});

test('Harp malzemesi: listenin dışında bıraktığı yivsiz tüfek, havalı silah ve kara barutta satır yok', () => {
  for (const k of ['930320100000', '930320950000', '930400000000', '360100000011']) { assert.ok(kodlar.includes(k), k); assert.equal(s(k, 'İ1'), undefined, k); assert.equal(s(k, 'H1'), undefined, k); }
});

test('Harp malzemesi: Karar 17.03.2026’da, liste 30.06.2026’da başlar; önceki tarihte liste işlenmedi yazar', () => {
  const k = '871000000011';
  assert.equal(s(k, 'H1', '2026-03-16'), undefined); assert.ok(s(k, 'H1', '2026-03-17'));
  for (const no of ['İ1', 'H1']) { assert.match(s(k, no, '2026-06-29').neden, /seçilen tarihteki liste işlenmedi/); assert.match(s(k, no, '2026-06-30').neden, /tanklar/); }
  assert.match(s(k, 'İ1', '2020-01-01').neden, /işlenmedi/);
  // Önceki tarihte 2026 listesinin hükmü ve bağlantısı hiçbir satırda yürürlükteymiş gibi görünmez.
  for (const no of ['İ1', 'İ23', 'H1']) {
    const eski = s(k, no, '2026-06-29'), yeni = s(k, no, '2026-06-30');
    assert.equal(eski.durum, 'dogrulanmadi'); assert.doesNotMatch(eski.not, /2026 |Liste m\./, no); assert.deepEqual(eski.kaynak, [], no); assert.equal(yeni.kaynak.length, 1, no);
  }
  assert.doesNotMatch(s('930120000000', 'İ18', '2026-06-29').not, /2026/);
  for (const [no, , ad] of KODSUZ.filter(r => /^H/.test(r[0]))) assert.match(ad, /\d\d\.\d\d\.2026/, no);
});
