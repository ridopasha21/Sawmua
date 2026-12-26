// Tarife Karşılaştırma motorunun isabeti: doğru kodu bilinen BTB kayıtlarıyla. Tam ölçüm: node scripts/avci-olcum.mjs
// Sınanan kayıt ve ona çok benzeyenler motorun dizininden çıkarılır; motor kendi cevabını bulmuş olmaz.
// Alt sınırlar ölçülen değerin biraz altındadır (BTB listesi her gün değişir). Sınır düşürülmeden önce tam ölçüme bakılır.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { motorKur, kumeler, olc, TARIH } from '../scripts/avci-olcum.mjs';
import { karistirmaDizini } from '../scripts/karistirma-dizini.mjs';
import { kokler, sade, gerekcePozisyonlari, pozisyonSirala, karisanPozisyonlar, abKararSayisi, GUNLUK } from '../modules/emsal-motoru.js';
import { pozisyonOzeti } from '../modules/avci.js';

const motor = await motorKur(), { analiz, kaynak, kodlar } = motor, cetvel = new Set(kodlar);
const bak = (gtip, aciklama, ek = {}) => analiz({ gtip, tarih: TARIH, aciklama, ...ek }, kaynak);
const pozlar = s => s.alternatifler.map(a => a.kod.slice(0, 4));

test('isabet: doğru pozisyon ilk beşte, doğru koda boş uyarı az, günlük adlar tanınıyor', async () => {
  const k = await kumeler({ boy: 60 }), s = olc(motor, { ...k, ad: k.ad.slice(0, 1), cift: k.cift.slice(0, 50) });
  const ozet = JSON.stringify({ ...s, adDokum: undefined });
  assert.ok(s.rastgele.dogruIlk5 >= 68, ozet);
  assert.ok(s.rastgele.dogruKod.dusuk >= 74, ozet);
  assert.ok(s.rastgele.dogruKod.yuksek <= 8, ozet);
  assert.ok(s.rastgele.yanlisKod.yuksek + s.rastgele.yanlisKod.orta >= 68, ozet);
  assert.ok(s.cift.dogruIlk5 >= 62, ozet);
  assert.ok(s.cift.yalnizGtipDogru >= 25, ozet);
  assert.ok(s.adYeni.dogru >= 78 && s.adYeni.yanlisAday <= 9, ozet);
});

test('karıştırma dizini, ağaç ve fasıl dosyalarıyla aynı (değilse: node scripts/karistirma-dizini.mjs)', () => {
  assert.deepEqual(JSON.parse(readFileSync(new URL('../data/tarife/karistirma.json', import.meta.url), 'utf8')), karistirmaDizini());
});

test('kelimeler bütün olarak karşılaştırılır; cetveldeki büyük I yazımı aramayı bozmaz', () => {
  assert.deepEqual(kokler('matı mat'), ['mat', 'mat']);
  assert.notEqual(kokler('monte')[0], kokler('mont')[0]);
  assert.equal(kokler('lastiği')[0], kokler('lastik')[0]);
  assert.equal(sade('DiğerIeri kuIIanıIan'), 'digerleri kullanilan');
  assert.notEqual(kokler('rhododendron')[0], kokler('drone')[0]);
  assert.ok(!pozlar(bak('392690979029', 'drone')).some(p => p.startsWith('06')));
});

test('BTB gerekçesinde birlikte incelenen pozisyonlar okunur; tarih ve başka sayılar pozisyon sayılmaz', () => {
  const hepsi = p => ['4412', '4418', '7306', '7318', '2022'].includes(p);
  assert.deepEqual(gerekcePozisyonlari('İzahnamesi 4412 ve 4418 tarife pozisyonu açıklama notları.', '4418', hepsi), ['4412']);
  assert.deepEqual(gerekcePozisyonlari('73.06, 73.18 Tarife Pozisyon Notları; 11.02.2022 tarihli yazı', '7318', hepsi), ['7306']);
});

test('yalnız GTİP: başka pozisyon nedeni ve BTB numarasıyla gelir, risk derecesi verilmez', () => {
  const s = bak('441892000000');
  assert.equal(s.risk.duzey, 'tarama');
  const a = s.alternatifler.find(x => x.kod.startsWith('4412'));
  assert.ok(a, pozlar(s).join());
  assert.match(a.nedenler[0], /TR\d{12}/);
  assert.ok(a.kararlar.length && a.pozisyonOzeti.maddeler.some(m => m.ad === 'gözetim'));
  assert.ok(s.alternatifler.every(x => cetvel.has(x.kod) && x.kod !== '441892000000' && x.nedenler.length && x.dayanaklar.length));
  const ayak = bak('640399930000');
  assert.ok(pozlar(ayak).includes('6402') && pozlar(ayak).includes('6404'));
});

test('cetvelde adı geçmeyen eşya tanınır; tanınmayan ada ilgisiz kod verilmez, soru sorulur', () => {
  for (const [ad, poz] of [['puset', '8715'], ['airfryer', '8516'], ['powerbank', '8507'], ['drone', '8806']]) assert.equal(pozlar(bak('392690979029', ad))[0], poz, ad);
  const s = bak('851632000011', 'zırtapoz fışkıran');
  assert.equal(s.desteksiz, true); assert.equal(s.alternatifler.length, 0); assert.equal(s.risk.duzey, 'tarama'); assert.ok(s.sorular.length >= 3);
});

test('daha yüksek vergili kodun bulunması tek başına risk derecesi vermez', () => {
  const s = bak('851631000011', 'elektrikli saç kurutucu');
  assert.equal(s.risk.duzey, 'dusuk', s.risk.gerekce.join(' | '));
  const yalniz = bak('851632000011');
  assert.ok(yalniz.alternatifler.some(a => a.avantaj.maddeler.length)); assert.equal(yalniz.risk.duzey, 'tarama');
});

test('yalnız hazır eşya önerisine dayanan aday yüksek risk üretmez', () => {
  const s = bak('842121000000', 'airfryer');
  assert.equal(s.alternatifler[0].yalnizOneri, true); assert.notEqual(s.risk.duzey, 'yuksek');
});

test('ithalat izni, kontenjan ve kullanılmış eşya karşılaştırmaya girer; yüklenmeyen liste “yok” sayılmaz', () => {
  const s = bak('441892000000', undefined);
  for (const p of [s.beyan.profil, ...s.alternatifler.map(a => a.profil)]) { assert.ok(Array.isArray(p.izin)); assert.ok(Array.isArray(p.kontenjan)); assert.match(p.kullanilmis.metin, /izin belgesi/); }
  const bos = analiz({ gtip: '441892000000', tarih: TARIH }, { ...kaynak, veri: {} }).beyan.profil;
  assert.equal(bos.izin, null); assert.equal(bos.kontenjan, null); assert.equal(bos.kullanilmis, null);
  assert.equal(analiz({ gtip: '441892000000', tarih: '2027-01-05' }, kaynak).beyan.profil?.izin ?? null, null);
  assert.ok(bak('843049000000', 'kullanılmış sondaj makinesi').kontroller.some(k => /2026\/9/.test(k)));
});

test('pozisyon özeti bilinmeyen toplam vergiyi sıfır saymaz', () => {
  const p = (yuk, gozetim = []) => ({ yuk, gozetim, damping: [], korunma: [], izin: null, ugd: null, ihtisas: [], emy: 0, emyDipnot: [], trt: false, ozelOtv: false });
  const o = pozisyonOzeti([p(30), p(null), p(10, ['x'])], p(20));
  assert.deepEqual(o.vergi, { n: 1, enCok: 10, bilinmeyen: 1 }); assert.deepEqual(o.maddeler, [{ ad: 'gözetim', n: 1 }]);
});

test('günlük sözlük kod içermez; terimleri cetvelde vardır', () => {
  for (const e of GUNLUK) { assert.doesNotMatch(e.terim, /\d{4}/); assert.ok(pozisyonSirala(kaynak.emsal, e.terim).some(x => x.pTanim > 0.15), e.anahtar[0]); }
});

test('AB karar sayısı yalnız bilgidir; arşiv yoksa null', () => {
  assert.ok(abKararSayisi(kaynak.emsal, '851632000011') >= 0); assert.equal(abKararSayisi({ ebti: null }, '851632000011'), null);
  assert.ok(karisanPozisyonlar(kaynak.emsal, '441892000000')[0].skor > 0);
});

test('BTB başlangıcından önce ne sonuçta ne de aday dayanağında gösterilir', () => {
  const kod = '950300210000', no = 'TR340000260055';
  const kayit = kaynak.emsal.belgeler.find(b => b.tur === 'btb' && b.kaynak.no === no).kaynak;
  assert.equal(kayit.tarih, '2026-03-30');
  for (const tarih of ['2026-01-01', '2026-03-29']) {
    const s = analiz({ gtip: kod, tarih, aciklama: kayit.tanim }, kaynak);
    assert.ok(!s.btb.some(b => b.no === no));
    const yalnizGtip = analiz({ gtip: kod, tarih }, kaynak);
    for (const sonuc of [s, yalnizGtip]) {
      assert.ok(!sonuc.alternatifler.some(a => a.kararlar.some(b => b.no === no) || a.dayanaklar.some(m => m.includes(no)) || a.nedenler.some(m => m.includes(no))));
    }
  }
  const s = analiz({ gtip: kod, tarih: kayit.tarih, aciklama: kayit.tanim }, kaynak);
  assert.ok(s.btb.some(b => b.no === no && b.baslangic === kayit.tarih));
});
