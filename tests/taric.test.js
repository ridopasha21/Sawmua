import test from 'node:test';
import assert from 'node:assert/strict';
import { taricUrl } from '../modules/taric.js';

test('TARIC: yalnız ortak sekiz hane gider, Türkiye seçilidir', () => {
  const url = 'https://ec.europa.eu/taxation_customs/dds2/taric/measures.jsp?Lang=en&Taric=';
  assert.equal(taricUrl('8516.32.00.00.19'), url + '85163200&Area=TR');
  assert.equal(taricUrl('010221100000'), url + '01022110&Area=TR');
});

test('TARIC: eksik kodda ve ulusal fasıllarda bağlantı verilmez', () => {
  for (const g of [null, '', '8516', '85163200', '85163200001a', '980100000000', '999000000000']) assert.equal(taricUrl(g), '');
});
