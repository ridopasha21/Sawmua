// Transit bölümündeki her madde, fıkra ve bent atfı depodaki resmî metinde aranır; süreler ve katlar metinle karşılaştırılır.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { BELGE } from '../data/muayene-rehber/transit-kaynak.js';
import { TRANSIT } from '../data/muayene-rehber/transit.js';
import { TRANSIT_DEGISIKLIK } from '../data/muayene-rehber/transit-degisiklik.js';
import { ADIM_BASLIKLARI, ADIM_DAYANAKLARI } from '../data/muayene-rehber/adimlar.js';
import { BELGELER, atifParcala } from '../modules/muayene-atif.js';
import { fikralar, bentMetni } from '../modules/madde-metni.js';
import { evalRehber, REHBER_GUNU } from '../modules/muayene-rehber.js';
import { gecikmeBasamagi } from '../modules/muayene-rehber-transit.js';

const kok = new URL('../', import.meta.url);
const oku = yol => readFileSync(new URL(yol, kok), 'utf8');
const metinler = {};
const liste = dosya => (metinler[dosya] ??= (j => Array.isArray(j) ? j : j.maddeler)(JSON.parse(oku(`data/mevzuat/metin/${dosya}.json`))));
const madde = (dosya, no) => liste(dosya).filter(x => x.n === no).map(x => (x.b ?? '') + '\n' + x.t).join('\n').replace(/\[\d+\]/g, '');
const parca = (dosya, no, fikra, harf) => {
  const m = madde(dosya, no); if (!m || !fikra) return m;
  const l = fikralar(m), f = l.find(x => x.no === Number(fikra))?.metin ?? (Number(fikra) === 1 ? m : undefined);
  return f && harf ? bentMetni(f, harf) : f;
};
const yer = /m\.(\d+(?:\/A)?)(?:\/(\d+))?(?:-([a-zçğıöşü]))?/u;

test('Transit: veri dosyalarındaki bütün kısa atıflar resmî metinde bulunur', () => {
  const dosyalar = readdirSync(new URL('data/muayene-rehber/', kok)).filter(x => /^transit.*\.js$/.test(x)).map(x => 'data/muayene-rehber/' + x);
  const refler = new Set([...dosyalar, 'modules/muayene-rehber-transit.js'].flatMap(f => oku(f).match(/(?<=')(?:gk|gy|t4|tirt|t14|kmk):m\.[^']+(?=')/gu) ?? []));
  assert.ok(refler.size > 90, String(refler.size));
  const yok = [...refler].filter(r => { const [did, y] = r.split(':'), [, no, f, b] = yer.exec(y); return !parca(BELGE[did].dosya, no, f, b); });
  assert.deepEqual(yok, []);
});

test('Transit: metin içinde yazılan atıflar tıklanır ve resmî metinde bulunur', () => {
  const metin = []; const topla = x => { if (typeof x === 'string') metin.push(x); else if (x && typeof x === 'object') Object.values(x).forEach(topla); };
  topla([TRANSIT.lessons, TRANSIT.faq, TRANSIT.cases, TRANSIT.sorular, TRANSIT.olaylar, TRANSIT.sureler, TRANSIT.karsilastirma,
    TRANSIT.lessons.map(l => ADIM_DAYANAKLARI[l.id] ?? {})]);
  const refler = new Set(metin.flatMap(t => atifParcala(t)).filter(p => p.ref).map(p => p.ref));
  assert.ok(refler.size > 90, String(refler.size));
  const yok = [...refler].filter(r => { const [b, y] = r.split(':'), m = yer.exec(y); return !parca(BELGELER[b].dosya, m[1], m[2], m[3]); });
  assert.deepEqual(yok, []);
});

test('Transit: süreler, katlar ve kodlar resmî metinle aynı', () => {
  const var_ = (did, y, desen) => { const [, no, f, b] = yer.exec('m.' + y); const m = parca(BELGE[did].dosya, no, f, b); assert.match(typeof m === 'string' ? m : `${m?.giris} ${m?.metin}`, desen, `${did} m.${y}`); };
  var_('gk', '241/3-e', /yirmidört saate kadar/); var_('gk', '241/3', /iki katı/);
  var_('gk', '241/4-d', /kırksekiz saate kadar/); var_('gk', '241/4', /dört katı/);
  var_('gk', '241/5-a', /yetmişiki saate kadar/); var_('gk', '241/5', /altı katı/);
  var_('gk', '241/6-c', /yetmişiki saatten daha fazla/); var_('gk', '241/6', /sekiz katı/);
  var_('gk', '241/6-b', /önceden belirlenmiş yollar dışında/); var_('gk', '241/3-j', /%10/);
  var_('gy', '239/1-a', /yirmi sekiz gün|28 gün/i); var_('gy', '240/1-a', /mühür/i); var_('gy', '241/5', /6’lı|6'lı/);
  var_('t4', '37/4', /B1-Uygunsuz/); var_('t4', '37/3', /üç takvim günü/); var_('t4', '37/9', /üç iş günü/);
  var_('t4', '53/1', /dokuz ay/); var_('t4', '17/3', /otuz gün/); var_('t4', '27/2', /99201/);
  var_('t4', '25/4', /değiştir/); var_('t4', '33/4', /üç saat/i); var_('tirt', '34/2', /üç ay/); var_('tirt', '20/1', /sekiz/);
  var_('gk', '242', /onbeş gün/);
});

test('Transit: madde değişiklik günleri resmî metindeki son RG notuyla aynı', () => {
  for (const [k, gun] of Object.entries(TRANSIT_DEGISIKLIK)) {
    if (k === 'GK:241') { assert.match(madde('1.5.4458', '241'), /\(…\)/); continue; }
    const [b, no] = k.split(':');
    const son = [...madde(BELGELER[b].dosya, no).matchAll(/RG-(\d+)\/(\d+)\/(\d{4})/g)].map(m => `${m[3]}-${m[2].padStart(2, '0')}-${m[1].padStart(2, '0')}`).sort().at(-1);
    assert.equal(gun, son, k);
  }
});

test('Transit: her derste başlık, dayanak, örnek olay ve kısa test var; olay çözümleri eksiksiz', () => {
  assert.equal(TRANSIT.olaylar.length, 12);
  assert.ok(TRANSIT.cases.length >= 40);
  for (const l of TRANSIT.lessons) {
    assert.ok(TRANSIT.cases.some(c => c.lesson === l.id), l.id);
    assert.ok(TRANSIT.sorular.some(c => c.lesson === l.id), l.id);
    assert.ok(l.grup && ADIM_BASLIKLARI[l.id].length === l.steps.length, l.id);
    if (l.id !== 'bilge-ncts') assert.equal(Object.keys(ADIM_DAYANAKLARI[l.id]).length, l.steps.length, l.id);
  }
  for (const c of TRANSIT.cases) {
    const z = c.cozum;
    assert.ok(z.sira.length >= 3 && z.belge.length && z.kontrol.length && z.makam && z.baska && z.hata[0] && z.dayanak.length, c.title);
  }
  const say = Array(5).fill(0); for (const c of [...TRANSIT.cases, ...TRANSIT.sorular]) say[c.answer]++;
  assert.ok(Math.max(...say) <= 22, say.join());
  for (const s of TRANSIT.sorular) assert.equal(new Set(s.options).size, 5, s.story);
  const kaynak = new Set(TRANSIT.sources.map(s => s.id));
  for (const s of [...TRANSIT.sorular, ...TRANSIT.faq]) assert.ok(s.refs.every(r => kaynak.has(r)), s.q ?? s.story);
});

const eval_ = x => evalRehber(TRANSIT, { date: REHBER_GUNU, description: 'Makine', amount: '10 kap', ...x });
const yediyi = r => r.bolumler.find(b => b.baslik.startsWith('7.')).l.join(' ');
test('Ne Yapmalıyım: her aşama ve olayda sekiz başlık, türüne göre hüküm', () => {
  for (const transitType of ['ulusal', 'ortak', 'tir']) for (const stage of ['hareket', 'transit', 'varis', 'ibra'])
    for (const issue of ['none', 'unknown', 'sure', 'muhur', 'eksik', 'fazla', 'bosaltma', 'beyan', 'sunulmama', 'varis', 'tasit', 'kaza', 'kayip', 'diger']) {
      const r = eval_({ transitType, stage, issue });
      assert.equal(r.bolumler.length, 8);
      assert.ok(r.lesson && !/undefined|NaN/.test(JSON.stringify(r)), [transitType, stage, issue].join());
      assert.equal(r.risk, !['none', 'unknown'].includes(issue));
      assert.ok(r.refs.every(x => TRANSIT.sources.some(s => s.id === x)), r.refs.join());
    }
  assert.match(yediyi(eval_({ transitType: 'ortak', stage: 'varis', issue: 'eksik', seal: 'intact', status: 'sdo', hs6: 'same' })), /m\.240\/1-a/);
  assert.match(yediyi(eval_({ transitType: 'ortak', stage: 'varis', issue: 'eksik', seal: 'broken', status: 'sdo', hs6: 'same' })), /tahsilat başlatılır/);
  assert.match(yediyi(eval_({ transitType: 'ortak', stage: 'transit', issue: 'eksik', status: 'sdo', hs6: 'same' })), /uygulanmaz \(Gümrük Yönetmeliği m\.240\/3\)/);
  assert.match(yediyi(eval_({ transitType: 'tir', stage: 'varis', issue: 'eksik', status: 'sdo' })), /üç ay/);
  assert.doesNotMatch(yediyi(eval_({ transitType: 'tir', stage: 'varis', issue: 'eksik', status: 'sdo' })), /28 gün/);
  const ihrac = yediyi(eval_({ transitType: 'ortak', stage: 'varis', issue: 'fazla', status: 'sd' }));
  assert.match(ihrac, /m\.242\/1/); assert.doesNotMatch(ihrac, /m\.235\/5-d/);
  for (const issue of ['eksik', 'fazla', 'beyan']) {   // TIR’da ulusal transit süresi, sevkten önce de varış süreci yazılmaz
    assert.doesNotMatch(JSON.stringify(eval_({ transitType: 'tir', stage: 'varis', issue }).checks), /28 gün/);
    assert.doesNotMatch(JSON.stringify(eval_({ transitType: 'ulusal', stage: 'hareket', issue }).bolumler), /m\.239|m\.240/);
  }
  const once = yediyi(eval_({ transitType: 'ulusal', stage: 'hareket', issue: 'eksik', status: 'sdo' }));
  assert.match(once, /m\.22\/2/); assert.doesNotMatch(once, /28 gün/);
});

test('Ne Yapmalıyım: süre basamakları, mazeret ve bozuk mühürde eşya tam', () => {
  assert.deepEqual([24, 24.5, 48, 72, 73].map(s => gecikmeBasamagi(s).kat), [2, 4, 4, 6, 8]);
  assert.equal(gecikmeBasamagi(0), null); assert.equal(gecikmeBasamagi(NaN), null);
  const x = { transitType: 'ulusal', stage: 'varis', issue: 'sure', delay: '30' };
  assert.match(yediyi(eval_({ ...x, excuse: 'no' })), /dört|4 kat/);
  assert.doesNotMatch(yediyi(eval_({ ...x, excuse: 'yes' })), /30 saatlik/);
  assert.match(yediyi(eval_({ transitType: 'ortak', stage: 'varis', issue: 'none', seal: 'broken' })), /yalnız mühür kusuruyla uygulanmaz/);
  assert.match(eval_({ ...x, date: '2024-01-05' }).flags.join(' '), /sonra değişti.*02\.06\.2026/);
});
