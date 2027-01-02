import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { izinBul, izinSatiri } from '../modules/ithalat-izin.js';
import { digerSatirlar } from '../modules/vergi-onlem.js';
import { muayeneKontrolListesi, kontrolGirdisi } from '../modules/muayene-kontrol.js';
import { satirOzeti, tablo } from '../modules/sorf.js';
import { TGTC_KODLARI } from '../data/tgtc-kodlari.js';

const oku = ad => JSON.parse(readFileSync(new URL('../data/gumruk/' + ad + '.json', import.meta.url)));
const v26 = oku('ithalat-izin'), v27 = oku('ithalat-izin-2027');
const cetvel = TGTC_KODLARI.split('|').flatMap(g => { const [b, s] = g.split(':'); return s.split(',').map(x => b + x); });
const no = g => izinBul(v27, g).map(x => x.teblig.no);

test('2027: 11 tebliğ, 279 satır; her satır 2027 cetvelinde bir koda denk gelir', () => {
  assert.deepEqual(v27.meta.donem, { baslangic: '2027-01-01', bitis: '2027-12-31' });
  assert.deepEqual(v27.tebligler.map(t => [t.no, v27.satirlar.filter(s => v27.tebligler[s[1]] === t).length]),
    [['2027/2', 7], ['2027/3', 26], ['2027/4', 16], ['2027/5', 2], ['2027/8', 28], ['2027/10', 6], ['2027/11', 28], ['2027/13', 35], ['2027/14', 2], ['2027/16', 30], ['2027/17', 99]]);
  for (const [k] of v27.satirlar) assert.ok(cetvel.some(c => c.startsWith(k)), k);
  for (const t of v27.tebligler) assert.match(t.rg, /20261231M3-\d+\.pdf$/);
  for (const t of [...v27.tebligler, ...v27.genel]) assert.doesNotMatch([t.no, t.belge, t.not, t.metin].join(' '), /2026/);
});

test('2026’ya göre fark yalnız resmî metinde değişen satırlardır', () => {
  const s = v => new Set(v.satirlar.map(x => [v.tebligler[x[1]].no.slice(5), x[0], x[2], x[3], x[5]].join('|')));
  const a = s(v26), b = s(v27), kod = (x, y) => [...x].filter(k => !y.has(k)).map(k => k.split('|').slice(0, 2).join(':')).sort();
  const degisen = ['11:3603', '17:293159900029', '8:880622100000', '8:880622900000', '8:880692000000'];
  assert.deepEqual(kod(a, b), degisen);
  assert.deepEqual(kod(b, a), [...degisen, '11:961380000011', '17:293144000000', '17:293148000000', '17:293149500000', '17:293149600000', '17:293152000000', '17:293153000000',
    '8:880621100000', '8:880621900000', '8:880691000000'].sort());
});

test('örnek kodlar: yeni kapsam, kaldırılan 500 gram istisnası, iki CAS', () => {
  assert.deepEqual(no('8806.21.90.00.00'), ['2027/8']);
  assert.deepEqual(izinBul(v26, '8806.21.90.00.00'), []);
  assert.doesNotMatch(izinBul(v27, '8806.92.00.00.00')[0].tanim, /500 gr/);
  assert.deepEqual(no('9613.80.00.00.11'), ['2027/11']);
  assert.match(izinBul(v27, '3603.60.00.00.00')[0]?.tanim ?? izinBul(v27, cetvel.find(c => c.startsWith('3603')))[0].tanim, /tetikleyiciler hariç/);
  assert.deepEqual(no('2924.29.70.00.32'), ['2027/4']);
  assert.deepEqual(no('3102.30.90.00.00').sort(), ['2027/11', '2027/16']);
  const kss = izinBul(v27, '2931.44.00.00.00')[0];
  assert.equal(kss.ek, '2'); assert.equal(kss.cas, '993-13-5');
  for (const v of [v26, v27]) assert.equal(izinBul(v, '2922.17.00.00.00')[0].cas, '139-87-7 105-59-9');
});

test('kart satırı yılın listesini kullanır; yanlış yılın listesi kesin sonuç vermez', () => {
  const satir = (g, t, izin) => digerSatirlar(g, t, { izin }).find(x => x.id === 'izin');
  const r = satir('310230900000', '2027-01-01', v27);
  assert.equal(r.durum, 'var'); assert.equal(r.donemDisi, undefined);
  assert.match(r.kaynak.url, /M3-19\.pdf$/); assert.match(r.kaynaklar[0].url, /M3-24\.pdf$/);
  assert.equal(satir('310230900000', '2027-01-01', v26).durum, 'bilgi');
  assert.equal(satir('310230900000', '2026-12-31', v27).durum, 'bilgi');
  assert.match(satir('310230900000', '2026-12-31', v26).kaynak.ad, /2026\/11/);
  const yok = izinSatiri(v27, '640399980000');
  assert.equal(yok.durum, 'yok');
  assert.match(yok.metin, /aranmadığı anlamına gelmez.*2027\/5.*2027\/15.*Negatif Liste.*2027\/7/);
  assert.doesNotMatch(yok.metin, /2026/);
});

test('2027/10: 48.02 izin belgesi, 49.07 yalnız SPK yazısı; m.5/4, m.6 ve m.7 ayrımı', () => {
  for (const v of [v26, v27]) {
    const kagit = izinSatiri(v, '480255159911').liste.join(' '), arac = izinSatiri(v, cetvel.find(c => c.startsWith('490700'))).liste.join(' ');
    assert.match(kagit, /TPS-983.*Borsada işlem görmeyen halka açık.*filigranlı kâğıt.*İç Ticaret.*m\.5\/4.*devlet iç borçlanma.*özelleştirme.*TCMB \(m\.7\)/);
    assert.match(arac, /Sermaye Piyasası Kurulu: SPK Uygunluk Yazısı/);
    assert.doesNotMatch(arac, /filigranlı|İthalat Genel Müdürlüğü/);
  }
});

test('IMEI hatırlatması 85.17 dışındaki her kodda, listede olsun olmasın görünür', () => {
  for (const g of ['880621900000', '310230900000', '640399980000']) assert.match(izinSatiri(v27, g).metin, /IMEI numarası taşıyorsa.*2027\/7/, g);
  assert.doesNotMatch(izinSatiri(v27, '851713000019').metin, /IMEI numarası taşıyorsa/);
  assert.match(izinSatiri(v27, '851713000019').liste.join(' '), /m\.4\/1/);
});

test('listede olmayan kod kartta ve Sörf tablosunda “izin yok” gibi görünmez', () => {
  assert.equal(izinSatiri(v27, '640399980000').durumYazi, 'Listede yok');
  const ozet = satirOzeti('640399980000', '2027-01-02', { izin: v27 });
  const [bas, satir] = tablo([{ gtip: '640399980000', yol: [], tanim: '', ozet }]);
  assert.equal(satir[bas.indexOf('İthalatı izne tabi eşya')], 'listede yok; genel hükümleri kontrol et');
});

test('muayene kontrol listesi 2027 tebliğini gösterir', () => {
  const bul = g => muayeneKontrolListesi(kontrolGirdisi(g, '2027-01-02'), { izin: v27 }).find(x => x.id === 'izin');
  assert.equal(bul('880621900000').durum, 'kosullu');
  assert.match(bul('880621900000').ayrinti.join(' '), /2027\/8.*Uygunluk Yazısı/);
  assert.match(bul('640399980000').kaynaklar[0].url, /resmigazete/);
});
