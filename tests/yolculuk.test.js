import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { TASITLAR, TANE, YER, YILDIZ, sekil, tohumlar, yerTanecikleri, kare, an, SAYFA, SON } from '../modules/yolculuk.js';
import { bolumMu } from '../modules/gecis.js';

const SEKIL = TASITLAR.map((_, i) => sekil(i));

test('dört taşıtın tanecik sayısı aynı, sayıları geçerli ve yerin üstünde', () => {
  assert.equal(tohumlar().length, TANE * 4); assert.equal(yerTanecikleri().length, (YER + YILDIZ) * 4);
  TASITLAR.forEach((t, i) => {
    const { d } = SEKIL[i];
    assert.equal(d.length, TANE * 8, t.ad); assert.ok(d.every(Number.isFinite), t.ad);
    for (let j = 0; j < TANE; j++) assert.ok(d[j * 8 + 1] > -.15, `${t.ad}: yerin altında tanecik`);
  });
  assert.deepEqual(SEKIL[0], sekil(0), 'her açılışta aynı çizim');
});

test('gövdeler gerçek ölçüde: 40 ayaklık kutu, TIR, konteyner gemisi, geniş gövdeli uçak', () => {
  const uclar = (ag, bas, adet) => {
    const f = new Float32Array(ag), u = [[9e9, -9e9], [9e9, -9e9], [9e9, -9e9]];
    for (let v = bas; v < bas + adet; v++) for (let e = 0; e < 3; e++) { const x = f[v * 6 + e]; assert.ok(Number.isFinite(x)); u[e][0] = Math.min(u[e][0], x); u[e][1] = Math.max(u[e][1], x); }
    return u;
  };
  TASITLAR.forEach((t, i) => {
    const { ag, govde, kutu } = SEKIL[i];
    assert.equal(ag.byteLength, (govde + kutu) * 24, t.ad); assert.equal(govde % 3 + kutu % 3, 0);
    const [x, y, z] = uclar(ag, govde, kutu).map(([a, b]) => (b - a) / t.olcek);
    assert.ok(Math.abs(x - 12.2) < .3 && Math.abs(y - 2.9) < .3 && Math.abs(z - 2.44) < .3, `${t.ad} kutusu: ${x} ${y} ${z}`);
  });
  const boy = i => { const [x] = uclar(SEKIL[i].ag, 0, SEKIL[i].govde); return (x[1] - x[0]) / TASITLAR[i].olcek; };
  assert.ok(boy(0) > 14 && boy(0) < 17, 'TIR ' + boy(0)); assert.ok(boy(1) > 90 && boy(1) < 110, 'gemi ' + boy(1)); assert.ok(boy(2) > 58 && boy(2) < 68, 'uçak ' + boy(2));
});

test('her taşıt telefonda da masaüstünde de kadraja sığar', () => {
  for (const [en, boy] of [[390, 664], [390, 844], [844, 390], [768, 1024], [1440, 800]])
    TASITLAR.forEach((t, a) => {
      const { uG } = kare({ a, b: a, en, boy }), [x, y, z] = t.kutu;
      for (const sx of [-6, 6]) for (const sy of [0, 2.9]) {
        const p = [(x + sx) * t.olcek, (y + sy) * t.olcek + t.y, z * t.olcek, 1], c = [0, 1, 3].map(r => p.reduce((s, v, j) => s + v * uG[j * 4 + r], 0));
        assert.ok(Math.abs(c[0] / c[2]) < 1 && Math.abs(c[1] / c[2]) < 1, `${t.ad} ${en}x${boy}: ${c[0] / c[2]} ${c[1] / c[2]}`);
      }
    });
});

test('açılış sırayla çekici, gemi, uçak ve treni gösterir, on beş saniyede sayfaya döner', () => {
  const sira = [];
  for (let t = 0; t <= SAYFA + 5; t += .02) { const { a, b, m } = an(t); assert.ok(m >= 0 && m <= 1 && b - a <= 1); if (a === b && t > 1.5 && sira.at(-1) !== a) sira.push(a); }
  assert.deepEqual(sira, [0, 1, 2, 3]);
  assert.deepEqual(an(SAYFA), { a: 3, b: 3, m: 0 });
  assert.ok(SAYFA + SON < 15);
});

test('sahne dışarıdan kütüphane, yazı tipi ya da veri istemez', () => {
  for (const ad of ['../modules/yolculuk.js', '../modules/yolculuk-isci.js', '../anasayfa-yolculuk.js']) assert.doesNotMatch(readFileSync(new URL(ad, import.meta.url), 'utf8'), /https?:|fetch\(/);
});

test('uçaklı geçiş yalnız sitenin başka bir bölümüne giderken oynar', () => {
  const site = 'https://ornek.test/site/', ev = (h, burasi = site) => bolumMu(h, burasi, site);
  for (const h of ['./akademi/', './kart/?gtip=8517', './kemt/index.html', site + 'mevzuat/#m-1']) assert.ok(ev(h), h);
  for (const h of ['./', './index.html', '#nasil', '?x=1', './data/a.pdf', 'https://baska.test/akademi/', 'mailto:a@ornek.test']) assert.ok(!ev(h), h);
  assert.ok(!ev('../', site + 'akademi/'), 'ana sayfanın kendi açılışı var');
  assert.ok(!ev('./?sekme=2', site + 'akademi/'));
});
