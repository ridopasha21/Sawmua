// 2026'nın ilk ayları (data/gumruk-2026-onceki.js): beklenen değerler Resmî Gazete'deki karar metinlerinden elle yazıldı.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { ONCEKI_2026 as O } from '../data/gumruk-2026-onceki.js';
import { TGTC_DEGISIKLIK as T } from '../data/arsiv/2026/tgtc-degisiklik.js';
import { tabloOrani, gunlukUlkeVerisi, tarihliDipnotOrani, emyDipnotlari } from '../modules/gumruk-tablosu.js';
import { DTO_BELIRSIZ, menseOrani, menseIgv, ulkeBul } from '../modules/mense.js';
import { kodGecerli } from '../modules/donem.js';
import { gtipTaxes } from '../modules/gtip-tax.js';
import { bosGirdi, kalemHesapla } from '../modules/hesap-motoru.js';

const oku = ad => JSON.parse(readFileSync(new URL('../data/arsiv/2026/' + ad, import.meta.url)));
const gvVeri = oku('ulkeler.json'), igvVeri = oku('igv-ulkeler.json');
const gv = (d, t) => tabloOrani('GV', d, t)?.percent ?? null, igv = (d, t) => tabloOrani('İGV', d, t)?.percent ?? null;
const ulkeGv = (d, t, u) => menseOrani(gunlukUlkeVerisi(gvVeri, 'GV', t), d, ulkeBul(u))?.GV?.oran ?? null;
const ulkeIgv = (d, t, u) => menseIgv(gunlukUlkeVerisi(igvVeri, 'İGV', t), gunlukUlkeVerisi(gvVeri, 'GV', t), d, ulkeBul(u));
const seri = (f, d, gunler) => gunler.map(t => f(d, t));

test('gübre: %0 dipnotu her kodda kendi kararının gününde başlar (11002, 11147, 11206)', () => {
  assert.deepEqual(seri(gv, '310210120000', ['2026-01-31', '2026-02-01', '2026-03-06', '2026-03-07']), ['6.5', '6.5', '6.5', '0']);
  assert.deepEqual(seri(gv, '310530000000', ['2026-04-02', '2026-04-03']), ['6.5', '0']);
  assert.deepEqual(seri(gv, '310540000011', ['2026-04-24', '2026-04-25']), ['6.5', '0']);
  assert.deepEqual([ulkeGv('310210120000', '2026-03-06', 'ABD'), ulkeGv('310210120000', '2026-03-07', 'ABD'), ulkeGv('310210120000', '2026-12-26', 'Kenya')], ['6.5', '0', '0']);
  assert.match(tabloOrani('GV', '310210120000', '2026-02-01').authority, /10790 sayılı Karar, RG 31\.12\.2025\/33124 \(3\. Mükerrer\) s\. 126/);
});

test('limon, soğan, yağlık ayçiçeği: tarihe bağlı dipnot oranı (11032, 11506, 11644)', () => {
  assert.deepEqual(seri(gv, '080550100000', ['2026-03-11', '2026-03-12', '2026-07-31', '2026-08-01']), ['54', '10', '10', '54']);
  assert.deepEqual(['Almanya', 'Bosna-Hersek', 'Singapur'].map(u => ulkeGv('080550100000', '2026-05-01', u)), ['10', '0', '0']);
  assert.deepEqual(seri(gv, '070310190011', ['2026-07-10', '2026-07-11', '2026-08-26', '2026-08-27', '2026-12-31']), ['49.5', '5', '5', '5', '5']);
  assert.deepEqual(seri(gv, '120600910019', ['2026-06-15', '2026-06-16', '2026-09-30', '2026-10-01']), ['12', '20', '20', '12']);
  assert.deepEqual(seri(gv, '071340000012', ['2026-04-30', '2026-05-01']), ['10', '19.3']);
  assert.match(tabloOrani('GV', '080550100000', '2026-05-01').authority, /tablodaki %54 yerine dipnot gereği %10/);
});

test('artan vergide geçiş süresi: 11 Temmuz elle, 10 Ağustos dahil eski oran, sonra yeni oran', () => {
  const g = ['2026-07-10', '2026-07-11', '2026-07-12', '2026-08-10', '2026-08-11'];
  assert.deepEqual(seri(gv, '090421100000', g), ['19.5', null, '19.5', '19.5', '41']);
  assert.deepEqual(seri(igv, '401140000000', g), ['10', null, '10', '10', '15']);
  assert.deepEqual(seri(igv, '292419000021', g), ['0', null, '0', '0', '5']);
  assert.deepEqual(seri(igv, '190211000011', g), ['0', null, '0', '0', '10']);       // tarım payı listesindeki kod; İGV’ye 11508 ile girdi
  assert.deepEqual(seri(igv, '870880910011', g), [null, null, '0', '0', '10']);       // yeni kod; eski kodunda İGV yoktu
  assert.deepEqual(seri(igv, '392690979023', g), [null, null, null, null, '10']);     // eski kodu belirsiz: elle
  assert.match(tabloOrani('İGV', '401140000000', '2026-08-01').authority, /11508 sayılı Karar geçici m\.1: eski oran uygulanır/);
  assert.equal(ulkeIgv('401140000000', '2026-07-11', 'ABD').elle, true);
  assert.equal(ulkeIgv('401140000000', '2026-08-01', 'ABD').oran, '10');
  const emy = t => emyDipnotlari(tabloOrani('GV', '080231000000', t).footnotes).diger[0].metin;
  assert.match(emy('2026-08-10'), /451 \$\/ton/); assert.match(emy('2026-08-11'), /738 ABD Doları\/ton/);
});

test('azalan ve kaldırılan İGV hemen değişir; İGV %0 dipnotu 31.12.2026’ya kadar uygulanır', () => {
  assert.deepEqual(seri(igv, '700529250000', ['2026-07-10', '2026-07-11']), ['10', '5']);
  assert.deepEqual(seri(igv, '830242000011', ['2026-07-10', '2026-07-11']), ['10', '0']);
  assert.deepEqual(seri(igv, '850760000021', ['2026-07-10', '2026-07-11', '2026-12-31']), ['30', '0', '0']);
  assert.equal(ulkeIgv('850760000021', '2026-12-26', 'ABD').oran, '0');
  assert.equal(ulkeIgv('850760000021', '2026-07-10', 'ABD').oran, '30');
});

test('yıl içinde eklenen ve kaldırılan kodlar yalnız geçerli oldukları günlerde oran alır', () => {
  for (const d of T.eklenen) { assert.equal(tabloOrani('GV', d, '2026-07-10'), null, d); assert.equal(tabloOrani('İGV', d, '2026-07-10'), null, d); assert.ok(tabloOrani('GV', d, '2026-07-11'), d); assert.ok(!kodGecerli(d, '2026-07-10') && kodGecerli(d, '2026-07-11')); }
  for (const d of Object.keys(T.kaldirilan)) { assert.ok(tabloOrani('GV', d, '2026-07-10'), d); assert.ok(tabloOrani('İGV', d, '2026-07-10'), d); assert.equal(tabloOrani('GV', d, '2026-07-11'), null, d); assert.ok(kodGecerli(d, '2026-07-10') && !kodGecerli(d, '2026-07-11')); }
  assert.deepEqual([gv('950300350000', '2026-05-01'), igv('950300350000', '2026-05-01')], ['4.7', '25']);
});

test('eski satırlar: sütun sayısı tabloyla aynı, dipnot metni var, dipnotta hariç sayılan ülkenin sütunu zaten 0', () => {
  for (const kind of ['GV', 'İGV']) for (const [gun, satirlar] of Object.entries(O[kind])) for (const [d, s] of Object.entries(satirlar)) {
    assert.match(d, /^\d{12}$/); if (s === null || s === 'elle') continue;
    const [sayfa, , v, , karar] = s.split('|'), sema = (kind === 'GV' ? gvVeri : igvVeri).sayfalar[+sayfa];
    assert.equal(v.split(',').length, sema.sutunlar.length, d); assert.deepEqual(sema.sutunlar.at(-1).gruplar, ['DÜ']); assert.ok(O.kararlar[karar], d);
    for (const n of tabloOrani(kind, d, new Date(Date.parse(gun) - 864e5).toISOString().slice(0, 10)).footnotes) assert.ok(n.metin.length > 5, d);
  }
  const HARIC = { 'Bosna-Hersek': 'B-HER', 'Singapur Cumhuriyeti': 'SNG', Singapur: 'SNG', Kosova: 'KOS', 'Güney Kore': 'G.KORE', Venezuela: 'VNZ' };
  for (const [d, t] of [['080550100000', '2026-05-01'], ['070310190011', '2026-08-01'], ['070310190011', '2026-12-01'], ['071340000012', '2026-02-01']]) {
    const metin = tabloOrani('GV', d, t).footnotes.map(n => n.metin).find(m => /tarihine kadar/.test(m)), [, liste] = /\(([^)]*) hariç\)/.exec(metin);
    const [sayfa, , v] = gvVeri.satirlar[d].split('|'), sutun = gvVeri.sayfalar[+sayfa].sutunlar;
    for (const ad of liste.split(/, | ve /)) assert.equal(v.split(',')[sutun.findIndex(c => c.gruplar.includes(HARIC[ad]))], '0', d + ' ' + ad);
  }
});

test('koşullu ve ülkeye özgü dipnot tarihli oran sayılmaz', () => {
  const o = (metin, t = '2026-12-26') => tarihliDipnotOrani([{ metin }], t);
  assert.equal(o('21/09/2026 tarihinden (bu tarih dahil) itibaren, DTÖ üyesi olmayan ülkeler (Azerbaycan Cumhuriyeti hariç) için gümrük vergisi oranı %20 uygulanır.'), null);
  assert.equal(o('Venezuela için 1 Ekim-31 Mart tarihleri arasında (bu tarihler dahil) DÜ sütununda yer alan gümrük vergisi oranı ile birlikte 780 $/ton ek mali yükümlülük uygulanır.'), null);
  assert.equal(o('Bu pozisyondaki eşyanın etiket üretiminde kullanılması halinde ithalatında İGV %0 olarak uygulanır.'), null);
  assert.equal(o('31 Ocak 2027 tarihine kadar (bu tarih dahil) gümrük vergisi %5 olarak (Kosova hariç) uygulanır.', '2027-02-01'), null);
});

test('hesap: eski tarihte bilinmeyen ÖTV sıfır sayılmaz; eski kod o gün geçerliyse GV ve İGV gelir', () => {
  assert.deepEqual(gtipTaxes('3303.00.10.00.00', '2026-02-02').map(r => r.kind).filter(k => k !== 'ÖTV'), ['GV', 'İGV', 'KDV']);
  assert.equal(gtipTaxes('8703.23.19.00.00', '2026-02-02').some(r => r.kind === 'ÖTV'), false);
  const k = (gtip, tarih, mense = '') => kalemHesapla({ ...bosGirdi(tarih), ad: 'x', gtip, kiymet: '1000', mense }, { mense: { gv: gunlukUlkeVerisi(gvVeri, 'GV', tarih), igv: gunlukUlkeVerisi(igvVeri, 'İGV', tarih) } });
  assert.equal(k('8516.32.00.00.19', '2026-02-02').vergiler?.gv?.rate ?? k('8516.32.00.00.19', '2026-02-02').bilgi?.gv?.metin, k('8516.32.00.00.19', '2026-12-26').vergiler?.gv?.rate ?? k('8516.32.00.00.19', '2026-12-26').bilgi?.gv?.metin);
  assert.ok(k('9503.00.35.00.11', '2026-05-01').notlar.some(n => n.includes('01.05.2026 tarihinde 2026 tarife cetvelinde yok')));
  assert.equal(k('9503.00.35.00.00', '2026-05-01').notlar.some(n => n.includes('cetvelinde yok')), false);
  assert.ok(k('4011.40.00.00.00', '2026-07-11', 'ABD').notlar.some(n => n.includes('geçici m.1')));
  assert.equal(k('4011.40.00.00.00', '2026-07-11', 'ABD').tamam, false);
});

test('DTÖ üyesi olmayan ülkeler dipnotu: üyeliği doğrulanmamış ülkeye Diğer Ülkeler oranı yazılmaz (11506 m.5)', () => {
  const k = (gtip, tarih, mense = '') => kalemHesapla({ ...bosGirdi(tarih), ad: 'x', gtip, kiymet: '1000', mense }, { mense: { gv: gunlukUlkeVerisi(gvVeri, 'GV', tarih), igv: gunlukUlkeVerisi(igvVeri, 'İGV', tarih) } });
  const kaynak = (x, key) => x.satirlar.find(s => s.key === key)?.kaynak;
  assert.deepEqual(['2026-09-20', '2026-09-21'].map(t => ulkeGv('550320000011', t, 'Irak')), ['4', null]);
  assert.deepEqual(['ABD', 'Azerbaycan', 'Çin'].map(u => ulkeGv('550320000011', '2026-09-21', u)), ['4', '4', '4']);
  assert.equal(ulkeGv('550320000011', '2026-09-21', 'Bosna-Hersek'), '0');            // anlaşma sütunu dipnottan etkilenmez
  assert.equal(ulkeGv('700420100000', '2026-12-26', 'Irak'), null);
  const irak = k('5503.20.00.00.11', '2026-09-21', 'Irak');
  assert.equal(irak.tamam, false); assert.equal(kaynak(irak, 'gv'), 'eksik'); assert.ok(irak.notlar.some(n => n.includes('%20 uygulanır')));
  assert.equal(kaynak(k('5503.20.00.00.11', '2026-09-20', 'Irak'), 'gv'), 'mense');
  // Menşe seçilmeden hesap kesinleşmez; ülke seçilince ya da oran elle yazılınca tamamlanır
  for (const d of ['5503.20.00.00.11', '5503.20.00.00.19']) {
    const bos = k(d, '2026-09-21');
    assert.equal(bos.tamam, false); assert.match(bos.eksik.find(x => x.key === 'gv').neden, /DTÖ üyesi ülkede %4/);
    assert.equal(k(d, '2026-09-20').tamam, true); assert.equal(k(d, '2026-09-21', 'ABD').tamam, true); assert.equal(k(d, '2026-09-21', 'Azerbaycan').tamam, true);
    const elle = kalemHesapla({ ...bosGirdi('2026-09-21'), ad: 'x', gtip: d, kiymet: '10000', elle: { gv: { oran: '20' } } }, {});
    assert.equal(elle.tamam, true); assert.equal(elle.satirlar.find(s => s.key === 'gv').tutar, 200000n);
  }
  assert.equal(k('3901.90.90.00.13', '2026-12-26').tamam, false);                     // yalnız EMY getiren dipnot
  assert.equal(DTO_BELIRSIZ.has('Faroe Adaları'), false);
  assert.equal(ulkeIgv('732591000000', '2026-12-26', 'Irak').oran, null);
  assert.equal(kaynak(k('7325.91.00.00.00', '2026-12-26', 'Irak'), 'igv'), 'eksik');
  const cam = k('7007.11.10.00.11', '2026-12-26', 'Irak');                              // İGV dipnotu 10: ton başına EMY
  assert.equal(kaynak(cam, 'igv'), 'mense'); assert.ok(cam.notlar.some(n => n.includes('250 ABD Doları/Ton')));
  assert.equal(cam.tamam, false); assert.equal(k('7325.91.00.00.00', '2026-12-26', 'Irak').tamam, false);
});

test('7007.19.80.00.23: 10791’deki 10 ve 22 numaralı dipnotlar korunur; yılbaşı geçici maddeleri', () => {
  for (const t of ['2026-02-02', '2026-07-10', '2026-08-10', '2026-08-11']) assert.deepEqual(tabloOrani('İGV', '700719800023', t).footnotes.map(n => n.no), ['10', '22'], t);
  assert.deepEqual(ulkeIgv('700719800023', '2026-08-11', 'Almanya').dipnotlar.map(n => n.no), ['22']);
  assert.match(ulkeIgv('291531000000', '2026-12-26', 'Almanya').dipnotlar.find(n => n.no === '21').metin, /A\.TR/);
  assert.deepEqual([gv('401140000000', '2026-01-31'), igv('401140000000', '2026-01-31')], ['4.5', '10']);
  assert.match(gunlukUlkeVerisi(gvVeri, 'GV', '2026-03-31').gecici, /menşe tevsiki aranmadan/);
  assert.equal(gunlukUlkeVerisi(gvVeri, 'GV', '2026-04-01').gecici, null);
});

test('Ocak 2026: artan vergide 31 Aralık’ın oranı, 31.01.2026 dahil (10790 ve 10791 geçici m.1)', () => {
  const g = ['2026-01-01', '2026-01-31', '2026-02-01'];
  assert.deepEqual(seri(gv, '721631109011', g), ['17', '17', '25']);
  assert.deepEqual(seri(igv, '848110050000', g), ['20', '20', '25']);
  assert.deepEqual(seri(igv, '841340000000', g), ['5', '5', '14.9']);
  assert.deepEqual(seri(igv, '300610901011', g), ['0', '0', '8']);                     // İGV 1 Ocak’ta kondu
  assert.deepEqual(seri(gv, '280920000017', g), ['0', '0', '5.5']);                    // 2025’te koşulsuz %0 dipnotu
  assert.match(tabloOrani('GV', '721631109011', '2026-01-15').authority, /9391 sayılı Karar, RG 31\.12\.2024\/32769 \(3\. Mükerrer\) satır 489 · 10790 sayılı Karar geçici m\.1: eski oran uygulanır/);
  assert.match(tabloOrani('İGV', '300610901011', '2026-01-15').authority, /10791 sayılı Karar geçici m\.1: artıştan önce İGV yoktu; 31\.01\.2026 dahil/);
  // 1 Ocak’ta düşen vergi bekletilmez: Birleşik Arap Emirlikleri’nin İGV’si %18,2’den %15,9’a indi, öbürleri %25’ten %40’a çıktı
  assert.deepEqual(['Birleşik Arap Emirlikleri', 'Çin', 'Almanya'].map(u => ulkeIgv('392620000019', '2026-01-15', u).oran), ['15.9', '25', '0']);
  assert.deepEqual(['Birleşik Arap Emirlikleri', 'Çin'].map(u => ulkeIgv('392620000019', '2026-02-01', u).oran), ['15.9', '40']);
  assert.deepEqual(['Çin', 'Venezuela'].map(u => ulkeGv('722830690000', '2026-01-15', u)), ['20', '0']);
});

test('Ocak 2026: ek mali yükümlülüğün eski tutarı ve yeni açılan kodlar', () => {
  const emy = (d, t) => emyDipnotlari(tabloOrani('GV', d, t).footnotes).diger.map(n => n.metin.match(/([\d.]+) \$\/ton/)[1]);
  for (const [d, eski, yeni] of [['070320000011', '764', '1.192'], ['080212100000', '942', '1.110'], ['080231000000', '416', '451'],
    ['080232000000', '1.099', '1.158'], ['080390110000', '626', '780'], ['090240000000', '3.427', '3.620']]) {
    assert.deepEqual([emy(d, '2026-01-31'), emy(d, '2026-02-01')], [[eski], [yeni]], d);
  }
  assert.deepEqual(['2026-01-31', '2026-02-01'].map(t => tabloOrani('GV', '321100000000', t).footnotes.length), [0, 1]);
  assert.deepEqual(['2026-01-31', '2026-02-01'].map(t => tabloOrani('İGV', '701020000000', t).footnotes.length), [0, 2]);
  // A.TR hükmü (22) 2026'da eklendi; Ocak'ta uygulanıp uygulanmadığı kesin değil, dipnot uyarıyla gösterilir
  assert.deepEqual(['2026-01-31', '2026-02-01'].map(t => tabloOrani('İGV', '700711100011', t).footnotes.map(n => n.no + /teyit et/.test(n.metin))), [['10false', '22true'], ['10false', '22false']]);
  assert.match(ulkeIgv('700711100011', '2026-01-31', 'Almanya').dipnotlar.find(n => n.no === '22').metin, /teyit et/);
  // Harfli dipnot (nihai kullanımda %0) iki ayda da durur
  for (const d of ['481151009019', '481159009029']) for (const t of ['2026-01-31', '2026-02-01', '2026-12-26']) {
    assert.deepEqual(tabloOrani('İGV', d, t).footnotes.map(n => n.no), ['ç'], d + t); assert.match(tabloOrani('İGV', d, t).footnotes[0].metin, /gıda ile temas edecek ürünler dışında/);
  }
  // Vergisi artmış görünen yeni kodda eski kod resmî korelasyonla doğrulanamaz: Ocak’ta oran elle girilir
  assert.deepEqual([igv('730820100000', '2026-01-31'), igv('730820100000', '2026-02-01'), igv('870891990011', '2026-01-31')], [null, '25', null]);
  assert.deepEqual([igv('850440849000', '2026-01-31'), gv('901580400000', '2026-01-31')], [null, null]);
  assert.equal(ulkeIgv('850440849000', '2026-01-31', 'Çin').elle, true);
});

test('Ocak 2026: hiçbir kodda, hiçbir ülkede 31 Aralık 2025’ten yüksek ve 1 Şubat’tan farklı oran yok', () => {
  const eskiOku = ad => JSON.parse(readFileSync(new URL('../data/arsiv/2025/' + ad, import.meta.url)));
  const g25 = gunlukUlkeVerisi(eskiOku('ulkeler.json'), 'GV', '2025-12-31'), i25 = gunlukUlkeVerisi(eskiOku('igv-ulkeler.json'), 'İGV', '2025-12-31');
  const [g1, g2] = ['2026-01-15', '2026-02-01'].map(t => gunlukUlkeVerisi(gvVeri, 'GV', t)), [i1, i2] = ['2026-01-15', '2026-02-01'].map(t => gunlukUlkeVerisi(igvVeri, 'İGV', t));
  // Her vergi sütununda farklı oran alabilen ülkelerden birer örnek
  const ulkeler = ['Almanya', 'Bosna-Hersek', 'Güney Kore', 'Venezuela', 'Katar', 'Birleşik Arap Emirlikleri', 'Kenya', 'Pakistan', 'Hindistan', 'İran', 'Çin'].map(ulkeBul);
  let ayni = 0;
  for (const kind of ['GV', 'İGV']) for (const d of Object.keys(O[kind]['2026-02-01'])) {
    if (!g25.satirlar[d]) continue;
    for (const u of ulkeler) {
      const [a, b, c] = (kind === 'GV' ? [g25, g1, g2].map(v => menseOrani(v, d, u)?.GV) : [[i25, g25], [i1, g1], [i2, g2]].map(([i, g]) => menseIgv(i, g, d, u))).map(x => Number(x?.oran ?? 0));
      assert.equal(b, Math.min(a, c), [kind, d, u.ad].join(' '));
      ayni++;
    }
  }
  assert.ok(ayni > 1000);
});
