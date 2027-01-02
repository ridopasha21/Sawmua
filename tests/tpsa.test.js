import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dampingBul, korunmaBul, dampingSatiri, korunmaSatiri, korunmaDonemi, ulkeUyar } from '../modules/tpsa.js';
import { digerSatirlar } from '../modules/vergi-onlem.js';
import { ulkeBul } from '../modules/mense.js';
import { TGTC_KODLARI } from '../data/arsiv/2026/tgtc-kodlari.js';

const veri = JSON.parse(readFileSync(new URL('../data/gumruk/tpsa.json', import.meta.url)));
const tarih = '2026-12-19';
const cetvel = TGTC_KODLARI.split('|').flatMap(g => { const [b, s] = g.split(':'); return s.split(',').map(x => b + x); });
const ilk = onek => cetvel.find(c => c.startsWith(onek));

test('veri: kaynak, liste tarihi ve sitedeki ülke adları', () => {
  assert.match(veri.meta.damping.url, /^https:\/\/ticaret\.gov\.tr\/ithalat\//);
  assert.match(veri.meta.korunma.url, /^https:\/\/ticaret\.gov\.tr\/ithalat\//);
  assert.ok(veri.damping.length > 200 && veri.korunma.length >= 10);
  for (const r of [...veri.damping, ...veri.korunma]) {
    assert.ok(r.kodlar.length && r.kodlar.every(k => /^\d{4,12}$/.test(k)), r.dosya);
    if (r.menseAdi) assert.ok(ulkeBul(r.menseAdi), r.menseAdi);
  }
  for (const r of veri.korunma) assert.ok(r.donemler.every(d => d.bas <= d.bit && d.miktar), r.dosya);
});

test('ulusal haneleri sıfır olan kod alt pozisyonun tamamını kapsar; “hariç” kodlar dışarıda', () => {
  const pol = ilk('550320');
  assert.ok(dampingBul(veri, pol).kesin.some(r => r.madde === 'Polyester Elyaf'));
  assert.equal(dampingBul(veri, '7007.21.20.00.21').kesin.length > 0, true);
  assert.equal(dampingBul(veri, '7007.19.80.00.13').kesin.length, 0); // tebliğde hariç
  const iplik = ilk('550952');
  assert.ok(!dampingBul(veri, iplik).kesin.some(r => r.dosya.startsWith('NGS.225')));
  assert.ok(dampingBul(veri, ilk('550810')).kesin.some(r => r.dosya.startsWith('NGS.225')));
});

test('menşe seçilince yalnız o ülke; AB satırı üye ülkelere uyar', () => {
  const pol = ilk('550320');
  const cin = dampingSatiri(veri, pol, tarih, ulkeBul('Çin'));
  assert.equal(cin.durum, 'var');
  assert.ok(cin.liste.every(x => !/Hindistan/.test(x)));
  const abd = dampingSatiri(veri, pol, tarih, ulkeBul('ABD'));
  assert.equal(abd.durum, 'yok');
  assert.match(abd.metin, /ABD menşei için önlem yok/);
  const ab = veri.damping.find(r => r.ab);
  assert.ok(ab);
  assert.equal(ulkeUyar(ab, ulkeBul('Almanya')), true);
  assert.equal(ulkeUyar(ab, ulkeBul('Çin')), false);
  if (ab.abHaric.length) assert.equal(ulkeUyar(ab, ulkeBul(ab.abHaric[0])), false);
});

test('ABD menşeli önlem AB üyelerine değil ABD’ye uyar (PVC, 2021/29)', () => {
  const pvc = '390410000019';
  assert.match(dampingSatiri(veri, pvc, tarih, ulkeBul('ABD')).liste.join(' '), /ABD: %7,93/);
  assert.match(dampingSatiri(veri, pvc, tarih, ulkeBul('Almanya')).liste.join(' '), /Almanya: %7,93/); // listede ayrı satır
  assert.equal(dampingSatiri(veri, pvc, tarih, ulkeBul('İtalya')).durum, 'yok');
  for (const r of veri.damping) assert.equal(Boolean(r.ab), /^(AB\b|Avrupa Birliği)/.test(r.ulke), r.dosya + ' ' + r.ulke);
});

test('firma bazlı oran açıkça yazılır, tahmin edilmez', () => {
  const s = dampingSatiri(veri, '9021.29.00.00.00', tarih, ulkeBul('Güney Kore'));
  assert.equal(s.durum, 'var');
  assert.ok(s.liste.some(x => /firmaya göre/.test(x)));
});

test('korunma: vergiye esas tarihe göre dönem tutarı; süresi dolan önlem “Bilgi”', () => {
  const pet = korunmaBul(veri, '3907.61.00.00.00').kesin[0];
  assert.match(korunmaDonemi(pet, '2026-12-19').miktar, /120 ABD Doları\/Ton/);
  assert.match(korunmaDonemi(pet, '2027-01-15').miktar, /115 ABD Doları\/Ton/);
  assert.equal(korunmaSatiri(veri, '3907.61.00.00.00', tarih).durum, 'var');
  // PET cips 12.12.2026'da bitiyordu; 12117 sayılı Kararla 2029'a uzatıldı (RG_GUNCELLEME).
  const cips = korunmaSatiri(veri, '3907.69.00.00.00', tarih);
  assert.equal(cips.durum, 'var'); assert.match(cips.liste[0], /0,048/);
  assert.equal(korunmaSatiri(veri, '3907.69.00.00.00', '2026-12-10').durum, 'var');
  // Ülkeye özgü önlem (İran düz cam) başka menşede yok
  const cam = ilk('7005');
  assert.equal(korunmaSatiri(veri, cam, tarih, ulkeBul('İran')).durum, 'var');
  assert.equal(korunmaSatiri(veri, cam, tarih, ulkeBul('Çin')).durum, 'yok');
});

test('cetvelde olmayan kod eşleştirilmez, aynı alt pozisyonda uyarı verir', () => {
  const s = dampingSatiri(veri, ilk('441113'), tarih);
  assert.equal(s.durum, 'bilgi');
  assert.match(s.metin, /2026 cetvelinde yok/);
});

test('ortak listede önlemsiz GTİP “Yok”, önlemli GTİP “Var”', () => {
  const bul = (s, id) => s.find(x => x.id === id);
  const yok = digerSatirlar('0101.21.00.00.00', tarih, { tpsa: veri });
  assert.equal(bul(yok, 'damping').durum, 'yok');
  assert.equal(bul(yok, 'korunma').durum, 'yok');
  const var_ = digerSatirlar('3907.61.00.00.00', tarih, { tpsa: veri });
  assert.equal(bul(var_, 'korunma').durum, 'var');
});

test('11509 dönemleri, geçici kontenjan ve 2026/10 yayımı', () => {
  const kod = '390761000000';
  const pet = korunmaBul(veri, kod).kesin[0];
  const satir = t => korunmaSatiri(veri, kod, t);
  assert.match(satir('2026-07-18').liste.join(' '), /100 ABD.*11\.079 ton/);
  for (const [bas, bit, tutar, toplamTon, ulkeTon] of [
    ['2026-07-19', '2026-12-30', 120, 12041, 4014],
    ['2026-12-31', '2027-12-30', 115, 24081, 8027],
    ['2027-12-31', '2028-12-30', 110, 24081, 8027],
  ]) {
    for (const t of [bas, bit]) {
      assert.deepEqual(korunmaDonemi(pet, t), {bas, bit, miktar: tutar + ' ABD Doları/Ton', kontenjan: {toplamTon, ulkeTon}});
      assert.equal(satir(t).durum, t < '2027' ? 'var' : 'bilgi');
      assert.doesNotMatch(satir(t).liste.join(' '), /11\.079/);
    }
  }
  assert.doesNotMatch(JSON.stringify(satir('2026-07-24')), /TPS-0951|150 ton|2026\/10/);
  assert.match(satir('2026-07-25').liste.join(' '), /2026\/10.*TPS-0951.*150 ton/);
  assert.equal(korunmaDonemi(pet, '2028-12-31'), null);
  assert.equal(satir('2028-12-31').durum, 'bilgi');
});

test('12117 ve 2026/11 geçerlilik, yayım, menşe ve lisans koşulları', () => {
  const metin = t => korunmaSatiri(veri, '390769000000', t, ulkeBul('Çin')).liste.join(' ');
  assert.doesNotMatch(metin('2026-12-12'), /10\.926|TPS-0951|2026\/11/);
  assert.match(metin('2026-12-13'), /10\.926.*3\.642.*13.12.2026.*29.12.2026.*henüz/);
  assert.doesNotMatch(metin('2026-12-29'), /henüz/);
  assert.match(metin('2027-01-01'), /Menşe tek başına.*TPS-0951.*tek ülke.*20 ton.*30 gün.*ithalat işlemleri tamamlanmalı.*Tescilde.*44 no/);
  for (const kod of ['390769000001', '390761000001', '390769', '390770000000'])
    assert.equal(korunmaBul(veri, kod).kesin.length, 0);
});

test('2027 PET alt kodlarında yalnız karar bilgisi verilir', () => {
  for (const kod of ['390761100000', '390761900000', '390769100000', '390769900000']) {
    const s = korunmaSatiri(veri, kod, '2027-01-02');
    assert.equal(s.durum, 'bilgi');
    assert.equal(s.donemDisi, 'kontrol');
    assert.match(s.liste[0], /kapsamı doğrulanmadı/);
    assert.match(s.liste[1], kod.startsWith('390761') ? /115 ABD/ : /0,048 ABD/);
    assert.equal(korunmaSatiri(veri, kod, '2026-12-30').liste, undefined);
  }
  assert.equal(korunmaSatiri(veri, '390761100000', '2028-12-31').liste, undefined);
});

import { YASSI_CELIK_EK1 } from '../data/yassi-celik-2026-17.js';
import { TGTC_KODLARI as kodlar27 } from '../data/tgtc-kodlari.js';

const celik = (kod, gun, esya) => dampingBul(veri, kod, gun, esya).kesin.filter(r => r.teblig === '2026/17');
test('2026/17 iki Ek-1 ve iki cetvelde 98 tam kod, yalnız Çin ve Kore', () => {
  const yeni = new Set(kodlar27.split('|').flatMap(g => {
    const [b, s] = g.split(':');
    return s.split(',').map(x => b + x);
  }));
  assert.equal(new Set(YASSI_CELIK_EK1).size, 98);
  for (const k of YASSI_CELIK_EK1) {
    assert.ok(cetvel.includes(k) && yeni.has(k), k);
    for (const gun of ['2026-06-16', '2026-12-30', '2026-12-31', '2027-01-30']) {
      const rows = celik(k, gun);
      assert.deepEqual(rows.map(r => [r.menseAdi, r.oran]), [['Çin', '%22,37-%32,40'], ['Güney Kore', '%10,48-%27,00']]);
      assert.ok(rows.every(r => r.rgTarih === '2026-06-16' && r.firma && !ulkeUyar(r, ulkeBul('Japonya'))));
    }
  }
  for (const k of ['722599000010','722699700011','722699700019','720916909011','720917909011','720918919011','720918999011'])
    assert.equal(celik(k, '2026-12-31').length, 0);
  assert.equal(celik('722599000021', '2026-06-15').length, 0);
});

test('2026/17 Ek m.1 yalnız taşıt imalatı ve koda uygun nitelikle 31 Aralık’ta başlar', () => {
  const lp = { lp: true }, ileri = { ileriYuksekDayanim: true, mpa: 780 };
  for (const [k, n] of [['721049009011', lp], ['722550800012', ileri], ['722592000010', lp], ['722592000010', ileri]]) {
    const e = { ...n, yalnizTasitImali: true };
    assert.equal(celik(k, '2026-12-30', e).length, 2);
    assert.equal(celik(k, '2026-12-31', e).length, 0);
    assert.equal(celik(k, '2026-12-31', n).length, 2);
    assert.equal(celik(k, '2026-12-31', { yalnizTasitImali: true }).length, 2);
    assert.match(celik(k, '2026-12-31')[0].aciklama.join(), /YGM/);
  }
  for (const [k, n] of [['721049009011', ileri], ['722550800012', lp], ['722592000010', { ...ileri, mpa: 779 }]])
    assert.equal(celik(k, '2026-12-31', { ...n, yalnizTasitImali: true }).length, 2);
});

test('2026/17 m.5 belge usulü 30 Ocak’ta değişir, zincirleme muafiyet yok', () => {
  for (const k of ['722599000029', '722699700029']) {
    assert.match(celik(k, '2027-01-29')[0].aciklama.join(), /2025\/1/);
    const not = celik(k, '2027-01-30')[0].aciklama.join();
    assert.match(not, /YGM/);
    assert.doesNotMatch(not, /2025\/1/);
    for (const [boyali, cinkoYuzdesi, sayi] of [[true, 89, 2], [false, 90, 2], [false, 89, 0]])
      assert.equal(celik(k, '2027-01-30', { boyali, cinkoYuzdesi }).length, sayi);
  }
});

test('2026/17 kartta menşeyi süzer ve iki yürürlük tarihini ayırır', () => {
  for (const ad of ['Çin', 'Güney Kore']) {
    const satir = gun => dampingSatiri(veri, '721049009011', gun, ulkeBul(ad));
    assert.doesNotMatch(satir('2026-12-30').liste.join(), /yağlayıcı fosfat/);
    assert.match(satir('2026-12-31').liste.join(), /yağlayıcı fosfat/);
    assert.match(satir('2027-01-29').liste.join(), /2025\/1/);
    assert.doesNotMatch(satir('2027-01-30').liste.join(), /2025\/1/);
  }
  const diger = dampingSatiri(veri, '721049009011', '2027-01-30', ulkeBul('Japonya'));
  assert.doesNotMatch((diger.liste ?? []).join(), /2026\/17/);
});

test('2026/17: 2027 tarihinde liste uyarısı çelik kaydının güncelliğini gizlemez', () => {
  const s = dampingSatiri(veri, '721049009011', '2027-01-30', ulkeBul('Çin'));
  assert.equal(s.durum, 'var');
  assert.match(s.metin, /^2026\/17 kaydı 31\.12\.2026 değişikliğiyle güncel.*muafiyet şartlarını.*Diğer kayıtlar: Bakanlık listesi 26\.11\.2026/);
  assert.match(s.kaynak.url, /20261231-22/);
  assert.equal(dampingSatiri(veri, '902129000000', '2027-01-30', ulkeBul('Güney Kore')).durum, 'bilgi');
});
