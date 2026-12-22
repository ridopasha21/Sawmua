import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { ayrimSorulari, fasilKartlari, gorselBul, gtipSorulari, rekorlar, rekorYaz, vergiSorulari, yapboz, yapbozAdaylari } from '../modules/oyunlar.js';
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
test('Hangisi, neden: her sorunun gerekçesi ve dayanağı var', () => {
  assert.equal(ayrimSorulari(10, tohum(3)).length, 10);
  for (const x of AYRIM) { assert.notEqual(x.dogru, x.yanlis); assert.ok(x.neden.length > 20 && x.dayanak, x.esya); }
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
});
test('Yapboz: basamaklar fasıldan 12 haneye iner ve karışık gelir', () => {
  let n = 0;
  for (const e of yapbozAdaylari(tohum(9))) {
    const y = yapboz(oku('agac/' + e.gtip.slice(0, 2) + '.json'), 'x', e, tohum(e.no)); if (!y) continue; n++;
    assert.equal(y.sira.at(-1).kod, e.gtip.replaceAll('.', '')); assert.equal(y.parcalar.length, y.sira.length);
    const kodlar = y.sira.map(p => p.kod).filter(Boolean); for (let i = 1; i < kodlar.length; i++) assert.ok(kodlar[i].startsWith(kodlar[i - 1].slice(0, 4).slice(0, i === 1 ? 2 : 4)), e.ad);
    assert.notDeepEqual(y.parcalar.map(p => p.metin), y.sira.map(p => p.metin));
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
  const kullanilan = [...hazirListe.filter(x => !x.kontrol).map(x => gorselBul(x.no)), ...AYRIM.map(x => x.gorsel)];
  for (const id of kullanilan) assert.ok(kimlik.includes(id), id || 'çizimi olmayan eşya');
  assert.deepEqual(kimlik.filter(id => !kullanilan.includes(id)), []);
  assert.doesNotMatch(svg.replace('xmlns="http://www.w3.org/2000/svg"', ''), /https?:|<image|<script|href="(?!#)/);
  assert.match(readFileSync(new URL('../oyunlar/gorsel-lisans.txt', import.meta.url), 'utf8'), /MIT License[\s\S]*Microsoft Corporation/);
  for (const q of [...gtipSorulari(10, tohum(3)), ...vergiSorulari('2026-12-22', 10, tohum(3)).flatMap(x => x.secenekler)]) assert.ok(q.gorsel);
});
