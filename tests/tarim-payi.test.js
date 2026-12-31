// İşlenmiş tarım ürünleri: beklenen değerler 3350 sayılı Karar’ın III sayılı listesi, Tablo 1 ve Tablo 2’den (RG 31.12.2025/33124, 3. Mükerrer) elle yazıldı.
import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { TARIM_PAYI_2026 as V } from '../data/tarim-payi-2026.js';
import { bilesimKodu, kodTutari, payMetni, tarimPayi, tarimPayiTutari, tarimPayiVar } from '../modules/tarim-payi.js';
import { ulkeBul, menseTablosu } from '../modules/mense.js';
import { gunlukUlkeVerisi, tabloOrani } from '../modules/gumruk-tablosu.js';
import { bosGirdi, kalemHesapla } from '../modules/hesap-motoru.js';
import { gecenYilKaydi } from '../modules/gecen-yil.js';

const T = '2026-12-01', oku = ad => JSON.parse(readFileSync(new URL('../data/arsiv/2026/' + ad, import.meta.url)));
const gv = gunlukUlkeVerisi(oku('ulkeler.json'), 'GV', T), igv = gunlukUlkeVerisi(oku('igv-ulkeler.json'), 'İGV', T);
const CIKOLATA = '180632100000', MAKARNA = '190219100019', BISKUVI = '190531910000', SEKERLI = '170490300000', PASTIL = '170490550000';
const oku2 = (d, u) => { const p = tarimPayi(d, T, u ? ulkeBul(u) : null); return [p.gv, payMetni(p.pay)]; };
const hesap = g => kalemHesapla({ ...bosGirdi(T), kiymet: '100000', miktar: '1200', birim: 'kg', tpKg: '1000', tpSart: 'yok:3', tpKur: '50', ...g }, { mense: { gv, igv } });
const tutar = (s, key) => { const t = s.satirlar.find(x => x.key === key).tutar; return t === null ? null : Number(t) / 100; };

test('dipnot metinleri değişmedi (ülke kuralları modules/tarim-payi.js içinde bu metinlere göre yazıldı)', () =>
  assert.equal(createHash('sha256').update(JSON.stringify(V.dipnotlar)).digest('hex'), '505c468aa247149540d3be57daabc315beecd312e931858afce4ba8e9b554ad6'));

test('listedeki 198 kodun hepsinde GV gelir; her pay ya tutar ya da Tablo 2’de karşılığı olan T1/T2’dir', () => {
  const kodlar = Object.keys(V.satirlar);
  assert.equal(kodlar.length, 198);
  for (const d of kodlar) {
    assert.match(tabloOrani('GV', d, T).percent, /^\d+(\.\d)?$/, d);
    assert.match(payMetni(tarimPayi(d, T).pay), /^(yok|[\d,]+ €\/100 kg net|bileşime göre \(T[12]\))$/, d);
  }
  const bilesim = V.tablo1.satirlar.flatMap(x => x[4].split(' ')).filter(k => /^\d{4}$/.test(k));
  assert.equal(new Set(bilesim).size, bilesim.length);
  for (const k of bilesim) assert.ok(kodTutari(k, T), k);
});

test('Diğer Ülkeler ve ülke sütunları', () => {
  assert.deepEqual(oku2(CIKOLATA), ['8.3', 'bileşime göre (T1)']);
  assert.deepEqual(oku2(MAKARNA), ['7.7', '10,67 €/100 kg net']);
  assert.deepEqual(oku2(BISKUVI), ['9', 'bileşime göre (T1)']);
  assert.deepEqual(oku2(BISKUVI, 'Almanya'), ['0', 'bileşime göre (T2)']);
  assert.deepEqual(oku2(BISKUVI, 'Malezya'), ['0', 'bileşime göre (T2 × 0,8)']);          // (ii): AB payının %80’i
  assert.deepEqual(oku2(BISKUVI, 'İran'), ['0', 'bileşime göre (T1 × 0,5)']);
});

test('ülkeye özgü dipnotlar', () => {
  assert.deepEqual(oku2(BISKUVI, 'Şili'), ['0', 'bileşime göre (T2)']);                   // 2: AB’ye uygulanan
  assert.deepEqual(oku2(BISKUVI, 'Arnavutluk'), ['0', 'yok']);                            // 8
  assert.deepEqual(oku2(BISKUVI, 'Pakistan'), ['0', 'bileşime göre (T2)']);               // 21
  assert.deepEqual(oku2(SEKERLI, 'Pakistan'), ['0', '44,96 €/100 kg net']);               // 20
  assert.deepEqual(oku2(SEKERLI, 'İsviçre'), ['0', '44,96 €/100 kg net × 0,85']);         // 17
  assert.deepEqual(oku2(PASTIL, 'İsviçre'), ['0', 'bileşime göre (T1 × 0,7225)']);        // 16
  assert.deepEqual(oku2(PASTIL, 'Norveç'), ['0', 'bileşime göre (T2)']);
  assert.equal(tarimPayi(BISKUVI, T, ulkeBul('Bosna-Hersek')).pay, null);                 // pay sütununda adı yok: uydurulmaz
});

test('11506 ile eklenen dipnot 11.07.2026’dan önce gösterilmez', () => {
  const var_ = t => tarimPayi('210690980019', t).notlar.some(n => n.no === '3');
  assert.deepEqual(['2026-07-10', '2026-07-11'].map(var_), [false, true]);
});

test('işlenmeyen dönemde ve liste dışı kodda pay yok, GV uydurulmaz', () => {
  assert.equal(tarimPayi(MAKARNA, '2025-06-01'), null); assert.equal(tarimPayi(MAKARNA, '2028-01-05'), null);
  assert.equal(tabloOrani('GV', MAKARNA, '2025-06-01'), null);
  // Ocak 2026: artan vergide 2025 oranı sürer (10790 geçici m.1), 2025 listesi işlenmedi; elle girilir.
  assert.equal(tarimPayi(MAKARNA, '2026-01-31'), null); assert.equal(tabloOrani('GV', MAKARNA, '2026-01-31'), null);
  assert.equal(tabloOrani('GV', MAKARNA, '2026-02-01').start, '2026-02-01');
  assert.equal(tarimPayiVar('870323109011', T), false);
});

test('Tablo 1: alt sınır dahil, üst sınır hariç; oran hatası söylenir', () => {
  const k = (sutYagi, sutProteini, nisasta, seker) => bilesimKodu({ sutYagi, sutProteini, nisasta, seker }, T);
  assert.deepEqual([k(0, 0, 0, 0), k(0, 0, 0, '4,99'), k(0, 0, 0, 5), k(0, 0, 0, 30), k(0, 0, 5, 0)], ['7000', '7000', '7001', '7002', '7005']);
  assert.throws(() => k(50, 40, 20, 0), /toplamı/); assert.throws(() => k(101, 0, 0, 0), /%100/);
  assert.deepEqual(kodTutari('7001', T), { T1: '10.3', T2: '8.8' });
  assert.equal(kodTutari('9999', T), null);
});

test('tutar: €/100 kg × net kg × avro kuru', () => {
  assert.equal(tarimPayiTutari(tarimPayi(MAKARNA, T).pay, { netKg: '1000', euroKuru: '50', tarih: T }).tl, '5335.00');
  assert.equal(tarimPayiTutari(tarimPayi(PASTIL, T, ulkeBul('İsviçre')).pay, { kod: '7001', netKg: '1000', euroKuru: '50', tarih: T }).tl, '3720.88'); // 10,3 × 0,7225 × 500
  assert.throws(() => tarimPayiTutari(tarimPayi(PASTIL, T).pay, { kod: '1', netKg: '1', euroKuru: '1', tarih: T }), /Tablo 2’de yok/);
});

test('Vergi Masası: tarım payı KDV matrahına girer', () => {
  const s = hesap({ gtip: MAKARNA });   // 100.000 + GV 7.700 + İGV 10.000 + pay 5.335; KDV %1
  assert.deepEqual(['gv', 'igv', 'emy', 'kdv'].map(k => tutar(s, k)), [7700, 10000, 5335, 1230.35]);
  assert.equal(s.tamam, true); assert.equal(s.satirlar.find(x => x.key === 'emy').ad, 'Tarım payı');
  assert.equal(tutar(hesap({ gtip: CIKOLATA, tpKod: '7001' }), 'emy'), 5150);
  assert.equal(tutar(hesap({ gtip: CIKOLATA, tpYag: '0', tpProtein: '0', tpNisasta: '0', tpSeker: '29,9' }), 'emy'), 5150);
});

test('Vergi Masası: bilgi eksikken pay sıfır sayılmaz, toplam verilmez; elle yazılan ezilmez', () => {
  for (const g of [{ gtip: MAKARNA, tpKur: '' }, { gtip: MAKARNA, tpKg: '' }, { gtip: CIKOLATA, tpKod: '7001', tpSart: '' }, { gtip: CIKOLATA }, { gtip: CIKOLATA, tpSeker: '10' }, { gtip: CIKOLATA, tpKod: '1' }, { gtip: BISKUVI, mense: 'Bosna-Hersek', tpKod: '7001' }]) {
    const s = hesap(g), ad = JSON.stringify(g);
    assert.deepEqual([tutar(s, 'emy'), tutar(s, 'kdv'), s.toplam, s.tamam], [null, null, null, false], ad);
    assert.notEqual(tutar(s, 'gv'), null, ad);
  }
  assert.match(hesap({ gtip: CIKOLATA, tpKur: '' }).satirlar.find(x => x.key === 'emy').neden, /bileşim.*avro kuru/);
  const elle = hesap({ gtip: CIKOLATA, elle: { emy: { tutar: '0' } } });
  assert.equal(tutar(elle, 'emy'), 0); assert.equal(elle.tamam, true);
  // Avroyla faturada kur kıymetten gelir. Genel miktar brüt olabilir: net ağırlık yerine geçmez (yukarıdaki tpKg: '').
  assert.equal(tutar(hesap({ gtip: MAKARNA, tpKur: '', doviz: 'EUR', kur: '50' }), 'emy'), 5335);
});

test('şarta bağlı muafiyet (dipnot 3–6) sorulmadan sonuç kesinleşmez', () => {
  const kore = { gtip: '190230100000', mense: 'Güney Kore' };
  assert.equal(hesap({ ...kore, tpSart: '' }).tamam, false);
  assert.equal(hesap({ ...kore, tpSart: 'yok:3' }).tamam, false);                       // başka kodun cevabı sayılmaz
  assert.match(hesap({ ...kore, tpSart: '' }).satirlar.find(x => x.key === 'emy').neden, /muafiyet şartı \(dipnot 6\)/);
  const nudil = hesap({ ...kore, tpSart: '6', tpKg: '', tpKur: '' }); assert.equal(tutar(nudil, 'emy'), 0); assert.equal(nudil.tamam, true);
  const degil = hesap({ ...kore, tpSart: 'yok:6' }); assert.equal(tutar(degil, 'emy'), 5335); assert.equal(degil.tamam, true);
  assert.equal(tutar(hesap({ gtip: '190230100000', tpSart: '' }), 'emy'), 20135);         // 40,27 €; Kore dışında dipnot 6 sorulmaz
  assert.equal(tutar(hesap({ gtip: CIKOLATA, tpSart: '3' }), 'emy'), 0);
  for (const d of Object.keys(V.satirlar).filter(k => /\b[345]\b/.test(V.satirlar[k].split('|')[3].replaceAll('.', ' '))))
    if (!tarimPayi(d, T).pay.sifir) assert.equal(hesap({ gtip: d, tpKod: '7001', tpSart: '' }).tamam, false, d);
});

test('menşe tablosunda payı farklı ülkeler ayrı satırdadır', () => {
  const t = menseTablosu(gv, igv, BISKUVI), bul = u => (t.satirlar ?? t).find(s => s.ulkeler.some(x => (x.ad ?? x) === u));
  assert.equal(bul('Almanya').pay, 'bileşime göre (T2)'); assert.notEqual(bul('Bosna-Hersek'), bul('Almanya'));
});

test('geçen yılın oranlarıyla doldururken tarım payı eksik kalır', () => {
  const s = kalemHesapla({ ...bosGirdi('2028-01-05'), gtip: MAKARNA, kiymet: '100', elle: { gv: { oran: '7.7' }, igv: { oran: '10' } } }, { tarimPayiElle: true });
  assert.match(s.satirlar.find(x => x.key === 'emy').neden, /tarım payı alınıyor/i); assert.equal(s.tamam, false);
});
