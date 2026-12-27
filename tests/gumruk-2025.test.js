// 2025 yılı (data/gumruk-2025.js, data/gumruk-2025-sonraki.js, data/arsiv/2025/): beklenen değerler Resmî Gazete'deki karar metinlerinden elle yazıldı.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { SONRAKI_2025 as S } from '../data/gumruk-2025-sonraki.js';
import { donemUyarilari, emyDipnotlari, gunlukUlkeVerisi, tabloOrani } from '../modules/gumruk-tablosu.js';
import { menseIgv, menseOrani, ulkeBul } from '../modules/mense.js';
import { donemBul, donemKodlari, kodGecerli } from '../modules/donem.js';
import { gtipTaxes, taxGuidance } from '../modules/gtip-tax.js';
import { kapsamUyarisi } from '../modules/veri-kapsami.js';
import { bosGirdi, kalemHesapla } from '../modules/hesap-motoru.js';
import { digerSatirlar } from '../modules/vergi-onlem.js';
import { kodProfili } from '../modules/saptirma.js';

const oku = ad => JSON.parse(readFileSync(new URL('../data/arsiv/2025/' + ad, import.meta.url)));
const gvVeri = oku('ulkeler.json'), igvVeri = oku('igv-ulkeler.json');
const oran = kind => (d, t) => tabloOrani(kind, d, t)?.percent ?? null, gv = oran('GV'), igv = oran('İGV');
const gun = t => gunlukUlkeVerisi(gvVeri, 'GV', t), igvGun = t => gunlukUlkeVerisi(igvVeri, 'İGV', t);
const ulkeGv = (d, t, u) => menseOrani(gun(t), d, ulkeBul(u));
const ulkeIgv = (d, t, u) => menseIgv(igvGun(t), gun(t), d, ulkeBul(u));
const seri = (f, d, gunler) => gunler.map(t => f(d, t));

test('Ocak 2025 (9391 ve 9392 geçici m.1): artan vergide 31 Ocak dahil 2024’ün oranı, inende yeni oran', () => {
  const g = ['2025-01-01', '2025-01-31', '2025-02-01'];
  assert.deepEqual(seri(gv, '722830610000', g), ['10', '10', '20']);
  assert.deepEqual(seri(igv, '640110000000', g), ['30', '30', '40']);
  assert.deepEqual(seri(igv, '291816000013', g), ['0', '0', '5']);   // 2024’te İGV yoktu
  assert.deepEqual(seri(gv, '330300100000', g), ['0', '0', '0']);
  assert.match(tabloOrani('GV', '722830610000', '2025-01-31').authority, /8043 sayılı Karar, RG 31\.12\.2023.*9391 sayılı Karar geçici m\.1: eski oran uygulanır/);
  assert.match(tabloOrani('İGV', '291816000013', '2025-01-31').authority, /artıştan önce İGV yoktu; 31\.01\.2025 dahil/);
  assert.deepEqual([tabloOrani('GV', '722830610000', '2025-01-31').checkedThrough, tabloOrani('GV', '722830610000', '2025-02-01').start], ['2025-01-31', '2025-02-01']);
  // inen oranlar 1 Ocak’tan geçerli: Venezuela ve Birleşik Arap Emirlikleri sütunları, Pakistan dipnotu
  assert.deepEqual(['2025-01-01', '2025-02-01'].map(t => ulkeGv('610130100000', t, 'Venezuela').GV.oran), ['1.7', '1.7']);
  assert.deepEqual(['2025-01-01', '2025-02-01'].map(t => ulkeIgv('420211100011', t, 'Pakistan').oran), ['21.82', '21.82']);
  // Fas, Tunus ve Filistin 3809’da Diğer Ülkeler oranına 1 Şubat’ta geçer
  assert.deepEqual(['2025-01-31', '2025-02-01'].map(t => ulkeGv('380991001011', t, 'Fas').GV.oran), ['0', '6.3']);
  assert.deepEqual(['2025-01-31', '2025-02-01'].map(t => ulkeGv('380991001011', t, 'Almanya').GV.oran), ['0', '0']);
  // DTÖ dışına konan ek mali yükümlülük (3907.50) ve %15 İGV (7325.91) Ocak’ta yoktur
  const dto = (kind, d, t) => tabloOrani(kind, d, t).footnotes.some(n => /^DTÖ üyesi olmayan/.test(n.metin));
  assert.deepEqual(['2025-01-31', '2025-02-01'].map(t => dto('GV', '390750000000', t)), [false, true]);
  assert.deepEqual(['2025-01-31', '2025-02-01'].map(t => dto('İGV', '732591000000', t)), [false, true]);
  // 2025’te açılan, eski kodu tek olmayan kod Ocak’ta elle girilir
  assert.deepEqual(seri(gv, '852110000000', g), [null, null, '14']);
  assert.equal(kapsamUyarisi('2025-01-01'), '');
});

test('84, 85, 90 ve 96. fasılın dipnotları birleşik sayfada yazmaz; fasıl sayfasından okunur', () => {
  assert.deepEqual(seri(gv, '961900719000', ['2025-01-15', '2025-06-01']), ['0', '0']);
  assert.deepEqual(['961900301000', '961900401000', '961900501000', '844319400000', '852852910000', '853890110000'].map(d => gv(d, '2025-06-01')), ['3.8', '6.3', '10.5', '0', '0', '0']);
  assert.match(tabloOrani('GV', '840710009011', '2025-06-01').footnotes[0].metin, /hava taşıtlarının üretiminde/);
});

test('7216’da TPS-OIC oranı dipnottadır (%15)', () => {
  assert.deepEqual(['Ürdün', 'Almanya', 'ABD'].map(u => ulkeGv('721610001011', '2025-06-01', u).GV.oran), ['15', '0', '17']);
});

test('yıl içi kararlar yayımlandıkları ya da yazdıkları günde başlar (9771, 10260, 10660)', () => {
  assert.deepEqual(seri(gv, '151211910000', ['2025-09-30', '2025-10-01']), ['36', '30']);
  assert.deepEqual(seri(gv, '120600910019', ['2025-04-30', '2025-05-01', '2025-09-30', '2025-10-01', '2025-12-31']), ['12', '20', '20', '12', '12']);
  assert.deepEqual(seri(gv, '071340000012', ['2025-11-28', '2025-11-29', '2025-12-31']), ['19.3', '10', '10']);
  assert.match(tabloOrani('GV', '151211910000', '2025-10-01').authority, /10260 sayılı Karar, RG 27\.08\.2025\/32999/);
  const no = t => tabloOrani('İGV', '700711100011', t).footnotes.map(n => n.no);
  assert.ok(!no('2025-05-30').includes('22') && no('2025-05-31').includes('22'));
  assert.match(ulkeIgv('700711100011', '2025-05-31', 'ABD').dipnotlar[0].metin, /250 ABD Doları\/Ton/);
  assert.match(ulkeIgv('481151009019', '2025-05-01', 'ABD').dipnotlar[0].metin, /gıda ile temas edecek/);
});

test('ülke sütunları: TPS-OIC 6 Mayıs’ta (9794), Katar 1 Ağustos’ta (10130, 10131) değişir', () => {
  assert.deepEqual(['2025-05-05', '2025-05-06'].map(t => ulkeGv('040620001000', t, 'Ürdün').GV.oran), ['40.4', '25']);
  assert.match(ulkeGv('040620001000', '2025-05-06', 'Ürdün').yer, /9794 sayılı Karar/);
  assert.deepEqual(['2025-07-31', '2025-08-01'].map(t => ulkeGv('080410000000', t, 'Katar').GV.oran === '0'), [false, true]);
  assert.match(ulkeGv('080410000000', '2025-08-01', 'Katar').yer, /10130 sayılı Karar/);
  assert.deepEqual(['2025-07-31', '2025-08-01'].map(t => ulkeIgv('251511000000', t, 'Katar').oran === '0'), [false, true]);
  assert.match(ulkeIgv('251511000000', '2025-08-01', 'Katar').yer, /10131 sayılı Karar/);
  // 2025 sanayi listesinde Venezuela ayrı sütundadır, 1. sütundan (AB, EFTA, STA) yararlanmaz.
  const v = ulkeGv('870321101000', '2025-06-01', 'Venezuela').GV;
  assert.ok(!v.gruplar.includes('S1'));
});

test('8703 (10436): İGV satırı 22 Eylül’de kalkar, EMY dipnotu 60 günlük geçişten sonra başlar', () => {
  const d = '870321101000', emy = t => emyDipnotlari(tabloOrani('GV', d, t).footnotes).diger.length;
  assert.deepEqual(['2025-09-21', '2025-09-22'].map(t => Boolean(tabloOrani('İGV', d, t).notApplicable)), [false, true]);
  assert.deepEqual(['2025-11-21', '2025-11-22'].map(emy), [0, 1]);
  assert.deepEqual(['2025-09-21', '2025-09-22', '2025-11-21', '2025-11-22'].map(t => donemUyarilari(d, t, 'Almanya').length), [0, 1, 1, 0]);
  assert.deepEqual(['ABD', 'Çin', 'Japonya', ''].map(u => donemUyarilari(d, '2025-06-01', u).length), [1, 1, 1, 3]);   // Japonya: 9079, A.TR’li otomobil
  assert.deepEqual(['2025-01-31', '2025-02-01'].map(t => /minimum 7\.000/.test(donemUyarilari(d, t, 'Çin')[0].metin)), [true, false]);
  for (const [k, t] of [[d, '2025-01-15'], [d, '2025-06-01'], ['870360100000', '2025-06-01']]) assert.match(donemUyarilari(k, t, 'Çin')[0].metin, /Yatırım teşvik belgesiyle/);
  assert.deepEqual(['Almanya', 'Çin', 'Japonya', ''].map(u => donemUyarilari(d, '2026-03-01', u).length), [0, 0, 1, 1]);
});

test('işlenmemiş ek mali yükümlülük sıfır sayılmaz: menşe seçilince EMY elle istenir', () => {
  const veri = t => ({ gv: gun(t), igv: igvGun(t) });
  const hesap = (mense, ek = {}, tarih = '2025-06-01') => kalemHesapla({ ...bosGirdi(tarih), gtip: '851632000019', kiymet: '1000', mense, ...ek }, { mense: veri(tarih) });
  assert.match(hesap('ABD').eksik.find(x => x.key === 'emy').neden, /2018\/11973/);
  assert.ok(!hesap('ABD', { elle: { emy: { tutar: '0' } } }).eksik.some(x => x.key === 'emy'));
  assert.ok(!hesap('Japonya').eksik.some(x => x.key === 'emy'));
  assert.ok(!hesap('ABD', {}, '2025-09-22').eksik.some(x => x.key === 'emy'));
  const bos = hesap(''); assert.ok(!bos.eksik.some(x => x.key === 'emy')); assert.match(bos.notlar.join(' '), /Menşe ABD ise/);
});

test('2025 cetveli: yıl kodları, 99. fasıl ve 2026’da gelen ya da kalkan kodlar', () => {
  const k = donemKodlari(donemBul('2025-06-01'));
  assert.equal(k.size, 15727);
  // Kod listesi, Bakanlığın 2025 TGTC paketinden ayrıca üretilen tarife ağacıyla birebir aynıdır.
  const kok = new URL('../data/arsiv/2025/tarife/agac/', import.meta.url);
  const agac = readdirSync(kok).flatMap(f => JSON.parse(readFileSync(new URL(f, kok))).satirlar.map(r => r[0]).filter(d => /^\d{12}$/.test(d)));
  assert.deepEqual([...new Set(agac)].sort(), [...k].sort());
  assert.ok(kodGecerli('990500000000', '2025-06-01') && kodGecerli('993199000000', '2025-06-01'));
  const yeni = donemKodlari(donemBul('2026-06-01'));
  assert.ok([...yeni].some(d => !k.has(d)) && [...k].some(d => !yeni.has(d)));
});

test('ÖTV ve KDV 2025’te de dolar; kaynak 2025 listesidir', () => {
  const r = gtipTaxes('8516.32.00.00.19', '2025-06-01');
  assert.deepEqual(r.map(x => x.kind).sort(), ['GV', 'KDV', 'ÖTV', 'İGV'].sort());
  assert.equal(r.find(x => x.kind === 'KDV').percent, '20');
});

test('yalnız güncel hâli olan listeler 2025’te “yok” demez', () => {
  const oku2 = ad => JSON.parse(readFileSync(new URL('../data/gumruk/' + ad, import.meta.url)));
  const v = { tpsa: oku2('tpsa.json'), kontenjan: oku2('kontenjan.json'), ihtisas: null }, d = '851632000019';
  const s = digerSatirlar(d, '2025-06-01', v).filter(x => ['damping', 'korunma', 'kota'].includes(x.id));
  assert.deepEqual(s.map(x => [x.durum, x.donemDisi]), Array(3).fill(['bilgi', 'kontrol']));
  assert.ok(digerSatirlar(d, '2026-12-01', v).filter(x => ['damping', 'kota'].includes(x.id)).every(x => !x.donemDisi));
  const p = kodProfili(d, '2025-06-01', v); assert.deepEqual([p.damping, p.korunma, p.kontenjan], [null, null, null]);
});

test('yıl içi satırlar: sütun sayısı tabloyla aynı, kararı ve dipnot metni var', () => {
  for (const kind of ['GV', 'İGV']) for (const [t, satirlar] of Object.entries(S[kind])) for (const [d, s] of Object.entries(satirlar)) {
    assert.match(d, /^\d{12}$/); if (s === null) continue;
    const [sayfa, , v, , karar] = s.split('|'), sema = (kind === 'GV' ? gvVeri : igvVeri).sayfalar[+sayfa];
    assert.equal(v.split(',').length, sema.sutunlar.length, d); assert.deepEqual(sema.sutunlar.at(-1).gruplar, ['DÜ']); assert.ok(S.kararlar[karar], d);
    for (const n of tabloOrani(kind, d, t).footnotes) assert.ok(n.metin.length > 5, d + ' ' + n.no);
  }
});

test('ülkeye özgü GV dipnotu uygulanır (EAGÜ kahve, 9794) ve hesaba geçer', () => {
  assert.deepEqual(['2025-05-05', '2025-05-06'].map(t => ulkeGv('090111000000', t, 'Etiyopya').GV.oran), ['6', '0']);
  assert.equal(ulkeGv('090111000000', '2025-05-06', 'ABD').GV.oran, '8');
  const t = '2025-05-06', s = kalemHesapla({ ...bosGirdi(t), gtip: '090111000000', kiymet: '1000', mense: 'Etiyopya' }, { mense: { gv: gun(t), igv: igvGun(t) } });
  assert.equal(s.satirlar.find(x => x.key === 'gv').tutar, 0n); assert.match(s.notlar.join(' '), /EAGÜ'ler için gümrük vergisi %0/);
});

test('telefon ÖTV’sinin kaynağı 24.10.2025’te yeni listeye geçer', () => {
  const k = t => taxGuidance('851713000011', t).find(x => x.kind === 'ÖTV').source;
  assert.match(k('2025-10-23'), /19042022_IV/); assert.match(k('2025-10-24'), /24102025_IV/);
});
