import test from 'node:test';
import assert from 'node:assert/strict';
import { TEBLIG_METNI } from '../data/tasit/teblig-metin.js';
import { YAZILAR } from '../data/tasit/yazilar.js';
import { maddeBul } from '../modules/tasit.js';

test('Tebliğ Seri No: 1: 39 madde, 4 geçici madde, 8 ek; sitedeki özetlerin hepsi tam metinde var', () => {
  const asil = TEBLIG_METNI.maddeler.filter(m => !m.no.startsWith('Geçici'));
  assert.equal(asil.length, 39); assert.equal(TEBLIG_METNI.maddeler.length - asil.length, 4);
  assert.equal(TEBLIG_METNI.ekler.length, 8);
  assert.match(TEBLIG_METNI.maddeler.find(m => m.no === '27').metin.join(' '), /taahhütname/);
  assert.equal(TEBLIG_METNI.sonDegisiklik, '14/8/2026 · 33340');
  for (const m of TEBLIG_METNI.maddeler) assert.ok(m.baslik && m.metin.length, m.no);
});

test('tasarruflu yazılar: Bakanlık sitesindeki taşıtla ilgili üç yazı, atıflar çözülür', () => {
  assert.deepEqual(YAZILAR.map(y => y.tarih), ['2025-02-25', '2025-01-13', '2025-01-10']);
  for (const y of YAZILAR) {
    assert.ok(y.metin.length && y.url.startsWith('https://ticaret.gov.tr/'));
    for (const r of y.ilgili) assert.ok(maddeBul(r)?.madde, r);
    for (const n of y.teblig) assert.ok(TEBLIG_METNI.maddeler.some(m => m.no === n), n);
  }
});
