import test from 'node:test';
import assert from 'node:assert/strict';
import { btbHsOneki } from '../modules/btb-yurtdisi.js';

test('Yurt dışı BTB: yalnız ortak altı hane, baştaki sıfır korunur', () => {
  assert.equal(btbHsOneki('8516.32.00.00.19'), '851632');
  assert.equal(btbHsOneki('01 02 21 10'), '010221');
  assert.equal(btbHsOneki('851632'), '851632');
  for (const g of [null, '', '8516', '8516329', '8516320000190', '851632abc']) assert.equal(btbHsOneki(g), '');
});
