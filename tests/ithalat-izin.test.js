import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { izinBul, izinSatiri, izinGenel } from '../modules/ithalat-izin.js';
import { digerSatirlar } from '../modules/vergi-onlem.js';
import { TGTC_KODLARI } from '../data/arsiv/2026/tgtc-kodlari.js';

const veri = JSON.parse(readFileSync(new URL('../data/gumruk/ithalat-izin.json', import.meta.url)));
const cetvel = TGTC_KODLARI.split('|').flatMap(g => { const [b, s] = g.split(':'); return s.split(',').map(x => b + x); });

test('11 tebliğin her satırı 2026 cetvelinde bir koda denk gelir', () => {
  assert.equal(veri.tebligler.length, 11);
  for (const [k] of veri.satirlar) assert.ok(cetvel.some(c => c.startsWith(k)), k);
  assert.equal(veri.meta.kontrol, '2026-12-20');
});

test('tebliğ tablolarından örnekler', () => {
  const no = g => izinBul(veri, g).map(x => x.teblig.no);
  assert.deepEqual(no('2924.29.70.00.32'), ['2026/4']);            // aspartam
  assert.deepEqual(no('9301.10.00.00.00'), ['2026/2']);            // 93.01 pozisyonu
  assert.deepEqual(no('8806.23.00.00.00'), ['2026/8']);            // insansız hava aracı
  assert.deepEqual(no('4901.99.00.00.11'), ['2026/14']);           // mushaf
  assert.deepEqual(no('3102.30.90.00.00').sort(), ['2026/11', '2026/16']); // teknik amonyum nitrat: EGM ve Tarım
  assert.equal(izinBul(veri, '3910.00.00.00.00')[0].teblig.no, '2026/13'); // “39.01;…;39.13” çoklu hücresi
  assert.equal(izinBul(veri, '2902.30.00.00.00')[0].dipnot.slice(0, 15), 'Kontrol Belgesi');
  const kss = izinBul(veri, '2811.12.00.00.00')[0];
  assert.equal(kss.ek, '3'); assert.equal(kss.cas, '74-90-8');
  assert.deepEqual(no('4802.55.15.99.11'), ['2026/10']);
  assert.equal(izinBul(veri, '8211.92.00.00.19')[0].ek, '2');
});

test('satır metni: var, yok ve IMEI bilgisi', () => {
  const s = izinSatiri(veri, '8806.23.00.00.00');
  assert.equal(s.durum, 'var');
  assert.ok(s.liste.some(x => /Sivil Havacılık/.test(x)));
  const yok = izinSatiri(veri, '6403.99.98.00.00');
  assert.equal(yok.durum, 'yok'); assert.match(yok.metin, /izin veya belge aranmadığı anlamına gelmez/);
  assert.match(yok.metin, /Harita bilgisi.+serbest dolaşıma.+uygunluk belgesi/);
  assert.match(yok.metin, /4734.+m\.5’teki istisnaları/);
  assert.equal(izinGenel(veri, '8517.13.00.00.00')[0].no, '2026/7');
  assert.equal(izinSatiri(veri, '8517.13.00.00.00').durum, 'bilgi');
  assert.equal(digerSatirlar('292429700032', '2026-12-20', { izin: veri }).find(x => x.id === 'izin').durum, 'var');
  assert.equal(digerSatirlar('292429700032', '2026-12-20').find(x => x.id === 'izin').durum, 'islenmedi');
});
