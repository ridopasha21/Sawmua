import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { GECIKME_KONTROL, GECIKME_ORANLARI } from '../data/gecikme-zammi.js';
import { ayEkle, gecikmeHesapla, gecikmeOrani } from '../modules/gecikme.js';

const hesap = (tutar, baslangic, kesinlesme, vade, odeme) => gecikmeHesapla({ tutar, baslangic, kesinlesme, vade, odeme });

test('Gümrük Genel Tebliği (Tahsilat İşlemleri) Ek-10 örneği kuruşu kuruşuna çıkar', () => {
  const s = hesap('10000', '2007-01-31', '2007-07-31', '2007-07-31', '2007-10-05');
  assert.equal(s.faiz.gun, 181); assert.equal(s.faiz.toplam, 150833n);
  assert.deepEqual([s.zam.ay, s.zam.gun], [2, 5]); assert.deepEqual(s.zam.satirlar.map(x => x.tutar), [50000n, 4167n]);
  assert.equal(s.zam.toplam, 54167n); assert.equal(s.toplam, 1205000n);
});

test('Ay hesabı Tahsilat Genel Tebliği Seri A Sıra No 1 örnekleriyle uyuşur', () => {
  const zam = (vade, odeme) => { const { ay, gun } = hesap('5000', '', '', vade, odeme).zam; return [ay, gun]; };
  assert.deepEqual(zam('2006-12-26', '2007-01-08'), [0, 13]);   // Örnek 3
  assert.deepEqual(zam('2006-11-30', '2007-01-15'), [1, 15]);   // Örnek 4
  assert.deepEqual(zam('2007-01-30', '2007-03-02'), [1, 2]);    // Örnek 5
  assert.deepEqual(zam('2006-12-31', '2007-01-30'), [1, 0]);    // Örnek 6: 30 günlük kesir tam ay
  assert.deepEqual(zam('2007-04-30', '2007-05-31'), [1, 0]);    // Örnek 7/a
  assert.deepEqual(zam('2007-04-30', '2007-05-30'), [1, 0]);    // Örnek 7/b
  assert.deepEqual(zam('2007-03-31', '2007-05-02'), [1, 2]);    // 30 Nisan tatil olsa da
  assert.equal(ayEkle('2027-12-31', 2), '2028-02-29');
});

test('Oran değişince: başlamış ay eski oranla, ay kesri gün gün yeni oranla (Seri A Sıra No 1, Örnek 9 ve 10’un kuralı)', () => {
  const s = hesap('100000', '', '', '2026-10-15', '2026-12-26').zam;
  assert.deepEqual(s.satirlar.map(x => [x.tur, x.oran.oran, x.ay ?? x.gun, x.tutar]), [['ay', '3.7', 2, 740000n], ['gun', '3.2', 11, 117333n]]);
  const k = hesap('100000', '', '', '2026-11-20', '2026-12-02').zam;
  assert.deepEqual(k.satirlar.map(x => [x.oran.oran, x.bas, x.son, x.gun, x.tutar]), [['3.7', '2026-11-21', '2026-11-26', 6, 74000n], ['3.2', '2026-11-27', '2026-12-02', 6, 64000n]]);
});

test('Faizde her güne kendi oranı uygulanır ve bu ekranda söylenir', () => {
  const s = gecikmeHesapla({ tutar: '100000', baslangic: '2026-11-20', odeme: '2026-12-02', erken: true });
  assert.equal(s.faiz.gun, 12); assert.equal(s.faiz.toplam, 138000n); assert.equal(s.zam, null);
  assert.match(s.notlar.join(' '), /oran değişti/); assert.equal(s.onHesap, true);
  assert.equal(hesap('100000', '2026-12-01', '2026-12-31', '', '2026-12-11').faiz.gun, 10, 'kesinleşmeden önce ödeme');
});

test('Asgari zam 1 TL; vadesinde ödemede zam yok', () => {
  assert.equal(hesap('10', '', '', '2006-12-25', '2007-02-25').zam.toplam, 100n);   // Örnek 8
  assert.equal(hesap('10000', '', '', '2026-12-20', '2026-12-20').zam.toplam, 0n);
});

test('Eksik ya da tutarsız bilgide toplam verilmez, sıfır yazılmaz', () => {
  for (const g of [{}, { tutar: '100', odeme: '2026-12-01' }, { tutar: '0', odeme: '2026-12-01', vade: '2026-11-01' }, { tutar: '100', baslangic: '2005-01-01', odeme: '2026-12-01' },
    { tutar: '100', baslangic: '2026-01-01', kesinlesme: '2026-02-01', odeme: '2026-12-01' }, { tutar: '100', baslangic: '2026-01-01', vade: '2026-02-01', odeme: '2026-12-01' },
    { tutar: '100', baslangic: '2026-12-02', odeme: '2026-12-01' }, { tutar: '100', vade: '2026-02-30', odeme: '2026-12-01' }]) {
    const s = gecikmeHesapla(g); assert.equal(s.tamam, false); assert.equal(s.toplam, null); assert.ok(s.eksik.length);
  }
  assert.match(hesap('100', '', '', '2026-12-01', '2027-02-01').notlar.join(' '), /yeni karar çıkmadığı varsayıldı/);
  assert.equal(hesap('100', '', '', '2026-12-01', '2027-02-01').onHesap, true); assert.equal(hesap('100', '', '', '2026-12-01', '2026-12-20').onHesap, false);
});

test('Çakışan günlerde ve doğrulanmamış erken ödemede toplam verilmez', () => {
  const c = hesap('100000', '2026-12-01', '2026-12-10', '2026-12-05', '2026-12-15');
  assert.equal(c.toplam, null); assert.match(c.eksik.join(' '), /hem faize hem zamma/);
  const e = { tutar: '100000', baslangic: '2026-12-01', odeme: '2026-12-15' };
  assert.equal(gecikmeHesapla(e).toplam, null); assert.equal(gecikmeHesapla({ ...e, erken: true }).tamam, true);
  assert.equal(gecikmeHesapla({ ...e, erken: true, kesinlesme: '2026-12-10' }).toplam, null); assert.equal(gecikmeHesapla({ ...e, erken: true, vade: '2026-12-10' }).toplam, null);
  assert.equal(hesap('100000', '2026-12-01', '2026-12-10', '2026-12-20', '2026-12-15').zam.toplam, 0n);
  assert.equal(gecikmeHesapla({ tutar: '100', vade: '2026-12-01', odeme: '2026-12-20', erken: true }).toplam, null);
  // Bütün tarih birleşimleri: erken ödemede sonuç yalnız faizle verilir; hiçbir gün iki kez sayılmaz.
  const gunler = ['', '2026-12-01', '2026-12-05', '2026-12-10', '2026-12-15', '2026-12-20'];
  for (const erken of [false, true]) for (const baslangic of gunler) for (const kesinlesme of gunler) for (const vade of gunler) for (const odeme of gunler.slice(1)) {
    const g = { tutar: '100', baslangic, kesinlesme, vade, odeme, erken }, s = gecikmeHesapla(g), ad = JSON.stringify(g);
    if (!s.tamam) { assert.equal(s.toplam, null, ad); continue; }
    if (erken) assert.ok(s.faiz && !s.zam?.satirlar.length, ad);
    if (s.faiz && s.zam?.satirlar.length) assert.ok(s.faiz.satirlar.every(x => x.son < s.zam.satirlar[0].bas), ad);
    if (!s.faiz) assert.match(s.notlar.join(' '), /faiz hesaplanmadı/, ad);
  }
});

test('Oran listesi sıralı, kaynaklı ve mevzuat kitaplığındaki karar adlarıyla aynı', () => {
  assert.equal(gecikmeOrani('2006-04-20'), null); assert.equal(gecikmeOrani('2026-11-26').oran, '3.7'); assert.equal(gecikmeOrani('2026-11-27').oran, '3.2');
  GECIKME_ORANLARI.forEach((o, i) => { assert.match(o.url, /^https:\/\/www\.resmigazete\.gov\.tr\//); if (i) assert.ok(o.bas > GECIKME_ORANLARI[i - 1].bas); assert.ok(o.bas <= GECIKME_KONTROL); });
  const metin = readFileSync(new URL('../data/mevzuat/dizin.json', import.meta.url), 'utf8');
  for (const o of GECIKME_ORANLARI.filter(x => x.bas >= '2019-10-01')) {
    const no = o.karar.split(' ')[0], i = metin.indexOf(`"i":"20.5.${no}"`), kayit = metin.slice(i, i + 500);
    assert.ok(i > 0, no); assert.match(kayit, new RegExp('Üzere % ?' + o.oran.replace('.', ',') + ' Olarak'), no); assert.ok(kayit.includes(o.rg), no);
  }
});
