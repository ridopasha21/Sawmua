import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { degerlendir, istisnalar, sorular, sayiOku, miktarYaz, dolarYaz, asgariKiymet, esyaAdi, kullanilmisSorgu, listeOzeti, cDipnotuUyusuyor } from '../modules/kullanilmis-rehber.js';
import { kullanilmisBul, kullanilmisSatiri } from '../modules/kullanilmis.js';
import { ara } from '../modules/mevzuat-search.js';
import { BELGELER } from '../data/mevzuat.js';
import { REHBERLER } from '../data/rehberler.js';

const veri = JSON.parse(readFileSync(new URL('../data/gumruk/kullanilmis.json', import.meta.url)));
const GUN = '2026-12-22', BICER = '843351000029', ENJ = '847710000000';
const d = (gtip, g, tarih = GUN) => degerlendir(veri, gtip, tarih, { gecisVar: 'hayir', ...g });
const kontrol = (r, ad) => r.kontroller.find(k => k.ad === ad);

test('Türkçe sayı: binlik nokta ve ondalık virgül; okunamayan sayı null', () => {
  assert.equal(sayiOku('12.000'), 12000000n); assert.equal(sayiOku('12.500,5'), 12500500n); assert.equal(sayiOku('12500.5'), 12500500n); assert.equal(sayiOku('0,25'), 250n);
  for (const x of ['', 'abc', '1.2.3', '-5', '12,', '1,2,3', '12.0000,5']) assert.equal(sayiOku(x), null, x);
  assert.equal(miktarYaz(12500500n), '12.500,5'); assert.equal(dolarYaz(360000000n), '360.000 $'); assert.equal(dolarYaz(1001n), '1,01 $');
});

test('biçerdöver, 12.000 kg, teşviksiz: en az 360.000 $; kıymet yazılınca yeterliliği söyler', () => {
  const r = d(BICER, { uretim: '2018', tesvik: 'hayir', agirlik: '12.000', adet: '1' });
  assert.equal(r.durum, 'basvur'); assert.equal(r.izin, '0970'); assert.equal(r.asgari.toplam, 360000000n);
  assert.equal(kontrol(r, 'Yaş').yas, 8);
  assert.equal(d(BICER, { uretim: '2018', tesvik: 'hayir', agirlik: '12.000', beyan: '360.000' }).durum, 'basvur');
  const az = d(BICER, { uretim: '2018', tesvik: 'hayir', agirlik: '12.000', beyan: '359.999,99' });
  assert.equal(az.durum, 'olmaz'); assert.match(kontrol(az, 'Asgari kıymet').metin, /0,01 \$ düşük/);
  assert.equal(d(BICER, { uretim: '2018', tesvik: 'hayir', agirlik: '12.000', adet: '3' }).asgari.toplam, 1080000000n);
});

test('teşvik belgesi birim kıymeti kaldırır, yaş sınırını kaldırmaz (m.5/1-a)', () => {
  const r = d(BICER, { uretim: '2018', tesvik: 'evet' });
  assert.equal(r.durum, 'basvur'); assert.equal(r.asgari, null); assert.ok(r.notlar.some(n => /9903/.test(n)));
  const eski = d(BICER, { uretim: '2015', tesvik: 'evet' });
  assert.equal(eski.durum, 'olmaz'); assert.match(eski.aciklama, /teşvik belgesi yaş sınırını kaldırmaz/);
});

test('yaş: belgenin alındığı yıl sayılmaz; sınırdaki makine uygun ama uyarılı', () => {
  const sinir = d(BICER, { uretim: '2016', tesvik: 'evet' });
  assert.equal(sinir.durum, 'basvur'); assert.equal(kontrol(sinir, 'Yaş').yas, 10); assert.ok(sinir.notlar.some(n => /2027 yılında alınırsa sınır aşılır/.test(n)));
  assert.equal(d('843351000021', { uretim: '2020', tesvik: 'evet' }).durum, 'olmaz'); // sınır 5
  assert.equal(d(BICER, { uretim: '2027', tesvik: 'evet' }).durum, 'eksik');
});

test('eksik bilgi sıfır sayılmaz; yalnız gereken soru sorulur', () => {
  assert.deepEqual(sorular(kullanilmisBul(veri, ENJ), {}), ['tesvik']);
  assert.deepEqual(sorular(kullanilmisBul(veri, ENJ), { tesvik: 'hayir' }), ['tesvik', 'agirlik', 'adet', 'beyan']);
  assert.deepEqual(sorular(kullanilmisBul(veri, BICER), {}), ['uretim', 'tesvik']);
  assert.deepEqual(sorular(kullanilmisBul(veri, '870510000019'), { tesvik: 'hayir' }), ['uretim', 'tesvik', 'adet', 'beyan']); // birim: adet
  for (const g of [{}, { tesvik: 'hayir' }, { tesvik: 'hayir', agirlik: '0' }, { tesvik: 'hayir', agirlik: '12.000', adet: '1,5' }, { tesvik: 'hayir', agirlik: 'x' }]) {
    const r = d(ENJ, g); assert.equal(r.durum, 'eksik', JSON.stringify(g)); assert.equal(r.asgari, null); assert.ok(r.eksik.length);
  }
  assert.equal(d(ENJ, { tesvik: 'hayir', agirlik: '12.000', beyan: 'çok' }).durum, 'eksik');
});

test('adetle ölçülen satır: 8705.10 adet başına 600.000 $', () => {
  assert.equal(d('870510000019', { uretim: '2020', tesvik: 'hayir', adet: '2' }).asgari.toplam, 1200000000n);
});

test('(c) dipnotu: 50 tonu aşan bir adet eşyada dilimli kıymet; adet dilimden sonra çarpılır', () => {
  assert.ok(cDipnotuUyusuyor(veri.dipnotlar.c));
  const x = kullanilmisBul(veri, '842911000011'); // 10 $/kg, (c)
  assert.deepEqual(x.dipnot, ['c']);
  const h = kg => asgariKiymet(x, { agirlik: BigInt(kg) * 1000n, adet: 1n }).toplam / 1000n;
  assert.equal(h(50000), 500000n); assert.equal(h(60000), 550000n); assert.equal(h(100000), 750000n); assert.equal(h(120000), 790000n);
  assert.equal(asgariKiymet(x, { agirlik: 60000000n, adet: 2n }).toplam, 1100000000n);
  // Dipnotsuz satırda dilim yok
  assert.equal(asgariKiymet(kullanilmisBul(veri, ENJ), { agirlik: 60000000n, adet: 1n }).toplam, 900000000n);
  // Yeni yılda dipnot değişirse eski dilimle hesap yapılmaz
  const yeni = { ...veri, dipnotlar: { ...veri.dipnotlar, c: 'Bir adet eşyanın 40 tondan fazla olması durumunda …' } };
  const r = degerlendir(yeni, '842911000011', GUN, { gecisVar: 'hayir', tesvik: 'hayir', agirlik: '60.000' });
  assert.equal(r.durum, 'donem'); assert.equal(r.asgari, undefined);
});

test('liste dışı kod 0962; Grup 2 eşyada uygunluk yazısı ya da 0962', () => {
  const eks = d('842952100000', {}); // paletli ekskavatör Ek-1’de yok
  assert.equal(eks.durum, 'liste-disi'); assert.match(eks.belge, /^0962/);
  const ucak = '880220001000'; assert.ok(kullanilmisBul(veri, ucak).sivil);
  assert.equal(d(ucak, {}).durum, 'eksik'); assert.equal(d(ucak, { amac: 'evet' }).durum, 'uygunluk'); assert.equal(d(ucak, { amac: 'hayir' }).durum, 'liste-disi');
  assert.equal(d('890110100011', { amac: 'evet' }).durum, 'uygunluk');
  // Hem Grup 1 hem Grup 2: havacılıkta kullanılmayacaksa Grup 1 şartları
  const r = d('841869009919', { amac: 'hayir', tesvik: 'hayir', agirlik: '100' });
  assert.equal(r.asgari.toplam, 1500000n);
  // Grup 1 işareti olmayan satırda kıymet yazıyorsa hesaplanmaz, söylenir
  const kam = d('852589000000', { amac: 'hayir' }); assert.equal(kam.izin, '0962'); assert.ok(kam.notlar.some(n => /200 \$\/adet/.test(n)));
});

test('Grup 2 dipnotları: (a) tanım ve (ç) 500 gram sorulmadan 0970 yolu gösterilmez', () => {
  const iha = '880622900000', lamba = '940569200000', ikili = '847989300000';
  assert.equal(d(iha, { amac: 'evet' }).durum, 'eksik'); assert.deepEqual(sorular(kullanilmisBul(veri, iha), { amac: 'evet' }), ['amac', 'hafif']);
  assert.equal(d(iha, { amac: 'evet', hafif: 'hayir' }).durum, 'uygunluk'); assert.equal(d(iha, { amac: 'evet', hafif: 'evet' }).izin, '0962');
  assert.equal(d(lamba, { amac: 'evet' }).durum, 'eksik'); assert.equal(d(lamba, { amac: 'evet', tanim: 'evet' }).durum, 'uygunluk'); assert.equal(d(lamba, { amac: 'evet', tanim: 'hayir' }).izin, '0962');
  // Tanıma uymuyorsa ama Grup 1 işareti varsa Grup 1 şartları (m.5/1-ç)
  assert.equal(d(ikili, { amac: 'evet', tanim: 'hayir', tesvik: 'hayir', agirlik: '100' }).asgari.toplam, 1000000n);
});

test('geçiş hükmü, başvuru belgeleri ve teşvik notu tebliğle aynı', () => {
  const g = { uretim: '2018', tesvik: 'evet' };
  assert.ok(istisnalar(veri).some(n => /Geçici m\.1/.test(n))); assert.ok(istisnalar(veri).some(n => /teminata bağlanarak/.test(n)));
  assert.ok(!istisnalar({ ...veri, meta: { ...veri.meta, donem: { baslangic: '2027-01-01', bitis: '2027-12-31' } } }).some(n => /2025\/9/.test(n)));
  const kont = d('860900100000', { tesvik: 'hayir', adet: '1' }).belgeler.join(' '); assert.match(kont, /Konteyner için .* aranmaz/); assert.doesNotMatch(kont, /Hiçbiri yoksa/);
  assert.match(d(BICER, g).belgeler.join(' '), /Aksam ve parça için fotoğraf aranmaz/); assert.doesNotMatch(d('842952100000', {}).belgeler.join(' '), /Aksam ve parça/);
  assert.ok(d(BICER, g).notlar.some(n => /kâr payı/.test(n)));
});

test('dönem listeden okunur: 2027 tarihinde 2026 kıymeti gösterilmez; yeni liste gelince hesap açılır', () => {
  const r = d(BICER, { uretim: '2018', tesvik: 'hayir', agirlik: '12.000' }, '2027-01-02');
  assert.equal(r.durum, 'donem'); assert.equal(r.asgari, undefined); assert.doesNotMatch(JSON.stringify(r), /360|30 \$/);
  const yeni = { ...veri, meta: { ...veri.meta, donem: { baslangic: '2027-01-01', bitis: '2027-12-31' } }, satirlar: [[BICER, 'b', 1, 0, 0, '40', 'Kilogram', '10', 12]] };
  const y = degerlendir(yeni, BICER, '2027-01-02', { uretim: '2018', tesvik: 'hayir', agirlik: '12.000' });
  assert.equal(y.asgari.toplam, 480000000n); assert.equal(y.kontroller[0].yas, 9);
  assert.ok(d(BICER, { uretim: '2018', tesvik: 'evet' }).notlar.some(n => /31\.12\.2026 tarihinde bitiyor/.test(n)));
});

test('listenin her satırı sorularla sonuca ulaşır, 0970 ya da 0962 söyler', () => {
  for (const s of veri.satirlar) for (const amac of ['evet', 'hayir']) for (const tesvik of ['evet', 'hayir']) {
    for (const tanim of ['evet', 'hayir']) for (const hafif of ['evet', 'hayir']) {
    const r = d(s[0], { amac, tanim, hafif, tesvik, uretim: '2020', agirlik: '1.000', adet: '1' });
    assert.ok(['basvur', 'uygunluk', 'liste-disi', 'olmaz'].includes(r.durum), s[0] + ' ' + r.durum);
    assert.ok(['0970', '0962'].includes(r.izin), s[0]);
    }
  }
});

test('konuyla bulunur: arama sözü, eşya adı ve kaynak künyesi', () => {
  assert.equal(esyaAdi('İkinci el torna tezgahı'), 'torna tezgahı'); assert.equal(esyaAdi('Kullanılmış makine'), 'makine'); assert.equal(esyaAdi('kullanılmış'), '');
  assert.equal(kullanilmisSorgu('torna tezgahı'), null); assert.equal(kullanilmisSorgu('makine'), null);
  assert.deepEqual(kullanilmisSorgu('İkinci el torna tezgahı'), { ad: 'torna tezgahı', genel: false });
  assert.deepEqual(kullanilmisSorgu('2. el forklift ithalatı'), { ad: 'forklift', genel: false });
  for (const q of ['kullanılmış', 'Kullanılmış makine', 'ikinci el makina ithalatı', 'kullanılmış makine ithalat izni']) assert.equal(kullanilmisSorgu(q).genel, true, q);
  for (const q of ['kullanılmış makine', 'ikinci el makine', 'yatırım teşvik belgesi']) assert.ok(ara(q, { belgeler: BELGELER, rehberler: REHBERLER }).some(h => h.rehber?.id === 'kullanilmis'), q);
  assert.equal(listeOzeti(veri, BICER), '30 $/kg · en çok 10 yaş'); assert.equal(listeOzeti(veri, '842952100000'), 'Liste dışı');
  assert.equal(listeOzeti(veri, BICER, true), '30 $/kg · en çok 10 yaş'); assert.equal(listeOzeti(veri, '842952100000', true), '');
  assert.match(kullanilmisSatiri(veri, BICER).kaynak.ad, /^İthalat: 2026\/9 · /);
});

test('toplam tutar farklı birim kıymetleri birbirine mahsup etmez', () => {
  const g = { tesvik: 'hayir', adet: '2' }, konteyner = '860900100000';
  // 900 + 1.100 toplamda 2.000 $ eder ama ilk konteyner kendi eşiğini karşılamaz.
  const dusuk = d(konteyner, { ...g, beyan: '900' });
  assert.equal(dusuk.durum, 'olmaz');
  assert.equal(dusuk.asgari.toplam, 2000000n);
  assert.equal(dusuk.asgari.birTane, 1000000n);
  assert.match(kontrol(dusuk, 'Asgari kıymet').metin, /100 \$ düşük/);
  assert.equal(d(konteyner, { ...g, beyan: '1.000' }).durum, 'basvur');
  assert.match(kontrol(d(konteyner, g), 'Asgari kıymet').metin, /ayrı ayrı/);

  const dilimli = d('842911000011', { ...g, agirlik: '60.000', beyan: '550.000' });
  assert.equal(dilimli.asgari.toplam, 1100000000n);
  assert.equal(dilimli.asgari.birTane, 550000000n);
  assert.equal(dilimli.durum, 'basvur');
});

test('Geçici m.1: önceki izin, önceki başvuru ve yükleme geçişi ayrı değerlendirilir', () => {
  const g = { uretim: '2018', tesvik: 'evet' };
  assert.equal(d(BICER, { ...g, gecisVar: undefined }, '2026-02-15').durum, 'eksik');
  assert.equal(d(BICER, { ...g, gecisVar: undefined }, '2026-03-01').durum, 'eksik');
  assert.equal(d('842952100000', { gecisVar: undefined }, '2026-01-10').izin, undefined);
  const izin = d(BICER, { ...g, gecisVar: 'evet', eskiIzin: 'evet' }, '2026-03-01');
  assert.equal(izin.durum, 'gecis'); assert.equal(izin.izin, undefined); assert.match(izin.baslik, /izin belgesi.*1\/1/);
  const basvuru = d(BICER, { ...g, gecisVar: 'evet', eskiIzin: 'hayir', eskiBasvuru: 'evet' }, '2026-03-01');
  assert.equal(basvuru.durum, 'gecis'); assert.equal(basvuru.izin, undefined); assert.match(basvuru.baslik, /başvuruyu.*1\/1/);
  const sevk = { ...g, gecisVar: 'evet', eskiIzin: 'hayir', eskiBasvuru: 'hayir', eskiSevk: 'evet' };
  const sonGun = d(BICER, { ...sevk, basvuruTarihi: '2026-02-15' }, '2026-03-01');
  assert.equal(sonGun.durum, 'gecis'); assert.match(sonGun.baslik, /1\/2–3/); assert.match(sonGun.aciklama, /lehe/);
  assert.equal(d(BICER, { ...sevk, basvuruTarihi: '2026-02-16' }, '2026-03-01').durum, 'basvur');
  assert.equal(d(BICER, { ...sevk, basvuruTarihi: '2026-02-30' }, '2026-03-01').durum, 'eksik');
  assert.equal(d(BICER, { ...sevk, basvuruTarihi: '2025-12-31' }, '2026-03-01').durum, 'eksik');
  assert.equal(d(BICER, { ...sevk, basvuruTarihi: '2026-02-16' }, '2026-02-15').durum, 'eksik');
  assert.equal(d(BICER, { ...sevk, eskiSevk: 'hayir' }, '2026-02-15').durum, 'basvur');
});
