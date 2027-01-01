import test from 'node:test';
import assert from 'node:assert/strict';
import { VERGI_HADDI_2026 } from '../data/vergi-haddi-2026.js';
import { VERGI_HADDI_2027 } from '../data/vergi-haddi-2027.js';
import { TGTC_DEGISIKLIK } from '../data/arsiv/2026/tgtc-degisiklik.js';
import { donemBul, donemKodlari, kodGecerli } from '../modules/donem.js';
import { kodlariCoz } from '../modules/kod-paketi.js';
import { vergiHaddi, sartliHadTavani } from '../modules/vergi-haddi.js';

test('2026 Bakanlık cetveli: 15.704 sayısal had, fasıl 99 için 14 boş kayıt', () => {
  const rows = Object.values(VERGI_HADDI_2026.hadler).flatMap(kodlariCoz);
  assert.equal(rows.length, 15704);
  assert.equal(new Set(rows).size, rows.length);
  assert.ok(rows.every(k => /^\d{12}$/.test(k)));
  assert.equal(VERGI_HADDI_2026.bos.length, 14);
  assert.ok(VERGI_HADDI_2026.bos.every(k => k.startsWith('99') && !rows.includes(k)));
});
test('474 sütunu ayrı veridir: farklı fasıllar ve gerçek sıfır', () => {
  const examples = [['010121000000','10'],['151790100000','75'],['240220900018','200'],['851632000019','60'],['051199851000','0']];
  for (const [k,h] of examples) assert.equal(vergiHaddi(k,'2026-12-22').had,h);
  assert.equal(sartliHadTavani(vergiHaddi('8516.32.00.00.19','2026-12-22')), '90');
  assert.equal(sartliHadTavani(vergiHaddi('051199851000','2026-12-22')), '0');
});
test('11507: 94 ekleme, 49 kaldırma ve 239 kaynak satırı, tarih ve kaynak doğru', () => {
  const rows = VERGI_HADDI_2026.degisiklik;
  assert.equal(rows.length, 239);
  assert.equal(new Set(rows.map(([k]) => k)).size, 239);
  assert.equal(TGTC_DEGISIKLIK.eklenen.length, 94);
  assert.equal(Object.keys(TGTC_DEGISIKLIK.kaldirilan).length, 49);
  for (const k of TGTC_DEGISIKLIK.eklenen) {
    assert.notEqual(vergiHaddi(k,'2026-07-10').durum,'var');
    assert.equal(vergiHaddi(k,'2026-07-11').durum,'var');
  }
  for (const k of Object.keys(TGTC_DEGISIKLIK.kaldirilan)) {
    assert.equal(kodGecerli(k,'2026-07-10'), true);
    assert.equal(vergiHaddi(k,'2026-07-10').durum,'var');
    assert.equal(kodGecerli(k,'2026-07-11'), false);
    assert.notEqual(vergiHaddi(k,'2026-07-11').durum,'var');
  }
  for (const k of ['391732008000','391739008000']) {
    assert.equal(vergiHaddi(k,'2026-07-10').had,'50');
    const yeni = vergiHaddi(k,'2026-07-11');
    assert.equal(yeni.had,'150');
    assert.match(yeni.kaynak, /20260711-8\.pdf#page=8$/);
    assert.equal(sartliHadTavani(yeni),'225');
  }
  assert.equal(vergiHaddi('950300100012','2026-07-11').had,'50');
  assert.equal(vergiHaddi('481029801011','2026-07-11').had,'20');
  assert.equal(vergiHaddi('851762009011','2026-07-11').had,'30');
  for (const k of ['391732002000','391732003000','391732004000','391739003000','391739004000']) {
    assert.equal(vergiHaddi(k,'2026-07-10').durum,'var');
    assert.equal(vergiHaddi(k,'2026-07-11').durum,'kalkti');
  }
});
test('Yıl, tarih, kod veya had bulunmazsa sıfır üretilmez', () => {
  for (const [k,t] of [['990500000000','2026-12-22'],['851632000019','2028-01-01'],['851632000019','2025-12-31'],['851632000019','2026-02-30'],['851632','2026-12-22'],['999999999999','2026-12-22']]) {
    const h=vergiHaddi(k,t); assert.notEqual(h.durum,'var'); assert.equal(sartliHadTavani(h),null);
  }
});

test('2026 arşiv cetveli: 15.749 sayısal had ve 14 boş', () => {
  const rows = donemKodlari(donemBul('2026-12-31'));
  assert.equal(rows.size, 15763);
  const sayilar = {};
  for (const k of rows) {
    const durum = vergiHaddi(k,'2026-12-31').durum;
    sayilar[durum] = (sayilar[durum] ?? 0) + 1;
  }
  assert.deepEqual(sayilar, {var:15749, eksik:14});
});

test('12174: 15.824 sayısal had ve 14 boş; yıl ve yeni/eski kodlar ayrı', () => {
  const rows = Object.values(VERGI_HADDI_2027.hadler).flatMap(kodlariCoz);
  assert.equal(rows.length, 15824);
  assert.equal(new Set(rows).size, rows.length);
  const bos = VERGI_HADDI_2027.bos;
  assert.equal(bos.length, 14);
  assert.ok(rows.every(k => /^\d{12}$/.test(k)));
  assert.ok(bos.every(k => k.startsWith('99') && !rows.includes(k)));
  for (const [k, had] of [
    ['020130100000','250'],['090961000011','100'],['151211910011','40'],
    ['200899990011','75'],['390761100000','50'],['760200200000','10'],
    ['850440839021','40'],['870321101011','75'],['851632000019','60'],
    ['051199851000','0'],['391732008000','150']
  ]) {
    const sonuc = vergiHaddi(k,'2027-01-01');
    assert.equal(sonuc.had,had);
    assert.equal(sonuc.karar,'12174');
    assert.equal(sartliHadTavani(sonuc),null);
  }
  assert.notEqual(vergiHaddi('020130100000','2026-12-31').durum,'var');
  assert.notEqual(vergiHaddi('020130000000','2027-01-01').durum,'var');
  assert.notEqual(vergiHaddi('391732002000','2027-01-01').durum,'var');
  assert.notEqual(vergiHaddi('990500000000','2027-01-01').durum,'var');
  assert.equal(vergiHaddi('391732008000','2026-07-10').had,'50');
  assert.equal(vergiHaddi('391732008000','2026-07-11').had,'150');
});

test('2027 cetveli ile had tablosunun tüm kodları birebir eşleşir', () => {
  const codes = donemKodlari(donemBul('2027-01-01'));
  const hadler = Object.values(VERGI_HADDI_2027.hadler).flatMap(kodlariCoz);
  assert.equal(codes.size, 15838);
  assert.deepEqual(new Set([...hadler, ...VERGI_HADDI_2027.bos]), codes);
  for (const k of hadler) assert.equal(vergiHaddi(k,'2027-01-01').durum, 'var');
});
