// Ülkeye özgü GV ve İGV dipnotları (3350 ve 3351 ekleri): dipnot metinleri kararlardan, beklenen değerler elle hesaplandı.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunlukUlkeVerisi } from '../modules/gumruk-tablosu.js';
import { ULKELER, menseIgv, menseOrani, satirCoz, ulkeBul, ulkeDipnotu, ulkeGruplari } from '../modules/mense.js';
import { bosGirdi, kalemHesapla, menseKurali, rejimUygula } from '../modules/hesap-motoru.js';

const T = '2026-12-01', oku = ad => JSON.parse(readFileSync(new URL('../data/arsiv/2026/' + ad, import.meta.url)));
const gv = gunlukUlkeVerisi(oku('ulkeler.json'), 'GV', T), igv = gunlukUlkeVerisi(oku('igv-ulkeler.json'), 'İGV', T);
const oku25 = ad => JSON.parse(readFileSync(new URL('../data/arsiv/2025/' + ad, import.meta.url)));
const gv25 = oku25('ulkeler.json'), igv25 = oku25('igv-ulkeler.json');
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

const hesap = (d, u, ek = {}) => kalemHesapla({ ...bosGirdi(T), ...ek, gtip: d, esas: 'CIF', doviz: 'TL', kiymet: '100000', mense: u }, { mense: { gv, igv } });
const tutar = (s, key) => { const x = s.satirlar.find(y => y.key === key); return x?.tutar == null ? null : Number(x.tutar) / 100; };

test('tam hesap: ülke birden çok indirimli rejime giriyorsa seçim beklenir, seçilen rejimin GV ve EMY çifti uygulanır', () => {
  for (const d of ['030191900011', '030191900019']) {
    const s = hesap(d, 'Birleşik Arap Emirlikleri'), gvSatir = s.satirlar.find(x => x.key === 'gv');
    assert.deepEqual([s.tamam, s.deger, tutar(s, 'gv'), tutar(s, 'emy')], [false, null, null, null], d);
    assert.deepEqual(gvSatir.secenekler.map(x => [x.percent, x.emy]), [['15', '3.5'], ['25', '0'], ['30', '7']]);
    for (const [oran, g, e] of [['15', 15000, 3500], ['25', 25000, null], ['30', 30000, 7000]]) {
      const x = hesap(d, 'Birleşik Arap Emirlikleri', { secim: { gv: oran } });
      assert.deepEqual([tutar(x, 'gv'), tutar(x, 'emy')], [g, e], d + ' ' + oran);
      assert.ok(x.tamam, d + ' ' + oran);
    }
  }
  const p = secim => hesap('030353100000', 'Pakistan', { secim });
  assert.equal(p({}).tamam, false);
  assert.deepEqual([tutar(p({ gv: '15' }), 'gv'), tutar(p({ gv: '15' }), 'emy')], [15000, 11500]);
  assert.equal(tutar(p({ gv: '25' }), 'gv'), 25000);
  // Rejimlerden birine uymayan elle oran: EMY tahmin edilmez.
  const elle = hesap('030191900011', 'Birleşik Arap Emirlikleri', { elle: { gv: { oran: '12' } } });
  assert.deepEqual([tutar(elle, 'gv'), tutar(elle, 'emy'), elle.tamam], [12000, null, false]);
  assert.equal(tutar(hesap('030191900011', 'Birleşik Arap Emirlikleri', { elle: { gv: { oran: '15' } } }), 'emy'), 3500);
});

test('GV’si aynı, EMY’si farklı rejimler ayrı seçenektir (Malezya: %30+4, TPS-OIC %25+0, DÜ %30+7)', () => {
  for (const d of ['030191900011', '030191900019']) {
    const rejimler = hesap(d, 'Malezya').satirlar.find(x => x.key === 'gv').secenekler;
    const sonuc = rejimler.map(r => { const s = hesap(d, 'Malezya', { secim: { gv: r.percent, rejim: r.id } }); assert.ok(s.tamam); return [r.label.split(' ')[0], tutar(s, 'gv'), tutar(s, 'emy') ?? 0]; });
    assert.deepEqual(sonuc.sort(), [['Diğer', 30000, 7000], ['Malezya', 30000, 4000], ['TPS-OIC', 25000, 0]]);
    for (const ek of [{ elle: { gv: { oran: '30' } } }, { secim: { gv: '30' } }]) {   // yalnız %30: iki olası EMY
      const s = hesap(d, 'Malezya', ek);
      assert.equal(s.tamam, false); assert.equal(tutar(s, 'emy'), null);
      assert.match(s.eksik.find(x => x.key === 'emy').neden, /EMY %4.*EMY %7/);
    }
  }
});

test('bütün tabloda her rejim kendi kimliğiyle seçilir, kendi GV ve EMY’sini verir; Diğer Ülkeler hep seçenektir', () => {
  let bakilan = 0;
  for (const d in gv.satirlar) for (const u of ULKELER) {
    if (!menseOrani(gv, d, u)?.secenekler.length) continue;
    const mk = menseKurali({ gv, igv }, d, T, u.ad), du = menseOrani(gv, d, u);
    assert.equal(new Set(mk.rejimler.map(r => r.id)).size, mk.rejimler.length);
    assert.ok(mk.rejimler.some(r => r.percent === du.GV.digerUlkeler && Number(r.emy ?? 0) === Number(du.EMY?.digerUlkeler ?? 0)), d + ' ' + u.ad);
    for (const r of mk.rejimler) {
      const x = rejimUygula(mk, { secim: { gv: r.percent, rejim: r.id } });
      assert.deepEqual([x.gv.percent, x.emy], [r.percent, r.emy], d + ' ' + u.ad); bakilan++;
    }
  }
  assert.ok(bakilan > 1500);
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

test('tam hesap: tarım payı listesindeki kodda GV ve İGV ülkenin oranıyla gelir', () => {
  for (const u of ['Şili', 'Arnavutluk', 'Pakistan']) {
    const s = hesap('190531910000', u);
    assert.equal(tutar(s, 'igv'), 0, u); assert.equal(tutar(s, 'gv'), { 'Şili': 0, Arnavutluk: 0 }[u] ?? tutar(s, 'gv'), u); assert.notEqual(tutar(s, 'gv'), null, u);
  }
  assert.equal(tutar(hesap('190531910000', 'ABD'), 'igv'), 15000);
});

test('yalnız EMY düştüğünde de menşe belgesi uyarısı verilir', () => {
  assert.match(hesap('030314100000', 'İran').notlar.join(' '), /menşe belgesiyle uygulanır/);
  assert.doesNotMatch(hesap('030314100000', 'ABD').notlar.join(' '), /menşe belgesiyle uygulanır/);
});

test('sütunun hücresindeki dipnotlar: “0(1) (2)” boş kalmaz, ülkeye özgü olan uygulanır', () => {
  const gvO = (d, u) => menseOrani(gv, d, ulkeBul(u))?.GV?.oran;
  assert.deepEqual(['Almanya', 'Birleşik Krallık', 'Çin'].map(u => gvO('870321101000', u)), ['0', '0', '10']);
  assert.equal(gvO('870321101000', 'Venezuela'), '10');       // 1. sütundadır ama dipnot Diğer Ülkeler oranını verir
  assert.equal(gvO('330112100000', 'Almanya'), '0');
});

test('7480 sayılı Karar: altı kodda ek mali yükümlülük 31.01.2026’ya kadar istenir, 01.02.2026’da kalkar (10804)', () => {
  const emy = (d, tarih, mense) => kalemHesapla({ ...bosGirdi(tarih), ad: 'x', gtip: d, kiymet: '100000', mense }, tarih < '2026' ? { gv: gv25, igv: igv25 } : { gv: oku('ulkeler.json'), igv: oku('igv-ulkeler.json') }).eksik.find(x => x.key === 'emy')?.neden ?? '';
  for (const t of ['2025-06-01', '2026-01-31']) {
    assert.match(emy('711419000011', t, 'Birleşik Arap Emirlikleri'), /7480 sayılı Karar/, t);
    assert.match(emy('711319000011', t, 'Hindistan'), /%20/, t);
    assert.match(emy('711319000011', t, ''), /7480/, t);
    for (const u of ['Katar', 'Ukrayna', 'Venezuela']) { assert.match(emy('711419000011', t, u), /doğrulanmadı/); assert.doesNotMatch(emy('711419000011', t, u), /%20/); }
    for (const [d, u] of [['711319000011', 'Almanya'], ['711319000011', 'Birleşik Arap Emirlikleri'], ['711420000000', 'Güney Kore']]) assert.equal(emy(d, t, u), '', [t, d, u].join(' '));
  }
  for (const d of ['711319000011', '711319000012', '711320000000', '711419000011', '711420000000', '711590000021']) for (const u of ['Birleşik Arap Emirlikleri', 'Hindistan', '']) assert.equal(emy(d, '2026-02-01', u), '', d + u);
  assert.deepEqual(['2026-01-31', '2026-02-01'].map(t => menseIgv(gunlukUlkeVerisi(oku('igv-ulkeler.json'), 'İGV', t), gunlukUlkeVerisi(oku('ulkeler.json'), 'GV', t), '711419000011', ulkeBul('Birleşik Arap Emirlikleri')).oran), ['28', '48']);
});
