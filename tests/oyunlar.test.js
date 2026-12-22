import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { ayrimHavuzu, ayrimSorulari, fasilKartlari, gorselBul, gorulenler, gorulenYaz, gtipSorulari, KONULAR, rekorlar, rekorYaz, vergiSorulari, yapboz, YAPBOZ_EN_COK, yapbozAdaylari, yanilticilar } from '../modules/oyunlar.js';
import { hazirListe } from '../modules/hazir-esya.js';
import { AYRIM } from '../data/oyun-ayrim.js';

const oku = y => JSON.parse(readFileSync(new URL('../data/tarife/' + y, import.meta.url), 'utf8'));
const metin = oku('oyun-pozisyon.json'), genel = oku('genel.json');
const tohum = s => () => (s = (s * 16807) % 2147483647) / 2147483647;

test('Pozisyon metinleri tarife ağacıyla aynı ve bütün sorulara yeter', () => {
  for (const [k, m] of Object.entries(metin)) assert.equal(oku('agac/' + k.slice(0, 2) + '.json').satirlar.find(s => s[1] === 0 && s[0].startsWith(k))?.[2], m, k);
  for (const k of [...hazirListe.map(x => x.gtip.slice(0, 4)), ...AYRIM.flatMap(x => [x.dogru, x.yanlis])]) assert.ok(metin[k], k);
});
test('GTİP Avcısı: on farklı eşya, dört farklı seçenek, doğru cevap içinde; kontrol notlu eşya sorulmaz', () => {
  const kontrol = new Set(hazirListe.filter(x => x.kontrol).map(x => x.ad));
  for (let s = 1; s < 40; s++) for (const q of gtipSorulari(10, tohum(s * 97))) {
    assert.equal(new Set(q.secenekler).size, 4); assert.ok(q.secenekler.includes(q.dogru)); assert.ok(!kontrol.has(q.soru));
  }
  assert.equal(gtipSorulari(10, tohum(5)).length, 10);
});
test('GTİP Avcısı: yanıltıcılar doğru cevabın komşularıdır, karıştırılan çift içindedir', () => {
  const hepsi = Object.keys(metin);
  for (const d of ['6109', '8471', '3304', '9102']) { const y = yanilticilar(d, hepsi, tohum(4)); assert.equal(new Set([d, ...y]).size, 4); assert.ok(y.filter(k => k.slice(0, 2) === d.slice(0, 2)).length >= 2, d); }
  for (const d of ['9113', '4203']) { const es = AYRIM.flatMap(x => x.dogru === d ? [x.yanlis] : x.yanlis === d ? [x.dogru] : []); assert.ok(yanilticilar(d, hepsi, tohum(2)).some(k => es.includes(k)), d); }
});
test('Hangisi, neden: her sorunun gerekçesi ve dayanağı var', () => {
  assert.equal(ayrimSorulari(10, tohum(3)).length, 10);
  for (const x of AYRIM) { assert.notEqual(x.dogru, x.yanlis); assert.ok(x.neden.length > 20 && x.dayanak, x.esya); }
  assert.equal(new Set(AYRIM.map(x => x.esya)).size, AYRIM.length); assert.ok(AYRIM.length >= 130);
  assert.equal(KONULAR.reduce((t, _, i) => t + ayrimHavuzu(i).length, 0), AYRIM.length);
  KONULAR.forEach((k, i) => assert.equal(ayrimSorulari(10, tohum(i + 1), i).length, 10, k[0]));
});
test('Hangisi, neden: alıntılar gösterilen dayanağın cetvel metninde birebir geçer', () => {
  const duz = s => s.replace(/\s+/g, ' ').replace(/[’‘]/g, "'");
  const kaynak = d => {
    let m;
    if ((m = /^(\d\d)\. fasıl/.exec(d))) return oku('fasil/' + m[1] + '.json').notlar.join(' ');
    if ((m = /^([IVX]+)\. Bölüm/.exec(d))) return genel.bolumler.find(b => b.bolum === m[1]).notlar.join(' ');
    if ((m = /^(\d\d)\.(\d\d) pozisyon metni/.exec(d))) return metin[m[1] + m[2]];
    return '';
  };
  const alintili = AYRIM.filter(x => x.alinti); assert.ok(alintili.length > 110);
  for (const x of alintili) assert.ok(duz(kaynak(x.dayanak)).includes(duz(x.alinti)), x.esya + ': ' + x.dayanak);
});
test('Bilinen soru sona kalır, yanılınan yeniden gelir; bozuk kayıt oyunu durdurmaz', () => {
  const m = new Map(), d = { getItem: k => m.get(k) ?? null, setItem: (k, v) => m.set(k, v) };
  const bilinen = ayrimSorulari(10, tohum(8)).map(x => x.esya);
  for (const e of bilinen) gorulenYaz('ayrim', e, true, d);
  assert.ok(!ayrimSorulari(10, tohum(8), -1, gorulenler(d).ayrim).some(x => bilinen.includes(x.esya)));
  gorulenYaz('ayrim', bilinen[0], false, d); assert.deepEqual(gorulenler(d).ayrim, bilinen.slice(1));
  assert.equal(ayrimSorulari(10, tohum(8), 1, AYRIM.map(x => x.esya)).length, 10);
  m.set('sawmua-oyun-gorulen-v1', '[1]'); assert.deepEqual(gorulenler(d), {});
  m.set('sawmua-oyun-gorulen-v1', '{"ayrim":3}'); gorulenYaz('ayrim', 'a', true, d); assert.deepEqual(gorulenler(d).ayrim, ['a']);
});
test('Vergi oyunu: doğru cevap gerçekten vergisi yüksek olan; doğrulama aralığı dışında soru üretilmez', () => {
  const s = vergiSorulari('2026-12-22', 10, tohum(11));
  assert.equal(s.length, 10);
  for (const q of s) { const [a, b] = q.secenekler, y = a.vergi > b.vergi ? a : b; assert.equal(q.dogru, y.gtip + y.ad); assert.ok(a.vergi - b.vergi >= 5000n || b.vergi - a.vergi >= 5000n); }
  assert.equal(vergiSorulari('2027-02-01', 10, tohum(11)).length, 0);
});
test('Fasıl eşleştirme: altı çift, saklı fasıllar yok', () => {
  const k = fasilKartlari(genel, 6, tohum(7));
  assert.equal(k.length, 12); assert.equal(new Set(k.map(x => x.no)).size, 6); assert.ok(!k.some(x => ['77', '99'].includes(x.no)));
  for (let s = 1; s < 30; s++) assert.equal(new Set(fasilKartlari(genel, 6, tohum(s * 31)).map(x => x.no)).size, 6);
});
test('Yapboz: her adımda bir doğru satır var, kod 12 haneye iner, metinler cetveldeki gibidir', () => {
  let n = 0;
  for (const e of yapbozAdaylari(tohum(9))) {
    const agac = oku('agac/' + e.gtip.slice(0, 2) + '.json'), y = yapboz(agac, e, tohum(e.no)); if (!y) continue; n++;
    const satirlar = new Set(agac.satirlar.map(s => s[2])), kod = e.gtip.replaceAll('.', '');
    assert.equal(y.adimlar.at(-1).kod, kod, e.ad); assert.ok(y.adimlar.filter(a => a.secenekler.length > 1).length <= YAPBOZ_EN_COK);
    for (const a of y.adimlar) {
      assert.ok(kod.startsWith(a.kod) && a.secenekler.length <= 4, e.ad);
      assert.equal(a.secenekler.filter(s => s.dogru).length, 1); assert.equal(a.secenekler.find(s => s.dogru).metin, a.metin);
      assert.equal(new Set(a.secenekler.filter(s => !s.dogru).map(s => s.metin)).has(a.metin), false); for (const s of a.secenekler) assert.ok(satirlar.has(s.metin));
    }
  }
  assert.ok(n > 200);
});
test('Rekor: yalnız daha iyi sonuç saklanır; hamlede az olan iyidir', () => {
  const m = new Map(), d = { getItem: k => m.get(k) ?? null, setItem: (k, v) => m.set(k, v) };
  assert.equal(rekorYaz('gtip', 5, false, d), true); assert.equal(rekorYaz('gtip', 4, false, d), false);
  assert.equal(rekorYaz('fasil', 9, true, d), true); assert.equal(rekorYaz('fasil', 7, true, d), true);
  assert.deepEqual(rekorlar(d), { gtip: 5, fasil: 7 });
});
test('Görseller: sorulan her eşyanın çizimi var, dosyada bulunur ve dışarıdan bir şey yüklemez', () => {
  const svg = readFileSync(new URL('../oyunlar/gorsel.svg', import.meta.url), 'utf8');
  const kimlik = [...svg.matchAll(/<symbol id="([^"]+)"/g)].map(m => m[1]);
  assert.equal(new Set(kimlik).size, kimlik.length);
  for (const [, id] of svg.matchAll(/(?:href="|url\()#([^")]+)/g)) assert.ok(svg.includes('id="' + id + '"'), id);
  const kullanilan = [...hazirListe.filter(x => !x.kontrol).map(x => gorselBul(x.no)), ...AYRIM.filter(x => x.gorsel).map(x => x.gorsel)];
  for (const id of kullanilan) assert.ok(kimlik.includes(id), id || 'çizimi olmayan eşya');
  assert.deepEqual(kimlik.filter(id => !kullanilan.includes(id)), []);
  assert.doesNotMatch(svg.replace('xmlns="http://www.w3.org/2000/svg"', ''), /https?:|<image|<script|href="(?!#)/);
  assert.match(readFileSync(new URL('../oyunlar/gorsel-lisans.txt', import.meta.url), 'utf8'), /MIT License[\s\S]*Microsoft Corporation/);
  for (const q of [...gtipSorulari(10, tohum(3)), ...vergiSorulari('2026-12-22', 10, tohum(3)).flatMap(x => x.secenekler)]) assert.ok(q.gorsel);
});
