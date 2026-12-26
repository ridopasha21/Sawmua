// Ülkeye özgü GV ve İGV dipnotları (3350 ve 3351 ekleri): dipnot metinleri kararlardan, beklenen değerler elle hesaplandı.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunlukUlkeVerisi } from '../modules/gumruk-tablosu.js';
import { ULKELER, menseIgv, menseOrani, satirCoz, ulkeBul, ulkeDipnotu, ulkeGruplari } from '../modules/mense.js';
import { bosGirdi, kalemHesapla } from '../modules/hesap-motoru.js';

const T = '2026-12-01', oku = ad => JSON.parse(readFileSync(new URL('../data/gumruk/' + ad, import.meta.url)));
const gv = gunlukUlkeVerisi(oku('ulkeler.json'), 'GV', T), igv = gunlukUlkeVerisi(oku('igv-ulkeler.json'), 'İGV', T);
const oran = (d, u) => { const m = menseOrani(gv, d, ulkeBul(u)); return [m.GV.oran, m.EMY?.oran ?? null]; };

test('dipnottaki oran, DÜ payı ve EMY payı ülkeye uygulanır', () => {
  assert.equal(oran('051199390000', 'Şili')[0], '0');
  assert.equal(oran('220421060000', 'Şili')[0], '50');
  assert.equal(oran('080410000000', 'Pakistan')[0], '7.5');
  assert.deepEqual(oran('030211100000', 'Mısır'), ['15', '7']);          // DÜ %30 ve EMY %14’ün yarısı
  assert.deepEqual(oran('030359100000', 'İran'), ['9', '6.9']);          // DÜ %30 ve EMY %23’ün %30’u
  assert.deepEqual(oran('030314100000', 'İran'), ['30', '13.11']);       // yalnız EMY’nin %57’si
  assert.equal(oran('720711140000', 'Azerbaycan')[0], '11.3');
  assert.equal(oran('220890911000', 'Norveç')[0], '50');                 // AB sütunu
});

test('dipnot ile sütun birlikte tartılır: GV ve EMY toplamı düşük olan seçilir, ikisi karıştırılmaz', () => {
  assert.deepEqual(oran('030353100000', 'Pakistan'), ['25', '0']);       // TPS-OIC %25+0, dipnot %15+11,5
  assert.deepEqual(oran('030222000000', 'İran'), ['25', '0']);           // TPS-OIC %25+0, dipnot %21+13,44
});

test('“DÜ sütunundaki gümrük vergileri uygulanır” dipnotu tercihli sütunu kaldırır', () => {
  for (const u of ['Norveç', 'İsviçre', 'İzlanda', 'Lihtenştayn', 'Faroe Adaları']) assert.equal(oran('240311000000', u)[0], '74.9', u);
  assert.equal(oran('240311000000', 'Almanya')[0], '0');
  assert.deepEqual(['İsviçre', 'Norveç'].map(u => oran('130219050000', u)[0]), ['3', '0']);   // “EFTA üyesi ülkelerden İsviçre ve Lihtenştayn”
});

test('koşullu dipnot oranı değiştirmez, metni gösterilir; dolar olarak yazılan EMY elle istenir', () => {
  const deve = menseOrani(gv, '040110100000', ulkeBul('Birleşik Arap Emirlikleri'));
  assert.equal(deve.GV.oran, '150'); assert.match(deve.ozelNotlar[0].metin, /yalnızca deve sütünde/);
  const s = kalemHesapla({ ...bosGirdi(T), gtip: '080211100000', kiymet: '1000', mense: 'Birleşik Arap Emirlikleri' }, { mense: { gv, igv } });
  assert.match(s.eksik.find(x => x.key === 'emy').neden, /226 \$\/ton/);
});

test('özne okuma: hariç tutulan ülke, benzer adlı ülke ve DTÖ dipnotu eşleşmez', () => {
  const n = metin => [{ no: '1', metin }];
  assert.equal(ulkeDipnotu(n('DTÖ üyesi olmayan ülkeler (Azerbaycan Cumhuriyeti hariç) için %20 uygulanır.'), ulkeBul('Azerbaycan'), []), null);
  assert.equal(ulkeDipnotu(n('Nijerya Federal Cumhuriyeti için gümrük vergisi %0 olarak uygulanır.'), ulkeBul('Nijer'), []), null);
  assert.equal(menseOrani(gv, '285290000000', ulkeBul('Mısır')).ozelNotlar.length, 0);
  // Tanınmayan kalıpta oran tahmin edilmez.
  assert.equal(ulkeDipnotu(n('Şili Cumhuriyeti için kota dahilinde gümrük vergisi alınmaz.'), ulkeBul('Şili'), []).gv, null);
});

test('İGV dipnotu “%0 olarak uygulanır” kalıbıyla da okunur', () => {
  const i = (d, u) => menseIgv(igv, gv, d, ulkeBul(u)).oran;
  assert.deepEqual(['Şili', 'Pakistan', 'Arnavutluk', 'ABD'].map(u => i('190531910000', u)), ['0', '0', '0', '15']);
  assert.equal(i('210210100000', 'İran'), '0');
});

test('bütün tabloda ülkeye özgü dipnotların hiçbiri okunamaz kalmaz', () => {
  for (const [d, notes] of Object.entries(gv.gvDipnot)) for (const u of ULKELER) if (notes.length) assert.notEqual(ulkeDipnotu(notes, u, u.gruplar, { du: '10', duEmy: '10', ab: '0' })?.gv, null, d + ' ' + u.ad);
});

const hesap = (d, u) => kalemHesapla({ ...bosGirdi(T), gtip: d, esas: 'CIF', doviz: 'TL', kiymet: '100000', mense: u }, { mense: { gv, igv } });
const tutar = (s, key) => { const x = s.satirlar.find(y => y.key === key); return x?.tutar == null ? null : Number(x.tutar) / 100; };

test('tam hesap: GV ve EMY aynı rejimin çiftidir, öbür rejimler koşuluyla yazılır', () => {
  for (const d of ['030191900011', '030191900019']) {
    const s = hesap(d, 'Birleşik Arap Emirlikleri');
    assert.deepEqual([tutar(s, 'gv'), tutar(s, 'emy')], [15000, 3500], d);
    assert.match(s.notlar.join(' '), /TPS-OIC[^:]*: GV %25 \+ EMY %0/);
  }
  const s = hesap('030353100000', 'Pakistan');
  assert.equal(tutar(s, 'gv'), 25000);
  assert.match(s.notlar.join(' '), /ülkeye özgü dipnot: GV %15 \+ EMY %11,5/);
});

test('bütün tabloda sütundan gelen GV ve EMY tek bir rejimin çiftidir', () => {
  let bakilan = 0;
  for (const d in gv.satirlar) for (const u of ULKELER) {
    const m = menseOrani(gv, d, u);
    if (!m?.EMY || m.GV?.oran == null || m.GV.dipnot || m.EMY.dipnot) continue;
    bakilan++;
    const c = satirCoz(gv, d).sutunlar, emy = g => c.find(s => s.tur === 'EMY' && s.gruplar.includes(g)) ?? c.find(s => s.tur === 'EMY' && s.gruplar[0] === 'DÜ');
    assert.ok(m.GV.gruplar.some(g => ulkeGruplari(gv, u).includes(g) && emy(g).oran === m.EMY.oran), d + ' ' + u.ad);
  }
  assert.ok(bakilan > 1000);
});

test('tam hesap: GV’si elle girilen kodda İGV ülkenin oranıyla gelir', () => {
  for (const u of ['Şili', 'Arnavutluk', 'Pakistan']) {
    const s = hesap('190531910000', u);
    assert.equal(tutar(s, 'igv'), 0, u); assert.equal(tutar(s, 'gv'), null, u);
  }
  assert.equal(tutar(hesap('190531910000', 'ABD'), 'igv'), 15000);
});

test('yalnız EMY düştüğünde de menşe belgesi uyarısı verilir', () => {
  assert.match(hesap('030314100000', 'İran').notlar.join(' '), /menşe belgesiyle uygulanır/);
  assert.doesNotMatch(hesap('030314100000', 'ABD').notlar.join(' '), /menşe belgesiyle uygulanır/);
});
