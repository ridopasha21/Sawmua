import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import * as E from '../modules/ingilizce.js';
import { Calar, ingilizceSes, tani, tanimaDurumu } from '../modules/ingilizce-ses.js';
import { HAZIR, MESLEKI, SEVIYELER, UNITELER } from '../data/ingilizce/mufredat.js';
import { SOZLUK } from '../data/ingilizce/sozluk.js';
import { denetle, sayilar } from '../scripts/ingilizce-denetle.mjs';

const kok = new URL('../', import.meta.url), oku = y => readFileSync(new URL(y, kok), 'utf8'), unite = async id => (await import(`../data/ingilizce/uniteler/${id}.js`)).default;
const G = '2027-01-04', bitir = (d, id, g = G) => { for (const [a] of E.ADIMLAR) E.adimBitir(d, id, a, g, 1); return d; };

test('müfredat: altı seviye, her ünitede hedef, dil, kelime, ses ve dört beceri', () => {
  assert.deepEqual(SEVIYELER.map(s => s.ad), ['Pre-A1', 'A1', 'A2', 'B1', 'B2', 'C1']);
  for (const s of SEVIYELER) { assert.ok(s.ozet && s.turkce && s.son, s.ad); assert.deepEqual(Object.keys(s.hedef), ['okuma', 'dinleme', 'konusma', 'yazma']); assert.ok(UNITELER.filter(u => u.seviye === s.id).length >= 6, s.ad); }
  for (const u of UNITELER) for (const k of ['ad', 'hedef', 'dil', 'kelime', 'ses', 'oku', 'dinle', 'konus', 'yaz']) assert.ok(u[k], `${u.id} ${k}`);
  for (const m of MESLEKI) assert.ok(m.hedef && m.kaynak && SEVIYELER.some(s => s.id === m.seviye), m.id);
  const K = [...UNITELER, ...MESLEKI].map(u => u.id); assert.equal(new Set(K).size, K.length);
});

test('hazırlanmamış seviye hazır gösterilmez', () => {
  assert.equal(E.seviyeDurumu('pa1').durum, 'tamam'); assert.equal(E.seviyeDurumu('a1').durum, 'kismen'); for (const s of ['a2', 'b1', 'b2', 'c1']) assert.deepEqual([E.seviyeDurumu(s).durum, E.seviyeDurumu(s).hazir], ['yok', 0]);
  assert.match(oku('ingilizce/app.js'), /dersleri hazırlanıyor/);
});

test('içerik denetimi: soru, cevap, açıklama, sözlük, model yazı ve ses kaydı eksiksiz', async () => {
  const { H, U, ses } = await denetle(); assert.deepEqual(H, []); const t = sayilar(U, ses).tablo.Toplam;
  assert.ok(t.unite >= 14 && t.kelime >= 140 && t['okuma sorusu'] >= 70 && t['dinleme sorusu'] >= 150 && t['yazma alıştırması'] >= 80 && t['konuşma görevi'] >= 100, JSON.stringify(t));
});

test('doğru seçenek uzunluğundan belli olmaz; karıştırma sabittir', async () => {
  let uzun = 0, n = 0; const yer = [0, 0, 0];
  for (const id of HAZIR) { const u = await unite(id); for (const b of ['dil', 'oku', 'dinle']) for (const x of E.alistirmalar(u, b).filter(x => x.c?.length === 3)) { n++; if (x.c[0].length > Math.max(x.c[1].length, x.c[2].length) * 1.3) uzun++; const k = E.karistir(x.c, x.kimlik); assert.deepEqual(k, E.karistir(x.c, x.kimlik)); yer[k.indexOf(x.c[0])]++; } }
  assert.ok(uzun / n < .25, `${uzun}/${n}`); for (const y of yer) assert.ok(y / n > .23 && y / n < .44, yer.join());
});

test('cevap: büyük harf, noktalama, kısaltma ve rakam farkı yanlış saymaz; anlam farkı sayar', () => {
  const d = ['I’m from İzmir.']; for (const y of ['I am from Izmir', 'i’m from izmir.', "I'm from İzmir.", 'Im from Izmir']) assert.equal(E.cevapla(y, d).dogru, true, y);
  assert.equal(E.cevapla('I from Izmir', d).dogru, false); assert.equal(E.cevapla('', d).dogru, false);
  assert.equal(E.cevapla('See you on Monday at 9.', ['See you on Monday at nine.']).dogru, true);
  assert.equal(E.cevapla('She isnt an engineer', ['She is not an engineer.']).dogru, true); assert.equal(E.cevapla('She is an engineer.', ['She is not an engineer.']).dogru, false);
  assert.match(E.cevapla('what is your name', ['What is your name?']).not, /büyük harfle.*soru işareti/);
  assert.equal(E.cevapla('i speak turkish.', ['I speak Turkish.'], { harf: true }).dogru, false); assert.equal(E.cevapla('I speak Turkish.', ['I speak Turkish.'], { harf: true }).dogru, true);
  assert.notEqual(E.sade('£15'), E.sade('£50')); assert.equal(E.sade('It’s 9.30.'), 'it is 9.30');
});

test('kelimeyi Türkçeden yazarken yakın anlamlısı kabul edilir', async () => {
  const L = E.alistirmalar(await unite('pa1-2'), 'kelime').filter(x => x.tur === 'yaz'), x = L.find(y => y.d[0] === 'goodbye'); assert.equal(E.cevapla('bye', x.d).dogru, true); assert.equal(E.cevapla('hello', x.d).dogru, false);
  assert.deepEqual(E.kabulEdilen((await unite('a1-4')).kelimeler.find(k => k[0] === 'bill')), ['bill', 'check']);
});

test('dikte farkı eksik ve fazla sözcüğü ayırır', () => {
  assert.deepEqual(E.farkBul('My name is Tom.', 'my name Tom ok').map(x => x.d), ['ayni', 'ayni', 'eksik', 'ayni', 'fazla']);
  assert.ok(E.farkBul('Where are you from?', 'where are you from').every(x => x.d === 'ayni'));
});

test('aralıklı tekrar: doğru bilinen seyrekleşir, çok yanlış yapılan sık gelir', () => {
  let a = E.yeniKart(G), b = E.yeniKart(G), g = G; for (let i = 0; i < 4; i++) { a = E.kartIsle(a, true, g); g = a.son; } assert.equal(a.k, 4); assert.ok(g > '2027-01-15');
  for (let i = 0; i < 4; i++) b = E.kartIsle(b, false, G); assert.deepEqual([b.k, b.y, b.son], [0, 4, G]); let c = b; for (let i = 0; i < 4; i++) c = E.kartIsle(c, true, G);
  let t = E.yeniKart(G); for (let i = 0; i < 4; i++) t = E.kartIsle(t, true, G); assert.ok(c.son < t.son, 'yanlışı çok olan kart daha erken gelir');
  const d = E.bosDurum(); d.kart = { x: { k: 1, son: '2027-01-03', y: 0, n: 1 }, y: { k: 1, son: G, y: 3, n: 4 }, z: { k: 2, son: '2027-01-05', y: 0, n: 1 } }; assert.deepEqual(E.gelenKartlar(d, G), ['y', 'x']);
  assert.deepEqual([0, 1, 2, 3].map(k => E.kartTuru({ k })), ['tani', 'dinle', 'bosluk', 'yaz']); assert.equal(E.kartTuru({ k: 1 }, false), 'tani');
  assert.equal(E.bosluga('key', 'Here is your key.'), 'Here is your _____.'); assert.equal(E.bosluga('child', 'Two boys'), null);
});

test('seviye geçişi: dersler bitince seviye sonu, geçince A1; hazır ders bitince null', () => {
  const d = E.bosDurum(); d.seviye = 'pa1'; assert.equal(E.siradakiUnite(d), 'pa1-1'); for (let i = 1; i <= 6; i++) bitir(d, 'pa1-' + i); assert.equal(E.siradakiUnite(d), 'pa1-son'); assert.equal(E.gunlukPlan(d, 20, G)[0].yol, '#/son/pa1');
  d.son.pa1 = { g: G, gecti: false, oran: {} }; assert.equal(E.siradakiUnite(d), 'pa1-son'); d.son.pa1.gecti = true; assert.equal(E.siradakiUnite(d), 'a1-1');
  for (const id of HAZIR.filter(x => x.startsWith('a1-'))) bitir(d, id); assert.equal(E.siradakiUnite(d), null); assert.ok(E.gunlukPlan(d, 10, G).every(x => x.tur === 'mesleki'));
  const s = E.seviyeSonucu({ dil: .9, oku: .8, dinle: .69, yaz: 1 }, { konus: true, serbest: true }); assert.deepEqual([s.gecti, s.eksik], [false, ['dinle']]);
  assert.equal(E.seviyeSonucu({ dil: .9, oku: .8, dinle: .7, yaz: 1 }, { konus: false, serbest: true }).gecti, false); assert.equal(E.seviyeSonucu({ dil: .9, oku: .8, dinle: .7, yaz: 1 }, { konus: true, serbest: true }).gecti, true);
});

test('plan süreye sığar, tekrarı ve zayıf beceriyi öne alır', () => {
  const d = E.bosDurum(); d.seviye = 'a1'; for (const dk of [10, 20, 30]) { const P = E.gunlukPlan(d, dk, G), t = P.reduce((a, x) => a + x.dk, 0); assert.ok(t <= dk + 1 && t >= dk * .6, `${dk}: ${t}`); assert.equal(P[0].yol, '#/ders/a1-1/kelime'); }
  d.test = { g: G, baslangic: 'a1', beceri: { oku: 'b1', dinle: 'a2', konus: 'pa1', yaz: 'a1' } }; assert.equal(E.zayifBeceri(d), 'konus'); E.adimBitir(d, 'a1-1', 'kelime', G, 1); const P = E.gunlukPlan(d, 10, G); assert.match(P[0].yol, /telaffuz|konus/); assert.match(P[0].neden, /Konuşma ağırlıklı/);
  d.kart = Object.fromEntries(Array.from({ length: 12 }, (_, i) => ['a1-1/' + i, E.yeniKart(G)])); assert.equal(E.gunlukPlan(d, 10, G)[0].tur, 'kart');
  const e = E.bosDurum(); assert.equal(E.zayifBeceri(e), null); for (let i = 0; i < 6; i++) { E.sonucIsle(e, 'oku', 1, { gun: G }); E.sonucIsle(e, 'dinle', i % 2, { gun: G }); } assert.equal(E.zayifBeceri(e), 'dinle');
});

test('dört beceri ayrı izlenir; konuşma ölçüm değil öz değerlendirmedir', () => {
  const d = E.bosDurum(); for (let i = 0; i < 5; i++) E.sonucIsle(d, 'oku', 1, { gun: G }); const o = Object.fromEntries(E.beceriOzeti(d).map(x => [x.b, x])); assert.deepEqual([o.oku.oran, o.dinle.oran, o.konus.olcum, o.yaz.olcum], [1, null, 'oz', 'test']);
  const html = oku('ingilizce/index.html') + oku('ingilizce/app.js') + oku('ingilizce/dersler.js'); assert.match(html, /resmî sertifika/); assert.match(html, /Puan verilmez/); assert.doesNotMatch(html, /telaffuz puanın/i);
});

test('yanlış defteri: iki ayrı doğru cevapla çıkar', () => {
  const d = E.bosDurum(), k = { kimlik: 'pa1-1/dil/0', gun: G }; E.sonucIsle(d, 'dil', 0, { ...k, cevap: 'am' }); E.sonucIsle(d, 'dil', 0, k); assert.equal(d.yanlis[k.kimlik].n, 2); E.sonucIsle(d, 'dil', 1, k); assert.ok(d.yanlis[k.kimlik]); E.sonucIsle(d, 'dil', 1, k); assert.equal(d.yanlis[k.kimlik], undefined);
});
test('yanlış defterindeki her kimlik sorusunu bulur', async () => { for (const id of HAZIR) { const u = await unite(id); for (const b of ['dil', 'oku', 'dinle', 'duyduklarin', 'yaz', ...u.tip ? [] : ['kulak', 'kelime']]) for (const x of E.alistirmalar(u, b)) assert.deepEqual(E.alistirmaBul(u, x.kimlik), x); } });

test('seviye tespit: basamak 4/6 ile geçilir, beceriler ayrı çıkar', () => {
  const b = (seviye, oku, dinle, dil) => ({ seviye, oku, dinle, dil }); assert.equal(E.basamakGecti(b('a1', [1, 1], [1, 0], [1, 0])), true); assert.equal(E.basamakGecti(b('a1', [1, 1], [0, 0], [1, 0])), false);
  const r = E.yerlestir([b('pa1', [1, 1], [1, 1], [1, 1]), b('a1', [1, 1], [0, 0], [1, 0])], { konus: 'pa1', yaz: null }); assert.deepEqual(r, { baslangic: 'a1', hepsi: false, beceri: { oku: 'a1', dinle: 'pa1', konus: 'pa1', yaz: null } });
  assert.equal(E.yerlestir([b('pa1', [0, 0], [0, 0], [0, 0])]).baslangic, 'pa1'); assert.equal(E.yerlestir(SEVIYELER.map(s => b(s.id, [1, 1], [1, 1], [1, 1]))).hepsi, true);
});

test('hafta hedefi gün zinciri istemez', () => {
  const d = E.bosDurum(); assert.equal(E.haftaBasi('2027-01-10'), G); E.sureEkle(d, '2027-01-05', 30); E.sureEkle(d, '2027-01-09', 20.25); const h = E.haftaDurumu(d, '2027-01-10'); assert.deepEqual([h.toplam, h.hedef, h.calisilan, h.oran], [50, 50, 2, 1]); assert.equal(E.haftaDurumu(d, '2027-01-11').toplam, 0);
});

test('kayıt ve yedek: gidip gelir, bozuk dosya reddedilir, yabancı alan alınmaz', () => {
  const d = E.bosDurum(); d.seviye = 'a1'; bitir(d, 'pa1-1'); E.sonucIsle(d, 'oku', .5, { kimlik: 'pa1-1/oku/0', gun: G }); d.kart['pa1-1/name'] = E.yeniKart(G); d.ozel.garden = { t: 'bahçe', o: 'a garden' }; d.yazi['pa1-1'] = { g: G, ilk: 'a', son: 'b' }; d.oz.akici = [.6]; E.sureEkle(d, G, 5); d.son.pa1 = { g: G, gecti: true, oran: { dil: .9 } }; d.test = { g: G, baslangic: 'a1', beceri: { oku: 'a1', konus: null } };
  assert.deepEqual(E.yedekOku(E.yedekYaz(d, G)), d); const depo = new Map(), D = { getItem: k => depo.get(k) ?? null, setItem: (k, v) => depo.set(k, v) }; assert.equal(E.durumYaz(d, D), true); assert.deepEqual(E.durumOku(D), d);
  assert.throws(() => E.yedekOku('{bozuk'), /okunamadı/); assert.throws(() => E.yedekOku('{"tur":"baska"}'), /yedeği değil/); assert.equal(E.durumYaz(d, { setItem() { throw new Error(); } }), false); assert.deepEqual(E.durumOku({ getItem: () => 'x{' }), E.bosDurum());
  const k = E.durumTemizle({ s: 1, seviye: 'z9', hedef: { dk: 999, gun: -3 }, kart: { '__proto__x': { son: 'bugün' }, 'a/b': { k: 99, son: G, y: -1, n: 1 } }, ders: { yok: { dil: { g: G } }, 'pa1-1': { dil: { g: G, o: 7 }, hile: { g: G } } }, zararli: '<img>' });
  assert.deepEqual([k.seviye, k.hedef, k.kart, k.ders, k.zararli], [null, { dk: 10, gun: 5 }, { 'a/b': { k: 7, son: G, y: 0, n: 1 } }, { 'pa1-1': { dil: { g: G, o: 1 } } }, undefined]);
});

test('yazı denetimi bilinen hataları gösterir, doğru cümlede susar, puan vermez', () => {
  const bul = (m, k) => E.yaziDenetle(m).bulgu[k].join(' ');
  for (const [m, k, r] of [['I am work in Ankara.', 'dil', /I work/], ['Ali have a car and he have a house.', 'dil', /has/], ['She don’t like tea.', 'dil', /doesn’t/], ['I don’t never sleep.', 'dil', /Çift olumsuz/], ['He has ten years.', 'dil', /be/], ['She is teacher.', 'dil', /a teacher/], ['It is a umbrella.', 'dil', /an umbrella/], ['I have two bag.', 'dil', /two bags/], ['I need informations.', 'dil', /information/], ['I know English.', 'kelime', /speak/], ['I go to home.', 'kelime', /go home/], ['i am here.', 'yazim', /büyük/], ['See you on monday.', 'yazim', /monday/], ['My collegue is here.', 'yazim', /colleague/]]) assert.match(bul(m, k), r, m);
  for (const m of ['Does she have a car? She can go home. He is a teacher at a university.', 'I have two children. An hour is long. My son is ten years old.', 'Let it go. What does he want? They are here.']) { const b = E.yaziDenetle(m).bulgu; assert.deepEqual([b.dil, b.kelime, b.yazim], [[], [], []], m); }
  assert.ok(!('puan' in E.yaziDenetle('Hello.'))); assert.match(E.yaziDenetle('Hello.', { enaz: 10 }).bulgu.gorev[0], /en az 10/);
});

test('ses ölçümü süre ve duraklamayı bulur, sessiz kaydı ayırır', () => {
  const hz = 8000, x = new Float32Array(hz * 4); for (const [a, b] of [[.5, 1.5], [2.2, 3.2]]) for (let i = a * hz; i < b * hz; i++) x[i] = Math.sin(i / 5) * .4; const o = E.sesOlc(x, hz); assert.ok(Math.abs(o.konusma - 2.7) < .1); assert.equal(o.duraklama, 1); assert.equal(E.sesOlc(new Float32Array(hz), hz).sessiz, true);
});

const bekle = ms => new Promise(r => setTimeout(r, ms));
const sahteSes = () => ({ currentTime: 0, paused: true, ended: false, load() {}, pause() { this.paused = true; }, play() { this.paused = false; const t = setInterval(() => { if (this.paused) return clearInterval(t); this.currentTime += .05; }, 5); return Promise.resolve(); } });
test('kayıt yalnız kendi aralığını çalar; durdurulunca false döner; kayıt yoksa cihaz sesi, o da yoksa hata', async () => {
  const ses = sahteSes(), al = async y => y.endsWith('.json') ? { json: async () => ({ u: { iz: 'x', L: { 'gbk|Hello.': [2, .5] } } }) } : { blob: async () => 'b' }, c = new Calar({ ses, al, adres: b => 'blob:' + b });
  assert.equal(await c.hazirla('u'), true); assert.equal(await c.hazirla('yok'), false); assert.equal(c.kaynak('u', 'gbk', 'Hello.'), 'kayit'); assert.equal(await c.cal('u', 'gbk', 'Hello.'), true); assert.ok(ses.paused && ses.currentTime > 2.5 && ses.currentTime < 3.2, String(ses.currentTime));
  const p = c.cal('u', 'gbk', 'Hello.'); await bekle(15); c.dur(); assert.equal(await p, false); await assert.rejects(c.cal('u', 'gbk', 'Yok.'), /ses-yok/);
  const soylenen = [], synth = { getVoices: () => [{ name: 'Ava', lang: 'en-US', localService: true }], speak: u => { soylenen.push(u.metin); setTimeout(() => u.onend(), 1); }, cancel() {} }, y = new Calar({ ses, al, synth, Soz: class { constructor(m) { this.metin = m; } }, adres: () => '' }); assert.equal(await y.cal('u', 'gbk', 'Yok.'), true); assert.deepEqual(soylenen, ['Yok.']);
});
test('metni sunucuya gönderen ses ve tanıma kullanılmaz', async () => {
  const L = [{ name: 'Google UK', lang: 'en-GB', localService: false }, { name: 'Yelda', lang: 'tr-TR', localService: true }]; assert.equal(ingilizceSes(L), null); assert.equal(ingilizceSes([...L, { name: 'A', lang: 'en_US', localService: true }, { name: 'B', lang: 'en-GB', localService: true }]).name, 'B');
  const T = (d, yerel = true) => { class X { static available = async o => { assert.equal(o.processLocally, true); return d; }; } if (yerel) X.prototype.processLocally = false; return X; };
  assert.equal(await tanimaDurumu('en-US', T('available')), 'hazir'); assert.equal(await tanimaDurumu('en-US', T('downloadable')), 'indirilebilir'); assert.equal(await tanimaDurumu('en-US', T('unavailable')), 'yok'); assert.equal(await tanimaDurumu('en-US', T('available', false)), 'yok'); assert.equal(await tanimaDurumu('en-US', class {}), 'yok');
  let t; class S { constructor() { t = this; } start() { this.acik = this.processLocally; } stop() { this.onresult({ results: [Object.assign([{ transcript: 'hello there' }], { isFinal: true })] }); this.onend(); } } assert.equal(await tani(null, 'en-US', S).bitir(), 'hello there'); assert.equal(t.acik, true);
});
test('sayfa dışarı veri göndermez, tanımayı açılışta sorgulamaz, çevrimdışı listesi doğrudur', () => {
  const kod = ['ingilizce/app.js', 'ingilizce/dersler.js', 'ingilizce/bilesen.js', 'modules/ingilizce.js', 'modules/ingilizce-ses.js'].map(oku).join('\n'); assert.doesNotMatch(kod, /XMLHttpRequest|sendBeacon|WebSocket|method:\s*['"]POST|fetch\(['"`]https?:/); assert.doesNotMatch(kod, /\(\?<[=!]/, 'eski Safari geriye bakan deyimi açamaz');
  const app = oku('ingilizce/app.js'); assert.equal(app.match(/tanimaDurumu\(\)/g).length, 1, 'tanıma yalnız tanimaDene içinde sorgulanır');
  const sw = oku('ingilizce/sw.js'), ilk = sw.match(/const ILK = \[(.*?)\];/s)[1]; for (const [, y] of ilk.matchAll(/'(\.[^']+)'/g)) if (y !== './') assert.ok(existsSync(new URL('ingilizce/' + y, kok)), y); for (const [, y] of ilk.matchAll(/D \+ '([^']+)'/g)) assert.ok(existsSync(new URL('data/ingilizce/' + y, kok)), y);
  for (const f of readdirSync(new URL('ingilizce/', kok)).filter(x => /\.(js|css)$/.test(x) && x !== 'sw.js')) assert.ok(ilk.includes(`./${f}'`), f);
});
test('uydurma telefonlar kurgu için ayrılmış aralıkta; sözlük örnekleri dolu', async () => {
  for (const id of HAZIR) for (const [n] of JSON.stringify(await unite(id)).matchAll(/\b0\d{2,3}[ \d]{7,}\d/g)) assert.match(n.trim(), /^(0161 496 0\d{3}|0207 946 0\d{3})$/, `${id}: ${n}`);
  for (const [k, [a, o]] of Object.entries(SOZLUK)) assert.ok(a && o, k);
});
