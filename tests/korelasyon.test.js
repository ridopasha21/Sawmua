import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { bugunkuKodlar, dayanakMetni, fasilKarsilastir, kodDurumu, kodYollari, kodunYillari, yilIciNotu } from '../modules/korelasyon.js';
import { DONEMLER } from '../data/donemler.js';

const kok = new URL('..', import.meta.url).pathname, veri = join(kok, 'data');
const json = yol => JSON.parse(readFileSync(yol, 'utf8'));
const { yillar, gecisler, eksik = [], fasillar } = json(join(veri, 'tarife/yillar.json'));
const gecisVerisi = gecisler.map(g => ({ ...g, ...json(join(veri, g.dosya)) }));
const agac = (y, f) => json(join(veri, y.agac, f + '.json')).satirlar;

test('yıl listesi: her yılın kendi ağacı ve başlıkları var; son yıl data/tarife içindeki cetveldir', () => {
  // Yeni cetvel eski yıl arşive alınmadan yazılırsa burada durur: önce node scripts/tarife-yili.mjs arsivle <eski yıl>.
  yillar.forEach((y, i) => {
    assert.equal(json(join(veri, y.genel)).kaynak.yururluk.slice(0, 4), String(y.yil));
    assert.ok(existsSync(join(veri, y.agac, '01.json')) && existsSync(join(veri, y.agac, '97.json')), y.agac);
    if (i) { assert.equal(y.yil, yillar[i - 1].yil + 1); assert.ok(gecisler.some(g => g.eski === y.yil - 1 && g.yeni === y.yil), y.yil + ' geçişi'); }
  });
  assert.deepEqual([yillar.at(-1).agac, yillar.at(-1).genel], ['tarife/agac/', 'tarife/genel.json']);
  assert.deepEqual(gecisler.map(g => g.yururluk), gecisler.map(g => g.yururluk).sort(), 'geçişler tarih sırasında');
  // Eksik yıl ağacı varmış gibi gösterilmez.
  for (const e of eksik) { assert.ok(e.not); assert.ok(!yillar.some(y => y.yil === e.yil)); }
  for (const g of gecisler) { assert.match(g.yururluk, /^\d{4}-\d\d-\d\d$/); assert.match(g.url, /^https:\/\//); assert.ok(g.karar && g.rg); }
});

test('geçiş dosyaları cetvellerle tutarlı: yeni kodlar o yılın ağacında var, kaldırılanlar yok; resmî söz kaynaksız kullanılmaz', () => {
  for (const g of gecisler) {
    const d = json(join(veri, g.dosya)), y = yillar.find(x => x.yil === g.yeni), kume = new Map();
    const kodlar = f => { if (!kume.has(f)) kume.set(f, kodYollari(agac(y, f))); return kume.get(f); };
    // Yıl başında açılıp aynı yıl içinde kaldırılan ya da tanımı değişen kod, yıl sonu ağacında farklı görünür.
    const sonra = new Set(gecisVerisi.filter(x => x.eski === g.yeni && x.yeni === g.yeni && x.yururluk > g.yururluk).flatMap(x => [...Object.keys(x.kalkan), ...Object.keys(x.eklenen), ...x.degisen.flatMap(m => m.k)]));
    for (const [k, t] of Object.entries(d.eklenen)) if (!sonra.has(k)) assert.equal(kodlar(k.slice(0, 2)).get(k)?.join(' › '), t, k);
    for (const [k, r] of Object.entries(d.kalkan)) {
      if (!sonra.has(k)) assert.ok(!kodlar(k.slice(0, 2)).has(k), k);
      for (const n of r.y) if (!sonra.has(n)) assert.ok(kodlar(n.slice(0, 2)).has(n), k + ' → ' + n);
      if (r.d === 'resmi') assert.match(d.resmi?.url ?? '', /^https:\/\//);
      assert.equal(r.y.length === 0, r.d === 'yok', k);
    }
  }
});

test('geçişlerden çıkarılan yıllar ağaçlarla birebir aynı', () => {
  const kume = yillar.map(y => new Set(fasillar.flatMap(f => existsSync(join(veri, y.agac, f + '.json')) ? agac(y, f).map(r => r[0]).filter(k => k.length === 12) : [])));
  const hepsi = new Set(kume.flatMap(k => [...k])), yanlis = [];
  for (const [i, y] of yillar.entries()) for (const k of i % 2 ? [...hepsi].filter((_, n) => n % 7 === 0) : hepsi) {
    const m = kodunYillari(k, y.yil, kume[i].has(k), yillar, gecisVerisi);
    if (yillar.some((z, j) => m.get(z.yil) !== kume[j].has(k))) yanlis.push(y.yil + ' ' + k);
  }
  assert.deepEqual(yanlis.slice(0, 5), []);
});

test('fasıl dosyaları geçişlerin aynısını taşır', () => {
  for (const g of gecisVerisi) {
    const p = fasillar.map(f => json(join(veri, 'tarife/korelasyon/fasil', f + '.json'))[g.id]).filter(Boolean);
    assert.deepEqual(Object.assign({}, ...p.map(x => x.kalkan)), g.kalkan);
    assert.equal(p.reduce((t, x) => t + Object.keys(x.eklenen).length, 0), Object.keys(g.eklenen).length);
    assert.equal(p.reduce((t, x) => t + x.degisen.length, 0), g.degisen.length);
  }
});

test('bugünkü karşılık: değişiklikler sırayla izlenir, izi kaybolan kod uydurulmaz', () => {
  const g = (kalkan, eklenen = {}) => ({ kalkan, eklenen, degisen: [] });
  const zincir = [g({ a: { d: 'aday', y: ['b', 'c'] } }), g({ b: { d: 'ayni', y: ['d'] }, c: { d: 'yok', y: [] } })];
  assert.deepEqual(bugunkuKodlar('a', zincir), { kodlar: ['d'], kopan: ['c'], resmi: false });
  assert.equal(bugunkuKodlar('z', zincir), null);
  assert.equal(bugunkuKodlar('a', [g({ a: { d: 'resmi', y: ['b'] } })]).resmi, true);
});

test('2026 yıl içi değişikliği cetvel verisindeki 11507 kaydıyla aynı kodları taşır', () => {
  const { degisiklik } = DONEMLER.find(d => d.yil === 2026), g = json(join(veri, 'tarife/korelasyon/2026-ici.json'));
  assert.deepEqual(Object.keys(g.kalkan).sort(), Object.keys(degisiklik.kaldirilan).sort());
  assert.deepEqual(Object.keys(g.eklenen).sort(), [...degisiklik.eklenen].sort());
  assert.deepEqual(g.kalkan['848190000019'], { t: g.kalkan['848190000019'].t, d: 'bolunen', y: ['848190000021', '848190000022', '848190000029'] });
  assert.equal(g.kalkan['950300101919'].d, 'aday');
  assert.equal(kodDurumu(g, '848190000021').eskiler[0].kod, '848190000019');
});

test('11507 ile bölünen iki grubun başlıkları Karardaki gibidir', () => {
  const y = yillar.find(x => x.yil === 2026), yol = k => kodYollari(agac(y, k.slice(0, 2))).get(k).slice(-3);
  assert.deepEqual(yol('848190000002'), ['Aksam ve parçalar', 'Metal dökümden olanlar', 'Bakırdan (pirinç dahil) olanlar']);
  assert.deepEqual(yol('848190000022'), ['Aksam ve parçalar', 'Diğerleri', 'Bakırdan (pirinç dahil) olanlar']);
  assert.deepEqual(yol('870893900022').slice(1), ['Metal dökümden olanlar', 'Disk komplesi']);
  assert.deepEqual(yol('870893900032').slice(1), ['Diğerleri', 'Disk komplesi']);
  assert.deepEqual(yol('853650800010'), yol('853650800018').slice(0, 2).concat('Hareket algılama özelliği olanlar'));
});

// Uydurma satırlar; gerçek cetvel değildir.
const eski = [['9901', 0, 'Deneme eşyası'],
  ['990110000000', 1, 'Ahşap olanlar'], ['990120000000', 1, 'Camdan olanlar'], ['990130000000', 1, 'Kâğıttan olanlar'], ['990140100000', 1, 'Taştan olanlar'],
  ['990190000000', 1, 'Diğerleri'], ['9902', 0, 'Kalkan pozisyon'], ['990200000000', 1, 'Tek satır']];
const yeni = [['9901', 0, 'Deneme eşyası:'],
  ['990110', 1, 'Ahşap olanlar'], ['990110000011', 2, 'Boyalı'], ['990110000019', 2, 'Diğerleri'], ['990125000000', 1, 'Camdan  olanlar'],
  ['990130000000', 1, 'Kâğıt veya kartondan olanlar'], ['990140300000', 1, 'Taş veya mermerden olanlar'], ['990199000000', 1, 'Diğerleri']];

test('karşılaştırma: bölünen, tanımı aynı kalan, aday, karşılıksız ve metni değişen kodlar', () => {
  const r = fasilKarsilastir(eski, yeni), durum = Object.fromEntries(Object.entries(r.kalkan).map(([k, v]) => [k, [v.d, v.y]]));
  assert.deepEqual(durum, {
    '990110000000': ['bolunen', ['990110000011', '990110000019']],
    '990120000000': ['ayni', ['990125000000']],
    '990140100000': ['aday', ['990140300000']],
    '990190000000': ['yok', []],          // “Diğerleri” metni aynı diye eşleşme sayılmaz
    '990200000000': ['yok', []],
  });
  assert.equal(r.kalkan['990140100000'].h, 6);
  assert.deepEqual(r.degisen, [{ e: 'Kâğıttan olanlar', y: 'Kâğıt veya kartondan olanlar', k: ['990130000000'] }]);
  for (const d of ['bolunen', 'ayni', 'aday']) assert.match(dayanakMetni({ d, h: 6 }), /Resmî eşleştirme değildir/);
  assert.match(dayanakMetni({ d: 'yok' }), /doğrulanmadı/);
});

test('resmî tablo varsa karşılık oradan alınır ve öyle gösterilir', () => {
  const r = fasilKarsilastir(eski, yeni, { '990190000000': ['990199000000'] });
  assert.deepEqual([r.kalkan['990190000000'].d, r.kalkan['990190000000'].y], ['resmi', ['990199000000']]);
  assert.match(dayanakMetni(r.kalkan['990190000000']), /^Resmî eşleştirme/);
});

// Yayım gününün provası: depo kopyasında eski yıl arşive alınır, uydurma yeni yıl eklenir. Gerçek veriye dokunulmaz.
test('yıl geçişi: eski ağaç arşivde aynen kalır, yeni yıl eklenir, fark üretilir', t => {
  const son = yillar.at(-1).yil, yeniYil = son + 1, dizin = mkdtempSync(join(tmpdir(), 'sawmua-yil-'));
  t.after(() => rmSync(dizin, { recursive: true, force: true }));
  mkdirSync(join(dizin, 'data')); mkdirSync(join(dizin, 'modules')); mkdirSync(join(dizin, 'scripts'));
  cpSync(join(veri, 'tarife'), join(dizin, 'data/tarife'), { recursive: true });
  for (const y of yillar.slice(0, -1)) cpSync(join(veri, y.agac), join(dizin, 'data', y.agac), { recursive: true });
  for (const x of ['modules/korelasyon.js', 'scripts/tarife-yili.mjs', 'scripts/tarife-karsilastir.mjs', 'package.json']) cpSync(join(kok, x), join(dizin, x));
  const calistir = (...a) => execFileSync('node', [join(dizin, 'scripts/tarife-yili.mjs'), ...a.map(String)], { stdio: 'pipe' }), d = f => join(dizin, 'data', f);
  const genelYaz = () => { const g = json(d('tarife/genel.json')); g.kaynak.yururluk = yeniYil + '-01-01'; writeFileSync(d('tarife/genel.json'), JSON.stringify(g)); };

  calistir('arsivle', son);
  assert.throws(() => calistir('arsivle', son), 'arşivin üzerine yazılmaz');
  assert.throws(() => calistir('ekle', yeniYil), 'yeni cetvel yazılmadan yıl eklenmez');
  genelYaz();
  const a = json(d('tarife/agac/85.json')), i = a.satirlar.findIndex(r => r[0] === '851629990012');
  a.satirlar.splice(i, 1, ['8516299900', a.satirlar[i][1], a.satirlar[i][2]], ['851629990021', a.satirlar[i][1] + 1, 'Deneme bir'], ['851629990029', a.satirlar[i][1] + 1, 'Diğerleri']);
  writeFileSync(d('tarife/agac/85.json'), JSON.stringify(a));
  const resmi = join(dizin, 'resmi.json');
  writeFileSync(resmi, JSON.stringify({ kaynak: { ad: 'Deneme' }, eslesme: {} }));
  assert.throws(() => calistir('ekle', yeniYil, resmi), 'kaynağı olmayan tablo resmî sayılmaz');
  calistir('ekle', yeniYil);

  const l = json(d('tarife/yillar.json')), g = json(d(`tarife/korelasyon/${son}-${yeniYil}.json`));
  assert.deepEqual(l.yillar.slice(-2), [{ yil: son, agac: `arsiv/${son}/tarife/agac/`, genel: `arsiv/${son}/tarife/genel.json` }, { yil: yeniYil, agac: 'tarife/agac/', genel: 'tarife/genel.json' }]);
  assert.equal(readFileSync(d(`arsiv/${son}/tarife/agac/85.json`), 'utf8'), readFileSync(join(veri, 'tarife/agac/85.json'), 'utf8'));
  assert.deepEqual(Object.entries(g.kalkan).map(([k, v]) => [k, v.d, v.y]), [['851629990012', 'bolunen', ['851629990021', '851629990029']]]);
  assert.equal(l.gecisler.at(-1).ad, son + ' → ' + yeniYil);
});

test('yalnız yazım farkı tanım değişikliği sayılmaz; sayı ve kelime değişikliği sayılır', () => {
  const agacYap = m => [['8482', 0, 'Rulmanlar'], ['848299000019', 1, m]];
  const degisen = (a, b) => fasilKarsilastir(agacYap(a), agacYap(b)).degisen.length;
  for (const [a, b] of [['Damızlık olanlar', 'Damızlk olanlar'], ['Dış çapı 168,3 mm.yi geçmeyenler', 'Dış capı 168,3 mm. yi geçmeyenler'],
    ['87.01.10 Alt pozisyonundakiler', '8701.10 Alt pozisyonundakiler'], ['Diğerleri', 'Diğerleri (1) Kapı veya pencere tek parça sayılır'], ['Diğer ağaçlardan olanlar', 'Diğer ağaçlardan olanlar (2)']]) assert.equal(degisen(a, b), 0, a + ' / ' + b);
  for (const [a, b] of [['Çapı 25 mm.yi geçmeyenler', 'Çapı 2,5 mm.yi geçmeyenler'], ['Geniş yapraklı ağaçlar', 'İğne yapraklı olmayan ağaçlar'], ['Diğerleri', 'Diğer kapılar']]) assert.equal(degisen(a, b), 1, a + ' / ' + b);
});

test('yıl içinde açılan ve kaldırılan kodun tarihi yazılır', () => {
  assert.equal(yilIciNotu('300220001000', 2021, gecisVerisi), '20.03.2021 tarihinde kaldırıldı, öncesinde vardı');
  assert.equal(yilIciNotu('300220100000', 2021, gecisVerisi), '20.03.2021 tarihinde açıldı, öncesinde yoktu');
  assert.equal(yilIciNotu('300220001000', 2020, gecisVerisi), '');
});

test('fasıl dipnotu son kodun tanımına yapışmaz, ağaçla birlikte ayrı durur', () => {
  const dipnotlu = ['16', '27', '39', '44', '73', '76'];
  for (const y of yillar) for (const f of readdirSync(join(veri, y.agac)).filter(f => /^\d\d\.json$/.test(f))) {
    const a = json(join(veri, y.agac, f)), ad = y.yil + ' / ' + f;
    assert.ok(!a.satirlar.some(r => / \(\d\) \S/.test(r[2])), ad);
    assert.equal(!!a.dipnot, dipnotlu.includes(a.fasil), ad);
    for (const d of a.dipnot ?? []) assert.match(d, /^\(\d\) \S/, ad);
  }
  for (const y of yillar) assert.equal(json(join(veri, y.agac, '27.json')).satirlar.at(-1)[2], 'Elektrik enerjisi', y.yil);
  for (const n of '0123456789') assert.ok(!json(join(veri, 'tgtc', n + '.json')).some(r => / \(1\) \S/.test(r[1])), n);
});
