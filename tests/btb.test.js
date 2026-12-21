import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { btbBenzer, btbSatiri, btbSayisi, resimUrl } from '../modules/btb.js';
import { digerSatirlar } from '../modules/vergi-onlem.js';

const idx = JSON.parse(readFileSync(new URL('../data/btb/index.json', import.meta.url)));
const fasil = f => JSON.parse(readFileSync(new URL(`../data/btb/${f}.json`, import.meta.url)));

test('BTB verisi: her kayıtta 12 haneli GTİP, TR numarası, tarih ve tanım; sayım index ile tutarlı', () => {
  assert.ok(idx.meta.toplam > 100);
  let n = 0;
  for (const kod of Object.keys(idx.kodlar)) assert.match(kod, /^\d{12}$/);
  for (const f of new Set(Object.keys(idx.kodlar).map(k => k.slice(0, 2)))) {
    for (const [no, gtip, tarih, tanim] of fasil(f)) { n++; assert.match(no, /^TR\d{12}$/); assert.equal(gtip.slice(0, 2), f); assert.match(tarih, /^\d{4}-\d{2}-\d{2}$/); assert.ok(tanim.length >= 3, no); }
  }
  assert.equal(n, idx.meta.toplam);
  assert.equal(resimUrl(idx, 'TR160000260054'), 'https://uygulama.gtb.gov.tr/BTBBasvuru/resim2.aspx?btbno=TR160000260054');
});

test('BTB satırı ve benzer eşya araması', () => {
  const [kod, n] = Object.entries(idx.kodlar)[0];
  assert.equal(btbSayisi(idx, kod), n);
  assert.equal(btbSatiri(idx, kod).durum, 'var');
  assert.equal(digerSatirlar(kod, '2026-12-21', { btb: idx }).find(x => x.id === 'btb').durum, 'var');
  assert.equal(digerSatirlar(kod, '2026-12-21').find(x => x.id === 'btb'), undefined);
  const satir = [['TR1', '401519000019', '2026-12-11', 'Kişisel koruyucu eldiven, kimyasallara karşı koruyucu', ''], ['TR2', '841510100000', '2026-12-09', 'Yat ve tekneler için klima sistemi', '']];
  const r = btbBenzer(satir, 'koruyucu eldiven kimyasal', '401511000000');
  assert.equal(r.length, 1); assert.equal(r[0].no, 'TR1'); assert.equal(r[0].farkli, true);
  assert.equal(btbBenzer(satir, 'koruyucu eldiven kimyasal', '401519000019')[0].farkli, false);
});
