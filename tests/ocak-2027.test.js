import { calculateItem } from '../kemt/calculate.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { tabloOrani, donemUyarilari, tonEmyVar } from '../modules/gumruk-tablosu.js';
import { donemBul, donemKodlari } from '../modules/donem.js';
import { TON_EMY } from '../data/gumruk-2027-emy.js';

const oku = yol => readFileSync(new URL('../' + yol, import.meta.url));
const tarihler = ['2026-12-31', '2027-01-01', '2027-01-31', '2027-02-01'];
const satir = (tur, kod) => tarihler.map(t => tabloOrani(tur, kod, t));
const oran = (tur, kod) => satir(tur, kod).map(x => x?.percent);

test('12203 ve 12204 belgeleri ve iki Bakanlık dosyası kaynağıyla eşleşir', () => {
  const klasor = 'kaynak/2027/vergiler/';
  const { dosyalar } = JSON.parse(oku(klasor + 'kaynaklar.json'));
  assert.equal(dosyalar.length, 4);
  for (const { dosya, sha256 } of dosyalar) {
    assert.equal(createHash('sha256').update(oku(klasor + dosya)).digest('hex'), sha256);
  }
  const donem = donemBul(tarihler[1]);
  for (const [tur, dosya, adet] of [['gv', 'ulkeler', 15626], ['igv', 'igv-ulkeler', 4671]]) {
    const v = JSON.parse(oku('data/gumruk/' + dosya + '.json'));
    assert.equal(v.meta.sha256, donem.gumruk.META[tur].sha256);
    assert.equal(v.meta.sha256, dosyalar.find(x => x.dosya === tur + '-2027.zip').sha256);
    assert.equal(Object.keys(v.satirlar).length, adet);
    assert.ok(Object.keys(v.satirlar).every(k => donemKodlari(donem).has(k)));
    for (const s of v.sayfalar) assert.ok(s.sutunlar.some(c => c.gruplar.includes('UKR')));
  }
});

test('geçici m.1 tescil gününe göre 31 Ocak dahil uygulanır, indirimler ertelenmez', () => {
  assert.deepEqual(oran('GV', '230800110000'), ['4', '4', '4', '54.9']);
  assert.deepEqual(oran('İGV', '251511000000'), ['25', '25', '25', '30']);
  assert.deepEqual(oran('İGV', '252620000000'), ['0', '0', '0', '5']);
  assert.deepEqual(oran('GV', '721931000000'), ['12', '8', '8', '8']);
  assert.deepEqual(oran('İGV', '722020210012'), ['12', '8', '8', '8']);
  assert.deepEqual(oran('GV', '020130100000'), [undefined, undefined, undefined, '225']);
  const [, ilk, son, yeni] = satir('İGV', '252620000000');
  assert.equal(ilk.notApplicable, true);
  assert.match(son.authority, /12204.*31\.01\.2027/);
  assert.equal(son.checkedThrough, '2027-01-31');
  assert.equal(yeni.start, '2027-02-01');
});

test('maktu EMY, yeni asgari tutar ve III sayılı liste dipnotu tarihlidir', () => {
  const ton = satir('GV', '080310100000').map(r => r.footnotes.map(n => n.metin).join(' '));
  assert.match(ton[2], /780 \$\/ton/);
  assert.match(ton[3], /880 \$\/ton/);
  // 31.12.2026 tarihli Bakanlık I sayılı liste, 8. fasıl, DÜ sütunu;
  // tüm dolar/ton kodları %15 değildir.
  const oncekiGv = {
    '080131000000': '10', '080132000000': '10',
    '080211100000': '15', '080211900000': '15',
    '080212100000': '15', '080212900000': '15',
    '080231000000': '20', '080232000000': '20',
    '080440000000': '45', '080711000000': '86.4', '081050000000': '2',
  };
  assert.deepEqual(Object.keys(oncekiGv), Object.keys(TON_EMY));
  for (const [k, [, eski, yeni]] of Object.entries(TON_EMY)) {
    const uyari = t => donemUyarilari(k, t)[0].metin;
    assert.equal(tabloOrani('GV', k, tarihler[0]).percent, oncekiGv[k], k);
    assert.deepEqual(tarihler.map(t => tonEmyVar(k, t)), [!!eski, !!eski, !!eski, true], k);
    for (const t of [tarihler[1], tarihler[2]]) {
      assert.ok(uyari(t).includes('Diğer Ülkeler için GV %' + oncekiGv[k].replace('.', ',') + ';'), k + ' ' + t);
      assert.ok(uyari(t).includes(eski ? eski + ' USD/ton' : 'henüz uygulanmaz'), k);
    }
    assert.doesNotMatch(uyari(tarihler[3]), /GV %/, k);
    assert.ok(uyari(tarihler[3]).includes(yeni + ' USD/ton'), k);
    assert.equal(tabloOrani('GV', k, tarihler[3]), null);
  }
  assert.deepEqual(satir('İGV', '330410000000').map(r => r.footnotes.some(n => /minimum/.test(n.metin))), [false, false, false, true]);
  assert.equal(tabloOrani('GV', '190430000000', '2027-03-31').percent, '0');
  assert.equal(tabloOrani('GV', '190430000000', '2027-04-01').percent, '8.3');
  assert.equal(tabloOrani('GV', '120600910019', '2027-06-15').percent, '12');
  assert.equal(tabloOrani('GV', '120600910019', '2027-06-16').percent, '20');
});

test('ortak kodlarda ocakta artış geçirilmez, düşüşler işlem tarihinde uygulanır', () => {
  const eski = donemKodlari(donemBul(tarihler[0]));
  const say = { GV: 0, İGV: 0, yeni: 0 };
  for (const k of donemKodlari(donemBul(tarihler[1]))) {
    if (!eski.has(k)) continue;
    for (const tur of ['GV', 'İGV']) {
      const [aralik, ilk, son, subat] = satir(tur, k);
      if (!aralik || !subat) continue;
      assert.ok(+ilk.percent <= +aralik.percent && +son.percent <= +aralik.percent, k);
      if (+subat.percent > +aralik.percent) {
        say[tur]++;
        if (aralik.notApplicable) say.yeni++;
        assert.equal(son.percent, aralik.percent, k);
      }
    }
  }
  assert.deepEqual(say, { GV: 3, İGV: 121, yeni: 15 });
});

test('KEMT: ton başına EMY boşken KDV ve kesin toplam verilmez', () => {
  const row = { gtip: '0802.11.10.00.00', quantity: '1', unit: 'ton', description: 'Badem' };
  const hesap = (taxDate, rate, amount, kdv = { rate: '1' }) => calculateItem(row, {
    taxDate, cif: '100000', useTariff: true, complete: true, standardImport: true,
    taxes: { gv: { rate }, emy: { amount }, kdv, trt: { amount: '0' }, culture: { amount: '0' }, otvTotal: { amount: '0' } },
  }, 'İthalat');
  // CIF 100.000 TL, bir ton, 40 TL/USD. Diğer vergiler sıfır, örnek KDV %1.
  for (const t of tarihler) {
    const subat = t === '2027-02-01', gv = subat ? '0' : '15';
    assert.throws(() => hesap(t, gv), /ton başına EMY/);
    const eksik = hesap(t, gv, '', { amount: '0' });
    assert.equal(eksik.complete, false);
    assert.deepEqual(eksik.missingTariff, ['emy']);
    assert.equal(hesap(t, gv, subat ? '48400' : '23200').fields.value, subat ? '149884,00' : '139582,00');
    assert.equal(hesap(t, '0', '0').complete, true);
    // BAE belgesi, %1 GV ve 226 USD/ton (2027 dipnot 9).
    assert.equal(hesap(t, '1', '9040').fields.value, '111140,40');
  }
});
