import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { bosGirdi, genelToplam, kalemHesapla, kemtSatiri } from '../modules/hesap-motoru.js';
import { calculateItem } from '../kemt/calculate.js';
import { asTl, reportTotals, validate } from '../kemt/model.js';

const G = x => ({ ...bosGirdi('2026-12-22'), ad: 'Test', ...x });
const h = (x, v) => kalemHesapla(G(x), v);
const t = (s, key) => { const n = s.satirlar.find(r => r.key === key)?.tutar; return n === null || n === undefined ? n : asTl(n); };
const AIR = { gtip: '8516.32.00.00.11', kiymet: '11.000,00' };

test('tek girişte altı vergi, toplam ve gümrüklenmiş değer; onay kutusu gerekmez', () => {
  const s = h(AIR);
  assert.equal(s.tamam, true);
  assert.deepEqual(['gv', 'igv', 'otvTotal', 'kdv', 'trt', 'culture'].map(k => t(s, k)), ['297,00', '3.300,00', '978,00', '3.115,00', '0,00', '0,00']);
  assert.deepEqual([asTl(s.toplam), asTl(s.deger)], ['7.690,00', '18.690,00']);
});
test('elle KDV tutarı onay istemeden toplama girer ve kaynağı “elle” olur', () => {
  const s = h({ ...AIR, elle: { kdv: { tutar: '3.000,50' } } });
  assert.equal(asTl(s.deger), '18.575,50');
  assert.equal(s.satirlar.find(r => r.key === 'kdv').kaynak, 'elle');
});
test('elle oran ve matrah kayıttaki orandan önceliklidir', () => {
  assert.equal(t(h({ ...AIR, elle: { gv: { oran: '10' } } }), 'gv'), '1.100,00');
  assert.equal(t(h({ ...AIR, elle: { kdv: { matrah: '1000' } } }), 'kdv'), '200,00');
});
test('bilinmeyen oran sıfır sayılmaz: GTİP yoksa ya da 2027 tarihliyse kesin değer yok', () => {
  for (const x of [{ kiymet: '1000' }, { ...AIR, tarih: '2027-01-02' }, { gtip: '6205.20.00.00.00', kiymet: '1000' }]) {
    const s = h(x);
    assert.equal(s.tamam, false); assert.equal(s.deger, null); assert.equal(t(s, 'gv'), null); assert.ok(s.eksik.some(e => e.key === 'kdv'));
  }
});
test('GV belirsizken KDV uydurulmaz; elle GV yazılınca zincir tamamlanır', () => {
  const s = h({ kiymet: '1000', elle: { gv: { oran: '5' } } });
  assert.equal(t(s, 'gv'), '50,00'); assert.equal(t(s, 'kdv'), null);
});
test('çayda dipnottaki EMY belirlenmeden değer kesinleşmez, 0 yazılınca kesinleşir', () => {
  const cay = { gtip: '0902.30.00.00.00', kiymet: '1000', birim: 'kg' };
  assert.deepEqual(h(cay).eksik.map(e => e.key), ['emy']);
  assert.equal(h({ ...cay, elle: { emy: { tutar: '0' } } }).tamam, true);
});
test('sigara: karton → adet, paket fiyatı → toplam PSF; nispi, asgari ve maktu', () => {
  const s = h({ gtip: '2402.20.90.00.18', miktar: '10', birim: 'karton', kiymet: '5000', psf: '110', psfTuru: 'paket' });
  assert.equal(s.istek.exciseCount, '2000'); assert.equal(s.istek.exciseRetail, '11000.00');
  assert.equal(t(s, 'otvTotal'), '6.994,04'); // max(11.000×%42=4.620; 2.000×2,2953=4.590,60) + 100×23,7404
  assert.deepEqual(h({ gtip: '2402.20.90.00.18', miktar: '10', birim: 'karton', kiymet: '5000' }).eksik.map(e => e.key), ['otvTotal', 'kdv']);
});
test('viski ve bira: hacim ve derece ile özel ÖTV', () => {
  assert.equal(t(h({ gtip: '2208.30.11.00.00', miktar: '2', birim: 'şişe', kiymet: '4000', hacim: '700', derece: '40' }), 'otvTotal'), '1.247,64'); // 0,56 L saf alkol × 2.227,9277
  assert.equal(t(h({ gtip: '2203.00.01.00.00', miktar: '24', birim: 'şişe', kiymet: '1200', hacim: '500', derece: '5' }), 'otvTotal'), '1.069,62'); // 12 L × 5 × 17,8270
});
test('altın: külçe düşümü, düşümsüz seçim ve eksik bilgide ön hesap', () => {
  const a = { gtip: '7113.19.00.00.11', miktar: '163,6', birim: 'gram', giris: 'birim', kiymet: '6.150,0000' };
  const on = h(a); assert.equal(on.tamam, false); assert.equal(on.onHesap, true);
  assert.equal(asTl(h({ ...a, kdvDusumsuz: true }).deger), '1.811.052,00');
  const k = h({ ...a, kulce: { gram: '', milyem: '916', fiyat: '5.900' } });
  assert.equal(k.tamam, true); assert.equal(t(k, 'kdv'), '125.010,03'); // (1.509.210,00 − 884.159,84) × %20
});
test('FOB: masraf belirtilmeden kesinleşmez; navlun ve sigorta CIF’e eklenir', () => {
  assert.deepEqual(h({ ...AIR, esas: 'FOB' }).eksik.map(e => e.key), ['cif']);
  const s = h({ ...AIR, kiymet: '10.000', esas: 'FOB', navlun: '900', sigorta: '100' });
  assert.equal(asTl(s.cif), '11.000,00'); assert.equal(asTl(s.deger), '18.690,00');
  assert.equal(asTl(h({ ...AIR, esas: 'FOB', masrafYok: true }).deger), '18.690,00');
});
test('döviz: tutar × kur kuruşa yuvarlanır; kur yoksa hesap yok', () => {
  assert.equal(h({ ...AIR, kiymet: '100', doviz: 'EUR', kur: '50,2525' }).kiymet.tl, '5025.25');
  const s = h({ ...AIR, kiymet: '100', doviz: 'EUR' }); assert.equal(s.kiymet.tl, null); assert.equal(s.hatalar[0].alan, 'kur');
});
test('GK 235/3: dört verginin iki katı', () => {
  const x = h(AIR).ikiKat; assert.deepEqual([asTl(x.toplam), asTl(x.yalnizGvIgv)], ['15.380,00', '7.194,00']);
});
test('menşe: AB’de GV ve İGV ülke sütunundan; belge uyarısı görünür', () => {
  const oku = n => JSON.parse(readFileSync(new URL('../data/gumruk/' + n + '.json', import.meta.url)));
  const mense = { gv: oku('ulkeler'), igv: oku('igv-ulkeler') }, s = h({ ...AIR, mense: 'Almanya' }, { mense });
  assert.equal(s.satirlar.find(r => r.key === 'gv').kaynak, 'mense');
  assert.equal(s.satirlar.find(r => r.key === 'igv').kaynak, 'mense');
  assert.ok(s.notlar.some(n => /A\.TR/.test(n)));
  assert.throws(() => kemtSatiri(s), /KEMT’te menşe yok/);
  const k = kemtSatiri(h(AIR)); // KEMT’e yalnız Diğer Ülkeler sonucu gider
  assert.equal(k.value, '18690,00'); assert.equal('mense' in k._savedCalc || 'gvMense' in k._savedCalc, false);
  assert.equal(calculateItem(k, k._savedCalc, 'İthalat').fields.value, k.value);
});
test('genel toplam: tek eksik kalem bile kesin toplamı engeller', () => {
  const a = h(AIR), b = h({ kiymet: '100' });
  assert.equal(genelToplam([a, a]).kesin, true); assert.equal(asTl(genelToplam([a, a]).deger), '37.380,00');
  assert.equal(genelToplam([a, b]).kesin, false);
});
test('KEMT satırı: belge toplamı masadaki sonuçla aynı; eksik kalem aktarılmaz', () => {
  const s = h(AIR), { items, sums } = validate([kemtSatiri(s)]);
  assert.equal(asTl(sums.value.amount), '18.690,00'); assert.equal(reportTotals(items, 'İthalat').firstUnchecked, -1);
  assert.throws(() => kemtSatiri(h({ kiymet: '100' })), /aktarılamaz/);
});

test('geçerli A.TR ve Çin menşeli 640399930000: GV AB sütunundan, İGV DÜ sütunundan', async () => {
  const { atrDisMenseKurali } = await import('../modules/hesap-motoru.js');
  const oku = n => JSON.parse(readFileSync(new URL('../data/gumruk/' + n + '.json', import.meta.url)));
  const mense = { gv: oku('ulkeler'), igv: oku('igv-ulkeler') }, tarih = '2026-12-22';
  const gtip = '640399930000', menseKural = atrDisMenseKurali(mense, gtip, tarih, 'Çin');
  assert.equal(menseKural.gv.percent, '0');
  assert.equal(menseKural.igv.percent, '40');
  assert.equal(menseKural.gv.mense, 'Çin');
  const s = h({ ...bosGirdi(tarih), ad: 'Ayakkabı', gtip, kiymet: '1000', mense: 'Çin' }, { mense, menseKural });
  assert.equal(s.satirlar.find(r => r.key === 'gv').tutar, 0n);
  assert.equal(s.satirlar.find(r => r.key === 'igv').tutar, 40000n);
  assert.equal(s.satirlar.find(r => r.key === 'kdv').tutar, 14000n);
  assert.equal(s.istek.mense, 'Çin');
  assert.equal(atrDisMenseKurali(mense, gtip, '2027-01-01', 'Çin'), null);
  assert.equal(atrDisMenseKurali(mense, '020130000011', tarih, 'Çin'), null);
});
