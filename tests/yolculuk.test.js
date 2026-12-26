import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { KUTU_BOY, KUTU_YUK, TASITLAR, TANE, YER, YILDIZ, sekil, tohumlar, yerTanecikleri, kare, an, SAYFA, SON } from '../modules/yolculuk.js';
import { gecisTuru } from '../modules/gecis.js';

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

test('bölüm geçişi: araştırma bölümlerinde röntgen, ötekilerde dünya; sayfa içi ve dış bağlantıda yok', () => {
  const site = 'https://ornek.test/site/', tur = (h, burasi = site) => gecisTuru(h, burasi, site);
  for (const h of ['./akademi/', './kemt/index.html', site + 'mevzuat/#m-1', './muayene-rehber/?mod=transit']) assert.equal(tur(h), 'dunya', h);
  for (const h of ['./kart/?gtip=8517', './sorf/', './avci/', './tarife-yil/']) assert.equal(tur(h), 'rontgen', h);
  for (const h of ['./', './index.html', '#nasil', '?x=1', './data/a.pdf', 'https://baska.test/akademi/', 'mailto:a@ornek.test']) assert.equal(tur(h), null, h);
  assert.equal(tur('../', site + 'akademi/'), 'dunya');
  assert.equal(tur('./?sekme=2', site + 'akademi/'), null);
});

test('röntgenle açılan bölümler depoda var', () => {
  const ad = readFileSync(new URL('../modules/gecis.js', import.meta.url), 'utf8').match(/ARASTIRMA = new Set\(\[(.*?)\]/)[1].match(/[a-z-]+/g);
  for (const a of ad) assert.ok(existsSync(new URL(`../${a}/index.html`, import.meta.url)), a);
});

test('animasyon tercihi kapatılınca yazılır, açılınca kaydı silinir', async () => {
  const depo = new Map(), sinif = new Set(); let azalt = false;
  Object.assign(globalThis, { localStorage: { getItem: k => depo.get(k) ?? null, setItem: (k, v) => depo.set(k, v), removeItem: k => depo.delete(k) }, matchMedia: () => ({ matches: azalt }), document: { documentElement: { classList: { toggle: (a, v) => v ? sinif.add(a) : sinif.delete(a) } } }, dispatchEvent: () => true });
  try {
    const A = await import('../modules/animasyon.js?tercih');
    assert.ok(A.animasyonAcik() && A.sahneOynar());
    A.animasyonYaz(false); assert.deepEqual([...depo], [['sawmua-animasyon', 'kapali']]); assert.ok(!A.animasyonAcik() && !A.sahneOynar() && sinif.has('animasyonsuz'));
    A.animasyonYaz(true); assert.equal(depo.size, 0); assert.ok(A.animasyonAcik() && !sinif.has('animasyonsuz'));
    azalt = true; assert.ok(!A.sahneOynar(), 'hareketi azalt açıkken kapalı başlar');
    A.animasyonYaz(true); assert.deepEqual([...depo], [['sawmua-animasyon', 'acik']]); assert.ok(A.sahneOynar(), 'ziyaretçi açarsa oynar');
  } finally { for (const k of ['localStorage', 'matchMedia', 'document', 'dispatchEvent']) delete globalThis[k]; }
});

test('her sayfa geçişe izni sayfanın başında verir (yoksa tarayıcı yeni sayfadaki yarısını atlayabilir)', () => {
  const kok = new URL('../', import.meta.url), sayfalar = ['', ...readdirSync(kok, { withFileTypes: true }).filter(d => d.isDirectory() && d.name !== 'kemt').map(d => d.name + '/')].map(d => new URL(d + 'index.html', kok)).filter(u => existsSync(u));
  const panelli = sayfalar.map(u => [u.pathname, readFileSync(u, 'utf8')]).filter(([, h]) => h.includes('panel.css') && !h.includes('Content-Security-Policy'));
  assert.ok(panelli.length > 20); for (const [ad, h] of panelli) assert.match(h.slice(0, h.indexOf('panel.css')), /<style>@view-transition\{navigation:auto\}<\/style>/, ad);
});

const sure = ad => Number(readFileSync(new URL('../modules/gecis.js', import.meta.url), 'utf8').match(new RegExp(`SURE = \\{.*?${ad}: (\\d+)`))[1]) / 1000;
test('bölüm geçişinde ticaret yolları Türkiye’den yayılır; bazılarında uçak gider, bazılarında gelir', async () => {
  const { UCUS, LIMAN, SON, HIZ, uzunluk } = await import('../modules/gecis-dunya.js'), u = Object.entries(UCUS);
  assert.equal(sure('dunya'), Math.round(SON * 1000) / 1000); assert.ok(sure('dunya') <= 2 && sure('rontgen') <= 2, 'geçiş uygun sürede: açılışla birlikte yaklaşık iki buçuk saniye');
  assert.ok(Object.keys(LIMAN).length > u.length, 'bazı yollar boş'); assert.ok(u.filter(([, [y]]) => y === 1).length >= 2, 'giden'); assert.ok(u.filter(([, [y]]) => y === -1).length >= 2, 'gelen'); assert.ok(u.some(([, [, t]]) => t < 0), 'sahne açıldığında yolda uçak var');
  assert.ok(Object.values(LIMAN).filter(p => uzunluk(p) > 90).length >= 5, 'uzun yollar dünyanın arkasına dolanır');
  const kalkis = u.map(([, [, t]]) => t).sort((a, b) => a - b), varis = u.map(([ad, [, t]]) => t + uzunluk(LIMAN[ad]) / HIZ).sort((a, b) => a - b);
  for (const l of [kalkis, varis]) l.forEach((t, i) => { if (i) assert.ok(t - l[i - 1] >= .35, 'uçaklar aynı anda kalkmaz, inmez: ' + l); });
  // Yolların Türkiye'den çıkış yönleri birbirinden ayrık: yan yana iki yol çift çizgi gibi görünmez
  const D = Math.PI / 180, yon = Object.values(LIMAN).map(([bo, en]) => { const d = (bo - 35) * D; return (Math.atan2(Math.sin(d) * Math.cos(en * D), Math.cos(39 * D) * Math.sin(en * D) - Math.sin(39 * D) * Math.cos(en * D) * Math.cos(d)) / D + 360) % 360; }).sort((a, b) => a - b);
  yon.forEach((y, i) => assert.ok((yon[(i + 1) % yon.length] - y + 360) % 360 > 7, String(y)));
});

test('röntgen geçişinde kapı konteynerin önünden çekicinin arkasına geçer; yük konteynerin içinde', async () => {
  const { aglar, an: rontgenAni, kapiYeri } = await import('../modules/gecis-rontgen.js'), T = TASITLAR[0], [cekici, yuk] = aglar();
  const [ox, , ] = T.kutu, on = (ox + KUTU_BOY / 2) * T.olcek; assert.ok(kapiYeri(0) > on && kapiYeri(0) < T.cer[1] * T.olcek, 'kapı kabini geçmiş, konteynere girmemiş'); assert.ok(kapiYeri(sure('rontgen')) < T.cer[0] * T.olcek);
  assert.equal(cekici.ag.byteLength, (cekici.govde + cekici.kutu) * 24);
  const F = new Float32Array(yuk.ag); for (let i = 0; i < yuk.govde; i++) { const x = F[i * 6] / T.olcek - T.kutu[0], y = F[i * 6 + 1] / T.olcek - T.kutu[1]; assert.ok(Math.abs(x) < KUTU_BOY / 2 && y > 0 && y < KUTU_YUK); }
  const { k, l } = rontgenAni(1, 390, 844); assert.ok(k.uG.every(Number.isFinite)); assert.deepEqual([...new Set(l.map(p => p[4]))].sort(), [0, 1, 2]);
});
