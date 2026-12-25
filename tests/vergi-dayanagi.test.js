import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { VERGI_DAYANAKLARI } from '../data/vergi-dayanaklari.js';
import { vergiDayanaklari } from '../modules/vergi-dayanagi.js';
const T = '2026-12-25';

test('belgeler tam koda veya açık pozisyona eklenir; koşullu özelge komşu koda yayılmaz', () => {
  assert.equal(vergiDayanaklari('9113.90.00.40.00', T)[0].id, 'gib-32091');
  assert.deepEqual(vergiDayanaklari('911390001000', T), []);
  assert.deepEqual(vergiDayanaklari('911390', T), []);
  assert.deepEqual(vergiDayanaklari('200939190000', T).map(x => x.id), ['gib-33642']);
  assert.deepEqual(vergiDayanaklari('230990510000', T).map(x => x.id).sort(), ['gib-39156', 'gib-39157', 'rg-kdv-57']);
  assert.deepEqual(vergiDayanaklari('230990310000', '2026-08-09').map(x => x.id), ['rg-kdv-57']);
  assert.deepEqual(vergiDayanaklari('230990310000', '2026-01-30'), []);
  assert.equal(vergiDayanaklari('852872200000', T)[0].ilgili.ad, 'Gümrükler Genel Müdürlüğü Genelgesi 2015/13');
  assert.deepEqual(vergiDayanaklari('852871000000', T), []);
  assert.equal(vergiDayanaklari('711319000011', T)[0].id, 'kdv-gut-altin');
});

test('ilk katalogdaki kodlar TGTC 2026 tarife ağacına ve kamuya açık resmî alanlara dayanır', () => {
  assert.equal(new Set(VERGI_DAYANAKLARI.map(x => x.id)).size, VERGI_DAYANAKLARI.length);
  const domain = /^(?:www\.|cdn\.)?(?:gib\.gov\.tr|resmigazete\.gov\.tr|ticaret\.gov\.tr|trt\.net\.tr)$/;
  for (const x of VERGI_DAYANAKLARI) {
    for (const url of [x.url, x.ilgili?.url].filter(Boolean).map(url => new URL(url))) {
      assert.equal(url.protocol, 'https:');
      assert.match(url.hostname, domain);
    }
    assert.ok(x.kosul && x.sonuc && x.no);
    for (const k of x.kodlar) {
      assert.match(k, /^(?:\d{4}|\d{6}|\d{12})$/);
      if (x.tur === 'Özelge') assert.equal(k.length, 12);
      const agac = JSON.parse(readFileSync(new URL('../data/tarife/agac/' + k.slice(0, 2) + '.json', import.meta.url)));
      assert.ok(agac.satirlar.some(r => r[0].length === 12 && r[0].startsWith(k)), k);
    }
  }
});
