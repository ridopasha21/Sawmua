import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { kurSec } from '../modules/kur.js';
import { bultenOku, guncelle as guncelleHam } from '../scripts/kur-guncelle.mjs';

const guncelle = (k, bugun, getir, son) => guncelleHam(k, bugun, getir, son, '2024-12-23');
const veri = { kontrol: '2026-12-25', kurlar: { '2026-12-24': { no: '2026/243', USD: '51.5072' }, '2026-12-25': { no: '2026/244', USD: '51.5492' } } };
test('işlem gününden önceki son bülten seçilir; o günün bülteni kullanılmaz', () => {
  assert.equal(kurSec(veri, '2026-12-25', 'USD').kur, '51.5072');
  assert.deepEqual(kurSec(veri, '2026-12-26', 'USD'), { kur: '51.5492', gun: '2026-12-25', no: '2026/244' });
  assert.equal(kurSec(veri, '2026-12-28', 'USD').gun, '2026-12-25'); // pazartesi: cuma bülteni
});
test('eksik gün, ileri tarih, kapsam dışı ve bilinmeyen birim kur vermez', () => {
  assert.equal(kurSec(veri, '2026-12-29', 'USD'), null); // pazartesinin bülteni henüz yok
  assert.equal(kurSec(veri, '2027-06-01', 'USD'), null);
  assert.equal(kurSec(veri, '2023-12-31', 'USD'), null);
  assert.equal(kurSec(veri, '2026-12-26', 'EUR'), null);
  assert.equal(kurSec(veri, '', 'USD'), null); assert.equal(kurSec(null, '2026-12-26', 'USD'), null);
});
test('tatil kesinleşmişse önceki bülten geçerlidir', () => {
  assert.equal(kurSec({ ...veri, kontrol: '2026-12-28' }, '2026-12-29', 'USD').gun, '2026-12-25');
});

const para = (k, birim, satis) => `<Currency Kod="${k}" CurrencyCode="${k}"><Unit>${birim}</Unit><ForexBuying>1</ForexBuying><ForexSelling>${satis}</ForexSelling><BanknoteSelling>9</BanknoteSelling></Currency>`;
const xml = (gun, jpy = '31.9277', no = '2026/1') => `<Tarih_Date Tarih="${gun.split('-').reverse().join('.')}" Date="x" Bulten_No="${no}" >${para('USD', 1, '51.5492')}${para('EUR', 1, '55.1722')}${para('GBP', 1, '66.0705')}${para('JPY', 100, jpy)}</Tarih_Date>`;
test('bülten: döviz satış okunur, 100 birimlik kur yuvarlanmadan 1 birime çevrilir', () => {
  assert.deepEqual(bultenOku(xml('2026-12-25'), '2026-12-25'), { no: '2026/1', USD: '51.5492', EUR: '55.1722', GBP: '66.0705', JPY: '0.319277' });
  assert.equal(bultenOku(xml('2026-12-25', '131.92'), '2026-12-25').JPY, '1.3192');
  assert.throws(() => bultenOku(xml('2026-12-24'), '2026-12-25'), /uyuşmadı/);
  assert.throws(() => bultenOku(xml('2026-12-25').replace('55.1722', ''), '2026-12-25'), /EUR/);
});
// Deneme takvimi: 25.12.2024 tatil, 1.1.2025 tatil; numaralar sırayla.
const NO = { '2024-12-23': '2024/1', '2024-12-24': '2024/2', '2024-12-26': '2024/3', '2024-12-27': '2024/4', '2024-12-30': '2024/5', '2024-12-31': '2024/6', '2025-01-02': '2025/1' };
const kur = (yok = []) => ({
  k: mkdtempSync(join(tmpdir(), 'kur-')), getir: async g => NO[g] && !yok.includes(g) ? xml(g, undefined, NO[g]) : null,
  son: bugun => async () => { const gun = Object.keys(NO).filter(g => g <= bugun).at(-1); return { gun, no: NO[gun] }; },
});
const oku = (k, y) => JSON.parse(readFileSync(join(k, y + '.json'), 'utf8'));
test('güncelleme: tatil doğrulanınca geçilir, bugünün eksik bülteni beklenir', async () => {
  const { k, getir, son } = kur();
  await guncelle(k, '2024-12-25', getir, son('2024-12-25')); assert.equal(oku(k, 2024).kontrol, '2024-12-24');
  await guncelle(k, '2024-12-26', async g => g === '2024-12-26' ? null : getir(g), son('2024-12-25')); assert.equal(oku(k, 2024).kontrol, '2024-12-25');
  await assert.rejects(guncelle(k, '2024-12-31', async g => { if (g === '2024-12-30') throw new Error('ağ'); return getir(g); }, son('2024-12-31')), /ağ/);
  assert.equal(oku(k, 2024).kontrol, '2024-12-29');
  await guncelle(k, '2025-01-02', getir, son('2025-01-02'));
  assert.equal(oku(k, 2024).kontrol, '2024-12-31'); assert.equal(oku(k, 2025).kontrol, '2025-01-02');
});
test('güncelleme: hafta içi 404 veren gün tatil sayılmaz, sonrası için kur önerilmez', async () => {
  const { k, getir, son } = kur(['2024-12-27']);
  await assert.rejects(guncelle(k, '2024-12-29', getir, son('2024-12-29')), /tatil sayılmadı/); // sonraki bülten yok: today.xml uyarır
  assert.equal(oku(k, 2024).kontrol, '2024-12-26');
  await assert.rejects(guncelle(k, '2024-12-30', getir, son('2024-12-30')), /okunamayan bülten/); // numara atladı
  const v = oku(k, 2024); assert.equal(v.kontrol, '2024-12-26'); assert.equal(v.kurlar['2024-12-30'], undefined);
  assert.equal(kurSec({ kontrol: '2026-12-24', kurlar: veri.kurlar }, '2026-12-28', 'USD'), null);
});
test('güncelleme: eski yılın son günündeki eksik bülten yeni yılın ilk numarasıyla geçilmez', async () => {
  const { k, getir, son } = kur(['2024-12-31']);
  await assert.rejects(guncelle(k, '2025-01-02', getir, son('2025-01-02')), /okunamayan bülten/); assert.equal(oku(k, 2024).kontrol, '2024-12-30');
});
