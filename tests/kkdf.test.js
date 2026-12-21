import test from 'node:test';
import assert from 'node:assert/strict';
import { kkdfRozeti } from '../modules/kkdf.js';
import { KKDF } from '../modules/vergi-onlem.js';
import { satirOzeti } from '../modules/sorf.js';

const t = '2026-12-21';
const rozet = (kod, gun = t) => kkdfRozeti(kod, gun, KKDF.oran);

test('KKDF: doğrulanan pozitif oran ve vadeli ödeme koşulu', () => {
  for (const kod of ['8516.32.00.00.19', '8517.13.00.00.19', '6403.99.93.00.00', '0902.30.00.00.00']) {
    assert.equal(rozet(kod)?.oran, '6', kod);
    assert.match(rozet(kod).ipucu, /kabul kredili, vadeli akreditif veya mal mukabili/);
  }
});

test('KKDF: kapsamdaki motor, değişen kod, kıymetli taş ve doğrulama dışı tarihte rozet yok', () => {
  assert.equal(rozet('8501.10.91.00.00'), null);
  assert.equal(rozet('8539.51.00.00.00'), null);
  assert.equal(rozet('7102.39.00.00.00'), null);
  assert.equal(rozet('1001.99.00.00.00'), null);
  assert.equal(rozet('1003.90.00.00.00'), null);
  assert.equal(rozet('1101.00.15.00.00'), null);
  assert.equal(rozet('2709.00.90.00.00'), null);
  assert.equal(rozet('3102.10.10.00.00'), null);
  assert.equal(rozet('1515.50.91.00.00'), null);
  assert.equal(rozet('8516.32.00.00.99'), null);
  assert.equal(rozet('8516.32.00.00.19', '2027-01-01'), null);
  assert.equal(rozet('8516.32.00.00.19', '2025-12-31'), null);
  assert.equal(kkdfRozeti('8516.32.00.00.19', t, '0'), null);
});

test('Sörf, genel vadeli oranı mevcut vergi kaynağından alır; KKDF ayrı vergi sütunu değildir', () => {
  for (const kod of ['8516.32.00.00.19', '8501.10.91.00.00']) {
    const s = satirOzeti(kod, t, {});
    assert.deepEqual(s.kkdfRozet, rozet(kod));
    assert.deepEqual(Object.keys(s.vergi), ['GV', 'İGV', 'ÖTV', 'KDV']);
    assert.ok(!s.onlem.kkdf && !s.ayrinti.some(x => x.id === 'kkdf'));
  }
});
