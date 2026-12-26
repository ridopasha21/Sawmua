import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const metin = b => JSON.parse(readFileSync(new URL(`../data/mevzuat/metin/${b}.json`, import.meta.url), 'utf8'));
const madde = (b, n) => metin(b).find(x => x.n === n)?.t ?? '';

test('BTB rehberindeki süre, yer ve itiraz bilgisi yürürlükteki metinle uyuşuyor', () => {
  assert.match(madde('9.5.21559', '17'), /veriliş tarihinden itibaren 6 yıl/);
  assert.match(madde('9.5.21559', '4'), /İstanbul, Ege, Orta Anadolu, Orta Akdeniz, Doğu Marmara ve Uludağ/);
  assert.match(madde('9.5.21559', '14'), /3 ay içinde/);
  assert.match(madde('9.5.21559', '5'), /ücretsiz/);
  assert.match(madde('1.5.4458', '9'), /altı aylık bir süre/);
  assert.match(madde('1.5.4458', '242'), /onbeş gün içinde bir üst makama[\s\S]*otuz gün içinde/);
  assert.match(madde('7.5.13472', '28'), /bir aylık süre içinde hak sahibi/);
});
