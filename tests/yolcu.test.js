import test from 'node:test';
import assert from 'node:assert/strict';
import { ek9Degerlendir, hediyelikHesap, ticariMahiyet, islemKarari, adliDegerlendirme, SENARYOLAR, ithalatVergileri, ikiKat, tekMaktuOrani,
  maddeBul, atifParcala, atifKaydi, ara, kaynakDenetimi, terkRehberi, yillikTutar } from '../modules/yolcu.js';
import { OLAYLAR, TEST } from '../data/yolcu/olaylar.js';
import { SORULAR, KATEGORILER } from '../data/yolcu/sss.js';
import { DUZENLEMELER, KATMANLAR, TERK, CELISKILER } from '../data/yolcu/mevzuat.js';

const kodlar = g => islemKarari(g).secenekler.map(s => s.kod);

test('örnek olaylar: en az 40; karar ağacı her olayda doğru işlemi önerir, kesin olaylarda yanlış seçeneği önermez', () => {
  assert.ok(OLAYLAR.length >= 40);
  for (const o of OLAYLAR) {
    const k = kodlar(o.girdi);
    for (const d of o.dogru) assert.ok(k.includes(d), o.id + ' eksik ' + d + ' → ' + k);
    if (o.kesin) for (const y of o.secenekler.filter(c => !o.dogru.includes(c))) assert.ok(!k.includes(y), o.id + ' yanlış ' + y);
  }
});
test('kaynak denetimi: bütün atıflar mevcut; SSS en az 100, tekrar yok, her cevapta beş bölüm', () => {
  assert.deepEqual(kaynakDenetimi(SORULAR, OLAYLAR).eksik, []);
  assert.ok(SORULAR.length >= 100);
  assert.equal(new Set(SORULAR.map(s => s.s)).size, SORULAR.length);
  for (const s of SORULAR) for (const k of ['c', 'i', 'm', 'o']) assert.ok(s[k], s.id + ' ' + k);
  assert.deepEqual([...new Set(SORULAR.map(s => s.kat))].sort(), Object.keys(KATEGORILER).sort());
  for (const q of TEST) assert.ok(maddeBul(q.dayanak)?.madde, q.dayanak);
});

// Yeşil ve kırmızı hat: aynı olay, farklı sonuç
test('aynı ticari olmayan fazla eşya: yeşil hatta 235/3, kırmızı hatta ambar, ithalat veya gönüllü terk', () => {
  const ortak = { kapsam: 'disinda', ticari: 'kisisel', ek9Fazla: true };
  assert.deepEqual(kodlar({ ...ortak, hat: 'yesil' }), ['g2353', 'terkSayilma']);
  assert.deepEqual(kodlar({ ...ortak, hat: 'kirmizi', beyanDogru: true }), ['ithalat', 'ambar', 'terkGonullu']);
});
test('aynı ticari eşya: yeşil hatta 5607, kırmızı hatta doğru beyan ithalat, yanlış beyan inceleme', () => {
  const t = { kapsam: 'disinda', ticari: 'kuvvetli' };
  assert.deepEqual(kodlar({ ...t, hat: 'yesil' }), ['k5607']);
  assert.deepEqual(kodlar({ ...t, hat: 'kirmizi', beyanDogru: true }), ['ithalat']);
  assert.deepEqual(kodlar({ ...t, hat: 'kirmizi', beyanDogru: false }), ['inceleme']);
  assert.ok(islemKarari({ ...t, hat: 'yesil' }).adli);
  assert.ok(!islemKarari({ ...t, hat: 'kirmizi', beyanDogru: true }).adli);
});
test('hat sistemi olmayan kapıdan beyansız geçiş yeşil hat gibidir', () => assert.deepEqual(kodlar({ hat: 'hatsiz', kapsam: 'disinda', ticari: 'kisisel' }), ['g2353', 'terkSayilma']));
test('tereddütte iki dal birlikte gösterilir, uyarı eklenir', () => {
  const k = islemKarari({ hat: 'yesil', kapsam: 'disinda', ticari: 'tereddut' });
  assert.ok(k.secenekler.some(s => s.kod === 'g2353') && k.secenekler.some(s => s.kod === 'k5607'));
  assert.ok(k.dikkat.some(d => /tereddütlü/.test(d)));
});
test('yasak ile izin ayrımı: kanunla yasak, idari yasak, izne tabi', () => {
  assert.deepEqual(kodlar({ hat: 'yesil', yasak: 'kanun' }), ['k5607']);
  assert.deepEqual(kodlar({ hat: 'kirmizi', yasak: 'kanun' }), ['ozel']);
  assert.deepEqual(kodlar({ hat: 'kirmizi', yasak: 'idari' }), ['g2351', 'iade']);
  const izin = islemKarari({ hat: 'kirmizi', beyanDogru: true, yasak: 'izin', kapsam: 'disinda', ticari: 'kisisel', kiymetAsim: true });
  assert.ok(!izin.adli); assert.ok(izin.secenekler.some(s => s.kod === 'tekMaktu'));
});
test('bilgi eksikse kesin sonuç yok', () => {
  assert.deepEqual(kodlar({}), ['inceleme']);
  assert.deepEqual(kodlar({ hat: 'yesil', kapsam: 'disinda', ticari: 'yetersiz' }), ['inceleme']);
  assert.deepEqual(kodlar({ hat: 'yesil', kapsam: 'icinde', ticari: 'kisisel' }), ['muafiyet']);
});

// Ek-9 sınırları
test('Ek-9: 600 sigara sınırda muaf, 601 fazla; 18 yaş altında muafiyet yok', () => {
  assert.equal(ek9Degerlendir({ ek9: 'sigara', miktar: '600', yas: 30 }).durum, 'icinde');
  assert.equal(ek9Degerlendir({ ek9: 'sigara', miktar: '601', yas: 30 }).fazla, 1);
  assert.equal(ek9Degerlendir({ ek9: 'sigara', miktar: '200', yas: 17 }).durum, 'disinda');
  assert.equal(ek9Degerlendir({ ek9: 'sigara', miktar: '200', yas: 18 }).durum, 'icinde');
  assert.equal(ek9Degerlendir({ ek9: 'sigara', miktar: '200', yas: null }).durum, 'eksik');
  assert.equal(ek9Degerlendir({ ek9: 'alkol-dusuk', miktar: '1' }).durum, 'eksik');
});
test('Ek-9: parfüm 600 ml, alkol 1 ve 2 litre, telefon hakkı', () => {
  assert.equal(ek9Degerlendir({ ek9: 'parfum', miktar: '600' }).durum, 'icinde');
  assert.equal(ek9Degerlendir({ ek9: 'parfum', miktar: '700' }).fazla, 100);
  assert.equal(ek9Degerlendir({ ek9: 'alkol-yuksek', miktar: '1', yas: 40 }).durum, 'icinde');
  assert.equal(ek9Degerlendir({ ek9: 'alkol-dusuk', miktar: '3', yas: 40 }).fazla, 1);
  assert.equal(ek9Degerlendir({ ek9: 'telefon', miktar: '1', telefonHakkiKullanildi: true }).durum, 'disinda');
  assert.equal(ek9Degerlendir({ ek9: 'telefon', miktar: '1', telefonHakkiKullanildi: null }).durum, 'eksik');
  assert.equal(ek9Degerlendir({ ek9: 'telefon', miktar: '1', telefonHakkiKullanildi: false }).durum, 'icinde');
});

// Hediyelik eşya ve tek ve maktu vergi
test('430 Avro tam sınırda muaf; aşan kısma AB %30, diğer %60', () => {
  assert.equal(hediyelikHesap([{ ad: 'x', kiymetTl: '43000' }], { yas: 30 }, '100').asim, false);
  const ab = hediyelikHesap([{ ad: 'x', kiymetTl: '80000', abDogrudan: true }], { yas: 30 }, '100');
  assert.deepEqual([ab.matrah, ab.vergi], ['37000.00', '11100.00']);
  const diger = hediyelikHesap([{ ad: 'x', kiymetTl: '80000' }], { yas: 30 }, '100');
  assert.equal(diger.vergi, '22200.00');
});
test('15 yaş altında sınır 150 Avro; 15 yaşında 430', () => {
  assert.equal(hediyelikHesap([{ ad: 'x', kiymetTl: '30000' }], { yas: 14 }, '100').matrah, '15000.00');
  assert.equal(hediyelikHesap([{ ad: 'x', kiymetTl: '30000' }], { yas: 15 }, '100').asim, false);
});
test('ÖTV (IV) listesi eşyası ilave %20; tek başına 1500 Avro’yu aşan eşya ithalat vergilerine', () => {
  assert.equal(tekMaktuOrani({ abDogrudan: true, otv4: true }), 50);
  assert.equal(tekMaktuOrani({ abDogrudan: false, otv4: true }), 80);
  assert.deepEqual(hediyelikHesap([{ ad: 'Saat', kiymetTl: '150001' }], { yas: 30 }, '100').ithalat, ['Saat']);
  assert.deepEqual(hediyelikHesap([{ ad: 'Saat', kiymetTl: '150000' }], { yas: 30 }, '100').ithalat, []);
});
test('farklı oranlı eşyada muafiyet yolcu lehine yüksek orandan düşülür ve uyarı yazılır', () => {
  const h = hediyelikHesap([{ ad: 'Parfüm', kiymetTl: '20000', otv4: true }, { ad: 'Ayakkabı', kiymetTl: '10000' }], { yas: 30 }, '45');
  assert.equal(h.vergi, '6520.00');
  assert.ok(h.notlar.some(n => /yolcu lehine/.test(n)));
});
test('transit yolcuya hediyelik eşya muafiyeti uygulanmaz; kur olmadan hesap yapılmaz', () => {
  assert.equal(hediyelikHesap([{ ad: 'x', kiymetTl: '100' }], { transit: true }, '45').uygulanmaz, true);
  assert.throws(() => hediyelikHesap([{ ad: 'x', kiymetTl: '100' }], {}, ''), /kuru/);
});

// Ticari mahiyet: aynı eşya, farklı göstergeler
test('aynı eşya grubu: kişisel ve ticari senaryolar ayrışır; sabit eşik yok', () => {
  assert.equal(ticariMahiyet({ grup: 'saat', miktar: '2', ayniModel: '2', aileKisi: '2', kullanilmis: true, yolcuAciklamasi: 'kisisel' }).sonuc, 'kisisel');
  assert.equal(ticariMahiyet({ grup: 'saat', miktar: '15', ayniModel: '15', aileKisi: '1', satisBelirtisi: true }).sonuc, 'kuvvetli');
  assert.equal(ticariMahiyet({ grup: 'saat', miktar: '5', ayniModel: '5', aileKisi: '1' }).sonuc, 'tereddut');
  assert.equal(ticariMahiyet({ grup: 'giyim' }).sonuc, 'yetersiz');
});
test('Ek-9 aşımı tek başına tereddüt doğurmaz; başka göstergeyle birlikte doğurur', () => {
  assert.equal(ticariMahiyet({ grup: 'telefon', miktar: '1', ek9Asim: true }).sonuc, 'kisisel');
  assert.equal(ticariMahiyet({ grup: 'telefon', miktar: '2', ek9Asim: true, toptanFatura: true }).sonuc, 'tereddut');
});
test('yüksek kıymet veya orijinal ambalaj tek başına ticari mahiyet sayılmaz', () => {
  const t = ticariMahiyet({ grup: 'saat', miktar: '1', yuksekKiymet: true, orijinalAmbalaj: true });
  assert.equal(t.sonuc, 'kisisel');
  assert.ok(t.kontrol.some(k => /tek başına/.test(k)));
});
test('bitkisel ürün: Bakanlık uygulaması sınırı ve bağlayıcı olmadığı notu', () => {
  const t = ticariMahiyet({ grup: 'gida', miktar: '1', bitkiselKg: '4', bitkiselTur: 'meyve-sebze' });
  assert.equal(t.sonuc, 'kuvvetli'); assert.ok(t.aleyhe.some(a => /bağlayıcı norm değil/.test(a)));
  assert.equal(ticariMahiyet({ grup: 'gida', miktar: '1', bitkiselKg: '3', bitkiselTur: 'meyve-sebze' }).sonuc, 'kisisel');
});

// Vergi
test('normal ithalat vergileri standart zincir; bilinmeyen oran sıfır sayılmaz', () => {
  const v = ithalatVergileri('10000', { GV: '12', 'İGV': '39', 'ÖTV': '0', KDV: '20' });
  assert.deepEqual([v.gv, v.igv, v.otv, v.kdv, v.toplam], ['1200.00', '3900.00', '0.00', '3020.00', '8120.00']);
  const e = ithalatVergileri('10000', { GV: '12', 'İGV': null, 'ÖTV': '0', KDV: '20' });
  assert.equal(e.tamam, false); assert.deepEqual(e.eksik, ['İGV']);
  assert.equal(ikiKat(e).tamam, false);
});
test('235/3: dört vergi iki kat; yalnız GV + İGV bilgi olarak', () => {
  const ik = ikiKat(ithalatVergileri('10000', { GV: '12', 'İGV': '39', 'ÖTV': '20', KDV: '20' }));
  assert.equal(ik.toplam, '23488.00'); // (1200 + 3900 + 3020 + 3624) × 2
  assert.equal(ik.yalnizGvIgv, '10200.00');
  assert.match(ik.not, /hepsi iki kat/);
});
test('yıllık tutar yalnız doğrulanan yılda', () => {
  assert.equal(yillikTutar('telefonHarci', 2026).tutar, 54258);
  assert.equal(yillikTutar('telefonHarci', 2027).tutar, null);
});

// 5607 ve terk
test('5607 senaryoları A–F: doğru beyan ve gayriticari eşyada adli işlem yok', () => {
  assert.deepEqual(SENARYOLAR.map(s => s.id), ['A', 'B', 'C', 'D', 'E', 'F']);
  for (const id of ['A', 'B', 'C', 'F']) assert.equal(adliDegerlendirme(id).adli, false, id);
  assert.equal(adliDegerlendirme('D').adli, true);
  assert.equal(adliDegerlendirme('E').adli, 'kosullu');
  const d = adliDegerlendirme('D');
  for (const k of ['fiil', 'unsurlar', 'deliller', 'eksik', 'korunacak', 'bildirim', 'usul', 'tutanaklar', 'makam']) assert.ok(d[k], k);
});
test('terk: gönüllü terk, terk edilmiş sayılma, ambar ve el koyma ayrı', () => {
  assert.deepEqual(TERK.islemler.map(t => t.id), ['gonullu', 'sayilma', 'ambar', 'elkoyma']);
  assert.deepEqual(terkRehberi({ hat: 'yesil', ticari: 'kisisel', vergiOdendi: false }).map(t => t.id), ['sayilma']);
  assert.deepEqual(terkRehberi({ hat: 'kirmizi', ticari: 'kisisel', yolcuTalebi: 'terk' }).map(t => t.id), ['gonullu']);
  assert.deepEqual(terkRehberi({ hat: 'yesil', ticari: 'kuvvetli' }).map(t => t.id), ['elkoyma']);
  assert.equal(terkRehberi({ ambarSuresiDoldu: true })[0].id, 'tasfiye');
});

// Mevzuat hiyerarşisi ve arama
test('genelge idare içi, SSS bağlayıcı değil; çelişkiler kayıtlı', () => {
  assert.equal(KATMANLAR.find(k => k.id === 'genelge').bagli, 'idare');
  assert.equal(KATMANLAR.find(k => k.id === 'aciklayici').bagli, false);
  assert.ok(CELISKILER.some(c => /%18/.test(c.b)));
  assert.match(maddeBul('karar:m.62/1').madde.ozet, /%30/);
});
test('arama: 235/3, yeşil hat, terk, telefon', () => {
  assert.equal(ara('235/3').maddeler[0].ref, 'kanun:m.235/3');
  assert.ok(ara('yeşil hat').maddeler.some(m => m.ref === 'genelge:m.1'));
  assert.ok(ara('gönüllü terk').maddeler.some(m => m.ref === 'kanun:m.164'));
  assert.ok(ara('telefon', SORULAR).sorular.some(s => s.id === 'b1'));
});

test('İşlem kararı: 5607’nin uygulanıp uygulanmadığı her sonuçta gerekçesiyle yazılır', () => {
  const adim = r => r.adimlar.find(a => a.soru.startsWith('5607'));
  const kisisel = islemKarari({ hat: 'yesil', kapsam: 'disinda', ticari: 'kisisel' });
  assert.match(adim(kisisel).cevap, /^Hayır: 5607 m\.6\/4/); assert.ok(adim(kisisel).dayanak.includes('k5607:m.6/4')); assert.equal(kisisel.adli, false);
  const ticari = islemKarari({ hat: 'yesil', kapsam: 'disinda', ticari: 'kuvvetli', tutunAlkol: true });
  assert.match(adim(ticari).cevap, /^Evet/); assert.ok(ticari.dikkat.some(d => /m\.3\/10/.test(d))); assert.equal(ticari.adli, true);
  const kirmizi = islemKarari({ hat: 'kirmizi', beyanDogru: true, kapsam: 'disinda', ticari: 'kisisel', ek9Fazla: true });
  assert.match(adim(kirmizi).cevap, /^Hayır: yolcu kırmızı hatta/); assert.equal(kirmizi.adli, false);
  const gizli = islemKarari({ hat: 'kirmizi', beyanDogru: false, kapsam: 'disinda', ticari: 'kisisel', aldatici: true, kiymetAsim: true });
  assert.deepEqual(gizli.secenekler.map(s => s.kod), ['inceleme']);
  assert.ok(adim(gizli).dayanak.includes('k5607:m.3/2'));
  assert.equal(gizli.adli, false);
  assert.ok(adim(islemKarari({ hat: 'yesil', kapsam: 'icinde', ticari: 'kisisel' })));
  assert.match(adim(islemKarari({ hat: 'yesil', yasak: 'kanun', ticari: 'kisisel' })).cevap, /^Evet/);
});

test('hediyelik hesap: tek başına 1500 Avro’yu aşan eşya toplamı sıfır gösterip muaf demez', async () => {
  const { hediyelikHesap } = await import('../modules/yolcu.js');
  const h = hediyelikHesap([{ ad: 'Çanta', kiymetTl: '100000' }], { yas: 30 }, '51,2');
  assert.equal(h.hepsiIthalat, true); assert.equal(h.girilenTl, '100000.00'); assert.match(h.metin, /ithalat vergileri/); assert.doesNotMatch(h.metin, /muaf\./);
  const k = hediyelikHesap([{ ad: 'Çanta', kiymetTl: '100000' }, { ad: 'Saat', kiymetTl: '10000' }], { yas: 30 }, '51,2');
  assert.equal(k.hepsiIthalat, false); assert.equal(k.toplamTl, '10000.00'); assert.equal(k.ithalatTl, '100000.00'); assert.match(k.metin, /1500 Avro’yu aşan eşya dışındaki/);
});

test('Yolcu kararı: muafiyet sınırı, yanlış beyan ve aldatma şüphesini geçersiz kılmaz', () => {
  const g = { hat: 'kirmizi', kapsam: 'icinde', ticari: 'kisisel' };
  for (const v of [false, null]) {
    const r = islemKarari({ ...g, beyanDogru: v });
    assert.deepEqual(r.secenekler.map(s => s.kod), ['inceleme']);
    assert.equal(r.adli, false);
  }
  assert.deepEqual(kodlar({ ...g, beyanDogru: true }), ['muafiyet']);
  const r = islemKarari({ ...g, beyanDogru: false, aldatici: true });
  assert.deepEqual(r.secenekler.map(s => s.kod), ['inceleme']);
  assert.equal(r.adli, false);
  assert.match(r.adimlar.find(a => a.dayanak.includes('k5607:m.3/2')).cevap, /ödenmesi gereken gümrük vergileri/);
  assert.ok(!r.dikkat.some(x => x.includes('Yeşil hatta')));
  assert.match(r.dikkat.join(' '), /teşebbüsün şartları oluşmuşsa/);
});

test('Yolcu kararı: ticari mahiyet belirlenmediğinde muafiyet veya 5607 sonucu kesinleşmez', () => {
  for (const ticari of ['yetersiz', 'tereddut', null]) {
    const r = islemKarari({ hat: 'yesil', kapsam: 'icinde', ticari });
    assert.deepEqual(r.secenekler.map(s => s.kod), ['inceleme']);
    assert.ok(r.adimlar.some(a => a.soru.startsWith('5607')));
    assert.equal(r.adli, false);
  }
});

test('Yolcu kararı: ticari eşyada olağan yanlış beyan ve aldatma şüphesi incelemeliktir', () => {
  const g = { hat: 'kirmizi', ticari: 'kuvvetli', kapsam: 'disinda', beyanDogru: false };
  assert.deepEqual(kodlar(g), ['inceleme']);
  assert.deepEqual(kodlar({ ...g, yasak: 'izin' }), ['inceleme']);
  assert.deepEqual(kodlar({ ...g, yasak: 'izin', beyanDogru: true }), ['ithalat']);
  assert.deepEqual(kodlar({ ...g, aldatici: true }), ['inceleme']);
});

test('Ek-9 aynı tür miktarları birlikte ve iki ondalık yazımıyla hesaplanır', () => {
  const hesap = (...miktarlar) => ek9Degerlendir({ ek9: 'alkol-yuksek', yas: 30, miktarlar });
  assert.equal(hesap('0.75').durum, 'icinde');
  assert.equal(hesap('0.750').durum, 'icinde');
  assert.equal(hesap('0.75', '0,75').fazla, 0.5);
  assert.equal(hesap('0.1', '0,2', '0.7').fazla, 0);
  assert.equal(hesap('0.75', '').durum, 'eksik');
});

test('açıklamalardaki atıflar: belge, aralık, liste ve belgesi yazılmayan devam atfı', () => {
  const refs = (t, b) => atifParcala(t, b).filter(p => p.ref).map(p => p.ref);
  assert.deepEqual(refs('kabul edilir (GY m.178/2), ceza (m.178/3).'), ['yonetmelik:m.178/2', 'yonetmelik:m.178/3']);
  assert.deepEqual(refs('Karar m.62–63, Genelge m.4; 5607 m.11, 20'), ['karar:m.62', 'karar:m.63', 'genelge:m.4', 'k5607:m.11', 'k5607:m.20']);
  assert.deepEqual(refs('GK 235/3 ile 235/1-a; GY m.175, 176, 177’dedir'), ['kanun:m.235/3', 'kanun:m.235/1-a', 'yonetmelik:m.175', 'yonetmelik:m.176', 'yonetmelik:m.177']);
  assert.deepEqual(refs('32 sayılı Karar m.7/2-b’ye göre; Ek-9 (B) ve Ek-9'), ['k32:m.7/2-b', 'ek9:B', 'ek9']);
  assert.deepEqual(refs('GY m.72/S; m.5; 5607 uygulanmaz; 2014/2 Genelge; Karar m.61: 430 Avro'), ['karar:m.61']);
  assert.deepEqual(refs('ödeme (m.5/2)'), []); assert.deepEqual(refs('ödeme (m.5/2)', 'k5607'), ['k5607:m.5/2']);
  assert.equal(atifParcala('a GK m.235/3, 5 b').map(p => p.metin).join(''), 'a GK m.235/3, 5 b');
  assert.equal(atifKaydi('yonetmelik:m.178/2').madde.no, 'm.178'); assert.equal(atifKaydi('kanun:m.235/3').tam, true);
});

test('Yolcu sayfasındaki her açıklama atfının resmî metni ve anılan fıkrası var', async () => {
  const { readFileSync } = await import('node:fs'); const { maddeMetni } = await import('../modules/madde-metni.js');
  const metinler = []; const topla = x => { if (typeof x === 'string') metinler.push(x); else if (x && typeof x === 'object') Object.values(x).forEach(topla); };
  [SORULAR, OLAYLAR, TERK, CELISKILER].forEach(topla);
  for (const d of DUZENLEMELER) for (const m of d.maddeler) if (m.muayene) metinler.push([m.muayene, d.id]);
  for (const y of ['../yolcu/app.js', '../modules/yolcu.js']) for (const m of readFileSync(new URL(y, import.meta.url), 'utf8').matchAll(/'((?:[^'\\\n]|\\.)*)'/g)) metinler.push(m[1]);
  const eksik = [];
  for (const t of metinler) for (const { ref } of Array.isArray(t) ? atifParcala(...t) : atifParcala(t)) {
    if (!ref || ref.startsWith('ek9')) continue;
    const r = await maddeMetni(ref);
    if (!r || (r.fikra && r.fikralar.length > 1 && !r.fikralar.some(f => f.no === r.fikra)) || (/[/-][a-zçğıöşü]$/.test(ref) && !r.bent)) eksik.push(ref);
  }
  assert.deepEqual([...new Set(eksik)], []);
});
