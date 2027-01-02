import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { ADET, arenaSorulari, havuz, puanla, siradaki, unvan, UNVANLAR } from '../modules/oyunlar-arena.js';
import { ARENA, AYRIM_KOLAY, AYRIM_ZOR, TURLER } from '../data/oyun-arena.js';
import { AYRIM } from '../data/oyun-ayrim.js';
import { ek9Degerlendir } from '../modules/yolcu.js';
import { hazirBul, hazirHesap } from '../modules/hazir-esya.js';

const oku = y => JSON.parse(readFileSync(new URL('../data/' + y, import.meta.url), 'utf8'));
const metin = oku('tarife/oyun-pozisyon.json'), genel = oku('tarife/genel.json'), pozisyonlar = Object.keys(metin), kodMu = x => /^\d{4}$/.test(x);
const tohum = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
const duz = s => s.replace(/\s+/g, ' ').replace(/[’‘]/g, "'");

test('Unvan eşikleri: 0 YENİ BAŞLAYAN, 1–5 STAJYER, 6–8 UZMAN MUAYENE, 9 BAŞMUAYENE, 10 ÜSTAD', () => {
  const beklenen = ['YENİ BAŞLAYAN', 'STAJYER', 'STAJYER', 'STAJYER', 'STAJYER', 'STAJYER', 'UZMAN MUAYENE', 'UZMAN MUAYENE', 'UZMAN MUAYENE', 'BAŞMUAYENE', 'ÜSTAD'];
  beklenen.forEach((ad, n) => assert.equal(unvan(n).ad, ad, n + ' doğru'));
  for (const n of [-1, 11, 4.5, '10', NaN, undefined]) assert.throws(() => unvan(n), RangeError);
  assert.deepEqual(siradaki(0), { ad: 'STAJYER', kalan: 1 }); assert.deepEqual(siradaki(4), { ad: 'UZMAN MUAYENE', kalan: 2 }); assert.deepEqual(siradaki(9), { ad: 'ÜSTAD', kalan: 1 }); assert.equal(siradaki(10), null);
  assert.equal(new Set(UNVANLAR.map(u => u.mesaj)).size, 5);
});
test('Puan: her doğru 1, yanlış ve boş 0', () => {
  const s = arenaSorulari(pozisyonlar, { r: tohum(3) });
  assert.equal(puanla(s, s.map(x => x.dogru)), 10); assert.equal(puanla(s, []), 0);
  for (let n = 0; n <= ADET; n++) assert.equal(puanla(s, s.map((x, i) => i < n ? x.dogru : i % 2 ? '' : x.secenekler.find(y => y !== x.dogru))), n);
});
test('Yarışma: on farklı soru, dört farklı seçenek, doğru cevap içinde, bir türden en çok iki soru', () => {
  for (const seviye of ['karisik', 1, 2, 3]) for (let t = 1; t < 60; t++) {
    const s = arenaSorulari(pozisyonlar, { seviye, r: tohum(t * 131) }), sayi = {};
    assert.equal(s.length, ADET); assert.equal(new Set(s.map(x => x.soru)).size, ADET);
    for (const x of s) {
      assert.equal(new Set(x.secenekler).size, 4, x.soru); assert.ok(x.secenekler.includes(x.dogru), x.soru); sayi[x.tur] = (sayi[x.tur] ?? 0) + 1;
      if (x.kod) for (const k of x.secenekler) assert.ok(metin[k], k);
    }
    assert.ok(Math.max(...Object.values(sayi)) <= 2); assert.ok(Object.keys(sayi).length >= 6);
    assert.deepEqual(s.map(x => x.zorluk), seviye === 'karisik' ? [1, 1, 1, 2, 2, 2, 2, 3, 3, 3] : Array(ADET).fill(seviye));
  }
});
test('Yeni yarışmada önce görülmemiş sorular gelir', () => {
  const gorulen = new Set(); for (let i = 1; i < 5; i++) { const s = arenaSorulari(pozisyonlar, { gorulen: [...gorulen], r: tohum(i * 77) }); for (const x of s) { assert.ok(!gorulen.has(x.soru), x.soru); gorulen.add(x.soru); } }
});
test('Havuz: her türden ve her zorluktan soru var, soru tekrarı yok', () => {
  assert.equal(new Set(havuz.map(x => x.soru)).size, havuz.length); assert.ok(havuz.length > 220);
  for (const t of Object.keys(TURLER)) assert.ok(havuz.filter(x => x.tur === t).length >= 10, t);
  for (const x of havuz) { assert.ok(TURLER[x.tur] && [1, 2, 3].includes(x.zorluk), x.soru); assert.ok(x.neden.length > 20 && x.dayanak, x.soru); }
  for (const e of [...AYRIM_KOLAY, ...AYRIM_ZOR]) assert.ok(AYRIM.some(x => x.esya === e), e);
});
test('Elle yazılan sorular: üç farklı yanlış; kod seçenekleri 2027 cetvelinde', () => {
  for (const x of ARENA) {
    assert.equal(new Set([x.dogru, ...x.yanlis]).size, 4, x.soru); assert.doesNotMatch(x.soru + x.neden, /[—–]/);
    const kodlu = [x.dogru, ...x.yanlis].filter(kodMu); assert.ok([0, 4].includes(kodlu.length), x.soru); for (const k of kodlu) assert.ok(metin[k], k);
  }
});
test('Çizimi kullanılan eşyanın 12 haneli kodu cevapla aynı pozisyonda; görsel sorularının çizimi var', () => {
  for (const x of havuz.filter(x => x.no)) { assert.equal(Boolean(x.gorsel), !x.otv, x.soru); if (x.kod) assert.equal(hazirBul(x.no).gtip.slice(0, 4), x.dogru, x.soru); }
  for (const x of havuz.filter(x => x.tur === 'gorsel')) assert.ok(x.no, x.soru);
  for (const x of ARENA.filter(x => x.gtip)) { assert.equal(x.gtip.slice(0, 4), x.dogru); assert.ok(oku('tarife/agac/' + x.gtip.slice(0, 2) + '.json').satirlar.some(s => s[0] === x.gtip), x.gtip); }
});
test('Alıntılar gösterilen dayanağın güncel metninde birebir geçer', () => {
  const belgeler = {}, madde = (b, m) => { const d = (belgeler[b] ??= oku('mevzuat/metin/' + b + '.json')); const bul = o => Array.isArray(o) ? o.map(bul).join(' ') : o && typeof o === 'object' ? (o.n === m && o.t ? o.t : Object.values(o).filter(v => typeof v === 'object').map(bul).join(' ')) : ''; return bul(d); };
  const kaynak = x => {
    let m; const d = x.dayanak;
    if (x.belge) return madde(x.belge, x.madde);
    if ((m = /^GYK (\d)/.exec(d))) return genel.genelKurallar.join(' ');
    if ((m = /^(\d\d)\. fasıl/.exec(d))) return oku('tarife/fasil/' + m[1] + '.json').notlar.join(' ');
    if ((m = /^([IVX]+)\. Bölüm/.exec(d))) return genel.bolumler.find(b => b.bolum === m[1]).notlar.join(' ');
    if ((m = /^(\d\d)\.(\d\d) pozisyon metni/.exec(d))) return metin[m[1] + m[2]];
    return '';
  };
  for (const x of ARENA) { if (x.teblig || x.otv) continue; assert.ok(x.alinti, x.soru); assert.ok(duz(kaynak(x)).includes(duz(x.alinti)), x.soru + ' · ' + x.dayanak); }
});
test('Bavul soruları muafiyet hesabıyla aynı sonucu verir', () => {
  const bavullu = ARENA.filter(x => x.bavul); assert.ok(bavullu.length >= 5);
  for (const x of bavullu) assert.deepEqual(x.bavul.map(([ek9, miktar]) => ek9Degerlendir({ ek9, miktar: String(miktar).replace('.', ','), yas: x.yas }).durum === 'icinde'), [false, true, true, true], x.soru);
});
test('Denetim tebliği soruları: eşyanın kodu doğru tebliğde var, öteki seçeneklerde yok', () => {
  const { tebligler } = oku('gumruk/urun-guvenligi.json'), t = no => tebligler.find(x => x.no === no), gecer = (no, gtip) => t(no).ekler.some(e => (e.satirlar ?? []).some(s => gtip.startsWith(String(s[0]))));
  const sorular = ARENA.filter(x => x.teblig); assert.ok(sorular.length >= 3);
  for (const x of sorular) {
    const gtip = hazirBul(x.no).gtip.replaceAll('.', ''), ad = no => t(no).ad.toLocaleLowerCase('tr'), kok = s => s.toLocaleLowerCase('tr').slice(0, 7);
    assert.ok(gecer(x.teblig, gtip), x.soru); assert.ok(ad(x.teblig).includes(kok(x.dogru)), ad(x.teblig));
    x.digerTeblig.forEach((no, i) => { assert.ok(!gecer(no, gtip), x.soru + ' ' + no); assert.ok(ad(no).includes(kok(x.yanlis[i])), ad(no)); });
  }
});
test('ÖTV soruları: hesap motoru yalnız doğru seçenekte ÖTV bulur', () => {
  const sorular = ARENA.filter(x => x.otv); assert.ok(sorular.length >= 2);
  for (const x of sorular) assert.deepEqual(x.otv.map(no => { const h = hazirHesap(hazirBul(no), '2026-12-22', '1', '1000'); assert.ok(h.tamam || !h.eksik.some(e => /ÖTV/.test(e)), x.soru); return h.satirlar.some(s => /ÖTV/.test(s.ad) && s.tutar > 0n); }), [true, false, false, false], x.soru);
});
