import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gvUlkeleriYukle, igvUlkeleriYukle } from '../modules/donem.js';
import { belgeliUlke, menseIgv, menseOrani, ulkeBul, ulkeGruplari } from '../modules/mense.js';
import { belgeSecenekleri } from '../modules/mense-belgesi.js';
import { tarimPayi } from '../modules/tarim-payi.js';
import { bosGirdi, kalemHesapla } from '../modules/hesap-motoru.js';

const eski = '2026-12-31', ilk = '2027-01-01', son = '2027-01-31', subat = '2027-02-01';
const gunler = [eski, ilk, son, subat], veri = {};
// Gerçek yükleyicilerin ocak için ikinci tabloyu açması da sınanır. Ağ kullanılmaz.
const fetchOnceki = globalThis.fetch;
try {
  globalThis.fetch = async url => ({ ok: true, json: () => JSON.parse(readFileSync(url)) });
  for (const t of gunler) veri[t] = { gv: await gvUlkeleriYukle(t), igv: await igvUlkeleriYukle(t) };
} finally { globalThis.fetch = fetchOnceki; }
const ulke = (ad, belge) => belge === undefined ? ulkeBul(ad) : belgeliUlke(ulkeBul(ad), belge);
const gv = (t, d, ad, belge) => menseOrani(veri[t].gv, d, ulke(ad, belge));
const igv = (t, d, ad, belge) => menseIgv(veri[t].igv, veri[t].gv, d, ulke(ad, belge));
const eksik = (t, gtip, mense) => kalemHesapla({ ...bosGirdi(t), gtip, mense, kiymet: '1000' }, { mense: veri[t] }).eksik.map(x => x.key);

test('Ukrayna 1 Ocak itibarıyla kendi sütununa geçer, belgesiz DÜ kalır. İndirim her üründe sıfır değildir', () => {
  const d = '640399930000', u = 'Ukrayna';
  assert.deepEqual(gunler.map(t => gv(t, d, u, 'ikili').GV.oran), ['8', '0', '0', '0']);
  assert.deepEqual(gunler.map(t => igv(t, d, u, 'ikili').oran), ['40', '0', '0', '0']);
  assert.deepEqual([gv(ilk, d, u, '').GV.oran, igv(ilk, d, u, '').oran], ['8', '40']);
  assert.deepEqual([gv(subat, '010129100000', u).GV.oran, gv(subat, '020840100000', u).GV.oran], ['22.5', '41.6667']);
  assert.deepEqual([igv(subat, '720890201011', u).oran, igv(subat, '180690390000', u).oran], ['15', '20']);
  assert.deepEqual(igv(subat, '720890201011', u).gruplar, ['UKR']);
  assert.equal(igv(subat, '851632000011', 'Birleşik Arap Emirlikleri').oran, '16.4');
});

test('12203 EK-1 değişiklikleri belge listesi, menşe ve ocak geçişinde aynı tarihe bağlı', () => {
  const d = '640399930000';
  for (const ad of ['Kenya', 'Filipinler', 'Ekvatoryal Gine']) {
    assert.deepEqual(ulkeGruplari(veri[subat].gv, ulke(ad)), ['DÜ']);
    assert.deepEqual(gunler.map(t => belgeSecenekleri(ad, t).some(b => b.deger.startsWith('gts:'))), [true, true, true, false]);
  }
  assert.deepEqual(gunler.map(t => gv(t, d, 'Kenya', 'gts').GV.oran), ['4.5', '4.5', '4.5', '8']);
  assert.equal(gv(son, d, 'Kenya', '').GV.oran, '8');
  assert.deepEqual(gunler.map(t => gv(t, d, 'Vanuatu', 'gts').GV.oran), ['8', '4.5', '4.5', '4.5']);
  assert.deepEqual(gunler.map(t => gv(t, '080211100000', 'Güney Kore').GV.oran), ['15', '15', '15', '43.2']);
  assert.equal(gv(son, '020130100000', 'Çin').GV.oran, null);
  assert.equal(gv(subat, '020130100000', 'Çin').GV.oran, '225');
  assert.equal(gv(subat, '620339900000', 'Bangladeş').GV.oran, '0');
  assert.equal(gv(subat, '620342310000', 'Bangladeş').GV.oran, '12');
});

test('12204 geçici m.1 yeni İGV ile mevcut artışı ayırır, eski oran 31 Ocak dahil uygulanır', () => {
  assert.deepEqual(gunler.map(t => igv(t, '251511000000', 'Çin').oran), ['25', '25', '25', '30']);
  assert.deepEqual(gunler.map(t => igv(t, '252620000000', 'Çin')?.oran), [undefined, '0', '0', '5']);
  assert.deepEqual(gunler.map(t => igv(t, '870110000000', 'Venezuela').oran), ['0', '0', '0', '16.8']);
  assert.equal(igv(subat, '870110000000', 'Almanya').oran, '0');
  assert.deepEqual(igv(subat, '870110000000', 'Venezuela').dipnotlar.map(n => n.no), ['27']);
});

test('Ek-1 oran dipnotu yalnız seçilen sütuna aittir. Asgari EMY ile İGV toplanmaz', () => {
  assert.deepEqual(igv(subat, '291531000000', 'Çin').dipnotlar.map(n => n.no), ['2']);
  assert.deepEqual(igv(subat, '291531000000', 'Ukrayna').dipnotlar, []);
  assert.equal(eksik(subat, '291531000000', 'Çin').includes('emy'), true);
  assert.equal(eksik(subat, '291531000000', 'Ukrayna').includes('emy'), false);
  assert.deepEqual(igv(subat, '700711100011', 'Belarus').dipnotlar.map(n => n.no), ['18']);
  assert.deepEqual(igv(subat, '700711100011', 'Çin').dipnotlar, []);
  for (const ad of ['', 'Çin']) {
    const bekle = t => eksik(t, '330410000000', ad).filter(x => ['igv', 'emy'].includes(x));
    assert.deepEqual(bekle(son), []);
    assert.deepEqual(bekle(subat), ['igv', 'emy']);
  }
});

test('III sayılı liste dipnot 29 mart sonuna kadar hem GV hem tarım payını kaldırır', () => {
  const kod = '190430000000', ukr = ulke('Ukrayna', 'ikili');
  for (const t of [ilk, '2027-03-31']) {
    const p = tarimPayi(kod, t);
    assert.deepEqual([p.gv, p.pay.sifir, p.digerGv, p.digerPay.sifir], ['0', true, '0', true]);
  }
  const t = '2027-04-01', du = tarimPayi(kod, t), u = tarimPayi(kod, t, ukr);
  assert.deepEqual([du.gv, du.pay.deger, u.gvGrup, u.gv, u.pay.deger], ['8.3', '22.33', 'UKR', '0', '6.19']);
  assert.equal(tarimPayi(kod, eski, ukr).gvGrup, 'DÜ');
  assert.equal(tarimPayi(kod, t, ulke('Ukrayna', '')).gvGrup, 'DÜ');
});


test('Malezya: Excel sayısal sıfır artıkları her iki yılda 0, maktu hücreler boş', () => {
  const kodlar = [
    '010611000000', '010612000000', '010613000000', '010614109000', '010619009000',
    '010620000011', '010620000019', '010631000000', '010632000000', '010633009000',
    '010639109000', '010639809000', '010649000019', '010690009011', '010690009019',
    '021091000000', '021092100000', '021092910000', '021093000000', '021099100000',
    '021099310000', '021099390000', '030539901000', '030542000000', '030554300000',
    '030561000000',
  ];
  for (const yol of ['data/arsiv/2026/ulkeler.json', 'data/gumruk/ulkeler.json']) {
    const v = JSON.parse(readFileSync(new URL('../' + yol, import.meta.url)));
    const mlz = k => {
      const [s, , degerler] = v.satirlar[k].split('|');
      const i = v.sayfalar[+s].sutunlar.findIndex(x => x.tur === 'GV' && x.gruplar.includes('MLZ'));
      assert.ok(i >= 0, k);
      return degerler.split(',')[i];
    };
    for (const k of kodlar) assert.equal(mlz(k), '0', yol + ' ' + k);
    if (yol.includes('gumruk/')) {
      assert.equal(mlz('080131000000'), ''); // 200 USD/ton, yüzde değil.
      assert.equal(mlz('080132000000'), ''); // 1000 USD/ton, yüzde değil.
    }
  }
  for (const t of gunler) for (const k of kodlar) {
    assert.equal(gv(t, k, 'Malezya').GV.oran, '0', t + ' ' + k);
  }
});

test('I sayılı liste, badem: maktu DÜ ile belgeli yüzde sütunları karışmaz', () => {
  const d = '080211100000';
  for (const [ad, aralik, subatOrani] of [
    ['Güney Kore', '15', '43.2'], ['Malezya', '15', '43.2'],
    ['Bosna-Hersek', '0', '0'], ['Birleşik Arap Emirlikleri', '1', '1'],
  ]) {
    assert.deepEqual(gunler.map(t => gv(t, d, ad, 'ikili').GV.oran), [aralik, aralik, aralik, subatOrani], ad);
    assert.equal(gv(subat, d, ad, '').GV.oran, null);
  }
  for (const ad of ['Almanya', 'Birleşik Krallık', 'Çin']) {
    assert.equal(gv(eski, d, ad).GV.oran, '15');
    for (const t of [ilk, son, subat]) {
      const alanlar = eksik(t, d, ad);
      assert.ok(alanlar.includes('gv') && alanlar.includes('emy'), ad + ' ' + t);
    }
  }
});
