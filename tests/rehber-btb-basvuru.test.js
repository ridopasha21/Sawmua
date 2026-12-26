import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { REHBER } from '../data/rehber/btb-basvuru.js';

const metin = b => JSON.parse(readFileSync(new URL(`../data/mevzuat/metin/${b}.json`, import.meta.url), 'utf8'));
const madde = (b, n) => metin(b).find(x => x.n === n)?.t ?? '';

test('her adımın kitaplıkta bulunan ya da resmî siteye giden dayanağı var', () => {
  const kimlikler = REHBER.bolumler.map(b => b.id);
  assert.equal(new Set(kimlikler).size, kimlikler.length);
  for (const bolum of REHBER.bolumler) for (const a of bolum.adimlar) {
    assert.ok(a.b && a.m.length && a.d.length, a.b);
    for (const d of a.d) {
      if (Array.isArray(d)) assert.ok(madde(...d), `${a.b}: ${d}`);
      else assert.match(new URL(d.url).hostname, /(^|\.)(ticaret|gtb)\.gov\.tr$/);
    }
  }
});

test('rehberdeki süre, yer ve itiraz bilgisi yürürlükteki metinle uyuşuyor', () => {
  assert.match(madde('9.5.21559', '17'), /veriliş tarihinden itibaren 6 yıl/);
  assert.match(madde('9.5.21559', '4'), /İstanbul, Ege, Orta Anadolu, Orta Akdeniz, Doğu Marmara ve Uludağ/);
  assert.match(madde('9.5.21559', '14'), /3 ay içinde/);
  assert.match(madde('9.5.21559', '5'), /ücretsiz/);
  assert.match(madde('1.5.4458', '9'), /altı aylık bir süre/);
  assert.match(madde('1.5.4458', '242'), /onbeş gün içinde bir üst makama[\s\S]*otuz gün içinde/);
  assert.match(madde('7.5.13472', '28'), /bir aylık süre içinde hak sahibi/);
});
