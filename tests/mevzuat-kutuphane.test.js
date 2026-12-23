import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { RESMI_ALANLAR } from '../data/mevzuat.js';
import { TURLER, TUR_SIRASI, enIyiMadde, kutuphane, resmiAdres, sade, vurgula } from '../modules/mevzuat-kutuphane.js';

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
    assert.ok(u.protocol === 'https:' && [...RESMI_ALANLAR, 'risk.ticaret.gov.tr'].includes(u.hostname), b.i + ' ' + u.hostname);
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
