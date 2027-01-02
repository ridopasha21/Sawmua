import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { kodSonucu, pozisyonAgaci, sonrakiSoru, soruCumlesi, yapraklar } from '../modules/ayirt-edici.js';

const oku = yol => JSON.parse(readFileSync(new URL('../data/' + yol, import.meta.url)));
const TARIH = '2026-12-22';
const veri = { gozetim: oku('gumruk/gozetim.json'), tpsa: oku('gumruk/tpsa.json'), ihtisas: oku('gumruk/ihtisas.json'), ugd: oku('gumruk/urun-guvenligi.json'), izin: oku('gumruk/ithalat-izin.json') };

test('pozisyon ağaçları cetveldeki bütün 12 haneli kodları bir kez kapsar', () => {
  for (const ad of readdirSync(new URL('../data/tarife/agac/', import.meta.url))) {
    const { satirlar } = oku('tarife/agac/' + ad), kodlar = satirlar.map(r => r[0]).filter(k => k.length === 12);
    const poz = [...new Set(kodlar.map(k => k.slice(0, 4)))], cikan = poz.flatMap(p => yapraklar(pozisyonAgaci(satirlar, p)).filter(k => k.startsWith(p)));
    assert.deepEqual(cikan.sort(), [...kodlar].sort(), ad);
  }
});
test('soru cümlesi yalnız ortak ölçütten kurulur', () => {
  const s = (...m) => soruCumlesi(m).soru, genel = 'Eşya bunlardan hangisine uyuyor?';
  assert.equal(s('Gücü 50 kW.ı geçmeyenler', 'Gücü 50 kW.ı geçen fakat 100 kW.ı geçmeyenler', 'Diğerleri'), 'Gücü kaç kW?');
  assert.equal(s('Silindir hacmi 325 cm3.ü geçmeyenler', 'Silindir hacmi 325 cm3.ü geçenler'), 'Silindir hacmi kaç cm³?');
  assert.equal(s('Yünden veya ince hayvan kıllarından', 'Pamuktan', 'Sentetik liflerden'), 'Hangi maddeden yapılmış?');
  assert.equal(s('Erkekler için', 'Kadınlar için'), 'Erkek için mi, kadın için mi?');
  assert.equal(s('Kazanlar', 'Aksam ve parçalar'), 'Eşyanın kendisi mi, parçası mı?');
  // Ölçüte başka koşul karışınca, birimler ayrışınca ya da ölçüt ortak değilse uydurulmaz.
  assert.equal(s('Genişliği 500 mm.yi geçen ve sadece yüzey işçiliğine tabi tutulmuş olanlar', 'Diğerleri'), genel);
  assert.equal(s('Gücü 1 kW.ı geçmeyenler', 'Gücü 500 W.ı geçmeyenler'), genel);
  assert.equal(s('Çıkış gücü 18 W.ı geçmeyen senkron motorlar', 'Diğerleri'), genel);
  assert.equal(s('Atlar', 'Eşekler', 'Diğerleri'), genel);
  assert.equal(s('Diğerleri', 'Diğerleri'), genel);
});
test('yalnız sonucu değiştiren ayrım sorulur; soru bitince kalan kodların sonucu aynıdır', () => {
  const S = k => kodSonucu(k, TARIH, veri); let soru = 0;
  for (const p of ['8415', '1806', '0403', '8703', '6403', '2208', '0101']) {
    const kok = pozisyonAgaci(oku('tarife/agac/' + p.slice(0, 2) + '.json').satirlar, p), biten = [];
    (function gez(d) {
      const s = sonrakiSoru(d, S);
      if (s.bitti) { assert.equal(new Set(s.kodlar.map(k => S(k).anahtar)).size, 1, p); biten.push(...s.kodlar); return; }
      soru++; assert.ok(s.secenekler.length > 1 && s.sonuclar > 1, p); s.secenekler.forEach(o => gez(o.dugum));
    })(kok);
    assert.deepEqual(biten.sort(), yapraklar(kok).sort(), p + ': hiçbir kod kaybolmaz');
  }
  assert.ok(soru > 20);
});
test('vergi kaydı olmayan kodlar birbirinin aynısı sayılmaz; soru tek koda kadar sürer', () => {
  const S = k => kodSonucu(k, TARIH, veri), ozel = pozisyonAgaci(oku('tarife/agac/99.json').satirlar, '9919'), s = sonrakiSoru(ozel, S);
  assert.ok(S('991900000011').bilinmeyen.includes('GV')); assert.equal(s.bitti, false); assert.equal(s.bilinmeyen, s.kodlar.length);
  for (const o of s.secenekler) for (const y of o.dugum.cocuk) assert.equal(sonrakiSoru(y, S).kodlar.length, 1);
});
test('bilinmeyen oran sıfır sayılmaz; belge metinleri okunur', () => {
  const s = kodSonucu('220830300000', TARIH, veri);
  assert.equal(s.yuk, null); assert.match(s.vergi['ÖTV'], /III sayılı liste/);
  const izinli = ['930200000000', '360410000000', '380861000000'].map(k => kodSonucu(k, TARIH, veri)).flatMap(x => x.belge);
  assert.ok(izinli.length); assert.ok(izinli.every(b => !/object|undefined/.test(b.metin)));
});

test('sınıflandırma modu vergisi aynı olan kodları da tek koda kadar ayırır', () => {
  const S = k => kodSonucu(k, TARIH, veri), kok = pozisyonAgaci(oku('tarife/agac/85.json').satirlar, '8501'), biten = [];
  let esit = 0;
  (function gez(d) {
    const s = sonrakiSoru(d, S, { hepsi: true });
    if (s.bitti) { assert.equal(s.kodlar.length, 1); biten.push(...s.kodlar); return; }
    if (s.sonuclar === 1) { esit++; assert.equal(sonrakiSoru(d, S).bitti, true); }
    s.secenekler.forEach(o => gez(o.dugum));
  })(kok);
  assert.ok(esit > 0); assert.deepEqual(biten.sort(), yapraklar(kok).sort());
});
