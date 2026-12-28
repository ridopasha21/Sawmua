import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as A from '../modules/akademi.js';
import { degisenler, denetle, gorselSorunlari, icerikOku, maddeleriOku, oku, parmaklar } from '../scripts/akademi-denetle.mjs';
import { dizinMetni } from '../scripts/akademi-dizin.mjs';

const icerik = icerikOku(), metin = maddeleriOku(), G = '2026-12-22';
const S = (id, x = {}) => ({ id, ders: '657', konu: 'odev', tur: 'kural', zorluk: 1, dogru: 0, yanlis: ['', 'a', 'b', 'c', 'd'], ...x });

test('Akademi: yayındaki bütün içerik yayın ölçütlerini ve güncel mevzuat metnini karşılar', () => {
  // Maddesi değişen kayıt günlük güncellemede askıya alınır; askıda olmayan her şey sorunsuz olmalı.
  const askida = oku('akademi/askida.json'), ask = new Set(askida.maddeler.map(x => x.belge + '/' + x.madde));
  const sorunlar = denetle(icerik, metin, { askida });
  assert.deepEqual(sorunlar, []);
  assert.deepEqual(degisenler(oku('akademi/parmak.json'), parmaklar(icerik, metin)).filter(a => !ask.has(a)), []);
  const yayin = A.yayinda(icerik.sorular, askida);
  for (const s of yayin) assert.deepEqual(A.soruSorunlari(s, metin[s.dayanak.belge].get(s.dayanak.madde)), [], s.id);
  assert.ok(yayin.length >= 60);
});

test('Akademi: yayın denetimi hatalı soruyu yakalar', () => {
  const s = icerik.sorular[0], m = metin[s.dayanak.belge].get(s.dayanak.madde), var_ = (x, r) => assert.ok(A.soruSorunlari({ ...s, ...x }, m).some(h => r.test(h)), String(r));
  assert.deepEqual(A.soruSorunlari(s, m), []);
  var_({ secenekler: s.secenekler.slice(0, 4) }, /beş seçenek/); var_({ secenekler: s.secenekler.with(1, s.secenekler[0]) }, /iki kez/); var_({ secenekler: s.secenekler.with(1, 'Hiçbiri') }, /hiçbiri/);
  var_({ dogru: 7 }, /tek/); var_({ yanlis: s.yanlis.map(() => 'x') }, /açıklaması/); var_({ etiket: 'gerçek' }, /etiket/); var_({ kaynak: '' }, /bağlantısı/);
  var_({ dayanak: { ...s.dayanak, alinti: 'maddede olmayan cümle' } }, /alıntısı/); var_({ gecerlilik: '' }, /geçerlilik/); var_({ etiket: 'resmi' }, /sınav bilgisi/);
  assert.ok(A.soruSorunlari(s, undefined).some(h => /güncel metinde yok/.test(h)));
});

test('Akademi: hiçbir hazırlanmış soru resmî çıkmış soru diye görünmez; çıkmış soru kaydı kaynaksız olmaz', () => {
  assert.equal(new Set(Object.values(A.ETIKET)).size, 3);
  for (const s of icerik.sorular) if (s.etiket === 'resmi') assert.ok(s.sinav.kaynak); else assert.equal(s.sinav, undefined);
  for (const k of icerik.cikmis.kayitlar) { assert.deepEqual(A.cikmisSorunlari(k), []); assert.match(new URL(k.kaynak).hostname, /\.(gov|edu)\.tr$/); }
  assert.ok(icerik.cikmis.kayitlar.some(k => k.erisim === 'giris'));
  for (const k of icerik.cikmis.kayitlar) if (/unvan|müşavir/i.test(k.ad)) assert.equal(k.sinav, 'baska', k.id + ': görevde yükselme sınavı gibi görünür');
  assert.equal(A.cikmisSorunlari({}).length, 5);
});

test('Akademi: ilan verisi kadroları, ortak ve özel konuları ve kesim tarihini taşır', () => {
  const [i] = icerik.kadrolar.ilanlar;
  assert.deepEqual([i.soru, i.secenek, i.sure, i.ortak, i.ozel, i.gecme, i.kesim], [80, 5, 120, 40, 60, 60, '2025-09-16']);
  for (const ad of ['Gümrük Müdürü', 'Gümrük Müdür Yardımcısı', 'Gümrük Muhafaza Kaçakçılık ve İstihbarat Müdürü', 'Bölge Amiri', 'Kısım Amiri']) assert.ok(i.kadrolar.some(k => k.ad === ad), ad);
  assert.equal(i.kadrolar.length, 32); assert.ok(i.ortakKonular.some(k => k.ders === '657'));
  assert.deepEqual(i.kadrolar[0].konular.filter(k => k.ders).map(k => k.ders).sort(), ['2976', '3065', '3218', '4458', '474', '4760', '5326', '5607', '6183', 'akaryakit', 'atakarnesi', 'boruhatti', 'btb', 'dahildeisleme', 'elkoyma', 'gbkarar', 'gecicihrac', 'gsm', 'gy', 'haricisleme', 'hizlikargo', 'ihracat', 'ikramiye', 'ithalat', 'kabotaj', 'kambiyo', 'kapilar', 'karatasitlari', 'kolay', 'konteyner', 'kontrolalti', 'muafiyet', 'nihai', 'onaylanmis', 'sinirtic', 'sonkontrol', 'tahsilat', 'tasra', 'tesvik9903', 'tir', 'transit', 'uzlasma', 'varisoncesi', 'ygm']);
  assert.ok(!i.kadrolar.flatMap(k => k.konular).some(k => k.ders && /ikramiye/i.test(k.ad)));
  assert.ok(i.kadrolar.flatMap(k => k.konular).filter(k => k.ders && /bazı maddeleri/i.test(k.ad)).every(k => k.ders === 'muafiyet'));
  assert.match(icerik.kadrolar.uyari, /örnek müfredat/);
});

test('Akademi: müşavirlik sınavları Yönetmelikteki oran, puan ve konularla durur', () => {
  const [, y, m] = icerik.kadrolar.ilanlar, ders = i => new Set(i.kadrolar[0].konular.map(k => k.ders).filter(Boolean));
  assert.deepEqual([y.id, y.ortak, y.ozel, y.gecme, y.sozluGecme], ['gmy', 20, 80, 70, null]);
  assert.deepEqual([m.id, m.ortak, m.ozel, m.gecme, m.sozluGecme], ['gm', 0, 100, 70, 70]);
  for (const x of ['4458', 'gy', '5607', 'musavirlik']) assert.ok(ders(y).has(x) && ders(m).has(x), x);
  for (const x of ['3065', 'ithalat', '474']) assert.ok(!ders(y).has(x) && ders(m).has(x), x); // m.567/2: yardımcılık yalnız (a) ve (b) bentlerinden sorar.
  for (const i of [y, m]) { assert.ok(icerik.cikmis.kayitlar.some(k => k.ilan === i.id)); for (const k of i.kaynaklar) assert.match(new URL(k.url).hostname, /\.(gov|edu)\.tr$/); }
});

test('Akademi: her hazır ders ilandaki bir konuya bağlı ve dizinde var', () => {
  const bagli = new Set(icerik.kadrolar.ilanlar.flatMap(i => [...i.ortakKonular, ...i.kadrolar.flatMap(k => k.konular)]).map(k => k.ders).filter(Boolean));
  assert.deepEqual([...bagli].sort(), [...A.DERSLER].sort());
  // İnternetsiz okuma da bu dizindeki dersleri indirir (akademi/sw.js).
  assert.deepEqual(oku('akademi/dizin.json').dersler.map(r => r.id), [...A.DERSLER]);
});

test('Akademi: ders dizini günceldir', () => {
  assert.ok(readFileSync(new URL('../data/akademi/dizin.json', import.meta.url), 'utf8') === dizinMetni(), 'Ders ya da soru dosyası değişmiş: node scripts/akademi-dizin.mjs çalıştırılmalı');
});

test('Akademi: dizinden yapılan sayım ve seçim, bütün dersler inmiş gibi sonuç verir', () => {
  const D = A.dizinAc(oku('akademi/dizin.json')), askida = { maddeler: [{ belge: '1.5.657', madde: '125' }], kayitlar: [icerik.sorular[0].id] }, kimlik = l => l.map(x => x.id);
  const kartlar = icerik.dersler.flatMap(r => r.konular.flatMap(k => k.kartlar.map(c => ({ ...c, belge: k.belge ?? r.belge, konu: r.id + '-' + k.id }))));
  assert.deepEqual(kimlik(A.yayinda(D.sorular, askida)), kimlik(A.yayinda(icerik.sorular, askida))); assert.deepEqual(kimlik(A.yayinda(D.kartlar, askida)), kimlik(A.yayinda(kartlar, askida)));
  const x = { adet: 40, bugun: G, tohum: 7 }, y = { adet: 80, dakika: 120, simdi: 0, tohum: 7 };
  assert.deepEqual(kimlik(A.calismaSec(D.sorular, A.bosDurum(), x)), kimlik(A.calismaSec(icerik.sorular, A.bosDurum(), x)));
  assert.deepEqual(A.denemeKur(D.sorular, y), A.denemeKur(icerik.sorular, y));
});

test('Akademi: inen ders, dizindeki kayıtları tam metinle doldurur; öbür dersler künye olarak kalır', () => {
  const D = A.dizinAc(oku('akademi/dizin.json')), liste = A.yayinda(D.sorular, null);
  assert.equal(liste[0].kok, undefined);
  for (const id of A.DERSLER.slice(0, -1)) A.dersEkle(D, oku(`akademi/dersler/${id}.json`), oku(`akademi/sorular/${id}.json`));
  const son = A.DERSLER.at(-1), dolu = l => l.filter(x => x.ders !== son);
  assert.deepEqual(dolu(liste), dolu(icerik.sorular));
  for (const r of icerik.dersler) for (const k of r.konular) {
    const x = D.konu.get(r.id + '-' + k.id); if (r.id === son) { assert.equal(x.amac, undefined); continue; }
    const { ders, anahtar, ...metin } = x; assert.deepEqual(metin, k); assert.equal(ders.id, r.id);
    for (const c of k.kartlar) assert.deepEqual(D.kart.get(c.id), { ...c, belge: k.belge ?? r.belge, konu: anahtar });
  }
});

test('Akademi: maddesi değişen kayıt yayından çekilir', () => {
  const [a, b] = [S('a', { dayanak: { belge: '1.5.4458', madde: '35/A' } }), S('b', { dayanak: { belge: '1.5.4458', madde: '46' } })];
  assert.deepEqual(A.yayinda([a, b], { maddeler: [{ belge: '1.5.4458', madde: '35/A' }], kayitlar: [] }).map(x => x.id), ['b']);
  assert.deepEqual(A.yayinda([a, b], { maddeler: [], kayitlar: ['b'] }).map(x => x.id), ['a']);
  assert.deepEqual(A.yayinda([{ ...a, durum: 'taslak' }], null), []);
  assert.deepEqual(degisenler({ x: '1', y: '2' }, { x: '1', y: '3', z: null }), ['y', 'z']);
  assert.ok(gorselSorunlari({ tip: 'agac', bas: 'a', dugumler: { a: { soru: '?', secenek: [['e', 'b'], ['h', 'yok']] }, b: { sonuc: 'x' } } }).length);
});

test('Akademi: kart ve soru tekrarı 1, 3, 7, 14, 30 gün aralığıyla ilerler, yanlışta başa döner', () => {
  const d = A.bosDurum(); let g = G; const araliklar = [];
  for (let i = 0; i < 6; i++) { const x = A.kartCevapla(d, 'k', 'ogrendim', g); araliklar.push(A.gunFarki(g, x.g)); g = x.g; }
  assert.deepEqual(araliklar, [1, 3, 7, 14, 30, 30]);
  assert.equal(A.kartCevapla(d, 'k', 'zorlandim', g).g, A.gunEkle(g, 15));
  assert.deepEqual([A.kartCevapla(d, 'k', 'unuttum', g).g, d.kart.k.k], [g, 0]);
  assert.deepEqual(A.kartSirasi([{ id: 'k' }, { id: 'y' }, { id: 'z' }], d, g, { yeni: 1 }).map(x => x.id), ['k', 'y']);
  A.cevapla(d, S('s'), 0, { bugun: G }); assert.equal(d.soru.s.g, '2026-12-23'); A.cevapla(d, S('s'), 1, { bugun: G }); assert.equal(d.soru.s.g, G);
});

test('Akademi: yanlış defteri kendiliğinden dolar, iki doğruyla kapanır, konuya ve tarihe göre süzülür', () => {
  const d = A.bosDurum(), l = [S('a'), S('b', { konu: 'izin', tur: 'sure' })];
  A.cevapla(d, l[0], 2, { bugun: '2026-12-01' }); A.cevapla(d, l[1], 1, { bugun: G });
  assert.deepEqual(A.yanlislar(l, d).map(s => s.id), ['b', 'a']);
  assert.deepEqual(A.yanlislar(l, d, { konu: '657-izin' }).map(s => s.id), ['b']); assert.deepEqual(A.yanlislar(l, d, { gun: '2026-12-15' }).map(s => s.id), ['b']);
  assert.equal(d.soru.b.h.z, 'sayi'); assert.equal(A.olasiSebep(S('x', { tur: 'olumsuz' }), 1), 'okuma'); assert.equal(A.olasiSebep(S('x'), null), 'bilgi');
  A.cevapla(d, l[0], 0, { bugun: G }); assert.equal(A.YANLIS_DURUM[d.soru.a.u], 'Toparlanıyor'); A.cevapla(d, l[0], 0, { bugun: G });
  assert.deepEqual(A.yanlislar(l, d).map(s => s.id), ['b']); assert.equal(A.yanlislar(l, d, { ogrenilen: true }).length, 2);
});

test('Akademi: deneme soru sayısını, süreyi, payları ve puanı ilana göre kurar', () => {
  const a = A.denemeKur(icerik.sorular, { adet: 40, dakika: 60, simdi: 1000, tohum: 7, pay: { 657: 40, 4458: 20, gy: 20, 5607: 20 } });
  assert.equal(new Set(a.sorular).size, 40); assert.equal(A.kalanSure(a, 1000), 3600000); assert.equal(A.kalanSure(a, 1e12), 0);
  assert.equal(a.sorular.filter(x => x.startsWith('657-')).length, 16);
  assert.equal(A.denemeKur(icerik.sorular, { adet: 9999, dakika: 1, simdi: 0, tohum: 1 }).sorular.length, icerik.sorular.length);
  const bul = i => icerik.sorular.find(s => s.id === i);
  a.sorular.forEach((id, i) => { if (i < 30) a.cevap[id] = i < 24 ? bul(id).dogru : (bul(id).dogru + 1) % 5; a.sure[id] = 3000; });
  const r = A.denemeRapor(a, bul, { onceki: { puan: 50 } });
  assert.deepEqual([r.d, r.y, r.b, r.toplam, r.puan, r.fark, r.ort], [24, 6, 10, 40, 60, 10, 3]);
  assert.equal(Object.values(r.ders).reduce((n, x) => n + x.d + x.y + x.b, 0), 40); assert.ok(r.zayif.length && r.zayif.length <= 3);
  assert.equal(A.puanla(60, 20, 80, { tam: 100, goturen: 0 }), 75); assert.equal(A.puanla(60, 20, 80, { goturen: 4 }), 68.75); assert.equal(A.puanla(0, 0, 0), 0);
});

test('Akademi: eksik tamamlama tekrarlanan yanlışta açılır, toparlayınca kapanır', () => {
  assert.equal(A.eksikMi('0'), false); assert.equal(A.eksikMi('100'), true); assert.equal(A.eksikMi('00111'), false); assert.equal(A.eksikMi('11111'), false);
  for (const d of icerik.dersler) for (const k of d.konular) { const x = A.eksikSorulari(icerik.sorular.filter(s => s.ders === d.id && s.konu === k.id)); assert.deepEqual([x.kolay.length, x.orta.length, x.zor.length], [2, 1, 1]); assert.equal(new Set([...x.kolay, ...x.orta, ...x.zor].map(s => s.id)).size, 4); assert.ok(x.kolay[0].zorluk <= x.zor[0].zorluk); }
});

test('Akademi: karma tekrar konuları karıştırır, benzer soru aynı konudan gelir', () => {
  const x = A.calismaSec(icerik.sorular, A.bosDurum(), { adet: 16, bugun: G, tohum: 3 });
  assert.equal(new Set(x.map(A.konuAnahtari)).size, 16);
  const b = A.benzer(icerik.sorular[0], icerik.sorular); assert.notEqual(b.id, icerik.sorular[0].id); assert.equal(A.konuAnahtari(b), A.konuAnahtari(icerik.sorular[0]));
});

test('Akademi: plan kalan güne göre dağılır, yetişmiyorsa söyler', () => {
  const k = Array.from({ length: 16 }, (_, i) => ({ anahtar: 'k' + i, dk: 30 })), d = { ...A.bosDurum(), sinav: A.gunEkle(G, 30) };
  const p = A.planKur(d, k, { bugun: G }); assert.equal(p.kalan, 30); assert.equal(p.yetisir, true); assert.equal(p.hafta.length, 7); assert.equal(p.bugun[0].konu, 'k0');
  const kisa = A.planKur({ ...d, sinav: A.gunEkle(G, 5), dakika: 30 }, k, { bugun: G }); assert.equal(kisa.yetisir, false); assert.equal(kisa.onerilenDakika, 120); assert.ok(kisa.hafta.at(-1).sinav);
  assert.equal(A.planKur({ ...A.bosDurum(), konu: { k3: '000' } }, k, { bugun: G, vadeliKart: 5 }).bugun.map(x => x.tur).join(), 'kart,eksik,ders');
});

test('Akademi: ilerleme saklanır, bozuk kayıt ve kapalı depo sayfayı durdurmaz', () => {
  const m = new Map(), depo = { getItem: k => m.get(k) ?? null, setItem: (k, v) => m.set(k, v) }, d = A.bosDurum();
  d.sinav = '2027-05-01'; A.cevapla(d, S('a'), 1, { bugun: G }); d.acik = { sorular: ['a'], cevap: { a: 1 }, isaret: [], sure: {}, i: 0, bitis: 5, dakika: 1 };
  assert.equal(A.durumYaz(d, depo), true); const x = A.durumOku(depo); assert.deepEqual([x.sinav, x.soru.a.y, x.acik.cevap.a, x.konu['657-odev']], ['2027-05-01', 1, 1, '0']);
  m.set(A.ANAHTAR, '{bozuk'); assert.deepEqual(A.durumOku(depo), A.bosDurum());
  assert.deepEqual(A.durumTemizle({ v: 1, sinav: '2027-02-31', dakika: 1e9, soru: { a: 5 }, denemeler: 'x' }), { ...A.bosDurum(), dakika: 600 });
  assert.equal(A.durumYaz(d, { setItem() { throw new Error(); } }), false);
});

test('Akademi: seri, haftalık hedef ve rozet koşulları', () => {
  const d = A.bosDurum(); for (let i = 1; i <= 7; i++) d.gun[A.gunEkle(G, -i)] = 1;
  assert.equal(A.seri(d, G), 7); assert.equal(A.haftalik(d, G), 1); // 22.12.2026 salı: haftada yalnız pazartesi
  const r = () => A.rozetler(d, icerik.dersler, G); assert.ok(!r().find(x => x.id === 'ders-657').var); assert.ok(r().find(x => x.id === 'seri-7').var);
  for (const k of icerik.dersler[0].konular) { d.ders['657-' + k.id] = G; d.konu['657-' + k.id] = '11110'; }
  assert.deepEqual([r().find(x => x.id === 'ders-657').ad, r().find(x => x.id === 'ders-657').var], ['657 Temelleri Tamamlandı', true]); assert.ok(!r().at(-1).var);
});

test('öğretmen anlatımı: her parçanın başlığı, metni ve metinde bulunan maddesi var', () => {
  const d = icerik.dersler.find(x => x.id === '4458'); assert.ok(d.konular.every(k => k.anlatim?.length >= 4));
  const k = { ...d.konular[0], anlatim: d.konular[0].anlatim.map((x, i) => i ? x : { ...x, m: ['9999'] }) };
  assert.ok(denetle({ ...icerik, dersler: icerik.dersler.map(x => x === d ? { ...d, konular: [k, ...d.konular.slice(1)] } : x) }, metin).some(x => x.includes('anlatımın maddesi metinde yok 9999')));
});

test('Akademi: askıdaki bir madde sağlam kayıtların denetimini devre dışı bırakmaz', () => {
  const [s, t] = icerik.sorular.filter(x => x.dayanak.belge === '1.5.657');
  const askida = { maddeler: [{ belge: s.dayanak.belge, madde: s.dayanak.madde }], kayitlar: [] };
  const bank = { ...icerik, sorular: [{ ...s, dayanak: { ...s.dayanak, alinti: 'Artık maddede geçmiyor.' } }, { ...t, secenekler: ['Bir şık'] }, ...icerik.sorular.filter(q => q.id !== s.id && q.id !== t.id)] };
  const sorunlar = denetle(bank, metin, { askida });
  assert.ok(!sorunlar.some(x => x.startsWith(s.id + ':') && /alıntısı/.test(x)));
  assert.ok(sorunlar.some(x => x.startsWith(t.id + ':') && /beş seçenek/.test(x)));
});
test('Akademi: yinelenen soruyu, bozuk karakteri, olanaksız tarihi ve boş şema başlığını yakalar', () => {
  const s = icerik.sorular[0];
  const bank = { ...icerik, sorular: [...icerik.sorular, { ...s, id: 'test-tekrar', secenekler: [...s.secenekler].reverse() }, { ...s, id: 'test-bozuk', kok: s.kok + ' �', gecerlilik: '2026-02-30' }] };
  const h = denetle(bank, metin);
  for (const [id, metin] of [['test-tekrar', /yineleniyor/], ['test-bozuk', /bozuk Türkçe/], ['test-bozuk', /geçerlilik tarihi/]]) assert.ok(h.some(x => x.startsWith(id + ':') && metin.test(x)));
  assert.deepEqual(gorselSorunlari({ tip: 'harita' }), ['görsel açıklaması yok']);
  assert.ok(gorselSorunlari({ ad: 'Döngü', tip: 'agac', bas: 'a', dugumler: { a: { soru: '?', secenek: [['e', 'a'], ['h', 'b']] }, b: { sonuc: 'x' } } }).some(x => x.includes('döngü')));
});

test('Akademi: özel belge kimliği bozuk bir Mevzuat Bilgi Sistemi bağlantısı üretmez', () => {
  assert.equal(A.resmiAdres('bilinmeyen-belge'), null);
  assert.match(A.resmiAdres('soz-akct'), /^https:\/\/ticaret\.gov\.tr\//);
  assert.match(A.resmiAdres('bkk-2006-10895'), /resmigazete\.gov\.tr/);
  for (const s of icerik.sorular) {
    if (s.kaynak === null) assert.equal(A.resmiAdres(s.dayanak.belge), null, s.id);
    else assert.ok(A.resmiBagMi(s.kaynak), s.id);
  }
  assert.ok(!A.resmiBagMi('https://www.mevzuat.gov.tr/mevzuat?MevzuatNo=undefined'));
  assert.ok(!A.resmiBagMi('https://mevzuat.gov.tr.example.com/'));
});
test('Akademi: belge düzeyinde askı, mülga Esasların tüm sorularını ve kartlarını bekletir', () => {
  const aski = oku('akademi/askida.json');
  const d = A.dizinAc(oku('akademi/dizin.json'));
  const eski = icerik.sorular.filter(s => s.ders === 'muhafazaihale');
  assert.equal(eski.length, 15);
  assert.equal(A.yayinda(eski, aski).length, 0);
  assert.equal(A.yayinda(d.kartlar, aski).filter(k => k.belge === 'bkk-2009-15581').length, 0);
  assert.equal(A.yayinda(icerik.sorular.filter(s => s.ders === '657'), aski).length, 104);
});

test('Akademi: eski soru sürümleri güncel bankadan ayrılır ve eski cevap doğru kalır', () => {
  const arsiv = oku('akademi/soru-gecmisi.json'), eski = new Map(arsiv.map(s => [s.id, s]));
  const simdi = new Map(icerik.sorular.map(s => [s.id, s]));
  assert.equal(eski.size, arsiv.length);
  for (const id of ['4458-yukum-37', '4458-yukum-40', '4458-yukum-42', '657-ilerleme-22', '657-ilerleme-34']) {
    assert.ok(eski.has(id), id);
    assert.ok(!simdi.has(id), id);
    assert.ok(simdi.has(id + '-v2'), id);
  }
  for (const s of arsiv) {
    assert.equal(s.secenekler.length, 5, s.id);
    assert.ok(Number.isInteger(s.dogru) && s.dogru >= 0 && s.dogru < 5, s.id);
    assert.ok(s.dayanak?.belge && s.dayanak?.madde, s.id);
  }
  const id = '4458-yukum-40', a = { sorular: [id], cevap: { [id]: 4 }, sure: {} };
  assert.equal(eski.get(id).dogru, 4);
  assert.equal(simdi.get(id + '-v2').dogru, 1);
  assert.equal(A.denemeRapor(a, i => eski.get(i)).puan, 100);
});
