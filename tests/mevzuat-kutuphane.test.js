import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { RESMI_ALANLAR } from '../data/mevzuat.js';
import { TURLER, TUR_SIRASI, bolumler, enIyiMadde, isBasligi, kutuphane, resmiAdres, sade, vurgula } from '../modules/mevzuat-kutuphane.js';

const kok = new URL('../data/mevzuat/', import.meta.url);
const oku = y => JSON.parse(readFileSync(new URL(y, kok), 'utf8'));
const dizin = oku('dizin.json'), iliski = oku('iliski.json');
const K = kutuphane(dizin, iliski);
const kimlikler = g => g?.liste.map(x => x.belge.i) ?? [];
const grup = (id, yon, tur, m = null) => K.gruplar(id, m).find(g => g.yon === yon && g.tur === tur);

test('dizin: kimlikler tek, tür ve konu tanımlı, tarihler geçerli, adresler resmî', () => {
  assert.equal(new Set(dizin.belgeler.map(b => b.i)).size, dizin.belgeler.length);
  for (const b of dizin.belgeler) {
    assert.ok(TURLER[b.t], b.i); assert.ok(dizin.konular[b.k], b.i); assert.ok(b.a.length > 1, b.i);
    if (b.g) assert.ok(new Date(b.g + 'T00:00:00Z').toISOString().startsWith(b.g), b.i);
    const u = new URL(resmiAdres(b));
    assert.ok(u.protocol === 'https:' && [...RESMI_ALANLAR, 'risk.ticaret.gov.tr', 'ggm.ticaret.gov.tr'].includes(u.hostname), b.i + ' ' + u.hostname);
  }
  for (const t of TUR_SIRASI) assert.ok(dizin.belgeler.some(b => TURLER[b.t].ad === t), t + ' boş');
});

test('metni olduğu yazılan her belgenin dosyası var; fazladan dosya yok', () => {
  const metinli = dizin.belgeler.filter(b => b.x).map(b => b.i + '.json').sort();
  assert.deepEqual(readdirSync(new URL('metin/', kok)).sort(), metinli);
  for (const p of dizin.ara) assert.ok(existsSync(new URL(`ara/${p}.json`, kok)), p);
});

test('ilişkiler: uçlar dizinde, tür bilinen, belge kendine bağlanmaz', () => {
  for (const [a, tur, , h] of iliski) {
    assert.ok(dizin.belgeler[a] && dizin.belgeler[h] && a !== h); assert.ok('dgkao'.includes(tur));
  }
});

test('dayanak: Gümrük Yönetmeliği Gümrük Kanununa dayanır, taşıt tebliğinin üstünde ikisi de görünür', () => {
  assert.ok(kimlikler(grup('7.5.13472', 'cikan', 'd')).includes('1.5.4458'));
  assert.ok(kimlikler(grup('1.5.4458', 'giren', 'd')).includes('7.5.13472'));
  const tasit = dizin.belgeler.find(b => /^Geçici İthal Edilen Kara Taşıtlarına İlişkin Gümrük Genel Tebliği/.test(b.a));
  assert.ok(K.zincir(tasit.i).flat().some(b => b.i === '1.5.4458'));
});

test('genelge listesindeki kaldırma ve değişiklik notları bağa dönüşür', () => {
  assert.deepEqual(kimlikler(grup('gnl-2010-40', 'giren', 'k')), ['gnl-2011-48']);
  assert.equal(K.belge('gnl-2010-40').y, 1);
  assert.ok(kimlikler(grup('gnl-2022-9', 'giren', 'g')).includes('gnl-2025-14'));
  assert.equal(K.belge('gnl-2022-9').y, undefined, 'değişen genelge kaldırılmış sayılmaz');
});

test('Başbakanlık genelgesi aynı numaralı Bakanlık genelgesiyle karıştırılmaz', () => {
  assert.ok((grup('gnl-2012-6', 'giren', 'a')?.liste.length ?? 0) < 5);
});

test('madde düzeyi: Gümrük Kanunu m.235’i anan belgeler ayrı listelenir', () => {
  const g = K.gruplar('1.5.4458', '235');
  assert.ok(g.some(x => x.yon === 'giren' && x.liste.length > 3));
  assert.ok(K.maddeSayilari('1.5.4458').get('235') > 5);
  const m = oku('metin/1.5.4458.json').find(x => x.n === '235');
  assert.match(m.t, /gümrüklenmiş değer/);
});

test('arama: ad, Türkçe harfsiz yazım, madde isteği ve metin içi', () => {
  assert.equal(K.bul('gumruk kanunu')[0].belge.i, '1.5.4458');
  assert.deepEqual([K.maddeIstegi('gk 235').belge.i, K.maddeIstegi('gk 235').madde], ['1.5.4458', '235']);
  assert.equal(K.maddeIstegi('gümrük yönetmeliği m. 181').belge.i, '7.5.13472');
  assert.equal(K.maddeIstegi('antrepo teminat'), null);
  assert.equal(K.maddeIstegi('2012/4'), null);
  const q = 'yetkilendirilmiş gümrük müşaviri tespit raporu';
  const ara = Object.fromEntries(K.parcalar(q).map(p => [p, oku(`ara/${p}.json`)]));
  const hit = K.bul(q, { ara });
  assert.ok(hit.length > 5 && hit.some(h => h.metinde));
  assert.ok(K.bul('', { tur: 'Tasarruflu yazı' }).every(h => h.belge.t === 'yazi'));
});

test('alıntı ve vurgulama asıl harfleri korur', () => {
  const e = enIyiMadde([{ n: '1', t: 'Amaç' }, { n: '2', b: 'Teminat', t: 'İTHALAT vergileri için teminat aranır.' }], ['teminat', 'ithalat']);
  assert.equal(e.n, '2');
  assert.deepEqual(vurgula('İthalatta GÜMRÜK', ['ithalat']), [{ t: 'İthalatta', v: true }, { t: ' GÜMRÜK', v: false }]);
  assert.equal(sade('ĞÜŞİÖÇı'), 'gusioci');
});

test('Rejimler: sekiz rejim ve iki diğer işlem; Kanun hepsinde, süzgeç yalnız o rejimi verir', () => {
  assert.equal(dizin.rejimler.filter(r => !r.diger).length, 8); assert.equal(dizin.rejimler.length, 10);
  assert.deepEqual(K.belge('1.5.4458').r, [...dizin.rejimler.keys()]);
  dizin.rejimler.forEach((r, n) => { const l = K.bul('', { rejim: n }); assert.ok(l.length > 5, r.ad); assert.ok(l.every(x => x.belge.r.includes(n))); });
  assert.ok(K.bul('dahilde işleme', { rejim: 3 }).some(x => x.belge.a.startsWith('Dahilde İşleme Rejimi Tebliği')));
});
test('Yürürlük: her belgenin durumu ve dayanağı var; kaldıran belgesi olan yürürlükte sayılmaz', () => {
  for (const b of dizin.belgeler) assert.ok(K.durum(b)?.ad && K.durum(b).dayanak, b.i);
  assert.equal(K.durum(K.belge('1.5.4458')).ad, 'Yürürlükte');
  assert.equal(K.durum(K.belge('9.5.14605')).kod, 'kalkti');
  assert.ok(K.bul('', { yururlukte: true }).every(x => K.durum(x.belge).grup === 'var'));
  for (const b of dizin.belgeler) if (b.y) assert.equal(K.durum(b).grup, 'yok', b.i);
});
test('metnindeki hükümle kaldırılan genelgeler yürürlükten kalkmış görünür', () => {
  for (const i of ['gnl-2001-33', 'gnl-2004-8']) {
    assert.ok(kimlikler(grup(i, 'giren', 'k')).includes('gnl-2025-6'), i);
    assert.equal(K.durum(K.belge(i)).kod, 'kalkti', i);
  }
  assert.notEqual(K.durum(K.belge('gnl-2025-6')).kod, 'kalkti');
  assert.equal(K.durum(K.belge('gnl-2021-18')).kod, 'degisiklik');
});
test('“Hizmete özel” ibareli genelgenin metni sitede tutulmaz; künyesi ve resmî bağlantısı durur', () => {
  const o = dizin.belgeler.filter(b => b.o);
  assert.ok(o.length >= 13 && o.some(b => b.i === 'gnl-2021-21'));
  for (const b of o) { assert.equal(b.x, undefined, b.i); assert.match(resmiAdres(b), /ticaret\.gov\.tr/); }
  for (const b of dizin.belgeler.filter(b => b.x && b.t === 'genelge')) assert.ok(!oku(`metin/${b.i}.json`).some(x => /^\s*HİZMETE\s+ÖZEL/m.test(x.t ?? '')), b.i);
});

// --- madde araması ---
const maddeVeri = oku('madde.json');
K.maddeleriKoy(maddeVeri);
const maddeAra = q => K.maddeBul(q, { ara: Object.fromEntries(K.maddeParcalari(q).map(p => [p, oku(`ara-madde/${p}.json`)])) });
const istek = q => K.maddeIstekleri(q).map(x => `${x.belge.i} ${x.madde}`);

test('madde dizini: her madde kendi belgesinin metninde var, bölüm dosyaları eksiksiz', () => {
  for (const [i, liste] of maddeVeri.belgeler) {
    const b = dizin.belgeler[i];
    assert.deepEqual(oku(`metin/${b.i}.json`).filter(x => x.n).map(x => x.n), liste.map(x => x[0]), b.a);
    assert.notEqual(K.durum(b).grup, 'yok', b.a);
  }
  assert.deepEqual(readdirSync(new URL('ara-madde/', kok)).sort(), maddeVeri.ara.map(p => p + '.json').sort());
});

test('madde isteği: memurun yazabileceği biçimler maddeyi bulur', () => {
  for (const q of ['gk 235', 'gk235', 'GK m.235/1-c', 'gümrük kanunu 235/1', '4458 235', '4458 sayılı kanun 235. madde', 'gümrük kanununun 235 inci maddesi']) assert.deepEqual(istek(q), ['1.5.4458 235'], q);
  assert.deepEqual(istek('madde 235'), ['1.5.4458 235', '7.5.13472 235']);
  assert.deepEqual(istek('kaçakçılık kanunu 3'), ['1.5.5607 3']);
  assert.deepEqual(istek('gk 218/a'), ['1.5.4458 218/A']);
  assert.deepEqual(istek('gk geçici 6'), ['1.5.4458 Geçici 6']);
  assert.deepEqual(istek('2009/15481 59'), ['20.5.200915481 59']);
  for (const q of ['235', '2014/2', '2009/15481', '3350', 'antrepo teminat', '4458 sayılı kanun']) assert.deepEqual(istek(q), [], q);
});

test('konu araması ilgili maddeyi üstte verir', () => {
  const ust = (q, n = 5) => maddeAra(q).slice(0, n).map(x => `${x.belge.i} ${x.madde}`);
  for (const [q, m] of [['yolcu muafiyeti', '20.5.200915481 59'], ['hediye muafiyeti', '20.5.200915481 61'], ['numune alma', '7.5.13472 198'], ['royalti', '7.5.13472 56'], ['geri gelen eşya', '1.5.4458 168'],
    ['beyannamenin düzeltilmesi', '7.5.13472 193'], ['itiraz', '1.5.4458 242'], ['btb', '7.5.13472 28'], ['yys', '1.5.4458 5']]) assert.ok(ust(q).includes(m), `${q}: ${ust(q)}`);
  assert.deepEqual(maddeAra('gümrük kanunu'), [], 'belge adı yazıldıysa madde listesi çıkmaz');
});

test('belge araması: “A.TR” harf olarak değil ad olarak aranır; metin eşleşmesi çok anılana göre dizilmez', () => {
  const ara = Object.fromEntries(dizin.ara.map(p => [p, oku(`ara/${p}.json`)]));
  assert.ok(K.bul('A.TR', { ara }).every(x => /A\.\s?TR/i.test(x.belge.a) || /a tr/.test(sade(x.belge.a))));
  const ilk = K.bul('yolcu muafiyeti', { ara, maddeler: maddeAra('yolcu muafiyeti') }).slice(0, 3).map(x => x.belge.i);
  assert.ok(ilk.includes('20.5.200915481'), String(ilk));
});

test('değişiklik belgesi kendinden yeni belgeye bağlanmaz; eski yılın tarife cetveli yürürlükte görünmez', () => {
  for (const [a, t, , h] of iliski) if (t === 'g' && dizin.belgeler[a].g && dizin.belgeler[h].g) assert.ok(dizin.belgeler[a].g >= dizin.belgeler[h].g, `${dizin.belgeler[a].a} → ${dizin.belgeler[h].a}`);
  const cetvel = dizin.belgeler.filter(b => b.a === 'İstatistik Pozisyonlarına Bölünmüş Türk Gümrük Tarife Cetveli').sort((x, y) => y.g.localeCompare(x.g));
  assert.ok(cetvel.length > 1);
  assert.deepEqual(cetvel.filter(b => K.durum(b).grup === 'var').map(b => b.i), [cetvel[0].i]);
});

test('muayenede başvurulan temel kanunlar metniyle var; son maddeye dipnot karışmaz', () => {
  for (const i of ['1.5.5237', '1.5.5271', '1.5.6102', '1.5.2863', '1.5.2918', '1.5.5549', '1.3.4250', '1.5.3093', '20.5.8914391']) assert.ok(K.belge(i)?.x, i);
  const gk = oku('metin/1.5.4458.json');
  assert.equal(gk.filter(x => x.n === 'Geçici 1').length, 1);
  assert.ok(gk.find(x => x.n === '248').t.length < 200);
  assert.equal(gk.at(-1).b, 'Dipnotlar');
});

test('alıntı, aranan sözcüklerin bir arada geçtiği yerden alınır', () => {
  const t = 'Yolcu tanımı. ' + 'x '.repeat(300) + 'Yolcu beraberindeki eşya için muafiyet uygulanır.';
  assert.match(enIyiMadde([{ n: '1', b: 'Yolcu', t }], ['yolcu', 'muafiye']).parca, /muafiyet uygulanır/);
});

test('arama kökü: “varlığı” yazınca “varlıklar” da bulunur', () => {
  assert.deepEqual(K.kokler('kültür varlığı'), ['kultur', 'varli']);
  assert.ok(maddeAra('kültür varlığı').some(x => x.belge.i === '1.5.2863' && x.madde === '32'));
});

test('bölüm başlıkları önceki maddenin metninden ayrılır, hiçbir satır kaybolmaz', () => {
  const m = [{ n: '1', t: 'Hüküm.\nİKİNCİ BÖLÜM' }, { n: '2', b: 'Eşyanın Menşei', t: 'Hüküm.\nÜÇÜNCÜ KISIM\nCezalar\nBİRİNCİ BÖLÜM\nGenel' }, { n: '3', b: 'Amaç', t: 'Son.' }];
  const { metin, baslik } = bolumler(m);
  assert.deepEqual(metin, ['Hüküm.', 'Hüküm.', 'Son.']);
  assert.deepEqual(baslik.map(b => [b.sira, b.devir, b.parca.map(p => p.kat + ':' + p.ad)]), [[1, true, ['İKİNCİ BÖLÜM:Eşyanın Menşei']], [2, false, ['ÜÇÜNCÜ KISIM:Cezalar', 'BİRİNCİ BÖLÜM:Genel']]]);
  for (const i of ['1.5.4458', '7.5.13472', '1.5.6102']) {
    const M = oku(`metin/${i}.json`), B = bolumler(M), once = new Map(B.baslik.map(b => [b.sira, b]));
    M.forEach((x, n) => {
      const b = once.get(n + 1), ek = b ? b.satirlar.slice(0, b.devir ? -1 : undefined) : [];
      assert.deepEqual([...B.metin[n].split('\n'), ...ek].filter(Boolean), (x.t ?? '').split('\n').filter(Boolean), `${i} ${x.n}`);
    });
    assert.ok(B.baslik.length > 10, i);
  }
});

test('tasarruflu yazılar: duyurularda yayımlananlar listede, son günü geçen “Dönemi geçmiş”', () => {
  const { yazilar } = JSON.parse(readFileSync(new URL('../scripts/veri/mevzuat/ggm-yazilar.json', import.meta.url), 'utf8'));
  for (const y of yazilar) {
    const no = y.sayi.split('-').at(-1), b = dizin.belgeler.find(x => x.i === 'yazi-' + no);
    assert.ok(b?.x, no); assert.equal(b.g, y.tarih);
    assert.ok(oku(`metin/${b.i}.json`)[0].t.includes(y.metinde ?? y.sayi), no);
    const kod = dizin.yururluk[b.v].kod;
    assert.equal(kod === 'donem', Boolean(y.bitis) && y.bitis < dizin.kontrol, no);
    if (y.durum) assert.equal(kod, y.durum, no);
  }
});

test('iş başlıkları: anahtarlar tanımlı, belgeler dizinde, bilinen belgeler yerinde', () => {
  const veri = oku('is.json'), I = isBasligi(veri), var_ = new Set(dizin.belgeler.map(b => b.i));
  const yollar = new Set(veri.basliklar.flatMap(b => b.alt.map(a => b.k + '/' + a.k)));
  for (const [i, s] of Object.entries(veri.belgeler)) { assert.ok(var_.has(i), i); assert.ok(s.length, i); for (const k of s) assert.ok(k === '*' || yollar.has(k), i + ' ' + k); }
  for (const y of yollar) assert.ok(Object.values(veri.belgeler).some(s => s.includes(y)), y + ' boş');
  assert.ok(dizin.belgeler.filter(b => I.uyar(b.i, 'yok')).length < dizin.belgeler.length * .03, 'sınıflanmayan belge çok');
  for (const [i, y] of [['soz-tir', 'esyam/transit'], ['1.5.5607', 'ceza/kacak'], ['1.5.3065', 'vergi/kdv'], ['1.5.4760', 'vergi/otv'], ['20.5.200915481', 'vergi/muafiyet']]) assert.ok(I.uyar(i, y), i + ' ' + y);
  for (const b of veri.basliklar) assert.ok(I.uyar('1.5.4458', b.k), b.k);   // Gümrük Kanunu her başlıkta
  assert.equal(I.uyar('1.5.3065', 'yolcu'), false);
  assert.equal(I.bul('olmayan'), null); assert.equal(I.bul('ithalat/olmayan'), null);
  const L = K.bul('', { uygun: id => I.uyar(id, 'ceza') }), ilk = L.findIndex(x => K.durum(x.belge)?.grup !== 'var');
  assert.ok(ilk > 0 && L.slice(ilk).every(x => K.durum(x.belge)?.grup !== 'var'), 'yürürlükteki belgeler üstte');
});
