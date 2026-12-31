import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { ULKELER, ulkeBul, menseOrani } from '../modules/mense.js';
import { atrSenaryosu, gvBelgeMetni, igvBelgeMetni, rejimAnlasmalari } from '../modules/mense-belge.js';

const veri = JSON.parse(readFileSync(new URL('../data/arsiv/2026/ulkeler.json', import.meta.url)));
const tarih = '2026-12-28', II = 'II sayılı Liste';
const gv = (ad, gruplar, liste = II) => gvBelgeMetni({ ulke: ulkeBul(ad), gruplar, liste, tarih, veri });

test('Tercihli GV belgesi oranın alındığı rejime göre yazılır', () => {
  assert.match(gv('Güney Kore', ['S1']), /^Belge: Menşe beyanı \(Güney Kore\)\.$/);
  assert.match(gv('Mısır', ['S1']), /EUR\.1 Dolaşım Belgesi veya Menşe beyanı/);
  assert.match(gv('Malezya', ['S1']), /Malezya Menşe Belgesi/);
  assert.match(gv('Malezya', ['TPS-OIC'], 'I sayılı Liste'), /^Belge: TPS-OIC Menşe İspat Belgesi/);
  assert.match(gv('Uganda', ['EAGÜ']), /GTS menşe beyanı/);
  for (const ad of ['Güney Kore', 'Mısır', 'Malezya']) assert.doesNotMatch(gv(ad, ['S1']), /A\.TR/, ad);
});

test('AB’de belge listeye göre değişir; tarımda A.TR yazılmaz', () => {
  assert.match(gv('Almanya', ['S1']), /^Belge: A\.TR Dolaşım Belgesi.*menşeyi göstermez.*AKÇT/);
  assert.match(gv('Almanya', ['AB', 'BK'], 'I sayılı Liste'), /^Belge: EUR\.1 .*A\.TR geçmez/);
});

test('Rejimi belli olmayan oranda belge adı uydurulmaz', () => {
  assert.match(gv('Pakistan', []), /ilgili anlaşmanın kabul ettiği menşe ispatını kontrol et/);
  assert.match(gv('İsrail', ['S1']), /ilgili anlaşmanın/);
  assert.deepEqual(rejimAnlasmalari(ulkeBul('Çin'), ['DÜ'], tarih), []);
});

test('İGV’de A.TR’nin menşeyi göstermediği ve kümülasyonda tevsik şartı yazılır', () => {
  const ab = igvBelgeMetni({ ulke: ulkeBul('Almanya'), gruplar: ['S1'], tarih }), kore = igvBelgeMetni({ ulke: ulkeBul('Güney Kore'), gruplar: ['S1'], tarih });
  assert.match(ab, /tek başına yetmez.*tevsik edilirse.*3351 m\.2\/2/);
  assert.match(kore, /^Belge: Menşe beyanı \(Güney Kore\)/);
});

test('A.TR senaryosu yalnız indirimi olmayan üçüncü ülke ve II sayılı listede çıkar', () => {
  const s = (ad, ek = {}) => atrSenaryosu({ ulke: ulkeBul(ad), liste: II, tercihli: false, abGv: '0', igvVar: true, ...ek });
  assert.match(s('Çin'), /GV, AB sütunundaki orandan \(%0\).*İGV için.*Diğer Ülkeler oranı/);
  assert.doesNotMatch(s('Çin', { igvVar: false }), /İGV için/);
  for (const x of [s('Almanya'), s('Güney Kore', { tercihli: true }), s('Çin', { liste: 'I sayılı Liste' }), s('Çin', { abGv: null })]) assert.equal(x, null);
});

test('Tabloda tercihli çıkan her ülkede belge metni üretilir', () => {
  for (const u of ULKELER) {
    const m = menseOrani(veri, '640399930000', u);
    if (m?.tercihli) assert.match(gvBelgeMetni({ ulke: u, gruplar: m.GV.gruplar, liste: m.liste, tarih, veri }), /^Belge: \S/, u.ad);
  }
});
