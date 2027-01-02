import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dampingSatiri } from '../modules/tpsa.js';

const veri = JSON.parse(readFileSync(new URL('../data/gumruk/tpsa.json', import.meta.url)));
const son = '2026-12-31', ilk = '2027-01-01';

function kontrol(gtip, ulke) {
  const s = dampingSatiri(veri, gtip, ilk, ulke);
  assert.equal(s.durum, 'bilgi');
  assert.ok(s.metin.includes('26.11.2026'));
  assert.ok(s.metin.includes('Son doğrulama 20.12.2026'));
  assert.match(s.metin, /güncel durum doğrulanmadı/);
  assert.doesNotMatch(s.metin, /önlem yok|GTİP yok/);
  assert.equal(s.kaynak.url, veri.meta.damping.url);
  return s;
}

test('Damping: 2026 son gününde eşleşmeyen kod, 2027 ilk gününde eski ve yeni kod', () => {
  assert.equal(dampingSatiri(veri, '020130000000', son).durum, 'yok');
  for (const kod of ['020130000000', '020130100000', '020130900000']) {
    assert.equal(kontrol(kod).liste, undefined);
  }
});

test('Damping: 2027 uyarısı eski eşleşmeyi ve menşe koşulunu korur', () => {
  const kod = '902129000000', kore = { ad: 'Güney Kore', gruplar: [] }, abd = { ad: 'ABD', gruplar: [] };
  const once = dampingSatiri(veri, kod, son, kore);
  assert.equal(once.durum, 'var');
  assert.ok(once.liste.length);
  assert.deepEqual(kontrol(kod, kore).liste, once.liste);
  assert.ok(kontrol(kod).liste.length);
  assert.equal(dampingSatiri(veri, kod, son, abd).durum, 'yok');
  const s = kontrol(kod, abd);
  assert.equal(s.liste, undefined);
  assert.match(s.metin, /ABD.*Güney Kore/);
});
