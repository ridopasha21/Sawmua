import { test } from 'node:test';
import assert from 'node:assert/strict';
import { BELGELER, DEGISIKLIKLER } from '../data/mevzuat.js';

test('12153: yayım günü yürürlük, yalnız tasfiyede nispi EMY ve geçiş hükmü', () => {
  const belge = BELGELER.find(b => b.no === '12153');
  const d = DEGISIKLIKLER.find(x => x.belge === belge.id);
  assert.equal(belge.kabul, '2026-12-24');
  assert.deepEqual(belge.rg, { tarih: '2026-12-25', sayi: '33471', mukerrer: false });
  assert.equal(belge.yururluk, '2026-12-25');
  assert.equal(d.yururluk, belge.yururluk);
  assert.equal(d.durum, 'kapsam-disi');
  assert.equal(d.gtipler, undefined);
  assert.equal(d.url, belge.url);
  assert.match(d.ozet, /II sayılı liste.*nispi.*tamamlanmamış/);
  assert.match(d.uygulamada, /genel ithalat vergisi hesabını değiştirmez/);
});

test('Gümrüksüz satış mağazaları: 25 Aralık yayımı ile bir ay sonraki yürürlük ayrıdır', () => {
  const belge = BELGELER.find(b => b.id === 'gsm-2026-12-25');
  const d = DEGISIKLIKLER.find(x => x.belge === belge.id);
  assert.equal(belge.rg.tarih, '2026-12-25');
  assert.equal(belge.yururluk, '2027-01-25');
  assert.equal(d.yururluk, belge.yururluk);
  assert.equal(d.durum, 'kapsam-disi');
  assert.equal(d.gtipler, undefined);
  assert.match(d.ozet, /m\.15\/4.*m\.17\/2.*m\.15\/7.*izleyen iş günü/);
});
