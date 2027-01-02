import { readFileSync, readdirSync } from 'node:fs';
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
  assert.equal(rozet('8516.32.00.00.19', '2028-01-01'), null);
  assert.equal(rozet('8516.32.00.00.19', '2025-12-31'), null);
  assert.equal(kkdfRozeti('8516.32.00.00.19', t, '0'), null);
  assert.equal(kkdfRozeti('851632000019', '2027-01-02', '1'), null);
});

test('Sörf, genel vadeli oranı mevcut vergi kaynağından alır; KKDF ayrı vergi sütunu değildir', () => {
  for (const kod of ['8516.32.00.00.19', '8501.10.91.00.00']) {
    const s = satirOzeti(kod, t, {});
    assert.deepEqual(s.kkdfRozet, rozet(kod));
    assert.deepEqual(Object.keys(s.vergi), ['GV', 'İGV', 'ÖTV', 'KDV']);
    assert.ok(!s.onlem.kkdf && !s.ayrinti.some(x => x.id === 'kkdf'));
  }
});

test('KKDF: dönem sınırları ve 2027 istisnaları', () => {
  for (const gun of ['2026-01-01', '2026-12-31', '2027-01-01', '2027-12-31']) {
    assert.equal(rozet('851632000019', gun)?.oran, '6');
  }
  assert.equal(rozet('851632000019', '2027-02-29'), null);
  for (const kod of ['851762009011', '851830009019', '950300300011']) {
    assert.equal(rozet(kod, t)?.oran, '6');
    assert.equal(rozet(kod, '2027-01-02')?.oran, '6');
  }
  assert.equal(rozet('401512000011', t)?.oran, '6');
  // Değişen tanım, yeni kod, kaldırılan kod, ek, korelasyon ve işlem istisnası.
  for (const kod of ['401512000011', '961511000000', '020130100000', '020130000000', '850110910000', '853951000000', '710239000000', '100199000000']) {
    assert.equal(rozet(kod, '2027-01-02'), null, kod);
  }
});

function tanimlar(dizin) {
  const sonuc = new Map();
  for (const dosya of readdirSync(dizin)) {
    const yol = [];
    for (const [kod, seviye, ad] of JSON.parse(readFileSync(dizin + dosya)).satirlar) {
      yol.length = seviye;
      yol.push([kod, ad]);
      if (kod.length !== 12) continue;
      // Sadece denetlenen gruplarda, doğrudan üst satırdaki eksik 10 haneyi
      // tamamla. Farklı bir kodu, başlığı veya eşya tanımını değiştirme.
      const tamYol = yol.slice();
      const ust = yol.at(-2);
      if (/^(8517620090|8518300090|950300)/.test(kod) && ust?.[0] === '') {
        tamYol[seviye - 1] = [kod.slice(0, 10), ust[1]];
      }
      sonuc.set(kod, JSON.stringify(tamYol));
    }
  }
  return sonuc;
}

test('KKDF: 2027 pozitif kapsamı iki cetvelde kodu ve tam tanımı aynı olan 2026 pozitifleriyle sınırlı', () => {
  const eski = tanimlar('data/arsiv/2026/tarife/agac/');
  const yeni = tanimlar('data/tarife/agac/');
  for (const [kod, tanim] of yeni) {
    const beklenen = eski.get(kod) === tanim ? rozet(kod, '2026-12-31') : null;
    assert.deepEqual(rozet(kod, '2027-01-02'), beklenen, kod);
  }
});
