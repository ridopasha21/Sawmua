import test from 'node:test';
import assert from 'node:assert/strict';
import { evalRehber, REHBER_GUNU, rejimKodu } from '../modules/muayene-rehber.js';
import { IHRACAT } from '../data/muayene-rehber/ihracat.js';
import { TRANSIT } from '../data/muayene-rehber/transit.js';

const date = REHBER_GUNU;
const official = ['ticaret.gov.tr','resmigazete.gov.tr','mevzuat.gov.tr','europa.eu','unece.org','un.org','danistay.gov.tr','anayasa.gov.tr','gov.pl','pusce.gov.pl','puesc.gov.pl'];
const isOfficial = u => { const x = new URL(u), h = x.hostname; return x.protocol === 'https:' && official.some(d => h === d || h.endsWith('.' + d)); };
for (const data of [IHRACAT, TRANSIT]) test(data.id + ': resmi dayanaklar, beş seçenek ve çözümlü vakalar', () => {
  assert.ok(data.lessons.length >= 7);
  assert.ok(data.faq.length >= 6);
  assert.ok(data.cases.length >= 30);
  const sourceIds = new Set(data.sources.map(x => x.id));
  const lessonIds = new Set(data.lessons.map(x => x.id));
  assert.equal(sourceIds.size, data.sources.length);
  assert.equal(lessonIds.size, data.lessons.length);
  for (const s of data.sources) {
    assert.ok(isOfficial(s.url), s.url);
    assert.ok(s.title && s.checked && s.provision && s.scope, s.id);
  }
  for (const x of [...data.faq, ...data.cases, ...data.lessons]) {
    assert.ok(x.refs.length, x.id ?? x.title ?? x.q);
    assert.ok(x.refs.every(r => sourceIds.has(r)), x.id ?? x.title ?? x.q);
  }
  for (const x of data.lessons) {
    assert.ok(x.intro && x.expert && x.roles && x.next);
    assert.ok(x.steps.length >= 3 && x.mistakes.length && x.docs.length);
    assert.ok(x.docs.every(d => d.name && d.reason && ['required','conditional','irrelevant'].includes(d.status)));
  }
  assert.equal(new Set(data.cases.map(x => x.title)).size, data.cases.length);
  for (const x of data.cases) {
    assert.ok(lessonIds.has(x.lesson), x.lesson);
    assert.ok(x.story && x.explanation && x.title);
    assert.equal(x.options.length, 5, x.title);
    assert.equal(new Set(x.options).size, 5, x.title);
    assert.ok(Number.isInteger(x.answer) && x.answer >= 0 && x.answer < 5, x.title);
  }
});
test('İhracat ve HİR/geri geliş kodu yönlendirir fakat işlem izni üretmez', () => {
  const x = evalRehber(IHRACAT, { date, code:'2100', description:'Tamire gidecek pompa', amount:'1 adet' });
  assert.equal(x.lesson.id, 'hir');
  assert.equal(x.status, 'eksik');
  assert.match(x.flags.join(' '), /İzin veya belgenin/);
  assert.equal(rejimKodu('2300').lesson, 'gecici');
  assert.equal(evalRehber(IHRACAT, { date, purpose:'garanti', description:'Pompa', amount:'1' }).lesson.id, 'hir-tamir');
  assert.equal(evalRehber(IHRACAT, { date, code:'2300', purpose:'tamir', description:'Pompa', amount:'1' }).status, 'risk');
  assert.equal(rejimKodu('6323').lesson, 'geri');
  assert.equal(rejimKodu('D.G.'), null);
  assert.equal(rejimKodu('__proto__'), null);
  assert.equal(evalRehber(IHRACAT, { date, code:'2100', lesson:'kesin', description:'Pompa' }).status, 'risk');
});
test('Farklı tarih doğrulama gerektirir, olmayan tarih geçerli sayılmaz', () => {
  const x = evalRehber(IHRACAT, { date:'2026-11-01', lesson:'kesin', description:'Tekstil' });
  assert.match(x.flags.join(' '), /tarihsel sürüm seçmez/);
  assert.equal(evalRehber(IHRACAT, { date:'2026-02-31', lesson:'kesin', description:'Tekstil' }).status, 'eksik');
});
test('Transit: mühür ve eksik kayıt tespit edilir; kayıt, suç ve ibra üretilmez', () => {
  const x = evalRehber(TRANSIT, { date, transitType:'ortak', stage:'varis', seal:'broken', issue:'eksik', description:'Makine', amount:'2 kap' });
  assert.equal(x.status, 'risk');
  assert.equal(x.risk, true);
  assert.equal(x.lesson.id, 'kap-farki');
  assert.match(JSON.stringify(x.bolumler), /m\.240\/1/);
  assert.match(JSON.stringify(evalRehber(TRANSIT, { date, transitType:'ulusal', stage:'varis', issue:'eksik', description:'Eşya', amount:'2 kap' }).bolumler), /28 gündür/);
  assert.match(x.flags.join(' '), /Mühür/);
  assert.match(x.flags.join(' '), /suç, ceza, ibra veya teslim sonucu vermez/);
  assert.equal(evalRehber(TRANSIT, { date, transitType:'ortak', stage:'hareket', issue:'none', amount:'2', description:'Makine' }).status,'eksik');
  assert.equal(evalRehber(TRANSIT, { date, transitType:'tir', stage:'hareket', issue:'none', amount:'2', description:'Makine' }).lesson.id,'tir');
});
test('Serbest dosya metni, örnek işlem numarası ve beyan ayrıntısı sonuçta tekrar yazılmaz', () => {
  const secret = '<img src=x onerror="alert(1)">SECRET_REF';
  const x = evalRehber(TRANSIT, { date, issue:'unknown', notes:secret, description:secret, code:secret, mrn:secret, amount:'1' });
  assert.equal(x.status, 'eksik');
  assert.ok(!JSON.stringify(x).includes(secret));
});

test('NCTS: eski memur rehberi ve güncel Faz-5 yükümlü kılavuzu ayrı kaynaklardır', () => {
  const l = TRANSIT.lessons.find(x => x.id === 'bilge-ncts');
  assert.match(l.intro, /2013 BİLGEv2/);
  assert.match(l.steps.join(' '), /IE044/);
  assert.match(l.steps.join(' '), /ibra mesajı değildir/);
  assert.ok(l.refs.includes('n5-yuk') && l.refs.includes('ncts-memur-2013'));
});

test('Her ders adımı başlıklı; hızlı seçimler ve adım dayanakları ilgili derse ait', async () => {
  const { ADIM_BASLIKLARI, HIZLI_KONULAR, ADIM_DAYANAKLARI } = await import('../data/muayene-rehber/adimlar.js');
  for (const data of [IHRACAT, TRANSIT]) {
    for (const [id] of HIZLI_KONULAR[data.id]) assert.ok(data.lessons.some(l => l.id === id), id);
    for (const l of data.lessons) {
      assert.equal((l.basliklar ?? ADIM_BASLIKLARI[l.id])?.length, l.steps.length, l.id);
      for (const [i,[sourceId, citation, explanation]] of Object.entries(ADIM_DAYANAKLARI[l.id] ?? {})) {
        assert.ok(l.steps[Number(i)], l.id);
        assert.ok(l.refs.includes(sourceId), sourceId);
        assert.ok(citation.length && explanation.length > citation.length, l.id);
      }
    }
  }
});
