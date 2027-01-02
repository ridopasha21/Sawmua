import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const oku = y => JSON.parse(readFileSync(new URL('../data/' + y, import.meta.url)));
const d = oku('mevzuat/dizin.json'), il = oku('mevzuat/iliski.json'), bul = i => d.belgeler.find(b => b.i === i);
const metin = i => oku(`mevzuat/metin/${i}.json`).map(x => x.t ?? '').join('\n');
const PDF = { '9.5.47493': 28, '9.5.47494': 29, '9.5.47495': 30, '9.5.47496': 31, '9.5.47497': 32 };

test('2027 kota ve kontenjan tebliğleri: künye, durum, metin ve Resmî Gazete bağlantısı', () => {
  for (const [i, n] of Object.entries(PDF)) {
    const b = bul(i);
    assert.deepEqual([b.g, b.s, b.m, d.yururluk[b.v].grup, b.x], ['2026-12-31', '33477', 3, 'var', 1], b.a);
    assert.equal(b.ek[0][1], `https://www.resmigazete.gov.tr/eskiler/2026/12/20261231M3-${n}.pdf`);
    assert.match(metin(i), /1\/1\/2027 tarihinde yürürlüğe girer/);
  }
});

test('tablolarda sütunlar kaymaz, ortak miktar yinelenmez', () => {
  assert.match(metin('9.5.47494'), /2924\.21\.00 \| \* \| .+ \| 85\.000 \| 19\.000 \| ″ \| 0/);
  assert.match(metin('9.5.47495'), /5903\.10\.90\.90\.00 \| .+ \| m2 \| 8\.000\.000 \| 0\n5903\.20\.90\.90\.00 \| .+ \| ″ \| ″ \| 0/);
  assert.match(metin('9.5.47497'), /UKR026 \| 11\.04 \| 01\.01-31\.12 \| 20 ton \| – \| BSGTY \| –/);
  assert.match(metin('9.5.47497'), /UKR036 \| 1515\.21\.90\.00\.11, 1515\.21\.90\.00\.19 \| 01\.01-31\.12 \| – \| T \| TTY \| YTTSKB, TTKK/);
});

test('kaldırılan dört kota tebliği kendisini kaldıran tebliğe bağlı', () => {
  const sira = new Map(d.belgeler.map((b, i) => [b.i, i]));
  for (const [yeni, madde, eski] of [['9.5.47493', '13', '9.5.42850'], ['9.5.47493', '13', '9.5.46194'], ['9.5.47494', '11', '9.5.42847'], ['9.5.47495', '13', '9.5.42845']]) {
    assert.ok(il.some(x => x[0] === sira.get(yeni) && x[1] === 'k' && x[2] === madde && x[3] === sira.get(eski)), eski);
    assert.equal(d.yururluk[bul(eski).v].kod, 'kalkti');
  }
});

test('tablo okuması yalnız istenen belgede değişir', () => {
  const t = `<table><tr><td>A</td><td rowspan=2>5 ton</td><td></td></tr><tr><td>B</td><td>x</td></tr><tr><td></td><td></td></tr></table>`;
  const r = JSON.parse(execFileSync('python3', ['-c', `import sys, json; sys.path.insert(0, 'scripts'); import mevzuat_metni as M; t = sys.argv[1]; print(json.dumps([M.paragraflar(t, True), M.paragraflar(t)]))`, t], { cwd: fileURLToPath(new URL('..', import.meta.url)), encoding: 'utf8' }));
  assert.deepEqual(r, [['A | 5 ton | –', 'B | ″ | x'], ['A | 5 ton', 'B | x']]);
});
