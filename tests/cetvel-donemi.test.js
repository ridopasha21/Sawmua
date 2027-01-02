import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { YIL_ICI, cetvelAnahtari, cetvelDonemi } from '../modules/cetvel-donemi.js';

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
test('cetvel arşivinin her yılı okunur; vergi dönemlerinin başlangıcı sınır değildir', async () => {
  for (let yil = 2018; yil <= 2027; yil++) { const x = await cetvelDonemi(yil + '-12-31', '8516', oku); assert.ok(x.agac.satirlar.length > 100, String(yil)); assert.equal(x.hata, false); assert.doesNotMatch(x.uyari.join(), /sitede yok; 31/); }
});
test('yıl içinde eklenen, kaldırılan ya da tanımı değişen kodun pozisyonunda önceki gün uyarılır', async () => {
  const { gecisler } = await oku('tarife/yillar.json'), ici = gecisler.filter(g => g.eski === g.yeni);
  assert.deepEqual(ici.map(g => g.yururluk), YIL_ICI);
  const once = t => new Date(Date.parse(t) - 864e5).toISOString().slice(0, 10);
  for (const g of ici) {
    const d = await oku(g.dosya);
    for (const k of [Object.keys(d.eklenen)[0], Object.keys(d.kalkan)[0], d.degisen[0]?.k[0]].filter(Boolean)) {
      assert.match((await cetvelDonemi(once(g.yururluk), k, oku)).uyari.join(), /tarihinde değişti.*doğrulanmadı/, g.id + ' ' + k);
      assert.doesNotMatch((await cetvelDonemi(g.eski + '-12-31', k, oku)).uyari.join(), /tarihinde değişti/, g.id + ' ' + k);
    }
    assert.notEqual(cetvelAnahtari(once(g.yururluk)), cetvelAnahtari(g.yururluk));
  }
  assert.equal(cetvelAnahtari('2027-01-02'), cetvelAnahtari('2027-03-02'));
  const x = await cetvelDonemi('2026-02-01', '2850', async yol => { if (/korelasyon/.test(yol)) throw new Error(yol); return oku(yol); });
  assert.match(x.uyari.join(), /değişiklikleri yüklenemedi/);
});
