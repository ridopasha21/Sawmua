import { test } from 'node:test';
import assert from 'node:assert/strict';
import { BELGELER, DEGISIKLIKLER } from '../data/mevzuat.js';
import { ara } from '../modules/mevzuat-search.js';

test('12139: yayın ve uygulama tarihi ayrı, doğrulanmayan yürürlük tarihi ve tarife eşleşmesi yok', () => {
  const belge = BELGELER.find(b => b.id === '12139');
  const kayit = DEGISIKLIKLER.find(d => d.belge === '12139');
  assert.deepEqual(belge.rg, { tarih: '2026-12-24', sayi: '33470', mukerrer: false });
  assert.equal(belge.kabul, '2026-12-23');
  assert.equal(belge.yururluk, null);
  assert.equal(kayit.yururluk, undefined);
  assert.equal(kayit.gtipler, undefined);
  assert.equal(kayit.url, 'https://www.resmigazete.gov.tr/eskiler/2026/12/20261224-11.pdf');
  assert.match(kayit.ozet, /01\.01\.2025.*STA m\.34.*doğrulanmadı/);
  assert.match(kayit.uygulamada, /GV veya İGV oranlarını değiştirmiyor/);
  assert.equal(kayit.durum, 'elle-kontrol');
  for (const q of ['12139', 'Kuzey Makedonya', 'PEM']) {
    assert.ok(ara(q, { belgeler: BELGELER, degisiklikler: DEGISIKLIKLER }).some(h => h.degisiklik === kayit), q);
  }
});
