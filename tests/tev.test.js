import { test } from 'node:test';
import assert from 'node:assert/strict';
import { tevAnapara } from '../modules/tev.js';

test('TEV: USD kıymet, doğrulanmış nispi GV, tescil kuru ve TL TKF', () => {
  assert.deepEqual(tevAnapara('40,1250', [
    { kiymet: '1000', oran: '5', fon: '0' },
    { kiymet: '125,50', oran: '2,7', fon: '12,34' },
    { kiymet: '100', oran: '0', fon: '0' }
  ]), { satirlar: ['2006.25', '148.30', '0.00'], toplam: '2154.55' });
});

test('TEV: bilinmeyen oran veya fon sıfıra dönüşmez ve toplam üretilmez', () => {
  const kalem = { kiymet: '100', oran: '5', fon: '0' };
  for (const alan of ['kiymet', 'oran', 'fon']) {
    assert.throws(() => tevAnapara('40', [kalem, { ...kalem, [alan]: '' }]), /2\. satır/);
  }
  assert.throws(() => tevAnapara('0', [kalem]), /kur/);
  assert.throws(() => tevAnapara('40', [{ ...kalem, fon: '-1' }]), /TKF/);
});

test('TEV: yarım kuruşlar satırda yuvarlanır, toplam ekrandaki satırların toplamıdır', () => {
  const x = { kiymet: '1', oran: '0,5', fon: '0' };
  assert.deepEqual(tevAnapara('1', [x, x]), { satirlar: ['0.01', '0.01'], toplam: '0.02' });
});
