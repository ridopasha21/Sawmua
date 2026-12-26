import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { TASITLAR, TANE, GOVDE, YER, YILDIZ, sekil, tohumlar, yerTanecikleri, kare, an, SAYFA } from '../modules/yolculuk.js';

test('dört taşıtın tanecik sayısı aynı, sayıları geçerli ve yerin üstünde', () => {
  assert.equal(tohumlar().length, TANE * 4); assert.equal(yerTanecikleri().length, (YER + YILDIZ) * 4);
  TASITLAR.forEach((t, i) => {
    const d = sekil(i);
    assert.equal(d.length, TANE * 8, t.ad); assert.ok(d.every(Number.isFinite), t.ad);
    for (let j = 0; j < TANE; j++) assert.ok(d[j * 8 + 1] > -.15, `${t.ad}: yerin altında tanecik`);
    assert.deepEqual(d, sekil(i), 'her açılışta aynı çizim');
  });
});

test('altın kutu dört taşıtta da aynı taneciklerden oluşur', () => {
  const ilk = sekil(0);
  TASITLAR.forEach((t, i) => {
    const d = sekil(i), [x, y, k] = t.kutu, [x0, y0, k0] = TASITLAR[0].kutu;
    for (let j = GOVDE; j < TANE; j += 97) {
      const n = j * 8;
      assert.equal(Math.floor(d[n + 3]), 1);
      assert.ok(Math.abs((d[n] - x) / k - (ilk[n] - x0) / k0) < 1e-4 && Math.abs((d[n + 1] - y) / k - (ilk[n + 1] - y0) / k0) < 1e-4, t.ad);
    }
  });
});

test('her taşıtın yükü telefonda da masaüstünde de kadraja sığar', () => {
  for (const [en, boy] of [[390, 664], [390, 844], [844, 390], [768, 1024], [1440, 800]])
    TASITLAR.forEach((t, a) => {
      const { uG } = kare({ a, b: a, en, boy }), [x, y, k] = t.kutu;
      for (const sx of [-1.24, 1.24]) for (const sy of [0, 1.05]) {
        const p = [x + sx * k, y + sy * k, 0, 1], c = [0, 1, 3].map(r => p.reduce((s, v, j) => s + v * uG[j * 4 + r], 0));
        assert.ok(Math.abs(c[0] / c[2]) < 1 && Math.abs(c[1] / c[2]) < 1, `${t.ad} ${en}x${boy}`);
      }
    });
});

test('açılış sırayla çekici, gemi, uçak ve treni gösterir, on saniyeyi geçmeden sayfaya döner', () => {
  const sira = [];
  for (let t = 0; t <= SAYFA + 5; t += .02) { const { a, b, m } = an(t); assert.ok(m >= 0 && m <= 1 && b - a <= 1); if (a === b && t > 1.1 && sira.at(-1) !== a) sira.push(a); }
  assert.deepEqual(sira, [0, 1, 2, 3]);
  assert.deepEqual(an(SAYFA), { a: 3, b: 3, m: 0 });
  assert.ok(SAYFA < 10);
});

test('sahne dışarıdan kütüphane, yazı tipi ya da veri istemez', () => {
  for (const ad of ['../modules/yolculuk.js', '../anasayfa-yolculuk.js']) assert.doesNotMatch(readFileSync(new URL(ad, import.meta.url), 'utf8'), /https?:|fetch\(/);
});
