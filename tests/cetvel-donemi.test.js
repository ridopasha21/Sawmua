import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { cetvelAnahtari, cetvelDonemi } from '../modules/cetvel-donemi.js';

const oku = async yol => JSON.parse(readFileSync(new URL('../data/' + yol, import.meta.url)));

test('her tarih kendi yılının cetvelini okur', async () => {
  const a = await cetvelDonemi('2027-01-02', '8516', oku), b = await cetvelDonemi('2026-12-31', '8516', oku);
  assert.deepEqual([a.yil, b.yil], ['2027', '2026']); assert.deepEqual([a.uyari, b.uyari], [[], []]);
  assert.equal(a.genel.kaynak.yururluk, '2027-01-01'); assert.equal(b.genel.kaynak.yururluk, '2026-01-01');
  assert.ok(a.fas.notlar.length && b.fas.notlar.length);
});
test('notu olmayan yıl başka yıldan doldurulmaz', async () => {
  const x = await cetvelDonemi('2025-06-01', '8516', oku);
  assert.ok(x.agac); assert.equal(x.fas, null); assert.equal(x.hata, false); assert.match(x.uyari.join(), /2025 .*doğrulanmadı/);
});
test('sitede olmayan yıl ve yükleme hatası ayrı bildirilir', async () => {
  for (const t of ['2015-01-01', '2031-01-01']) { const x = await cetvelDonemi(t, '8516', oku); assert.equal(x.agac, null); assert.equal(x.hata, false); assert.match(x.uyari[0], /sitede yok/); }
  const y = await cetvelDonemi('2027-01-02', '8516', async yol => { if (/fasil/.test(yol)) throw new Error(yol); return oku(yol); });
  assert.ok(y.agac); assert.equal(y.hata, true); assert.match(y.uyari.join(), /yok anlamına gelmez/);
  const z = await cetvelDonemi('2027-01-02', '8516', async () => { throw new Error('ağ'); });
  assert.equal(z.agac, null); assert.equal(z.hata, true);
});
test('yıl içinde değişen pozisyonda önceki gün için uyarı verilir', async () => {
  const { DONEMLER } = await import('../data/donemler.js');
  const d = DONEMLER.find(x => x.yil === 2026).degisiklik, poz = d.eklenen[0].slice(0, 4);
  assert.match((await cetvelDonemi('2026-02-01', poz, oku)).uyari.join(), /doğrulanmadı/);
  assert.deepEqual((await cetvelDonemi('2026-12-01', poz, oku)).uyari, []);
  assert.notEqual(cetvelAnahtari('2026-02-01'), cetvelAnahtari('2026-12-01')); assert.equal(cetvelAnahtari('2027-01-02'), cetvelAnahtari('2027-03-02'));
});
