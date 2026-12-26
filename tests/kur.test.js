import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { kurSec } from '../modules/kur.js';
import { bultenOku, guncelle } from '../scripts/kur-guncelle.mjs';

const veri = { kontrol: '2026-12-25', kurlar: { '2026-12-24': { no: '2026/243', USD: '51.5072' }, '2026-12-25': { no: '2026/244', USD: '51.5492' } } };
test('işlem gününden önceki son bülten seçilir; o günün bülteni kullanılmaz', () => {
  assert.equal(kurSec(veri, '2026-12-25', 'USD').kur, '51.5072');
  assert.deepEqual(kurSec(veri, '2026-12-26', 'USD'), { kur: '51.5492', gun: '2026-12-25', no: '2026/244' });
  assert.equal(kurSec(veri, '2026-12-28', 'USD').gun, '2026-12-25'); // pazartesi: cuma bülteni
});
test('eksik gün, ileri tarih, kapsam dışı ve bilinmeyen birim kur vermez', () => {
  assert.equal(kurSec(veri, '2026-12-29', 'USD'), null); // pazartesinin bülteni henüz yok
  assert.equal(kurSec(veri, '2027-06-01', 'USD'), null);
  assert.equal(kurSec(veri, '2024-12-31', 'USD'), null);
  assert.equal(kurSec(veri, '2026-12-26', 'EUR'), null);
  assert.equal(kurSec(veri, '', 'USD'), null); assert.equal(kurSec(null, '2026-12-26', 'USD'), null);
});
test('tatil kesinleşmişse önceki bülten geçerlidir', () => {
  assert.equal(kurSec({ ...veri, kontrol: '2026-12-28' }, '2026-12-29', 'USD').gun, '2026-12-25');
});

const para = (k, birim, satis) => `<Currency Kod="${k}" CurrencyCode="${k}"><Unit>${birim}</Unit><ForexBuying>1</ForexBuying><ForexSelling>${satis}</ForexSelling><BanknoteSelling>9</BanknoteSelling></Currency>`;
const xml = (gun, jpy = '31.9277') => `<Tarih_Date Tarih="${gun.split('-').reverse().join('.')}" Date="x" Bulten_No="2026/1" >${para('USD', 1, '51.5492')}${para('EUR', 1, '55.1722')}${para('GBP', 1, '66.0705')}${para('JPY', 100, jpy)}</Tarih_Date>`;
test('bülten: döviz satış okunur, 100 birimlik kur yuvarlanmadan 1 birime çevrilir', () => {
  assert.deepEqual(bultenOku(xml('2026-12-25'), '2026-12-25'), { no: '2026/1', USD: '51.5492', EUR: '55.1722', GBP: '66.0705', JPY: '0.319277' });
  assert.equal(bultenOku(xml('2026-12-25', '131.92'), '2026-12-25').JPY, '1.3192');
  assert.throws(() => bultenOku(xml('2026-12-24'), '2026-12-25'), /uyuşmadı/);
  assert.throws(() => bultenOku(xml('2026-12-25').replace('55.1722', ''), '2026-12-25'), /EUR/);
});
test('güncelleme: bugünün eksik bülteni tatil sayılmaz, hata günü atlanmaz', async () => {
  const k = mkdtempSync(join(tmpdir(), 'kur-')), oku = y => JSON.parse(readFileSync(join(k, y + '.json'), 'utf8'));
  const tatil = new Set(['2024-12-25']), getir = async g => tatil.has(g) || g === '2024-12-27' ? null : xml(g);
  await guncelle(k, '2024-12-27', getir);
  assert.equal(oku(2024).kontrol, '2024-12-26'); assert.deepEqual(Object.keys(oku(2024).kurlar), ['2024-12-23', '2024-12-24', '2024-12-26']);
  await assert.rejects(guncelle(k, '2024-12-31', async g => { if (g === '2024-12-30') throw new Error('ağ'); return getir(g); }), /ağ/);
  assert.equal(oku(2024).kontrol, '2024-12-29');
  await guncelle(k, '2025-01-02', getir);
  assert.equal(oku(2024).kontrol, '2024-12-31'); assert.equal(oku(2025).kontrol, '2025-01-02');
});
