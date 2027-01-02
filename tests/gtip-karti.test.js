import { readFileSync } from 'node:fs';
import test from 'node:test';
import assert from 'node:assert/strict';
import { komsular, vergiOzeti, oranImzasi, takipFarki, yaziTazele, guncellik, noktali } from '../modules/gtip-karti.js';

const date = '2026-12-17';

test('komşu kodlar sıralı listeden gelir', () => {
  const kodlar = ['851631000019', '851632000011', '851632000012'];
  assert.deepEqual(komsular(kodlar, '8516.32.00.00.11'), { onceki: '851631000019', sonraki: '851632000012' });
  assert.deepEqual(komsular(kodlar, '851632000012'), { onceki: '851632000011', sonraki: null });
  assert.deepEqual(komsular(kodlar, '999999999999'), { onceki: null, sonraki: null });
  assert.equal(noktali('851632000011'), '8516.32.00.00.11');
});

test('vergi özeti: kesin oran, uygulanmaz, seçim ve kayıt yok ayrımı', () => {
  const air = vergiOzeti('851632000011', date);
  assert.deepEqual(['GV', 'İGV', 'ÖTV', 'KDV'].map(t => air[t].durum), ['oran', 'oran', 'oran', 'oran']);
  assert.equal(air.ÖTV.metin, '%6,7');
  assert.match(air.KDV.dayanak, /2007\/13033/);
  const tansiyon = vergiOzeti('901819100000', date);
  assert.equal(tansiyon.ÖTV.durum, 'uygulanmaz');
  assert.equal(tansiyon.KDV.durum, 'secim');
  assert.deepEqual(tansiyon.KDV.secenekler.map(s => s.percent), ['10', '20']);
  const tel = vergiOzeti('851713000019', date);
  assert.equal(tel.ÖTV.durum, 'ozel');
  const sonra = vergiOzeti('851632000011', '2028-01-01');
  assert.equal(sonra.GV.durum, 'yok');
  assert.match(sonra.GV.aciklama, /Sıfır sayılmaz/);
  assert.equal(vergiOzeti('8516', date), null);
});

test('takip: oran imzası ve değişiklik listesi', () => {
  const once = oranImzasi(vergiOzeti('851632000011', date));
  assert.deepEqual(once, { GV: '%2,7', İGV: '%30', ÖTV: '%6,7', KDV: '%20' });
  assert.deepEqual(takipFarki(once, once), []);
  assert.deepEqual(takipFarki(once, { ...once, ÖTV: '%20' }), [{ tur: 'ÖTV', eski: '%6,7', yeni: '%20' }]);
});

test('güncellik satırları resmî kaynak tarihlerini taşır', () => {
  const g = guncellik({ karar: '10781 sayılı Karar', rg: '30.12.2025 / 33123', yururluk: '2026-01-01', url: 'https://ticaret.gov.tr/x' });
  assert.deepEqual(g.map(x => x.ad), ['Tarife cetveli', 'GV', 'İGV', 'KDV', 'ÖTV', 'Kontrol']);
  assert.match(g.find(x => x.ad === 'ÖTV').metin, /IV: 24\.10\.2025/);
  assert.match(g.find(x => x.ad === 'GV').metin, /01\.01\.2027/);
});

test('bira ve sigara III liste özel hesap olarak görünür; tek oran sayılmaz', () => {
  for (const code of ['220300010000','220300090000','220300100000']) {
    const o = vergiOzeti(code, date).ÖTV;
    assert.equal(o.durum,'ozel');
    assert.equal(o.ozelSatirlar[0].asgari,'17.8270');
    assert.match(o.metin, /%63/);
    assert.doesNotMatch(o.aciklama,/KEMT/);
  }
  for (const code of ['240220100000','240220900012','240220900018']) {
    const o = vergiOzeti(code, date).ÖTV;
    assert.equal(o.durum,'ozel');
    assert.equal(o.ozelSatirlar[0].maktu,'23.7404');
    assert.match(o.metin, /%42/);
  }
  assert.equal(vergiOzeti('220300100000','2027-01-04').ÖTV.ozelSatirlar,undefined);
  assert.notEqual(oranImzasi(vergiOzeti('220300100000','2026-12-12')).ÖTV,oranImzasi(vergiOzeti('220300100000',date)).ÖTV);
});

test('özel ÖTV’nin nedeni her durumda yazar; hesap yapılamıyorsa sebebi söylenir', () => {
  const otv = k => vergiOzeti(k, date).ÖTV;
  assert.match(otv('220830820000').neden, /miktarla alınır: her saf alkol litresi için 2\.227,9277 TL/);
  assert.match(otv('220300100000').neden, /tek oranla bulunmaz: %63 nispi vergi/);
  assert.match(otv('240220900018').neden, /her 20 adet için 23,7404 TL maktu vergi eklenir/);
  assert.match(otv('240290000000').neden, /eşyanın türüne göre/);
  for (const k of ['271019440012', '870380100021']) {
    assert.equal(otv(k).ozelSatirlar, undefined); assert.equal(otv(k).ozelListe, undefined); assert.ok(otv(k).neden && otv(k).hesapYok, k); assert.doesNotMatch(otv(k).aciklama, /III sayılı|tutarı gir|hesabı kullan/);
  }
  for (const k of ['271012450011', '870121100000', '851713000019', '851713000011', '270750000012', '290110009014']) {
    assert.ok(otv(k).ozelListe && otv(k).neden, k); assert.equal(otv(k).hesapYok, undefined); assert.doesNotMatch(otv(k).aciklama, /III sayılı|tutarı gir|hesabı kullan/);
  }
  assert.equal(vergiOzeti('271012450011', '2027-06-30').ÖTV.ozelListe.bitis, '2027-06-30');
  assert.equal(vergiOzeti('271012450011', '2027-07-01').ÖTV.ozelListe, undefined);
  assert.match(otv('240391000000').neden, /^Doğrulanmadı/);
  for (const k of ['220720001001', '220720001009', '220720001014', '220720009013', '220720009014']) {
    assert.equal(otv(k).ozelSatirlar, undefined, k); assert.match(otv(k).neden, /denatüre/);
  }
  assert.ok(otv('220720001015').ozelSatirlar.length);
});

test('takip: özel ÖTV’nin yeni yazılışı değişiklik haberi üretmez, tutar değişikliği üretir', () => {
  const simdi = oranImzasi(vergiOzeti('220830820000', date));
  assert.deepEqual(takipFarki({ ...simdi, ÖTV: 'ozel' }, simdi), []);
  assert.equal(takipFarki({ ...simdi, ÖTV: simdi.ÖTV.replace('2.227', '2.000') }, simdi).length, 1);
});

test('takip: eski nispi oran farklıysa haber verir, aynıysa vermez; kayıtta olmayan maktu tutar değişti sayılmaz', () => {
  const simdi = oranImzasi(vergiOzeti('240220900018', date)), eski = ÖTV => ({ ...simdi, ÖTV });
  assert.deepEqual(takipFarki(eski('%42'), simdi), []);
  assert.deepEqual(takipFarki(eski('%50'), simdi), [{ tur: 'ÖTV', eski: '%50', yeni: '%42' }]);
  // Tutarların eski yazılışı: aynı sayılar haber üretmez, farklı tutar üretir.
  const uzun = '%42 · asgari maktu 2,2953 TL/adet · maktu 23,7404 TL/20 adet';
  assert.deepEqual(takipFarki(eski(uzun), simdi), []);
  assert.equal(takipFarki(eski(uzun.replace('23,7404', '20,1000')), simdi).length, 1);
  const bira = oranImzasi(vergiOzeti('220300100000', date));
  assert.deepEqual(takipFarki({ ...bira, ÖTV: '%63 · asgari maktu 17,8270 TL/litre/alkol derecesi' }, bira), []);
  assert.equal(takipFarki({ ...bira, ÖTV: '%63 · asgari maktu 14,4937 TL/litre/alkol derecesi' }, bira).length, 1);
});

test('takip: oranı aynı eski kayıt yeni yazılışa çevrilir, farklı olan “Gördüm”e kadar durur', () => {
  const simdi = oranImzasi(vergiOzeti('240220900018', date)), kayit = ÖTV => ({ eklendi: 'x', son: { ...simdi, ÖTV } });
  for (const e of ['ozel', '%42']) assert.deepEqual(yaziTazele(kayit(e), simdi), kayit(simdi.ÖTV));
  for (const e of ['%50', simdi.ÖTV]) { const k = kayit(e); assert.equal(yaziTazele(k, simdi), k); }
});

test('2207.20 alkollü içki kodlarında ithal notu tebliğin Ek-3 listesine bağlıdır', () => {
  const veri = JSON.parse(readFileSync(new URL('../data/gumruk/urun-guvenligi.json', import.meta.url)));
  const yasak = veri.tebligler.find(t => t.no === '2026/19').ekler.find(e => e.tur === 'yasak');
  for (const k of ['220720001015', '220720009015']) {
    assert.ok(yasak.satirlar.some(s => s[0] === k), k); assert.match(vergiOzeti(k, date).ÖTV.ithalNotu, /Ek-3/);
  }
  assert.equal(vergiOzeti('220300100000', date).ÖTV.ithalNotu, undefined);
});
