import { test } from 'node:test';
import assert from 'node:assert/strict';
import { gundemKartlari } from '../gundem/model.js';
import { BELGELER, DEGISIKLIKLER } from '../data/mevzuat.js';
import { GUNDEM_SECIMI } from '../data/gundem.js';

test('sadece yayımlanmış kayıtlar; gelecek ayrı, yürürlük günü ana listeye geçer', () => {
  const before = gundemKartlari('2026-12-16');
  assert.deepEqual(before.yururlukte.map(d => d.belge), ['12131', '220', '12129']);
  assert.equal(before.gelecek.length, 0);
  const today = gundemKartlari('2026-12-21');
  assert.deepEqual(today.yururlukte.map(d => d.belge), ['12131', '220', '12129']);
  assert.deepEqual(today.gelecek.map(d => d.belge), ['2026-32']);
  assert.equal(today.yururlukte[0].tarife, './kart/?gtip=271012450011&tarih=2026-12-16');
  assert.ok(today.gelecek.every(d => !d.tarife));
  assert.deepEqual(gundemKartlari('2027-01-01').yururlukte.map(d => d.belge), ['2026-32', '12131', '220']);
  assert.equal(gundemKartlari('2027-01-01').gelecek.length, 0);
});

test('doğrulanmamış adres/çelişkili yürürlük veya kayıt dışı GTİP ile link üretilmez', () => {
  const changes = DEGISIKLIKLER.map(d => d.belge === '12131' ? {...d, url: 'https://example.org/a'} : d);
  const bad = gundemKartlari('2026-12-21', GUNDEM_SECIMI, changes);
  assert.ok(!bad.yururlukte.some(d => d.belge === '12131'));
  const wrongDate = BELGELER.map(b => b.id === '220' ? {...b, yururluk: '2027-01-01'} : b);
  assert.ok(!gundemKartlari('2026-12-21', GUNDEM_SECIMI, DEGISIKLIKLER, wrongDate).yururlukte.some(d => d.belge === '220'));
  const wrongCode = GUNDEM_SECIMI.map(s => s.belge === '12131' ? {...s, tarifeGtip: '000000000000'} : s);
  assert.equal(gundemKartlari('2026-12-21', wrongCode).yururlukte[0].tarife, null);
});
