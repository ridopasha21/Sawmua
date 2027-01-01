import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { PETROL_KODLARI, petrolBul, petrolSorgu } from '../modules/petrol.js';
import { petrolPanel } from '../modules/petrol-panel.js';
import { petrolTutarlari } from '../modules/petrol-hesap.js';
import { KAYNAKLAR, SARTLAR, SATIRLAR, petrolFarki, petrolSatirlari, satirGunde } from '../data/petrol-muafiyeti.js';

const agacYeri = new URL('../data/tarife/agac/', import.meta.url);
const satirlar = readdirSync(agacYeri).flatMap(f => JSON.parse(readFileSync(new URL(f, agacYeri))).satirlar);
const kodlar = satirlar.map(r => r[0]).filter(k => k.length === 12);

test('Petrol bölümü yalnız ilgili GTİP’lerde: cetvelin geri kalanında hiçbir şey eklenmez', () => {
  const ilgili = kodlar.filter(k => petrolBul(k)), diger = kodlar.filter(k => !petrolBul(k));
  assert.equal(ilgili.length, 26);
  assert.ok(diger.length > 15000);
  // Belge nesnesi yokken çalışır: ilgisiz kodda panel hiçbir öğe oluşturmadan null döner
  assert.equal(typeof globalThis.document, 'undefined');
  for (const k of diger) assert.equal(petrolPanel(k, '2026-12-26'), null, k);
  for (const k of ['730411000000', '730611000000', '841370000000', '848180000000', '271019000000', '720000000000', '', '7304', null]) assert.equal(petrolPanel(k, '2026-12-26'), null, String(k));
});

test('Her petrol kodu cetvelde var ve cetvel ya da İzahnamesi petrol, gaz veya sondajı anıyor', () => {
  for (const onek of Object.keys(PETROL_KODLARI)) {
    const kodlari = kodlar.filter(k => k.startsWith(onek)); assert.ok(kodlari.length, onek);
    const izahname = JSON.parse(readFileSync(new URL('../data/tarife/izahname/' + onek.slice(0, 2) + '.json', import.meta.url))).pozisyonlar[onek.slice(0, 4)];
    let ust = [], metin = '';
    for (const [k, d, t] of satirlar) { ust = [...ust.slice(0, d), t]; if (k && (k === onek || k === kodlari[0])) metin = ust.join(' › '); }
    assert.match(metin + JSON.stringify(izahname), /petrol|sondaj/i, onek);
    assert.match(metin, /sondaj|delme/i, onek);
  }
});

test('Kanunun yayımından önceki tarihte bölüm çıkmaz', () => {
  assert.equal(petrolBul('843041000000', '2013-06-10'), null);
  assert.equal(petrolBul('8430.41.00.00.00', '2013-06-11').onek, '843041');
});

test('Sonuçlar: KDV ve ÖTV yalnız aramada istisna, çelişen ve sessiz kalan yükümlülük muaf yazılmaz', () => {
  const s = Object.fromEntries(SATIRLAR.map(x => [x.id, x]));
  for (const id of ['gv', 'igv', 'damga']) assert.deepEqual([s[id].arama, s[id].uretim], ['alinmaz', 'alinmaz'], id);
  assert.deepEqual([s.kdv.arama, s.kdv.uretim, s.otv.arama, s.otv.uretim], ['alinmaz', 'istisnayok', 'alinmaz', 'istisnayok']);
  for (const id of ['damping', 'emy', 'kkdf']) assert.deepEqual([s[id].arama, s[id].uretim], ['belirsiz', 'belirsiz'], id);
  for (const id of ['damping', 'emy']) assert.deepEqual(s[id].gorusler.map(g => g[0]), ['Gümrük idaresi', 'Danıştay'], id);
  assert.deepEqual(s.otv.yalniz, ['870520']);
  assert.match(s.kkdf.gorusler[0][1], /kapsamaz/); assert.match(s.emy.metin, /2018\/11973.*10435 sayılı Kararla kaldırıldı/);
  // Dava görüşü genel kural gibi yazılmaz: idarenin sözü savunma, sonuç yalnız o davanın
  for (const id of ['damping', 'emy']) { assert.match(s[id].metin, /petrol araması ithalatı davasındandır.*taşınamaz/); assert.match(s[id].gorusler[0][1], /^Bu davada.*savundu\.$/); assert.match(s[id].gorusler[1][1], /iptalini.*oyçokluğuyla onadı/); }
  assert.doesNotMatch(JSON.stringify(SATIRLAR), /Ödenir|ABD menşeli eşya/);
});

test('İlave gümrük vergisinin muafiyet hükmü 11.07.2026’dan önceki işleme yürütülmez', () => {
  const igv = SATIRLAR.find(x => x.id === 'igv'), eski = satirGunde(igv, '2026-07-10'), yeni = satirGunde(igv, '2026-07-11');
  assert.deepEqual([eski.arama, eski.uretim, yeni.arama, yeni.uretim], ['belirsiz', 'belirsiz', 'alinmaz', 'alinmaz']);
  assert.deepEqual([eski.dayanak[0][0], yeni.dayanak[0][0], eski.ad]  , ['damping', 'igv', 'İlave gümrük vergisi']);
});

test('Arama ile üretim farkı satırlardan türer: ayrılanlar KDV ve ÖTV, hiçbir vergi atlanmaz, tarihe uyar', () => {
  const fark = (onek, gun) => petrolFarki(petrolSatirlari(onek, gun)), adlar = f => [...f.farkli.map(s => s.ad), ...f.ayni.flatMap(a => a[1])];
  const tasit = fark('870520', '2026-12-26'), makine = fark('843049', '2026-12-26'), eski = fark('843049', '2026-07-10');
  assert.deepEqual(tasit.farkli.map(s => s.id), ['kdv', 'otv']); assert.deepEqual(makine.farkli.map(s => s.id), ['kdv']);
  assert.deepEqual(makine.ayni, [['alinmaz', ['Gümrük vergisi', 'İlave gümrük vergisi', 'Damga vergisi ve harç']], ['belirsiz', ['Dampinge karşı vergi', 'Ek mali yükümlülük', 'KKDF']]]);
  assert.ok(Object.fromEntries(eski.ayni).belirsiz.includes('İlave gümrük vergisi'));
  assert.deepEqual(adlar(tasit).sort(), SATIRLAR.map(s => s.ad).sort()); assert.equal(adlar(makine).length, SATIRLAR.length - 1);
});

// Beklenen tutarlar elle kuruldu: CIF 100.000 TL.
const tutarlar = (gtip, tarih = '2026-12-26', oranlar = {}, kiymet = '100.000,00', tescilli = null) => petrolTutarlari({ gtip, tarih, kiymet, oranlar, tescilli, satirlar: petrolSatirlari(gtip.slice(0, 6), tarih) });
const tl = n => BigInt(Math.round(n * 100));

test('Vergi tutarı: arama, üretim ve muafiyetsiz ithalat; alınmayan vergi KDV matrahına girmez', () => {
  const r = tutarlar('820713000000'), s = Object.fromEntries(r.satirlar.map(x => [x.key, x]));
  assert.deepEqual([s.gv.muafiyetsiz.tutar, s.igv.muafiyetsiz.tutar, s.kdv.muafiyetsiz.tutar], [tl(2700), tl(25000), tl(25540)]);
  assert.deepEqual([s.gv.arama.durum, s.igv.uretim.durum, s.kdv.arama.durum, s.kdv.uretim.durum], ['alinmaz', 'alinmaz', 'alinmaz', undefined]);
  assert.equal(s.kdv.uretim.tutar, tl(20000)); // 127.700 değil, 100.000 üzerinden
  assert.deepEqual(r.toplam, { arama: 0n, uretim: tl(20000), muafiyetsiz: tl(53240) });
  assert.deepEqual(r.fark, { arama: tl(53240), uretim: tl(33240) });
  assert.deepEqual([r.belirsiz, r.sorulacak, r.enAz.uretim], [[], [], false]);
});

test('Vergi tutarı: “Doğrulanmadı” olan vergi toplama katılmaz, tutarıyla ayrıca yazılır', () => {
  const r = tutarlar('820713000000', '2026-07-10'), igv = r.satirlar.find(x => x.key === 'igv');
  assert.deepEqual([igv.arama, igv.uretim], [{ durum: 'belirsiz' }, { durum: 'belirsiz' }]);
  assert.deepEqual(r.belirsiz, [{ key: 'igv', ad: 'İGV', tutar: tl(25000) }]);
  assert.deepEqual([r.toplam.arama, r.toplam.uretim, r.enAz], [0n, tl(20000), { arama: true, uretim: true, muafiyetsiz: false }]);
  // Bu kodda İGV zaten yoksa doğrulanacak bir şey de yok
  assert.deepEqual(tutarlar('730422001000', '2026-07-10').belirsiz, []);
});

test('Vergi tutarı: eksik oran sıfır sayılmaz, elle yazılınca hesap tamamlanır', () => {
  const eksik = tutarlar('870520000000');
  assert.deepEqual(eksik.sorulacak.map(x => x.key), ['otvTotal']);
  assert.deepEqual([eksik.toplam, eksik.fark], [{ arama: 0n, uretim: null, muafiyetsiz: null }, { arama: null, uretim: null }]);
  assert.deepEqual(eksik.disarida, ['TRT bandrolü']);
  // (II) sayılı liste, 87.05: kayıt ve tescile tabi taşıtta %4. Üretim 4.000 + KDV 20.800; muafiyetsiz 3.700 + 4.148 + KDV 21.569,60
  assert.equal(eksik.sorulacak[0].tescil, '4');
  const tasit = (oranlar, yanit) => tutarlar('870520000000', '2026-12-26', oranlar, '100.000,00', yanit), tescilli = tasit({}, true), tescilsiz = tasit({}, false);
  assert.deepEqual([tescilli.toplam, tescilli.varsayim], [{ arama: 0n, uretim: tl(24800), muafiyetsiz: tl(29417.6) }, []]);
  assert.deepEqual([tescilsiz.toplam, tescilsiz.varsayim], [{ arama: 0n, uretim: tl(20000), muafiyetsiz: tl(24440) }, []]);
  // Listeden gelmeyen oran varsayım diye işaretlenir; kapsam dışı tarihte liste oranı önerilmez
  const elle = tutarlar('870520000000', '2026-12-26', { otvTotal: '10' });
  assert.deepEqual([elle.toplam, elle.varsayim], [{ arama: 0n, uretim: tl(32000), muafiyetsiz: tl(36884) }, ['ÖTV']]);
  // Tescil sorusu yanıtlanmadan elle yazılan 0 ve 4 de varsayımdır
  for (const v of ['0', '4', '4,0']) assert.deepEqual(tasit({ otvTotal: v }, null).varsayim, ['ÖTV'], v);
  const kapsamDisi27 = tutarlar('870520000000', '2027-01-05', {}, '100.000,00', false);
  assert.deepEqual([kapsamDisi27.toplam.uretim, kapsamDisi27.varsayim], [tl(20000), []]); // 2027: KDV genel oranda, tescilsiz taşıtta ÖTV yok
  assert.equal(tutarlar('870520000000', '2027-01-05').sorulacak.find(x => x.key === 'otvTotal').tescil, '4');
  assert.equal(tutarlar('870520000000', '2028-01-05').sorulacak.find(x => x.key === 'otvTotal')?.tescil, undefined);
  assert.deepEqual(tutarlar('890520000000', '2026-12-26', { kdv: '20' }).varsayim, ['KDV']);
  assert.deepEqual(tutarlar('890520000000').sorulacak.map(x => x.key), ['kdv']);
  const makine = tutarlar('843049000000', '2027-01-05');
  assert.deepEqual([makine.toplam.uretim, makine.sorulacak], [tl(20000), []]); // 2027: yalnız genel oranda KDV
  const kapsamDisi = tutarlar('890520000000', '2027-01-05');
  assert.deepEqual(kapsamDisi.toplam, { arama: 0n, uretim: null, muafiyetsiz: null }); // ÖTV listelerinin dışında; aramada bütün vergiler alınmaz, KDV m.13/a koşuluna bağlı
  assert.deepEqual(kapsamDisi.sorulacak.map(x => x.key), ['kdv']);
});

test('Vergi tutarı: 26 kodun hepsinde sonuç var ya da eksik oran soruluyor; bozuk kıymet hata verir', () => {
  for (const k of kodlar.filter(k => petrolBul(k))) {
    const r = tutarlar(k); assert.ok(!r.hata, k); assert.equal(r.toplam.arama, 0n, k);
    if (r.sorulacak.length) assert.equal(r.toplam.muafiyetsiz, null, k); else assert.ok(r.toplam.muafiyetsiz >= r.toplam.uretim && r.toplam.uretim > 0n, k);
  }
  for (const v of ['abc', '0', '']) assert.ok(tutarlar('820713000000', '2026-12-26', {}, v).hata, v);
});

test('PETR kodunun belge seçeneğiyle eşleşmesi kesin talimat olarak verilmez', () => {
  const kod = SARTLAR.find(x => x[0] === 'Muafiyet kodu')[1];
  assert.match(kod, /doğrulanamadı/); assert.doesNotMatch(kod, /yalnız “/);
});

test('Her dayanak resmî kaynağa bağlı', () => {
  const kullanilan = [...SATIRLAR.flatMap(s => [...s.dayanak, ...(s.once?.dayanak ?? [])]), ...SARTLAR.flatMap(s => s[2])].map(d => d[0]);
  assert.deepEqual([...new Set(kullanilan)].sort(), Object.keys(KAYNAKLAR).sort());
  for (const [id, k] of Object.entries(KAYNAKLAR)) {
    assert.match(new URL(k.url).hostname, /(^|\.)(mevzuat\.gov\.tr|gib\.gov\.tr|resmigazete\.gov\.tr|ticaret\.gov\.tr|danistay\.gov\.tr)$/, id);
  }
  for (const id of ['damping', 'emy']) assert.match(KAYNAKLAR[id].url, /\/karar\/\d+\?aranacakKelimeler=/, id); // ana sayfa değil, kararın kendisi
  for (const s of SATIRLAR) assert.ok(s.dayanak.length, s.id);
});

test('Arama: PETR kodu ve petrol muafiyeti konudur, petrol ürünü araması bozulmaz', () => {
  for (const q of ['PETR1', 'petr2', 'PETR 1', 'PETR1 PETR2', 'petrol muafiyeti', 'Petrol arama', 'petrol üretimi', 'doğal gaz sondajı', 'Türk Petrol Kanunu', '6491 sayılı kanun', 'MAPEG izni']) assert.equal(petrolSorgu(q), 'konu', q);
  for (const q of ['petrol', 'PETROL ', 'petrol ve doğal gaz', 'doğalgaz']) assert.equal(petrolSorgu(q), 'ipucu', q);
  for (const q of ['', 'petr', 'petrol yağları', 'petrol reçinesi', 'sondaj borusu', '6491', '8430', 'pet şişe', 'doğalgaz sobası', null]) assert.equal(petrolSorgu(q), '', String(q));
});
