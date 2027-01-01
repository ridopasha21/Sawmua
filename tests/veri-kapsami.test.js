import test from 'node:test';
import assert from 'node:assert/strict';
import { KAPSAM, kapsamUyarisi, vergiKapsamNotu } from '../modules/veri-kapsami.js';

test('doğrulama aralığı: GV ve İGV, ÖTV ve KDV’den bağımsızdır', () => {
  assert.equal(KAPSAM.bitis, '2027-12-31');
  assert.equal(KAPSAM.gvBaslangic, '2027-01-01');
});

test('aralık içinde uyarı yok; sonrasında ve öncesinde açık uyarı', () => {
  assert.equal(kapsamUyarisi('2026-12-18'), '');
  assert.equal(kapsamUyarisi('2026-12-31'), '');
  assert.equal(kapsamUyarisi('2026-01-01'), '');
  assert.equal(kapsamUyarisi(''), '');
  assert.equal(kapsamUyarisi('2027-01-01'), '');
  assert.match(vergiKapsamNotu('2027-01-31'), /31 Ocak 2027 dahil/);
  assert.match(vergiKapsamNotu('2027-02-01'), /önceki tam listeleri 31.12.2026.*kısmi oranlar/);
  assert.doesNotMatch(vergiKapsamNotu('2027-02-01'), /31 Ocak/);
  assert.match(kapsamUyarisi('2028-01-01'), /31\.12\.2027 tarihine kadar doğrulandı/);
  assert.match(kapsamUyarisi('2028-01-01'), /önceki yıldan taşınmaz/);
  assert.match(kapsamUyarisi('2024-01-30'), /GV 31\.01\.2024, İGV 31\.01\.2024/);
});
