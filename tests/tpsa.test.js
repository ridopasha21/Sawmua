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
