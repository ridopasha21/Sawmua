// Maktu ve bileşik gümrük vergisi: beklenen değerler 3350 sayılı Karar’ın II sayılı listesinden (konsolide, 27.08.2026) elle yazıldı.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { OZGUL_GV_2026 as V } from '../data/ozgul-gv-2026.js';
import { ozgulGereken, ozgulMetni, ozgulSatir, ozgulTutar } from '../modules/ozgul-gv.js';
import { ULKELER, menseOrani, menseTablosu, ulkeBul } from '../modules/mense.js';
import { gunlukUlkeVerisi, tabloOrani } from '../modules/gumruk-tablosu.js';
import { bosGirdi, kalemHesapla, kemtSatiri } from '../modules/hesap-motoru.js';
import { gecenYilOranlari } from '../modules/gecen-yil.js';
import { oranImzasi, vergiOzeti } from '../modules/gtip-karti.js';
import { digerSatirlar } from '../modules/vergi-onlem.js';

const T = '2026-12-01', oku = ad => JSON.parse(readFileSync(new URL('../data/arsiv/2026/' + ad, import.meta.url))), ulkeler = oku('ulkeler.json'), igvUlkeler = oku('igv-ulkeler.json');
const gun = t => ({ gv: gunlukUlkeVerisi(ulkeler, 'GV', t), igv: gunlukUlkeVerisi(igvUlkeler, 'İGV', t) }), veri = gun(T);
const VERMUT = '220510100000', ETIL = '220710009011', TUZ = '250100910000', KOKU = '330210100000', FILM = '370610990000', HALI = '570110900011', CAM = '700312991000', DTO_CAM = '700420991000',
  SAAT = '910111000000', KASA = '911110000000', ROM = '220840110000', SURUP = '210690200000';
const ulke = (d, u, t = T) => { const g = menseOrani(t === T ? veri.gv : gun(t).gv, d, ulkeBul(u)).GV; return g.ifade ? ozgulMetni(g.ifade) : g.oran; };
const hesap = (g, t = T) => kalemHesapla({ ...bosGirdi(t), kiymet: '100000', gvKur: '50', ...g }, { mense: t === T ? veri : gun(t) });
const satir = (s, key) => s.satirlar.find(x => x.key === key), tutar = (s, key = 'gv') => { const t = satir(s, key).tutar; return t === null ? null : Number(t) / 100; };

test('76 kod; sütunlar ülke tablosuyla aynı sırada, sayı olan hücreler aynı', () => {
  const kodlar = Object.keys(V.satirlar);
  assert.equal(kodlar.length, 76);
  for (const d of kodlar) {
    const o = ozgulSatir(d, T), [s, , v] = ulkeler.satirlar[d].split('|'), sema = ulkeler.sayfalar[+s].sutunlar, sayilar = v.split(',');
    assert.deepEqual(sema.map(x => x.gruplar), o.sutunlar, d); assert.ok(sema.every(x => x.tur === 'GV'), d);
    sayilar.forEach((x, i) => x === '' ? assert.match(o.oranlar[i], /[%/]/, d) : assert.equal(o.oranlar[i], x, d));
    assert.equal(tabloOrani('GV', d, T), null); assert.ok(tabloOrani('İGV', d, T), d);   // İGV artık “uygulanmaz” ya da oran olarak gelir
    assert.ok(ozgulGereken(o.diger).olcu, d);
    for (const u of ULKELER) { const m = menseOrani(veri.gv, d, u); assert.ok(m.GV.ifade || m.GV.oran !== null || m.dto?.oran, d + ' ' + u.ad); }
  }
});

test('Diğer Ülkeler metinleri', () => {
  const m = d => ozgulMetni(ozgulSatir(d, T).diger);
  assert.equal(m(VERMUT), '10,9 €/hl');
  assert.equal(m('220510900011'), '0,9 €/%vol/hl + 6,4 €/hl');
  assert.equal(m(SURUP), '%17,3 (en az 1 €/%vol/hl)');
  assert.equal(m(TUZ), '2,6 €/1000 kg net');
  assert.equal(m(FILM), '5 €/100 m');
  assert.equal(m(HALI), '%8 (en çok 2,8 €/m²)');
  assert.equal(m(CAM), '%3,8 (en az 0,6 €/100 kg brüt)');
  assert.equal(m(SAAT), '%4,5 (en az 0,3 €/adet, en çok 0,8 €/adet)');
  assert.equal(m(KASA), '0,5 €/adet (en az %2,7, en çok %4,6)');
});

test('ülke sütunları ve dipnotlar', () => {
  assert.equal(ulke(SAAT, 'Almanya'), '0');
  assert.equal(ulke(SAAT, 'Birleşik Arap Emirlikleri'), '%2,9 (en az 0,2 €/adet, en çok 0,5 €/adet)');
  assert.equal(ulke(SAAT, 'Çin'), '%4,5 (en az 0,3 €/adet, en çok 0,8 €/adet)');
  assert.equal(ulke('910820000000', 'Kenya'), '1.5');
  assert.equal(ulke(VERMUT, 'Kenya'), '7,6 €/hl');
  assert.equal(ulke(VERMUT, 'Şili'), '0'); assert.equal(ulke(VERMUT, 'Gürcistan'), '0');            // dipnot 5 ve 2
  assert.equal(ulke(ETIL, 'İran'), '0');                                                            // dipnot 7
  assert.equal(ulke(ETIL, 'Norveç'), '19,2 €/hl'); assert.equal(ulke(ETIL, 'İsviçre'), '0');        // dipnot 9: DÜ sütunundaki vergi
  assert.equal(ulke(KOKU, 'Mısır'), '%17,3 (en az 1 €/%vol/hl)'); assert.equal(ulke(KOKU, 'Fas'), '0'); // 1. sütunun 2 nolu dipnotu
  assert.equal(ulke(DTO_CAM, 'Irak'), null); assert.equal(ulke(DTO_CAM, 'Çin'), '%4,4 (en az 0,4 €/100 kg brüt)');
});

test('Ocak 2026: hiçbir sütunda vergi artmadı, 1 Ocak’tan başlayarak 2026 oranı geçerlidir', () => {
  // Katar bu kodlarda 2025’te de Diğer Ülkeler vergisindeydi: 10130 sayılı Karar’ın Katar listesinde 76 kodun hiçbiri yok.
  const u25 = JSON.parse(readFileSync(new URL('../data/arsiv/2025/ulkeler.json', import.meta.url), 'utf8'));
  const katar = u25.sutunDegisim.find(x => x.karar === 10130), kodlar = new Set();
  for (const g of Object.values(katar.oranlar).flatMap(x => x.split('|'))) { const [bas, son] = g.split(':'); for (const k of son.split(',')) kodlar.add(bas.replace('.', '') + k); }
  assert.ok(kodlar.size > 4000 && kodlar.has('250100100000'));
  for (const d of Object.keys(V.satirlar)) {
    assert.ok(!kodlar.has(d), d);
    for (const u of ['Katar', 'Venezuela', 'Birleşik Arap Emirlikleri', 'Çin']) assert.equal(ulke(d, u, '2026-01-02'), ulke(d, u), d + ' ' + u);
  }
  assert.equal(ulke(TUZ, 'Katar', '2026-01-31'), '2,6 €/1000 kg net'); assert.equal(ulke(HALI, 'Katar', '2026-01-31'), '%8 (en çok 2,8 €/m²)');
  assert.equal(ulke(HALI, 'Venezuela', '2026-01-02'), '0');                                 // 2025’te %1,1 (en çok 0,4 €/m²); düştü
  assert.equal(ozgulSatir(SAAT, '2025-12-31'), null); assert.equal(ozgulSatir(SAAT, '2028-01-01'), null);
});

test('tutar: toplam, en az, en çok', () => {
  const t = (d, g) => ozgulTutar(ozgulSatir(d, T).diger, { kur: '50', ...g });
  assert.equal(t(VERMUT, { olcu: '1000' }), '5450.00');                                   // 10,9 × 10 hl × 50
  assert.equal(t('220510900011', { olcu: '1000', derece: '15' }), '9950.00');             // (0,9 × 15 + 6,4) × 10 × 50
  assert.equal(t(TUZ, { olcu: '20000' }), '2600.00');
  assert.equal(t(FILM, { olcu: '300' }), '750.00');
  assert.equal(t(HALI, { kiymet: '100000', olcu: '10' }), '1400.00');                     // %8 = 8.000; en çok 2,8 × 10 × 50
  assert.equal(t(HALI, { kiymet: '100000', olcu: '100' }), '8000.00');
  assert.equal(t(CAM, { kiymet: '1000', olcu: '1000' }), '300.00');                       // %3,8 = 38; en az 0,6 × 10 × 50
  assert.equal(t(SAAT, { kiymet: '100000', olcu: '10' }), '400.00'); assert.equal(t(SAAT, { kiymet: '1000', olcu: '10' }), '150.00'); assert.equal(t(SAAT, { kiymet: '5000', olcu: '10' }), '225.00');
  assert.equal(t(KASA, { kiymet: '100000', olcu: '10' }), '2700.00'); assert.equal(t(KASA, { kiymet: '1000', olcu: '10' }), '46.00'); assert.equal(t(KASA, { kiymet: '8000', olcu: '10' }), '250.00');
  assert.throws(() => t(ROM, { olcu: '10', derece: '101' }), /%100/); assert.throws(() => t(VERMUT, { olcu: '0' }), /sıfırdan büyük/);
});

test('Vergi Masası: tutar KDV matrahına girer, KEMT satırına aktarılır', () => {
  const s = hesap({ gtip: SAAT, miktar: '10' });
  assert.equal(tutar(s), 400); assert.equal(satir(s, 'gv').kaynak, 'oto'); assert.equal(s.tamam, true, JSON.stringify(s.eksik));
  const beklenen = 100000 + 400 + tutar(s, 'igv') + tutar(s, 'otvTotal');
  assert.equal(tutar(s, 'kdv'), Math.round(beklenen * 0.2 * 100) / 100);
  assert.equal(kemtSatiri(s).gv, '400,00');
  assert.equal(tutar(hesap({ gtip: SAAT, miktar: '10', mense: 'Birleşik Arap Emirlikleri' })), 250);
  assert.equal(tutar(hesap({ gtip: SAAT, miktar: '10', mense: 'Almanya', gvKur: '' })), 0);
  assert.equal(tutar(hesap({ gtip: ROM, birim: 'şişe', miktar: '1000', hacim: '700', derece: '40' })), 9520);   // 7 hl × (0,6 × 40 + 3,2) × 50
  assert.equal(tutar(hesap({ gtip: SAAT, miktar: '10', doviz: 'EUR', kiymet: '2000', kur: '50', gvKur: '' })), 400);
  assert.equal(tutar(hesap({ gtip: SAAT, miktar: '1000', esas: 'FOB', kiymet: '90000', navlun: '9000', sigorta: '1000' })), 15000);  // %4,5 = 4.500; en az 0,3 × 1000 × 50
  assert.equal(tutar(hesap({ gtip: CAM, birim: 'kg', gvOlcu: '1', esas: 'FOB', kiymet: '90000', navlun: '9000', sigorta: '1000' })), 3800);
});

test('bilgi eksikken vergi sıfır sayılmaz, toplam verilmez; elle yazılan ezilmez', () => {
  for (const [g, r] of [[{ gtip: SAAT, gvKur: '' }, /avro kuru/], [{ gtip: SAAT, birim: 'kg' }, /adet/], [{ gtip: TUZ, birim: 'kg', miktar: '500' }, /net ağırlık/], [{ gtip: CAM, birim: 'kg', miktar: '500' }, /brüt ağırlık/],
    [{ gtip: ROM, birim: 'litre' }, /alkol derecesi/], [{ gtip: CAM, gvOlcu: '5', esas: 'FOB' }, /navlun ve sigorta/], [{ gtip: DTO_CAM, gvOlcu: '5' }, /DTÖ/], [{ gtip: DTO_CAM, gvOlcu: '5', mense: 'Irak' }, /DTÖ/], [{ gtip: VERMUT, gvOlcu: 'x' }, /geçerli bir sayı/]]) {
    const s = hesap(g), ad = JSON.stringify(g);
    assert.deepEqual([tutar(s), tutar(s, 'kdv'), s.toplam, s.tamam], [null, null, null, false], ad); assert.match(satir(s, 'gv').neden, r, ad);
  }
  assert.equal(tutar(hesap({ gtip: DTO_CAM, gvOlcu: '5', mense: 'Çin' })), 4400);
  const elle = hesap({ gtip: SAAT, gvKur: '', elle: { gv: { tutar: '123' } } });
  assert.equal(tutar(elle), 123); assert.equal(elle.ozgul, null); assert.equal(elle.tamam, true);
});

test('kart, takip imzası, EMY satırı ve menşe tablosu', () => {
  const o = vergiOzeti(SAAT, T).GV;
  assert.equal(o.durum, 'ozel'); assert.equal(o.metin, '%4,5 (en az 0,3 €/adet, en çok 0,8 €/adet)');
  assert.equal(oranImzasi(vergiOzeti(SAAT, T)).GV, o.metin);
  assert.equal(vergiOzeti('990500000000', T).GV.durum, 'yok');
  assert.equal(digerSatirlar(SAAT, T).find(x => x.id === 'emy').durum, 'yok');
  const t = menseTablosu(veri.gv, veri.igv, SAAT);
  assert.equal(t.find(s => s.ulkeler.includes('Çin')).gvIfade, o.metin); assert.equal(t.find(s => s.ulkeler.includes('Almanya')).gv, '0');
});

test('2028: maktu vergi “2027 oranlarıyla doldur” düğmesiyle taşınmaz, eksik yazılır', () => {
  const g = gecenYilOranlari(SAAT, '2028-01-05');
  assert.equal(g.alanlar.gv, undefined); assert.ok(g.eksik.includes('GV'));
});

test('kullanıcının yazmadığı avro kuru ön hesap diye işaretlenir ve KEMT satırına taşınır', () => {
  const g = { ad: 'Saat', gtip: SAAT, miktar: '10' }, elle = hesap(g), oneri = hesap({ ...g, gvKur: '45,2', gvKurOneri: true }), avro = hesap({ ...g, doviz: 'EUR', kiymet: '2000', kur: '50', gvKur: '' });
  assert.equal(elle.kurOnHesap, false); assert.equal(satir(elle, 'gv').kurOneri, null); assert.equal(kemtSatiri(elle)._savedCalc.avroKuru, undefined);
  for (const [s, kur, kaynak] of [[oneri, '45.2', 'TCMB önerisi'], [avro, '50', 'kıymetin kuru']]) {
    assert.equal(s.tamam, true); assert.equal(s.kurOnHesap, true); assert.deepEqual(satir(s, 'gv').kurOneri, { kur, kaynak }); assert.equal(kemtSatiri(s)._savedCalc.avroKuru, 'gv:' + kur + ':' + (Number(satir(s, 'gv').tutar) / 100).toFixed(2));
  }
  assert.equal(hesap({ ...g, gvKur: '', elle: { gv: { tutar: '10' } } }).kurOnHesap, false);
});
