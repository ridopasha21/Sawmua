import test from 'node:test';
import assert from 'node:assert/strict';
import { cevapYaz, harita, ustalik, ustalikSil, zayifFasillar } from '../modules/ustalik.js';
import { gtipSorulari, soruSayisi } from '../modules/oyunlar.js';

const depo = (v = {}) => ({ getItem: k => v[k] ?? null, setItem: (k, x) => { v[k] = x; }, removeItem: k => { delete v[k]; } });
test('fasıl başına son on cevap tutulur; zayıf fasıl düzelince listeden çıkar', () => {
  const d = depo(); cevapYaz('85', false, d); assert.equal(harita(ustalik(d))[0].durum, 'az'); assert.deepEqual(zayifFasillar(ustalik(d)), []);
  cevapYaz('85', false, d); cevapYaz('61', true, d); cevapYaz('61', true, d); cevapYaz('xx', true, d);
  assert.deepEqual(harita(ustalik(d)).map(x => [x.fasil, x.durum]), [['85', 'zayif'], ['61', 'iyi']]);
  for (let i = 0; i < 10; i++) cevapYaz('85', true, d);
  assert.equal(ustalik(d)['85'], '1111111111'); assert.deepEqual(zayifFasillar(ustalik(d)), []);
  ustalikSil(d); assert.deepEqual(ustalik(d), {});
  assert.deepEqual(ustalik(depo({ 'sawmua-ustalik-v1': '{"85":"9","a":1}' })), {});
});
test('zayıf fasıldan önce sorulur, tur yine on soruya tamamlanır', () => {
  const s = gtipSorulari(10, Math.random, ['85']), n = Math.min(10, soruSayisi(['85']));
  assert.equal(s.length, 10); assert.equal(s.filter(x => x.dogru.startsWith('85')).length, n); assert.ok(n > 2);
});
