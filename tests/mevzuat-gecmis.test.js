import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { bolumler } from '../modules/mevzuat-kutuphane.js';
import { GECMISI_OLAN, guncelMi, gunGecerli, metinBul, tarihSonucu } from '../modules/mevzuat-gecmis.js';

const kok = new URL('../data/mevzuat-gecmis/', import.meta.url);
const oku = b => JSON.parse(readFileSync(new URL(b + '.json', kok), 'utf8'));
const GK = oku('1.5.4458').maddeler, GY = oku('7.5.13472').maddeler;

test('geçmiş verisi: tarihler sıralı, her metnin Resmî Gazete kaynağı var', () => {
  assert.deepEqual(readdirSync(kok).sort(), GECMISI_OLAN.map(b => b + '.json').sort());
  for (const b of GECMISI_OLAN) {
    const v = oku(b); assert.equal(v.belge, b);
    // 'dipnot': Resmî Gazete'de yayımlanmayan mahkeme kararı, resmî birleştirilmiş metnin dipnotundan alınır; metne kaynak olamaz.
    for (const [ad, k] of Object.entries(v.kaynaklar)) { assert.equal(new URL(k.url).hostname, ad === 'dipnot' ? 'www.mevzuat.gov.tr' : 'www.resmigazete.gov.tr'); assert.ok(ad === 'dipnot' || gunGecerli(k.rg)); }
    for (const [m, L] of Object.entries(v.maddeler)) {
      assert.ok(L.length > 1 || v.olaylar[m], m);
      L.forEach((s, i) => {
        assert.ok(gunGecerli(s.bas) && s.ozet && s.kaynak.length, `${m} ${s.bas}`);
        if (i) { assert.ok(L[i - 1].bas < s.bas, m); assert.notDeepEqual([L[i - 1].t, L[i - 1].b], [s.t, s.b], m); }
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

test('Gümrük Yönetmeliği: her maddenin son kaydı bugünkü resmî metinle aynı', () => {
  const m = JSON.parse(readFileSync(new URL('../data/mevzuat/metin/7.5.13472.json', import.meta.url))), B = bolumler(m);
  const ayrisan = Object.keys(GY).filter(n => { const i = m.findIndex(x => x.n === n); return !guncelMi(GY[n], i < 0 ? '' : B.metin[i]); });
  // Günlük güncelleme yeni bir değişiklik getirirse madde ekranda “Doğrulanmadı” olur; test yalnız toplu bozulmayı yakalar.
  assert.ok(ayrisan.length < 40, ayrisan.join(', '));
  // Resmî metnin artık göstermediği madde yalnız geçmişte bulunur ve son kaydı boştur.
  const yok = Object.keys(GY).filter(n => !m.some(x => x.n === n));
  assert.ok(yok.includes('4') && yok.includes('285')); for (const n of yok) assert.equal(GY[n].at(-1).t, null, n);
});

test('Gümrük Yönetmeliği: yayımından sonra yürürlüğe giren değişiklik kendi gününde başlar', () => {
  assert.match(metinBul(GY['65'], '2011-12-31').t, /68 inci maddede/); assert.match(metinBul(GY['65'], '2012-01-01').t, /67 nci maddede/);   // RG 02.11.2011, yürürlük 01.01.2012
  assert.equal(metinBul(GY['212'], '2017-07-31').b, 'Rejim kapsamı');
  assert.notEqual(metinBul(GY['528'], '2014-12-16').t, null); assert.equal(metinBul(GY['528'], '2014-12-17').t, null);   // yayımı izleyen 15. gün
  assert.match(metinBul(GY['207'], '2014-12-02').t, /89\.08 tarife pozisyonunda/); assert.doesNotMatch(metinBul(GY['207'], '2014-12-01').t, /89\.08/);
  assert.match(metinBul(GY['519'], '2025-01-15').t, /^\(1\) Antrepo açma ve işletme izni, kamu kurum/);
  assert.equal(metinBul(GY['5'], '2013-01-10').t, null); assert.notEqual(metinBul(GY['5'], '2013-01-09').t, null);
});

test('Gümrük Yönetmeliği: mahkeme kararları yazılı; günü bilinmeyen kararın günü uydurulmaz', () => {
  const v = oku('7.5.13472');
  for (const [m, L] of Object.entries(v.olaylar)) for (const o of L) assert.ok(GY[m] && (o.gun === null || gunGecerli(o.gun)) && /^Danıştay/.test(o.ozet), m);
  assert.deepEqual(Object.entries(v.olaylar).filter(([, L]) => L.some(o => !o.gun)).map(([m]) => m), ['78', '493', '559', 'Geçici 1', 'Geçici 5']);
  assert.deepEqual(v.olaylar['Geçici 1'].map(o => o.gun), ['2010-05-26', '2011-05-24', null]);
  assert.equal(v.olaylar['94'][0].gun, '2026-04-30');
});

test('Gümrük Yönetmeliği: iki resmî kaynağın ayrıldığı yer kesin yazılmaz; tarihsel hüküm Resmî Gazete’ye uyar', () => {
  assert.match(GY['64'].at(-1).t, /bilgilerinin 67 nci maddede/); assert.match(GY['64'].at(-1).fark[2], /68 nci/);
  const k = metinBul(GY['332'], '2014-01-01'); assert.ok(k.uyari && k.t.indexOf('Ancak, aynı sevkiyata') < k.t.indexOf('\n(3)'));
  for (const m of ['574', '575', '576', '577', '578']) { const s = metinBul(GY[m], '2018-01-15'); assert.equal(s.uyari.bit, '2019-01-14', m); assert.deepEqual(s.uyari.kaynak, [['20161007', '40'], ['20190103', '12']]); }
  // Bilinen fark dışında metin değişirse yine “eksik” sayılır.
  assert.equal(guncelMi([{ t: 'Süre 67 gün.', fark: ['67', '68', ''] }], 'Süre 68 gün.'), true); assert.equal(guncelMi([{ t: 'Süre 67 gün.', fark: ['67', '68', ''] }], 'Süre 69 gün.'), false);
});

test('Gümrük Yönetmeliği m.207: gemi istisnası yalnız ikinci fıkrada', () => {
  for (const g of ['2014-12-02', '2015-07-30', '2016-10-07', '2023-05-03']) assert.equal(metinBul(GY['207'], g).t.match(/89\.08/g).length, 1, g);
  assert.match(metinBul(GY['207'], '2014-12-02').t, /6183 sayılı Kanunun 56 ncı maddesi çerçevesinde işlem yapılır\.$/);
});

test('dipnot numarası, mahkeme notu ve yapışan başlık karşılaştırmayı bozmaz; hükmün değişmesi bozar', () => {
  const L = [{ t: 'eski' }, { t: '(1) Süre on gündür.\n(2) Eşya teslim edilir.' }];
  assert.equal(guncelMi(L, '(1) (Değişik:RG-1/2/2020-31000)(12) Süre on gündür.(…)\n(2)(8) (Danıştay Onuncu Dairesinin 1/1/2021 tarihli ve E.:2020/1; K.:2021/1 sayılı kararı ile iptal fıkra; Eşya teslim edilir.)\n(Değişik madde başlığı:RG-31/3/2010-27538) Sonraki madde'), true);
  assert.equal(guncelMi(L, '(1) Süre on gündür.\n(2) Eşya teslim edilmez.'), false);
});

test('karşılaştırıcı fıkra ve bent numarasını, Ek atfını ve sayıyı dipnot sanmaz', () => {
  const resmi = b => { const m = JSON.parse(readFileSync(new URL(`../data/mevzuat/metin/${b}.json`, import.meta.url))), B = bolumler(m); return n => B.metin[m.findIndex(x => x.n === n)]; };
  const ayni = (L, m, a, b) => { assert.ok(m.includes(a), a); return guncelMi(L, m.replace(a, b)); };
  const y = resmi('7.5.13472'), k = resmi('1.5.4458');
  assert.equal(guncelMi(GY['64'], y('64')), true); assert.equal(ayni(GY['64'], y('64'), '\n(2) ', '\n(3) '), false);
  assert.equal(guncelMi([{ t: 'Kalem listesi (Ek-35) verilir.' }], 'Kalem listesi (Ek-36) verilir.'), false);
  assert.equal(guncelMi([{ t: '1. Liste (Ek-35).\n2. (2) numaralı bent.' }], '1. Liste (Ek-35).\n2. (3) numaralı bent.'), false);
  assert.equal(guncelMi(GK['234'], k('234')), true); assert.equal(ayni(GK['234'], k('234'), '\n2. ', '\n3. '), false);
  // Yönetmelik: son metindeki her fıkra numarası tek tek değiştirilince ayrışma görülür.
  for (const n of Object.keys(GY)) { const { t, fark } = GY[n].at(-1); if (!t || fark) continue; const m = y(n);
    for (const x of t.matchAll(/^\((\d+)\)/gm)) assert.equal(guncelMi([{ t: t.slice(0, x.index) + `(${+x[1] + 1})` + t.slice(x.index + x[0].length) }], m), false, `${n}/${x[1]}`); }
});
