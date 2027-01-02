import { KDV_2027_YENI_KOD } from '../data/kdv-yeni-kod-2027.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { CETVEL } from '../data/cetvel.js';
import { cetvelBul, donemBul, donemKodlari, kodGecerli } from '../modules/donem.js';
import { gtipTaxes } from '../modules/gtip-tax.js';
import { gecenYilOranlari } from '../modules/gecen-yil.js';
import { kontrolGirdisi } from '../modules/muayene-kontrol.js';
import { kdvKarari, otvKarari } from '../modules/ithalat-otv-kdv.js';

const url = p => new URL('../' + p, import.meta.url);
const json = p => JSON.parse(readFileSync(url('data/' + p), 'utf8'));
const sha = p => createHash('sha256').update(readFileSync(url(p))).digest('hex');
const son = '2026-12-31', ilk = '2027-01-01';
const fark = json('tarife/korelasyon/2026-2027.json');

test('12174 kaynağı ve 97 faslın arama dizini, ağaç, ölçü ve kodları aynı cetvelden gelir', () => {
  const { kaynak } = json('tarife/genel.json');
  assert.equal(kaynak.yururluk, CETVEL.yururluk);
  assert.equal(kaynak.url, CETVEL.url);
  assert.equal(kaynak.karar, CETVEL.karar + ' sayılı Cumhurbaşkanı Kararı');
  assert.equal(sha('kaynak/2027/2026-12-30-12174-tgtc.pdf'), 'c688a34d213c7b87196b38574ad236854e64bd9b8527e32be8c276228976e15a');
  assert.equal(sha('kaynak/tgtc/2027/12174-tgtc-excel.rar'), kaynak.sha256);
  assert.equal(kaynak.sha256, 'ec1facf9d505d04639eddfffa4177a914b66b838c8ba863faf435f09cea441be');
  const dizin = new Map(Array.from({ length: 10 }, (_, i) => json('tgtc/' + i + '.json')).flat().map(([k, t]) => [k, t]));
  assert.equal(dizin.size, 15838);
  const fasillar = readdirSync(url('data/tarife/agac'));
  assert.equal(fasillar.length, 97);
  let tire = 0, olcu = 0, bos = 0;
  for (const f of fasillar) {
    const { birimler } = json('tarife/fasil/' + f);
    for (const [kod, , ad] of json('tarife/agac/' + f).satirlar) {
      if (kod.length !== 12) continue;
      assert.equal(dizin.get(kod), ad, kod);
      dizin.delete(kod);
      if (birimler[kod] === '-') tire++;
      else if (birimler[kod]) olcu++;
      else { assert.ok(kod.startsWith('99'), kod); bos++; }
    }
  }
  assert.deepEqual([dizin.size, tire, olcu, bos], [0, 11963, 3861, 14]);
  assert.equal(json('tarife/fasil/01.json').birimler['010612000000'], 'Adet');
  assert.equal(json('tarife/fasil/04.json').birimler['040729100000'], '1000 Adet');
  assert.equal(json('tarife/fasil/76.json').birimler['760200500000'], '-');
});

test('11507 s.8 ile çıkan beş kod yalnız temmuz geçişinde yer alır', () => {
  for (const k of ['391732002000', '391732003000', '391732004000', '391739003000', '391739004000']) {
    assert.equal(kodGecerli(k, '2026-07-10'), true);
    assert.equal(kodGecerli(k, '2026-07-11'), false);
    assert.equal(kodGecerli(k, ilk), false);
    assert.equal(fark.kalkan[k], undefined);
    assert.equal(json('tarife/korelasyon/2026-ici.json').kalkan[k].d, 'yok');
  }
});

test('2026 arşivi ve 2027 cetveli arasındaki bütün GTİP farkları doğru tarihe bağlı', () => {
  const a = donemKodlari(cetvelBul(son)), b = donemKodlari(cetvelBul(ilk));
  assert.deepEqual([a.size, b.size], [15763, 15838]);
  assert.deepEqual([...a].filter(k => !b.has(k)).sort(), Object.keys(fark.kalkan).sort());
  assert.deepEqual([...b].filter(k => !a.has(k)).sort(), Object.keys(fark.eklenen).sort());
  assert.deepEqual([Object.keys(fark.kalkan).length, Object.keys(fark.eklenen).length], [79, 154]);
  assert.equal(fark.resmi, null);
  assert.deepEqual(fark.kalkan['020130000000'].y, ['020130100000', '020130900000']);
  assert.equal(fark.kalkan['020130000000'].d, 'bolunen');
  assert.equal(donemBul(son).yil, 2026);
  assert.equal(kdvKarari('401512000011', son)?.durum, 'secim');
});

test('2027 cetveli GV ve İGV dönemini açar, yalnız yeniden doğrulanan kısmi ÖTV/KDV gelir', () => {
  assert.equal(cetvelBul(ilk).yil, 2027);
  assert.equal(donemBul(ilk).yil, 2027);
  assert.match(kontrolGirdisi('020130000000', ilk).hata, /2027/);
  assert.equal(kontrolGirdisi('020130100000', ilk).kapsandi, true);
  for (const k of Object.keys(fark.kalkan)) assert.deepEqual(gtipTaxes(k, ilk), [], k);
  for (const k of donemKodlari(cetvelBul(ilk))) {
    assert.equal(gecenYilOranlari(k, ilk), null, k);
    for (const r of gtipTaxes(k, ilk)) {
      if (['GV','İGV'].includes(r.kind)) continue;
      assert.ok(['KDV','ÖTV'].includes(r.kind), k);
      if (r.profile) { assert.match(k, /^(2203|240220)/); continue; } // bira ve sigara: kendi süreli kaydı (data/rates.js)
      assert.equal(r.verifiedOn, ilk, k);
      assert.equal(r.start, ilk, k);
    }
  }
  for (const k of Object.keys(fark.eklenen)) {
    assert.equal(!!kdvKarari(k, ilk), KDV_2027_YENI_KOD.has(k) || k.startsWith('24'), k);
    assert.ok(otvKarari(k, ilk), k);
  }
  assert.equal(kdvKarari('847130000000', ilk).oran, '20'); assert.equal(otvKarari('847130000000', ilk).durum, 'yok');
  for (const k of ['390761100000','401512000011','240411000000']) {
    assert.equal(kdvKarari(k, ilk)?.oran, { 390761100000:'20', 240411000000:'20' }[k], k); assert.equal(otvKarari(k,ilk)?.durum, k === '240411000000' ? 'ozel' : 'yok', k);
  }
  assert.deepEqual(gtipTaxes('851632000019', ilk).map(r => [r.kind, r.percent]), [['GV', '2.7'], ['İGV', '30'], ['ÖTV','6.7'], ['KDV','20']]);
  assert.equal(gtipTaxes('851632000019', son).length, 4);
});
