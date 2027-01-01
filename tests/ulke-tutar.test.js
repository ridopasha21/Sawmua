import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { araToplamNedeni, ortakOnlemNotlari, satirTutarlari, tutarHazirla, ulkeSatirlari, yuzdeAraligi } from '../modules/ulke-tutar.js';
import { ULKELER } from '../modules/mense.js';

const oku = ad => JSON.parse(readFileSync(new URL('../data/' + ad, import.meta.url)));
const gv = oku('arsiv/2026/ulkeler.json'), igv = oku('arsiv/2026/igv-ulkeler.json'), tpsa = oku('gumruk/tpsa.json'), tarih = '2026-12-19';
function kur(gtip, kiymet = '100000', oranlar = {}, gun = tarih) {
  const v = { gtip, tarih: gun, kiymet, gv: { ...gv, tarih: gun }, igv, tpsa }, hazir = tutarHazirla(v), satirlar = ulkeSatirlari(v), bul = ad => satirlar.find(s => s.ulkeler.includes(ad));
  return { hazir, satirlar, bul, tutarlar: ad => satirTutarlari(bul(ad), { ...v, oranlar, hazir }), tutar: ad => satirTutarlari(bul(ad), { ...v, oranlar, hazir })[0] };
}

test('damping oranı: yalnız CIF yüzdesi hesaba girer', () => {
  assert.deepEqual(yuzdeAraligi('%10,48-%27,00'), { enAz: '10.48', enCok: '27.00' });
  assert.deepEqual(yuzdeAraligi('6,2-%12'), { enAz: '6.2', enCok: '12' });
  assert.deepEqual(yuzdeAraligi('%12, %16, %24'), { enAz: '12', enCok: '24' });
  for (const x of ['0,21 $/Kg', '%15-%25, 140-320 $/Kg', '% 25 (Azami 3 $/Kg)', '', null]) assert.equal(yuzdeAraligi(x), null, String(x));
  // Listede dolar yazmayan her oran çözülebilmeli; yeni bir yazım biçimi sessizce atlanmasın.
  for (const r of tpsa.damping) if (!r.oran.includes('$')) assert.ok(yuzdeAraligi(r.oran), r.dosya + ' ' + r.oran);
});

test('tutar elle yapılan hesapla aynı: GV, İGV ve KDV zinciri', () => {
  const k = kur('620342310000'); // Çin: GV %12, İGV %39, KDV %10
  assert.equal(k.tutar('Çin').toplam, 6610000n); // 12.000 + 39.000 + 15.100
  assert.equal(k.tutar('Almanya').toplam, 1000000n);
  assert.equal(new Set(k.satirlar.flatMap(s => s.ulkeler)).size, ULKELER.length);
});

test('damping KDV matrahına girer; önlemli ülke Diğer Ülkeler’den ayrılır', () => {
  const k = kur('390410000019');
  // ABD: CIF 100.000, GV %6,5, damping %7,93, KDV %20
  assert.deepEqual(k.tutar('ABD'), { rejim: '', toplam: 2780000n, eksik: [], damping: { enAz: 3731600n, enCok: 3731600n, sart: '' } });
  assert.deepEqual(k.bul('ABD').ulkeler, ['ABD']);
  assert.equal(k.bul('ABD').digerUlkeler, false);
  assert.equal(k.bul('Arjantin').digerUlkeler, true);
  assert.equal(k.tutar('İtalya').damping, null);
});

test('miktara bağlı ya da indirimli damping tutara eklenmez, metni kalır', () => {
  const k = kur('550320000011');
  assert.equal(k.tutar('Çin').damping, null);
  assert.match(k.bul('Çin').onlem.satirlar[0], /0,21 \$\/Kg.*tutara eklenmedi/);
  assert.equal(k.tutar('Hindistan').damping, null); // oran bu kodda yarıya indirildi, aralık kullanılmaz
  assert.match(ortakOnlemNotlari(tpsa, '550320000011', tarih).join(), /bütün ülkeler/);
});

test('eksik vergi sıfır sayılmaz', () => {
  const tarim = kur('190531300000'); // bisküvi: tarım payı net kiloya ve bileşime bağlı
  assert.deepEqual([tarim.tutar('ABD').toplam, tarim.tutar('ABD').eksik], [null, ['Tarım payı']]);
  assert.notEqual(tarim.bul('ABD').pay, 'yok');
  const paysiz = tarim.satirlar.find(s => s.pay === 'yok'), pay = tarim.tutar(paysiz.ulkeler[0]).toplam;
  assert.ok(pay > 0n); // payı olmayan ülkede tutar verilir
  const kosullu = kur('300610902019'); // KDV %10 ya da %20
  assert.deepEqual(kosullu.hazir.sorulacak.map(x => x.key), ['kdv']);
  assert.deepEqual(kosullu.tutar('Almanya').eksik, ['KDV']);
  assert.notEqual(kur('300610902019', '100000', { kdv: '10' }).tutar('Almanya').toplam, null);
  assert.equal(kur('220830300000').hazir.masa, true);
  assert.match(kur('620342310000', 'abc').hazir.hata, /geçerli bir tutar/);
});

test('eski tarihte ya da liste yokken “önlem yok” denmez', () => {
  assert.match(ortakOnlemNotlari(null, '390410000019', tarih)[0], /yüklenemedi/);
  assert.match(ortakOnlemNotlari(tpsa, '390410000019', '2025-06-01')[0], /işlenmedi/);
});

test('birden çok menşe rejimi: biri seçilmez, her rejimin tutarı adıyla döner', () => {
  const k = kur('030191900011', '100000', {}, '2026-12-22'); // Malezya, KDV %1
  assert.deepEqual(k.tutarlar('Malezya').map(t => [t.rejim.split(':')[0].split(' (')[0], t.toplam]), [['TPS-OIC', 2625000n], ['Malezya', 3534000n], ['Diğer Ülkeler', 3837000n]]);
  assert.deepEqual(k.bul('Malezya').ulkeler, ['Malezya']);
});

test('önlemin ürün şartı yazılır; bütün ülkelere korunma varsa tutar ara toplamdır', () => {
  assert.match(kur('390410000019').bul('ABD').onlem.satirlar[0], /yalnız tebliğdeki ürün: PVC-S/);
  assert.equal(araToplamNedeni(tpsa, '550320000011', tarih), 'önlem hariç');
  assert.equal(araToplamNedeni(tpsa, '390410000019', tarih), '');
  assert.match(ortakOnlemNotlari(tpsa, '550320000011', tarih).join(' '), /askıya alınmış olabilir/);
});

test('aralığın nedeni tahmin edilmez; liste doğrulanmadıysa her tutar ara toplamdır', () => {
  const k = kur('540761301000'); // Çin: 2026/14 m.5/1, oran gramaja göre
  assert.equal(k.tutar('Çin').damping.sart, '110 g/m² ve altı %21,13; üstü %42,44');
  assert.doesNotMatch(k.bul('Çin').onlem.satirlar.join(), /firmaya/);
  assert.match(kur('550921000000').bul('Malezya').onlem.satirlar[0], /firmaya ya da ürün özelliğine göre değişir; ayrım Tebliğ 2026\/32/);
  assert.equal(araToplamNedeni(null, '390410000019', tarih), 'önlem doğrulanmadı');
  assert.equal(araToplamNedeni(tpsa, '390410000019', '2025-06-01'), 'önlem doğrulanmadı');
});

test('maktu ve bileşik gümrük vergisi: metni satırda, tutarı eksik; sıfır sayılmaz', () => {
  const k = kur('910111000000'), cin = k.bul('Çin');
  assert.equal(cin.gvIfade, '%4,5 (en az 0,3 €/adet, en çok 0,8 €/adet)');
  assert.equal(k.tutar('Çin').toplam, null); assert.deepEqual(k.tutar('Çin').eksik, ['GV']);
  assert.notEqual(k.bul('Birleşik Arap Emirlikleri'), cin); assert.equal(k.bul('Birleşik Arap Emirlikleri').digerUlkeler, false);
  assert.equal(k.bul('Arjantin').digerUlkeler, true);
  assert.ok(k.tutar('Almanya').toplam > 0n); // vergisi %0: KDV’si hesaplanır
});
