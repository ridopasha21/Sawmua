import test from 'node:test';
import assert from 'node:assert/strict';
import { benzerAd, celisenKararlar, karardaAra, kararEkle, kararlar, kararSil, kisiBilgisi } from '../modules/kararlar.js';

const depo = (v = {}) => ({ getItem: k => v[k] ?? null, setItem: (k, x) => { v[k] = x; } });
const D = '2026-12-22';

test('karar saklanır, aynı eşya ve kod yenilenir, silinir', () => {
  const d = depo(); kararEkle({ ad: 'Isıtmalı saç düzleştirici', gtip: '8516.32.00.00.11', neden: 'Elektrikli', tarih: D }, d);
  kararEkle({ ad: 'ısıtmalı saç düzleştirici', gtip: '851632000011', neden: 'Yeni', tarih: D }, d);
  assert.equal(kararlar(d).length, 1); assert.equal(kararlar(d)[0].neden, 'Yeni');
  kararSil(kararlar(d)[0].id, d); assert.equal(kararlar(d).length, 0);
});
test('aynı eşyaya farklı kod çelişki sayılır; ilgisiz eşya sayılmaz', () => {
  const d = depo(); kararEkle({ ad: 'Isıtmalı saç düzleştirici fırça', gtip: '851632000011', tarih: D }, d);
  assert.equal(celisenKararlar('Saç düzleştirici, ısıtmalı', '851631000019', kararlar(d)).length, 1);
  assert.equal(celisenKararlar('Saç düzleştirici, ısıtmalı', '851632000011', kararlar(d)).length, 0);
  assert.equal(benzerAd('Saç kurutma makinesi', 'Çamaşır kurutma makinesi'), false);
  assert.equal(benzerAd('Ruj', 'Rulman'), false);
  assert.equal(karardaAra('saç düz', kararlar(d)).length, 1); assert.equal(karardaAra('klima', kararlar(d)).length, 0);
});
test('kişi ve dosya bilgisi saklanmaz', () => {
  const d = depo();
  for (const m of ['12345678901 kimlikli yolcu', '26341200IM00012345 beyannamesi', 'U12345678 pasaport', '0532 123 45 67', 'a@b.com'])
    { assert.ok(kisiBilgisi(m), m); assert.throws(() => kararEkle({ ad: 'Saat', gtip: '910111000000', neden: m, tarih: D }, d), /saklanmaz/); }
  assert.equal(kisiBilgisi('Gücü 1500 W, 2.000.000 devir, GTİP 8516.32.00.00.11, 851632000011'), '');
  assert.throws(() => kararEkle({ ad: '', gtip: '910111000000', tarih: D }, d), /Eşyayı yaz/);
  assert.throws(() => kararEkle({ ad: 'Saat', gtip: '9101', tarih: D }, d), /12 haneli/);
});
test('bozuk kayıt sayfayı düşürmez', () => {
  assert.deepEqual(kararlar(depo({ 'sawmua-kararlar-v1': '{' })), []);
  assert.deepEqual(kararlar(depo({ 'sawmua-kararlar-v1': '[null,{"ad":1}]' })), []);
  assert.throws(() => kararEkle({ ad: 'Saat', gtip: '910111000000', tarih: D }, { getItem: () => null, setItem() { throw new Error(); } }), /saklayamadı/);
});
