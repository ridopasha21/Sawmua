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
    assert.ok(x.no);
    if (x.yalnizKunye) {
      assert.equal(x.tur, 'Özelge');
      for (const field of ['url', 'ilgili', 'sonuc', 'kosul']) assert.equal(x[field], undefined);
    } else assert.ok(x.kosul && x.sonuc && x.url);
    for (const k of x.kodlar) {
      assert.match(k, /^(?:\d{4}|\d{6}|\d{8}|\d{10}|\d{12})$/);
      const agac = JSON.parse(readFileSync(new URL('../data/arsiv/2026/tarife/agac/' + k.slice(0, 2) + '.json', import.meta.url)));
      assert.ok(agac.satirlar.some(r => r[0].length === 12 && r[0].startsWith(k)), k);
    }
  }
});

test('6, 8 ve 10 haneli arama: üst kapsam ile alt koda ait belge ayrı kalır', () => {
  for (const q of ['8525.89', '8525.89.00', '8525.89.00.00', '8525.89.00.00.00']) {
    assert.equal(vergiDayanaklari(q, T).some(x => x.id === 'otv-iv-kamera'), true);
    const res = vergiDayanaklari(q, T, { altKodlar: true });
    assert.deepEqual(res.find(x => x.id === 'trt-5610-kamera').altKodListesi, q.replaceAll('.', '').length < 12 ? ['852589000000'] : []);
  }
  assert.equal(vergiDayanaklari('8525.83.00', T, { altKodlar: true }).length, 0);
  assert.equal(vergiDayanaklari('8525.89', '2021-12-31', { altKodlar: true }).length, 0);
  assert.equal(vergiDayanaklari('9113.90.00', T, { altKodlar: true })[0].altKodListesi[0], '911390004000');
  assert.deepEqual(vergiDayanaklari('9113.90.00.10', T, { altKodlar: true }), []);
  assert.deepEqual(vergiDayanaklari('8525.8', T, { altKodlar: true }), []);
});

test('nüshası doğrulanmamış kamera özelgeleri yalnız künye olarak doğru GTİP ve tarihte çıkar', () => {
  const ara = (q, t) => vergiDayanaklari(q, t, { altKodlar: true }).filter(x => x.yalnizKunye);
  const list = ara('8525.89', T);
  assert.deepEqual(list.map(x => x.no), ['E-39044742-135-92912', '39044742-ÖTV 01.MADDE GENEL-1493']);
  assert.ok(list.every(x => x.eslesen === '852589000000' && x.altKodListesi.length === 1));
  assert.equal(ara('852589000000', '2022-01-20').length, 1);
  assert.equal(ara('852583000000', T).length, 0);
});

test('yeni dayanaklar belgeyle eşleşen eşyada ve uygun tarihte görünür', () => {
  const idler = (kod, tarih = T) => vergiDayanaklari(kod, tarih).map(x => x.id);
  assert.deepEqual(idler('854999000000'), ['gib-38965']);
  assert.deepEqual(idler('854939000000'), ['gib-38965']);
  assert.deepEqual(idler('854929000000'), ['gib-38965']);
  assert.deepEqual(idler('854999000000', '2026-04-29'), []);
  assert.deepEqual(idler('852349100000'), ['otv-iv-optik-disk']);
  assert.deepEqual(idler('852349200000'), ['otv-iv-optik-disk']);
  assert.deepEqual(idler('852351100000'), []);
});
