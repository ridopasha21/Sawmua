import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { bolumler } from '../modules/mevzuat-kutuphane.js';
import { GECMISI_OLAN, guncelMi, gunGecerli, metinBul, tarihSonucu } from '../modules/mevzuat-gecmis.js';

const kok = new URL('../data/mevzuat-gecmis/', import.meta.url);
const oku = b => JSON.parse(readFileSync(new URL(b + '.json', kok), 'utf8'));
const GK = oku('1.5.4458').maddeler;

test('geçmiş verisi: tarihler sıralı, her metnin Resmî Gazete kaynağı var', () => {
  assert.deepEqual(readdirSync(kok).sort(), GECMISI_OLAN.map(b => b + '.json').sort());
  for (const b of GECMISI_OLAN) {
    const v = oku(b); assert.equal(v.belge, b);
    for (const k of Object.values(v.kaynaklar)) { assert.equal(new URL(k.url).hostname, 'www.resmigazete.gov.tr'); assert.ok(gunGecerli(k.rg)); }
    for (const [m, L] of Object.entries(v.maddeler)) {
      assert.ok(L.length > 1, m);
      L.forEach((s, i) => {
        assert.ok(gunGecerli(s.bas) && s.ozet && s.kaynak.length, `${m} ${s.bas}`);
        if (i) { assert.ok(L[i - 1].bas < s.bas, m); assert.notEqual(L[i - 1].t, s.t, m); }
        for (const [k] of s.kaynak) assert.ok(v.kaynaklar[k]?.rg <= s.bas, `${m} ${k}`);
      });
    }
  }
});

test('işlem tarihindeki metin bulunur; değişikliğin yürürlük günü yeni metne aittir', () => {
  assert.match(metinBul(GK['234'], '2012-05-10').t, /yüzde onbeş nisbetinde/);
  assert.match(metinBul(GK['234'], '2019-11-06').t, /yüzde onbeş nisbetinde/);
  assert.match(metinBul(GK['234'], '2019-11-07').t, /yüzde on nisbetinde/);
  const f = metinBul(GK['216'], '2024-01-15');
  assert.match(f.t, /kanuni faiz oranında/); assert.equal(f.bas, '2023-04-10'); assert.equal(f.bit, '2026-09-29'); assert.equal(f.son, false);
  assert.match(metinBul(GK['216'], '2020-01-15').t, /tecil faizi oranında/);
});

test('kaldırılmış dönemde metin yok; ilk kayıttan önce ve bozuk tarihte sonuç uydurulmaz', () => {
  const k = metinBul(GK['244'], '2010-06-01'); assert.equal(k.t, null); assert.equal(k.bit, '2011-08-30');
  assert.equal(metinBul(GK['244'], '2000-02-04'), null);
  for (const g of ['', '2013-02-30', '12.05.2013', undefined]) assert.equal(metinBul(GK['244'], g), null);
});

test('kitaplıktaki metin sonradan değişirse geçmişin eksik kaldığı anlaşılır', () => {
  const L = [{ t: 'eski' }, { t: '1. Süre on gündür.' }];
  assert.equal(guncelMi(L, '(Değişik: 1/1/2020-1/1 md.)\n1. Süre on gündür.[12]'), true);
  assert.equal(guncelMi(L, '1.Süre on gündür.12\n(…)\na)'), true);
  assert.equal(guncelMi([{ t: 'eski' }, { t: null }], '(Mülga: 18/6/2009-5911/68 md.)'), true);
  assert.equal(guncelMi(L, '1. Süre onbeş gündür.'), false);
});

test('sonradan eklenen madde eklenmeden önce yok görünür; değişikliğin kendisi ve numarası doğru güne bağlanır', () => {
  assert.equal(metinBul(GK['5/A'], '2009-10-06').t, null);
  assert.match(metinBul(GK['5/A'], '2009-10-07').t, /[Yy]etkilendirilmiş yükümlü/);
  assert.match(metinBul(GK['237'], '2019-02-27').t, /% 4’ü/); assert.match(metinBul(GK['237'], '2019-02-28').t, /%6[’']yı/);
  assert.match(metinBul(GK['198'], '2009-10-06').t, /on gün/); assert.match(metinBul(GK['198'], '2009-10-07').t, /onbeş gün/);
  assert.match(metinBul(GK['55'], '2018-07-08').t, /Bakanlar Kurulu/); assert.doesNotMatch(metinBul(GK['55'], '2018-07-09').t, /Bakanlar Kurulu/);
  assert.match(metinBul(GK['235'], '2016-05-01').t, /gümrüklenmiş değerinin/);
});

test('metni değiştirmeyen iptal kararı ayrı olaydır: günü, kaynağı ve maddesi kayıtlı', () => {
  const v = oku('1.5.4458');
  assert.deepEqual(Object.entries(v.olaylar).map(([m, L]) => [m, L.map(o => o.gun)]), [['221', ['2014-07-10']], ['222', ['2013-10-10']]]);
  for (const [m, L] of Object.entries(v.olaylar)) for (const o of L) { assert.ok(GK[m] && gunGecerli(o.gun) && o.ozet); for (const [k] of o.kaynak) assert.ok(v.kaynaklar[k]?.rg <= o.gun, m); }
});

test('bölüm başlığı ve dipnot son dönemi “Doğrulanmadı” yapmaz; mülga madde “yürürlükte değildi” kalır', () => {
  // Sayfa, maddenin sonunda kalan kısım ve bölüm başlığını `bolumler` ile ayırıp karşılaştırır.
  const m = JSON.parse(readFileSync(new URL('../data/mevzuat/metin/1.5.4458.json', import.meta.url))), B = bolumler(m);
  const kod = (n, gun) => tarihSonucu(GK[n], gun, { bugun: '2026-12-27', guncel: guncelMi(GK[n], B.metin[m.findIndex(x => x.n === n)]) }).kod;
  assert.deepEqual([kod('238', '2025-01-15'), kod('241', '2026-06-03'), kod('222', '2020-01-01'), kod('245', '2010-01-01')], ['bugunku', 'bugunku', 'yok', 'yok']);
});

test('gelecek tarih bugünkü metne bağlanmaz; doğrulanmamış son döneme kesin yürürlük yazılmaz', () => {
  const kod = (gun, guncel = true) => tarihSonucu(GK['234'], gun, { bugun: '2026-12-26', guncel }).kod;
  assert.equal(kod('2026-12-26'), 'bugunku'); assert.equal(kod('2026-12-27'), 'gelecek');
  assert.equal(kod('2026-12-26', false), 'dogrulanmadi'); assert.equal(kod('2019-11-07', false), 'dogrulanmadi');
  assert.equal(kod('2019-11-06', false), 'eski');   // işlenmiş dönemler etkilenmez
  assert.equal(kod('2000-02-04'), 'once'); assert.equal(kod(''), 'bos');
  assert.equal(tarihSonucu(GK['244'], '2010-06-01', { bugun: '2026-12-26', guncel: true }).kod, 'yok');
});
