import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { kutuphane } from '../modules/mevzuat-kutuphane.js';

const oku = y => JSON.parse(readFileSync(new URL('../data/' + y, import.meta.url)));
const d = oku('mevzuat/dizin.json'), il = oku('mevzuat/iliski.json');
const kod = b => d.yururluk[b.v].kod, bul = n => d.belgeler.find(b => b.a.includes(`(İthalat: ${n})`) || b.n === n && /İthalat/.test(b.a) && b.g === '2026-12-31');
const metin = b => oku(`mevzuat/metin/${b.i}.json`);

test('İthalat 2027/1–19 kitaplıkta: künye, durum ve Resmî Gazete bağlantısı', () => {
  for (let n = 1; n <= 19; n++) {
    const b = bul('2027/' + n);
    assert.ok(b, '2027/' + n);
    assert.deepEqual([b.g, b.s, b.m, d.yururluk[b.v].grup], ['2026-12-31', '33477', 3, 'var'], b.a);
    assert.equal(b.ek[0][1], `https://www.resmigazete.gov.tr/eskiler/2026/12/20261231M3-${n + 8}.pdf`);
    const m = metin(b), hepsi = m.map(x => x.t ?? '').join('\n');
    assert.match(hepsi, /1\/1\/2027 tarihinde yürürlüğe girer/, b.a);
    assert.ok(hepsi.includes(`2026/${n})`), b.a + ' kaldırdığı tebliği anar');
  }
});

test('2026 tebliğleri kaldırılmış kalır, kaldıran 2027 tebliğine bağlıdır', () => {
  const sira = new Map(d.belgeler.map((b, i) => [b.i, i])), K = oku('mevzuat-kaldiran.json');
  for (let n = 1; n <= 19; n++) {
    const yeni = bul('2027/' + n), eski = d.belgeler.find(b => b.a.includes(`(İthalat: 2026/${n})`));
    assert.equal(kod(eski), 'kalkti', eski.a); assert.ok(K[eski.i], eski.a);
    assert.ok(il.some(x => x[0] === sira.get(yeni.i) && x[1] === 'k' && x[2] === K[eski.i].m && x[3] === sira.get(eski.i)), yeni.a);
  }
});

test('ayrıca eklenen belgenin günü yazılır, tam kontrol günü değişmez; dipnot numarası GTİP’e yapışmaz', () => {
  assert.equal(d.kontrol, '2026-12-26');
  const K = kutuphane(d, []), b = bul('2027/1');
  assert.match(K.durum(b).dayanak, /^mevzuat\.gov\.tr’den 02\.01\.2027 günü eklendi/);
  assert.match(K.durum({ ...b, ed: '2027-02-03' }).dayanak, /03\.02\.2027/);   // gün belgenin kendisindedir
  assert.match(metin(bul('2027/13')).find(x => x.n === '3').t, /2902\.30\.00\.00\.00 \(1\) \| Toluen/);
  for (let n = 1; n <= 19; n++) { const b = bul('2027/' + n); assert.doesNotMatch(JSON.stringify(metin(b)), /\b\d{4}(\.\d\d){4}\d/, b.a); }
});
