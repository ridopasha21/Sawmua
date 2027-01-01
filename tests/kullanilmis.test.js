import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { KULLANILMAZ_FASILLAR, kullanilmisBul, kullanilmisSatiri } from '../modules/kullanilmis.js';
import { digerSatirlar } from '../modules/vergi-onlem.js';
import { TGTC_KODLARI } from '../data/arsiv/2026/tgtc-kodlari.js';

const veri = JSON.parse(readFileSync(new URL('../data/gumruk/kullanilmis.json', import.meta.url)));
const cetvel = new Set(TGTC_KODLARI.split('|').flatMap(g => { const [b, s] = g.split(':'); return s.split(',').map(x => b + x); }));

test('Ek-1: 1314 satır, kod tekrarı yok; 11507 ile bölünen iki kod ve bir kod dışında hepsi 2026 cetvelinde, her satırda en az bir grup', () => {
  assert.equal(veri.satirlar.length, 1314);
  assert.equal(new Set(veri.satirlar.map(s => s[0])).size, 1314);
  assert.deepEqual(veri.satirlar.filter(s => !cetvel.has(s[0])).map(s => s[0]).sort(), ['820719100000', '842430900000', '851762009000']);
  for (const s of veri.satirlar) assert.ok(s[2] || s[3] || s[4], s[0]);
});

test('sayfa görüntüsüyle doğrulanan satırlar', () => {
  const v = kullanilmisBul(veri, '8705.10.00.00.19');
  assert.deepEqual([v.grup1, v.kiymet, v.birim, v.yas, v.dipnot], [true, '600.000', 'Adet', '10', ['b']]);
  assert.deepEqual(kullanilmisBul(veri, '8430.61.00.00.11').dipnot, ['b', 'c']);
  const k = kullanilmisBul(veri, '8418.69.00.99.19');
  assert.ok(k.grup1 && k.sivil && k.kiymet === '15');
  assert.equal(kullanilmisBul(veri, '8806.22.10.00.00').dipnot[0], 'ç');
});

test('satır: listede 0970, listede değilse 0962; önlem listesinde yer alır', () => {
  assert.match(kullanilmisSatiri(veri, '843352000012').metin, /0970/);
  const yok = kullanilmisSatiri(veri, '851632000011');
  assert.equal(yok.durum, 'bilgi'); // listede değil ama izin yine gerekir
  assert.match(yok.metin, /0962/);
  assert.equal(digerSatirlar('843352000012', '2026-12-19', { kullanilmis: veri }).find(x => x.id === 'kullanilmis').durum, 'var');
});

test('gösterim: kullanılmışı olmayan fasıllarda satır gizli; listedeki kod, kuşkulu fasıl ve yüklenemeyen liste gizlenmez', () => {
  for (const s of veri.satirlar) assert.ok(!KULLANILMAZ_FASILLAR.includes(s[0].slice(0, 2)), s[0]); // yeni yılın listesi bu fasıllara kod koyarsa burada görülür
  for (const g of cetvel) assert.equal(Boolean(kullanilmisSatiri(veri, g).gizli), KULLANILMAZ_FASILLAR.includes(g.slice(0, 2)) && !kullanilmisBul(veri, g), g);
  assert.equal(kullanilmisSatiri(veri, '040610300000').gizli, true);
  // Kullanılmış giysi, kuş tüyü, kızartma yağı, atık yağ: izin cümlesi durur
  for (const g of ['630900000000', '050510100000', '151800959000', '271099000000']) { const s = kullanilmisSatiri(veri, g); assert.ok(!s.gizli, g); assert.match(s.metin, /izne tabidir: beyannamede “0962/); }
  assert.ok(!kullanilmisSatiri(null, '040610300000').gizli);
  const satir = (g, t) => digerSatirlar(g, t, { kullanilmis: veri }).find(x => x.id === 'kullanilmis');
  assert.equal(satir('040610300000', '2027-01-05').gizli, true);
  assert.ok(!satir('630900000000', '2027-01-05').gizli); assert.equal(satir('630900000000', '2027-01-05').donemDisi, 'kontrol');
});

test('11507 ile bölünen kod: yeni kodda eski liste satırı notla gösterilir', () => {
  const s = kullanilmisSatiri(veri, '851762009011');
  assert.equal(s.durum, 'var');
  assert.match(s.metin, /8517\.62\.00\.90\.00/);
});

// 26.12.2026: 1.314 satırın tamamı Resmî Gazete görüntüsüyle hücre hücre karşılaştırıldı; farklı çıkan 14 kod.
test('Resmî Gazete’den farklı okunmuş 14 satır düzeltildi', () => {
  const s = k => veri.satirlar.find(x => x[0] === k)?.slice(1);
  const bekle = {
    '847170301000': ['', 0, 1, 0, '', '', '', 18],
    '880622900000': ['ç', 0, 1, 0, '', '', '', 27], '880692000000': ['ç', 0, 1, 0, '', '', '', 27],
    '910990000000': ['a', 0, 1, 0, '', '', '', 31], '940110001000': ['', 0, 1, 0, '', '', '', 31], '940320200011': ['', 0, 1, 0, '', '', '', 31],
    '940320809000': ['', 1, 1, 0, '20', 'Kilogram', '', 31], '940360909000': ['', 1, 0, 0, '20', 'Kilogram', '', 31],
    '940370000011': ['', 0, 1, 0, '', '', '', 31], '940370000019': ['', 0, 1, 0, '', '', '', 31],
    '940569200000': ['a', 0, 1, 0, '', '', '', 31], '940569800000': ['a', 0, 1, 0, '', '', '', 31],
    '940592000000': ['a', 0, 1, 0, '', '', '', 31], '940599000000': ['a', 0, 1, 0, '', '', '', 31],
  };
  for (const [k, v] of Object.entries(bekle)) assert.deepEqual(s(k), v, k);
});
