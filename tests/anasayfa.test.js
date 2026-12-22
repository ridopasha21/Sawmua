import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { bosGirdi, kalemHesapla } from '../modules/hesap-motoru.js';
import { asTl } from '../kemt/model.js';

test('ana sayfadaki örnek hesap, motorun aynı tarihteki sonucuyla aynı', () => {
  const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  const s = kalemHesapla({ ...bosGirdi('2026-12-22'), ad: 'Örnek', gtip: '8516.32.00.00.11', kiymet: '11.000,00' });
  for (const key of ['gv', 'igv', 'otvTotal', 'kdv']) assert.ok(html.includes('<b>' + asTl(s.satirlar.find(r => r.key === key).tutar) + '</b>'), key);
  assert.ok(html.includes('<b>' + asTl(s.deger) + ' TL</b>'));
});
