import test from 'node:test';
import assert from 'node:assert/strict';
import { dilimBul, eskiKod, neZaman, ozelListeBul, ozelListeHesapla, sonucAdi, sorular, tarifeMetni } from '../modules/otv-ozel-listeler.js';
import { TASIT_DILIM } from '../data/otv-ozel-listeler.js';
import { decimal, fixed } from '../modules/decimal.js';

const T = '2026-12-28';
const hesap = (kod, c) => ozelListeHesapla(ozelListeBul(kod, T), c);
const tutar = (kod, c) => fixed(hesap(kod, c).toplam);
const binek = { tur: 'binek', sinif: 'diger' };

test('akaryakıt: litre, kg ve standart metreküp; yeni kod eski satıra bağlanır', () => {
  assert.equal(tutar('271019440011', { miktar: '1000' }), '16016.60');
  assert.equal(tutar('271019670041', { miktar: '1000' }), '1514.30');
  assert.equal(tutar('271121000000', { satir: '1', miktar: '1000' }), '146.80');
  assert.equal(tutar('271119000011', { miktar: '10' }), '113.83');
  assert.equal(tutar('271019210019'), '0.00');
  assert.match(eskiKod(ozelListeBul('271019440011', T)), /2710\.19\.43\.00\.11/);
  assert.equal(eskiKod(ozelListeBul('271012450011', T)), '');
  assert.match(neZaman(ozelListeBul('271012450011', T)), /gümrükte ödenmez.*teminat/);
  assert.throws(() => hesap('271012450011', {}), /miktar/);
  assert.throws(() => hesap('271020900000', { miktar: '1' }), /seçim yap/);
});
test('karşılığı kesin olmayan ya da listede olmayan kodda hesap yok, sebep var', () => {
  assert.match(ozelListeBul('271019440012', T).yok, /^Doğrulanmadı/);
  assert.match(ozelListeBul('271390100000', T).yok, /satır yok/);
  assert.match(ozelListeBul('870380100021', T).yok, /^Doğrulanmadı/);
  assert.match(ozelListeBul('870321109011', T).yok, /uygulanmaz/);
  assert.equal(ozelListeBul('851762000000', T), null);
});
test('dönem dışında hiçbir tutar verilmez; akaryakıt 30.06.2027’de biter', () => {
  for (const k of ['271012450011', '270750000012', '271019440012']) assert.ok(ozelListeBul(k, '2027-07-01').yok, k);
  for (const k of ['271012450011', '870323191111']) assert.ok(!ozelListeBul(k, '2027-01-01').yok, k);
  assert.ok(ozelListeBul('870323191111', '2028-01-01').yok);
  assert.ok(ozelListeBul('851713000019', '2028-01-01').yok);
  assert.ok(ozelListeBul('271012450011', '2026-12-15').yok);
  assert.ok(ozelListeBul('870323191100', '2026-07-30').yok);
  assert.ok(ozelListeBul('851713000019', '2025-12-31').yok);
});
test('taşıt: matrah dilimi sınırı dahildir', () => {
  const m = v => dilimBul(TASIT_DILIM.cc1400, decimal(v))[1];
  assert.deepEqual(['650000', '650000.01', '900000', '1100000', '1100001'].map(m), ['70', '75', '75', '80', '90']);
  assert.equal(tutar('870323191100', { ...binek, cc: '1598', matrah: '850000' }), '637500.00');
  assert.equal(hesap('870323191200', { ...binek, cc: '1998', matrah: '1650001' }).oran, '170');
  assert.equal(hesap('870324101000', { ...binek, cc: '3500', matrah: '1' }).oran, '220');
  assert.throws(() => hesap('870323191100', { ...binek, cc: '1998', matrah: '1' }), /silindir hacmi aralığı/);
});
test('taşıt: asgari maktu, L sınıfı ve kapsam dışı sınıf', () => {
  const ev = { ...binek, kw: '100', matrah: '100000' };
  assert.equal(tutar('870380100029', ev), '100000.00');
  assert.equal(tutar('870380100029', { ...ev, sinif: 'L' }), '30000.00');
  assert.equal(tutar('870380100029', { ...ev, sinif: 'yok' }), '25000.00');
  assert.throws(() => hesap('870380100029', { ...ev, sinif: undefined }), /seçim yap/);
});
test('taşıt 2027: asgari maktu 127.800 / L 38.300; hafif hibrit kodlarında motor gücü ve silindir aralığı', () => {
  const y = (kod, c) => ozelListeHesapla(ozelListeBul(kod, '2027-01-01'), { ...binek, ...c });
  const ev = { kw: '100', matrah: '100000' };
  assert.equal(fixed(y('870380100029', ev).toplam), '127800.00');
  assert.equal(fixed(y('870380100029', { ...ev, sinif: 'L' }).toplam), '38300.00');
  assert.equal(fixed(y('870380100029', { ...ev, matrah: '1000000' }).toplam), '250000.00');
  for (const k of ['870321101011', '870322101011', '870323191111', '870323191211', '870323191311', '870324101011'])
    assert.ok(sorular(ozelListeBul(k, '2027-01-01'), { tur: 'binek' }).some(s => s.key === 'kw'), k);
  assert.ok(!sorular(ozelListeBul('870323191119', '2027-01-01'), { tur: 'binek' }).some(s => s.key === 'kw'));
  assert.equal(y('870323191111', { cc: '1598', kw: '12', matrah: '850000' }).oran, '75');
  assert.equal(y('870323191211', { cc: '1798', kw: '51', matrah: '1250000' }).oran, '70');
  for (const k of ['870323191111', '870323191119']) assert.throws(() => y(k, { cc: '1998', kw: '12', matrah: '1' }), /silindir hacmi aralığı/, k);
  assert.equal(fixed(ozelListeHesapla(ozelListeBul('271012450011', '2027-01-04'), { miktar: '1000' }).toplam), '16277.70');
});
test('taşıt: elektrikli ve hibrit satırları', () => {
  const ev = (kw, matrah) => hesap('870380100029', { ...binek, kw, matrah }).oran;
  assert.deepEqual([ev('160', '1650000'), ev('160', '1650001'), ev('161', '1650000'), ev('161', '1650001')], ['25', '55', '65', '75']);
  const h = c => hesap('870340100000', { ...binek, ...c }).oran;
  assert.deepEqual([h({ cc: '1798', kw: '70', matrah: '1250000' }), h({ cc: '1798', kw: '70', matrah: '1250001' }), h({ cc: '1798', kw: '50', matrah: '1250000' }), h({ cc: '2487', kw: '134', matrah: '1700000' }), h({ cc: '2487', kw: '100', matrah: '1' })], ['70', '80', '150', '170', '220']);
  const p = c => hesap('870360100000', { ...binek, menzil: 'evet', ...c }).oran;
  assert.deepEqual([p({ cc: '1498', kw: '90', matrah: '1350000' }), p({ cc: '1498', kw: '90', matrah: '1350001' }), p({ cc: '1498', kw: '90', matrah: '1350000', menzil: 'hayir' })], ['45', '75', '90']);
  assert.equal(p({ cc: '1798', kw: '40', matrah: '1300000' }), '85');
  assert.throws(() => p({ cc: '1798', kw: '80', matrah: '1300000' }), /Doğrulanmadı/);
});
test('taşıt: 87.03 içindeki diğer gruplar, 87.04 ve ötekiler', () => {
  assert.equal(hesap('870331109019', { tur: 'dokuz', sinif: 'diger', cc: '1500', matrah: '900000' }).oran, '15');
  assert.equal(hesap('870332199019', { tur: 'yuk', sinif: 'diger', istiap: '850', cc: '2000', matrah: '900000' }).oran, '150');
  assert.equal(hesap('870332199019', { tur: 'yuk', sinif: 'diger', istiap: 'ust', cc: '2000', matrah: '900000' }).oran, '15');
  assert.equal(hesap('870323110000', { sinif: 'diger', matrah: '900000' }).oran, '45');
  assert.equal(hesap('870421910000', { tescil: 'evet', tur: 'diger', matrah: '1' }).oran, '4');
  assert.equal(hesap('870421310000', { tescil: 'evet', tur: 'camliKapali', cc: '3200', matrah: '1' }).oran, '52');
  assert.throws(() => hesap('870421310000', { tescil: 'evet', tur: 'camliAcik', cc: '3200', matrah: '1' }), /girmez/);
  assert.equal(hesap('870460000000', { tescil: 'evet', tur: 'camliKapali', kw: '85', matrah: '1' }).oran, '10');
  assert.throws(() => hesap('870460000000', { tescil: 'evet', tur: 'camliAcik', kw: '85', matrah: '1' }), /Doğrulanmadı/);
  assert.equal(hesap('870210111200', { matrah: '1' }).oran, '4');
  assert.equal(hesap('870240000000', { tur: 'otobus', matrah: '1' }).oran, '1');
  assert.equal(hesap('870121100000', { matrah: '1' }).oran, '4');
  assert.equal(hesap('871120980000', { matrah: '1' }).oran, '8');
  assert.equal(hesap('871130100000', { matrah: '1' }).oran, '37');
  assert.ok(hesap('870191900000', { tur: 'haric' }).uygulanmaz);
  assert.equal(tutar('880212000000', { tur: 'sivil', matrah: '1000000' }), '5000.00');
});
test('Maviş denetimi: kapsam yalnız listede yazan kodlar; tescil bilinmeden sonuç yok', () => {
  assert.deepEqual(['871160100000', '871160900012', '871160900011'].map(k => tutar(k, { matrah: '100000' })), ['3000.00', '3000.00', '37000.00']);
  assert.equal(ozelListeBul('890120100000', T), null);
  assert.equal(ozelListeBul('890110100059', T), null);
  assert.equal(hesap('890110900011', { matrah: '1' }).oran, '8');
  assert.throws(() => hesap('870510000011', { matrah: '1000000' }), /seçim yap/);
  assert.throws(() => hesap('870510000011', { tescil: 'bilinmiyor' }), /Tescil durumu/);
  assert.ok(hesap('870421910000', { tescil: 'hayir' }).uygulanmaz);
  assert.equal(tutar('870510000011', { tescil: 'evet', matrah: '1000000' }), '40000.00');
  assert.match(ozelListeBul('271020110012', T).yok, /^Doğrulanmadı/);
  assert.match(eskiKod(ozelListeBul('851714000019', T)), /\.11, 100 mili.*\.19\..*Doğrulanmadı/);
});
test('adı listedeki istisna olan kodda oran seçilemez; ağır taşıt hafif taşıt satırına giremez', () => {
  for (const k of ['870110000000', '870193100000', '880220001000', '890311000000', '890393100000', '890399100019', '890399990011']) assert.match(ozelListeBul(k, T).yok, /uygulanmaz\.$/, k);
  for (const k of ['870193900000', '880220009000', '890393900000', '890399990019']) assert.ok(!ozelListeBul(k, T).yok, k);
  assert.throws(() => hesap('870423910000', { tescil: 'evet', tur: 'arazi', matrah: '1' }), /seçim yap/);
  assert.equal(hesap('870423910000', { tescil: 'evet', tur: 'diger', matrah: '1' }).oran, '4');
});
test('kod bağı doğrulanmamışsa sonuç “ön hesap” diye adlandırılır', () => {
  for (const k of ['271019440011', '271019660011', '271019670012', '851713000019', '851714000019', '870121100000']) assert.match(sonucAdi(ozelListeBul(k, T)), /^Ön hesap.*doğrulanmadı/, k);
  for (const k of ['271012490012', '870323191100', '890110900011']) assert.equal(sonucAdi(ozelListeBul(k, T)), 'Hesaplanan ÖTV', k);
});
test('resmî metinle bağlanan yeni kodlar: akıllı saat, piroliz benzini ve bütan kesin hesaplanır', () => {
  for (const [k, c, sonuc, dayanak] of [['851713000011', { matrah: '8000', adet: '2' }, '6400.00', /8517\.12\.00\.00\.11.*2021 cetveli/],
    ['270750000012', { miktar: '1000' }, '14663.30', /2707\.50\.00\.00\.19.*2025/], ['290110009014', { miktar: '1000' }, '14663.30', /2901\.10\.00\.90\.19.*2026/]]) {
    for (const t of ['2026-12-20', '2027-01-04']) {
      const h = ozelListeBul(k, t);
      assert.equal(fixed(ozelListeHesapla(h, c).toplam), sonuc, k + ' ' + t);
      assert.equal(sonucAdi(h), 'Hesaplanan ÖTV'); assert.match(eskiKod(h), dayanak); assert.doesNotMatch(eskiKod(h), /Doğrulanmadı/);
    }
  }
  assert.equal(fixed(ozelListeHesapla(ozelListeBul('851713000011', '2027-01-04'), { matrah: '1000', adet: '1' }).toplam), '582.00');
  for (const k of ['270750000012', '290110009014']) for (const [t, acik] of [['2026-12-15', false], ['2026-12-16', true], ['2027-06-30', true], ['2027-07-01', false]]) assert.equal(!ozelListeBul(k, t).yok, acik, k + ' ' + t);
  // Olası eski satırların tutarı farklı olan kodlar kapalı kalır.
  for (const k of ['271019420011', '271019420019', '271019440012', '271020110012']) assert.match(ozelListeBul(k, '2027-01-04').yok, /^Doğrulanmadı/, k);
});
test('telefon: dilim, cihaz başına en az 456 TL ve adet', () => {
  const t = (matrah, adet = '1') => tutar('851713000019', { matrah, adet });
  assert.deepEqual([t('4500'), t('4500.01'), t('9000'), t('9001'), t('1000', '2'), t('1824')], ['1125.00', '1800.00', '3600.00', '4500.50', '912.00', '456.00']);
  const yeni = ozelListeBul('851713000019', '2027-01-01'), y = (matrah, adet) => ozelListeHesapla(yeni, { matrah, adet }).toplam;
  assert.match(tarifeMetni(yeni), /en az 582 TL/);
  assert.deepEqual([fixed(y('1000', '2')), fixed(y('2328', '1')), fixed(y('4500', '1'))], ['1164.00', '582.00', '1125.00']);
  assert.throws(() => t('1000', '1,5'), /tam sayı/);
  assert.equal(tutar('851714000019', { cihaz: 'mobil', matrah: '1000', adet: '1' }), '200.00');
  assert.ok(hesap('851714000019', { cihaz: 'haric' }).uygulanmaz);
  assert.deepEqual(sorular(ozelListeBul('851714000019', T), {}).map(s => s.key), ['cihaz']);
});
