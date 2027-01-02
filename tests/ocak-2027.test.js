import { calculateItem } from '../kemt/calculate.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { tabloOrani, donemUyarilari, emyBekleyen, gvKodlari, tonEmyVar } from '../modules/gumruk-tablosu.js';
import { DONEMLER } from '../data/donemler.js';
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

test('KEMT: dipnotla gelen ton ya da adet başına EMY boşken kesin toplam verilmez, 0 yazılınca eski sonuç çıkar', () => {
  const hesap = (gtip, taxDate, gv, emy, kdv = { rate: '1' }) => calculateItem({ gtip, quantity: '1', unit: 'ton', description: 'Eşya' }, {
    taxDate, cif: '100000', useTariff: true, complete: true, standardImport: true,
    taxes: { gv: { rate: gv }, igv: { rate: '0' }, emy: { amount: emy }, kdv, trt: { amount: '0' }, culture: { amount: '0' }, otvTotal: { amount: '0' } },
  }, 'İthalat');
  // Değişiklikten önce EMY boşken de bu toplam kesin sayılıyordu.
  for (const [k, gv, ad, eski] of [
    ['090240000000', '7', 'ton başına EMY', '108070,00'], ['080390900000', '7', 'ton başına EMY', '108070,00'],
    ['070320000011', '2', 'ton başına EMY', '103020,00'], ['870323191100', '10', 'en az tutarlı EMY', '111100,00'],
  ]) for (const t of ['2026-02-01', '2026-12-31']) {
    assert.throws(() => hesap(k, t, gv, ''), new RegExp(ad), k + ' ' + t);
    const eksik = hesap(k, t, gv, '', { amount: '0' });
    assert.deepEqual([eksik.complete, eksik.missingTariff], [false, ['emy']], k + ' ' + t);
    assert.equal(hesap(k, t, gv, '0').fields.value, eski, k + ' ' + t);
  }
  // Çay, 1 ton, 3.620 $/ton, varsayımsal 40 TL/$: (100.000 + 7.000 + 144.800) × 1,01.
  assert.equal(hesap('090240000000', '2027-02-01', '7', '144800').fields.value, '254318,00');
  // 2024 ve 2025’te badem de bekler. Dipnotu olmayan kodda sonuç değişmez.
  for (const t of ['2024-06-01', '2025-06-01']) assert.throws(() => hesap('080211100000', t, '15', ''), /ton başına EMY/);
  assert.equal(hesap('010121000000', '2026-12-31', '7', '').complete, true);
});

test('dipnotla EMY beklenen kodların sayısı yıllara göre', () => {
  const say = t => { const d = DONEMLER.map(x => x.gumruk).findLast(x => t >= (x.sonraki ?? x.onceki ?? { ilkGun: x.META.gv.baslangic }).ilkGun && t <= x.META.gv.bitis), s = {};
    for (const k of new Set([...gvKodlari(d), ...Object.keys(TON_EMY)])) { const b = emyBekleyen(k, t); if (b) s[b] = (s[b] ?? 0) + 1; } return s; };
  assert.deepEqual(say('2024-06-01'), { 'ton başına EMY': 31, EMY: 6 }); // EMY: 7480 sayılı Karar
  assert.deepEqual(say('2025-06-01'), { 'ton başına EMY': 31, EMY: 6 });
  assert.deepEqual(say('2026-12-31'), { 'ton başına EMY': 31, 'en az tutarlı EMY': 33 });
  assert.deepEqual(say('2027-01-31'), { 'ton başına EMY': 31, 'en az tutarlı EMY': 39 });
  assert.deepEqual(say('2027-02-01'), { 'ton başına EMY': 35, 'en az tutarlı EMY': 39 });
});

test('KEMT: kararla gelen EMY (7480, 10436 geçişi) boşken kesin toplam verilmez; kapsam dışı ülke ve tarih beklemez', () => {
  const taki = '711319000011', oto = '870323191100';
  assert.deepEqual(['2024-06-01', '2025-06-01', '2026-01-31', '2026-02-01'].map(t => emyBekleyen(taki, t)), ['EMY', 'EMY', 'EMY', null]);
  assert.deepEqual(['Çin', 'Almanya'].map(u => emyBekleyen(taki, '2025-06-01', u)), ['EMY', null]);
  assert.deepEqual(['2025-09-21', '2025-09-22', '2025-11-21'].map(t => emyBekleyen(oto, t)), [null, 'EMY', 'EMY']);
  assert.equal(emyBekleyen('080131000000', '2027-01-31'), null); // ocakta EMY henüz uygulanmaz
  const hesap = emy => calculateItem({ gtip: taki, quantity: '1', unit: 'adet', description: 'Takı' }, {
    taxDate: '2025-06-01', cif: '100000', useTariff: true, complete: true, standardImport: true, kdvMatrahOnayi: true,
    taxes: { gv: { rate: '2.5' }, igv: { rate: '27.5' }, emy: { amount: emy }, kdv: { rate: '20' }, trt: { amount: '0' }, culture: { amount: '0' }, otvTotal: { amount: '0' } },
  }, 'İthalat');
  assert.throws(() => hesap(''), /eksik: EMY/);
  assert.equal(hesap('0').fields.value, '156000,00');
  assert.equal(hesap('20000').fields.value, '180000,00');
});
