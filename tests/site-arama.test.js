import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { ARAMA_DISI, HEDEFLER, SORU_SAYFALARI, EN_COK, ayniSoz, hizliAra, kodOku, siteAra, sorulariTopla, uzaklik } from '../modules/site-arama.js';
import { adaGoreAra, indeks } from '../modules/gtip-ad-arama.js';

const kok = new URL('../', import.meta.url), oku = yol => readFileSync(new URL(yol, kok), 'utf8'), json = yol => JSON.parse(oku(yol));
const sayfalar = readdirSync(kok, { withFileTypes: true }).filter(d => d.isDirectory() && existsSync(new URL(d.name + '/index.html', kok))).map(d => d.name + '/');
const yollar = HEDEFLER.map(h => h.yol), sayfasi = yol => yol.split(/[?#]/)[0], yeri = yol => yol.split('#')[1];
const htmller = new Map(['./', ...sayfalar].map(s => [s, oku(s + 'index.html')]));
const sorular = await sorulariTopla(s => import(`../data/${s}/sss.js`));
const cetvel = Array.from({ length: 10 }, (_, d) => json(`data/tgtc/${d}.json`)), adlar = indeks(cetvel.flat()), dizin = json('data/mevzuat/dizin.json');
const kaynak = { sorular: async () => sorular, mevzuat: async () => dizin, cetvel: async d => cetvel[d], esya: async q => adaGoreAra(adlar, q, 1) };

test('her sayfa aramada ya da bilerek dışarıda; yeni bölüm unutulursa burada durur', () => {
  for (const s of sayfalar) assert.ok(yollar.some(y => sayfasi(y) === s) || s in ARAMA_DISI, `${s} aramada yok: data/site-arama.js dosyasına satır ekle`);
  for (const s of Object.keys(ARAMA_DISI)) assert.ok(!yollar.some(y => sayfasi(y) === s), s);
});

test('her sekme ve sekme içindeki ayrı hesap formu aramada', () => {
  // Bölümün ilk sekmesi sayfanın kendi adresiyle, tek formlu sekmedeki form sekmenin adresiyle açılır.
  let toplam = 0;
  for (const [s, html] of htmller) {
    if (s in ARAMA_DISI) continue;
    const sekmeler = [...html.matchAll(/<button[^>]*role="tab"[^>]*id="t-([\w-]+)"|<button[^>]*id="t-([\w-]+)"[^>]*role="tab"/g)].map(m => m[1] ?? m[2]);
    sekmeler.forEach((t, i) => assert.ok(yollar.includes(`${s}#${t}`) || (i === 0 && yollar.includes(s)), `${s}#${t} sekmesi aramada yok: data/site-arama.js dosyasına satır ekle`));
    toplam += sekmeler.length; if (!sekmeler.length) continue;
    const paneller = html.split(/<(?:section|div)[^>]*role="tabpanel"/).slice(1).map(p => p.match(/^[^>]*id="([\w-]+)"/)?.[1] && [p.match(/^[^>]*id="([\w-]+)"/)[1], [...p.matchAll(/<form[^>]*id="([\w-]+)"/g)].map(m => m[1])]).filter(Boolean);
    for (const [panel, formlar] of paneller) if (formlar.length > 1) for (const f of formlar.slice(1)) assert.ok(yollar.includes(`${s}#${f}`), `${s}#${f} (${panel}) hesabı aramada yok: data/site-arama.js dosyasına satır ekle`);
  }
  assert.ok(toplam > 30, 'sekmeler okunamadı: ' + toplam);
});

test('her satır var olan bir yere gider', async () => {
  const kimlik = new Set(sorular.map(x => `${x.sayfa}/#sss-${x.id}`)), belgeler = oku('data/mense/belgeler.js'), onlemler = oku('sorf/app.js') + oku('modules/sorf.js');
  assert.equal(new Set(yollar).size, yollar.length, 'aynı adres iki kez yazılmış');
  for (const h of HEDEFLER) {
    const s = sayfasi(h.yol), y = yeri(h.yol), html = htmller.get(s);
    assert.ok(html, h.yol); assert.ok(h.ad && h.yer && h.sozler.length, h.yol);
    const onlem = h.yol.match(/[?]onlem=(\w+)/)?.[1]; if (onlem) assert.ok(onlemler.includes(`'${onlem}'`), h.yol);
    if (!y) continue;
    if (y.startsWith('sss-')) { assert.ok(kimlik.has(h.yol), h.yol); continue; }
    if (y.startsWith('belge-')) { assert.match(belgeler, new RegExp(`id: '${y.slice(6)}'`), h.yol); continue; }
    if (y.startsWith('rejim=')) { assert.match(y, /^rejim=\d$/); continue; }
    const app = existsSync(new URL(s + 'app.js', kok)) ? oku(s + 'app.js') : '';
    assert.ok(html.includes(`id="t-${y}"`) || html.includes(`id="${y}"`) || (['hesap/', 'oyunlar/'].includes(s) && app.includes(`'${y}'`)), h.yol + ' sayfada yok');
  }
  for (const [s] of SORU_SAYFALARI) assert.ok(sorular.some(x => x.sayfa === s && x.s), s);
  // Sorular adresten açılabilsin diye her sayfa soru kutusuna sss-<no> verir.
  for (const [s] of SORU_SAYFALARI) assert.match(oku(s + '/app.js'), /id="sss-\$\{s\.id\}"/, s);
});

// Kullanıcının yazacağı gibi yazılmış aramalar ve ilk sırada beklenen yer.
const DENEMELER = [
  ['tev', 'muayene-kontrol/#tev-form'], ['TEV hesapla', 'muayene-kontrol/#tev-form'], ['tev doğar mı', 'mense/#tev'], ['telafi edici vergi', 'muayene-kontrol/#tev-form'],
  ['kkdf', 'hesap/#kkdf'], ['ötv', 'hesap/'], ['KDV', 'hesap/'], ['vergi hesapla', 'hesap/'], ['sigara vergisi', 'hesap/#tutun'], ['sigaranın vergisi ne kadar', 'hesap/#tutun'], ['altın vergisi', 'hesap/#altin'],
  ['kemt', 'kemt/'], ['btb', 'gtip/#btb'], ['ncts', 'muayene-rehber/?mod=transit'], ['transit', 'muayene-rehber/?mod=transit'], ['atr', 'mense/#belge-atr'], ['A.TR', 'mense/#belge-atr'], ['eur1', 'mense/#belge-eur1'],
  ['cif', 'kiymet/#hesapla'], ['damping', 'sorf/?onlem=damping'], ['gözetim', 'sorf/?onlem=gozetim'], ['kota', 'sorf/?onlem=kota'], ['ce belgesi', 'sorf/?onlem=denetim'],
  ['telefon getirmek', 'yolcu/#sss-b1'], ['yurt dışından telefon getireceğim', 'yolcu/#sss-b1'], ['kaç sigara getirebilirim', 'yolcu/#sss-d1'], ['kedi getirmek', 'yolcu/#sss-h8'], ['235/3', 'yolcu/#g2353'],
  ['temu', 'kargo/'], ['kargom gümrüğe takıldı', 'kargo/'], ['kargo vergisi', 'kargo/#vergi'], ['mikro ihracat', 'kargo/#ihracat'],
  ['almanyadan araba getirmek', 'tasit/#kim'], ['araç süresi doldu', 'tasit/#neyap'], ['ihracat nasıl yapılır', 'muayene-rehber/?mod=ihracat'], ['dahilde işleme', 'muayene-rehber/?mod=ihracat'], ['ata karnesi', 'muayene-rehber/?mod=ihracat'],
  ['menşe şahadetnamesi', 'mense/#belge-sahadet'], ['serbest ticaret anlaşması', 'mense/#anlasmalar'], ['noksan kıymet cezası', 'kiymet/#ceza-form'], ['müşavirlik sınavı', 'akademi/'],
  ['2019 tarife', 'tarife-yil/'], ['yıllara göre tarife', 'tarife-yil/'], ['petrol muafiyeti', 'kart/?q=PETR1%20PETR2'], ['ikinci el makine', 'kart/?q=ikinci%20el%20makine'], ['itiraz', 'hukuki-guvence/'],
  // Ana sayfadan kalkan “Ne yapmak istiyorsun?” satırları
  ['Yurt dışından sipariş verdim', 'kargo/'], ['Yolculuktan eşya getiriyorum', 'yolcu/'], ['Yabancı plakalı araçla geliyorum', 'tasit/#kim'], ['Eşya ithal edeceğim', 'kart/'], ['Eşya ihraç edeceğim', 'muayene-rehber/?mod=ihracat'], ['Vergi hesaplayacağım', 'hesap/'], ['GTİP’imden emin değilim', 'avci/'], ['Muayene yapıyorum', './#muayene'], ['muayene', './#muayene'],
  // Yazım yanlışı ve Türkçe harfsiz yazım
  ['telefn getirmek', 'yolcu/#sss-b1'], ['sigra vergisi', 'hesap/#tutun'], ['trnasit', 'muayene-rehber/?mod=transit'], ['gozetim', 'sorf/?onlem=gozetim'], ['mense sahadetnamesi', 'mense/#belge-sahadet'], ['GÜMRÜK TARİFE CETVELİ', 'kart/'],
  // Kod, eşya adı, mevzuat
  ['8517.13', 'kart/?q=8517.13'], ['851713', 'kart/?q=8517.13'], ['8516.32.00.00.11', 'kart/?gtip=851632000011'], ['kahve makinesi', 'kart/?q=kahve%20makinesi'], ['laptop', 'kart/?q=laptop'], ['koltuk', 'kart/?q=koltuk'], ['0901', 'kart/?q=0901'],
  ['5607', 'mevzuat/#belge=1.5.5607'], ['4458 sayılı kanun', 'mevzuat/#belge=1.5.4458'], ['2009/15481', /^mevzuat\/#belge=/], ['gümrük yönetmeliği', /^mevzuat\/#belge=/], ['damping tebliği', /^mevzuat\/\?q=/],
  // Listeye bakmadan yazılıp denenen ikinci grup
  ['yurtdışından bilgisayar getirmek', 'yolcu/'], ['gümrük vergisi nasıl hesaplanır', 'hesap/'], ['navlun hesaplama', 'kiymet/#navlun-form'], ['sta ülkeleri', 'mense/#anlasmalar'], ['eur med', 'mense/#belge-eurmed'], ['amortisman', 'kiymet/#amortisman-form'],
  ['ithalat için hangi belgeler gerekli', 'kart/'], ['tareks', 'sorf/?onlem=denetim'], ['trt bandrolü', 'sorf/?onlem=trt'], ['dir belgesi', 'muayene-rehber/?mod=ihracat'], ['geçici ithalat', 'muayene-rehber/?mod=ihracat'], ['antrepo beyannamesi', 'muayene-rehber/?mod=ihracat'],
  ['kargo iade', 'kargo/'], ['yabancı plaka süre uzatma', 'tasit/#neyap'], ['arabamı satmak istiyorum', 'tasit/'], ['rakı vergisi', 'hesap/#alkol'], ['ilaç getirmek', 'yolcu/#sss-g1'], ['gümrük müşaviri olmak istiyorum', 'akademi/'], ['excel', 'vergi/'],
  ['mühür kopuk', 'muayene-rehber/?mod=transit#islem'], ['varış ihbarı', 'muayene-rehber/?mod=transit'], ['düşük fatura', 'kiymet/#kontrol'], ['ayakkabı', 'kart/?q=ayakkab%C4%B1'], ['çelik boru', 'kart/?q=%C3%A7elik%20boru'], ['bkk 2020/3350', 'mevzuat/#belge=20.5.3350'], ['ithalat rejimi kararı', 'mevzuat/#belge=20.5.3350'], ['3065', 'mevzuat/#belge=1.5.3065'], ['kullanılmış torna', 'kart/?q=ikinci%20el%20makine'],
];
test(`gerçek aramalar ilk sırada doğru yere gider (${DENEMELER.length} arama)`, async () => {
  const yanlis = [];
  for (const [q, yol] of DENEMELER) {
    const r = await siteAra(q, kaynak), ilk = r.sonuc[0]?.yol ?? '-';
    if (!(yol instanceof RegExp ? yol.test(ilk) : ilk === yol)) yanlis.push(`${q}: ${ilk} (beklenen ${yol})`);
    assert.equal(r.bulundu, true, q); assert.ok(r.sonuc.length <= EN_COK, q);
    // Bağlantı beklemeden gösterilen liste kesinse sonradan sırası değişmez: Enter hemen açar.
    const h = hizliAra(q); if (h.kesin) assert.equal(h.sonuc[0].yol, ilk, q);
  }
  assert.deepEqual(yanlis, []);
});

test('“tev” önce hesap formunu, sonra “TEV doğar mı?” sekmesini gösterir', async () => {
  assert.deepEqual((await siteAra('tev', kaynak)).sonuc.slice(0, 2).map(x => x.yol), ['muayene-kontrol/#tev-form', 'mense/#tev']);
});

test('karşılığı olmayan yazıda sonuç uydurulmaz; eşya araması ve yakın bölümler kalır', async () => {
  for (const q of ['asdfgh', 'zxqwv plorkt', '999999']) {
    const r = await siteAra(q, kaynak);
    assert.equal(r.bulundu, false, q); assert.match(r.sonuc[0].yol, /^kart\/\?q=/, q);
  }
  assert.deepEqual((await siteAra('t', kaynak)).sonuc, []);
});

test('bir kaynak yüklenemezse arama bölüm listesiyle sürer', async () => {
  const bozuk = Object.fromEntries(Object.keys(kaynak).map(k => [k, async () => { throw new Error('ağ yok'); }]));
  assert.equal((await siteAra('tev', bozuk)).sonuc[0].yol, 'muayene-kontrol/#tev-form');
  assert.match((await siteAra('8517.13', bozuk)).sonuc[0].yol, /^kart\/\?q=8517/);
});

test('söz eşleme: ek, yumuşama ve tek harf yanlışı aynı söz sayılır, benzeyen başka söz sayılmaz', () => {
  for (const [a, b] of [['sigaranin', 'sigara'], ['belgesi', 'belge'], ['belgeyi', 'belgesi'], ['kitabi', 'kitap'], ['telefn', 'telefon'], ['atr', 'a.tr']]) assert.ok(ayniSoz(a, b) >= .75, `${a} ${b}`);
  for (const [a, b] of [['antrepo', 'a.tr'], ['koltuk', 'koli'], ['gemi', 'getirmek'], ['tev', 'tir'], ['8517', '8518']]) assert.ok(ayniSoz(a, b) < .75, `${a} ${b}`);
  assert.equal(uzaklik('trnasit', 'transit'), 1);
  assert.equal(kodOku('8517.13'), '851713'); assert.equal(kodOku('235/3'), ''); assert.equal(kodOku('123'), '');
});

test('arama sayfa açılışında inmez ve kendi başına ağa çıkmaz', () => {
  const panel = oku('panel.js');
  assert.doesNotMatch(panel, /^import .*site-arama/m); assert.match(panel, /import\('\.\/modules\/site-arama-ekran\.js'\)/);
  for (const [s, html] of htmller) if (s !== 'hukuki-guvence/') assert.match(html, /panel\.js/, s);
  const ana = oku('index.html');
  assert.ok(ana.indexOf('class="site-arama"') < ana.indexOf('<h1'), 'arama ana sayfanın en üstünde');
  assert.match(ana, /<form class="site-arama" role="search" action="\.\/kart\/" method="get">/);   // betik çalışmazsa Araştırma’da arar
});
