import test from 'node:test';
import assert from 'node:assert/strict';
import { TUKETICI_2027 } from '../data/ugd-tuketici-2027.js';
import { ugd2027Bul, ugd2027Satiri } from '../modules/ugd-2027.js';
import { donemBul, donemKodlari } from '../modules/donem.js';

const bul = (kod, tarih='2027-01-01') => ugd2027Bul(kod, tarih).find(t=>t.no==='2027/12');
const satir = n => bul(TUKETICI_2027[n-1][0]);
const metin = n => [satir(n).kosul, ...satir(n).detay].join(' ');

test('Ek-1 · 74 tam kod, sıralar, eski ve yeni cetvel, ortak tebliğler', () => {
  assert.equal(TUKETICI_2027.length,74);
  assert.equal(new Set(TUKETICI_2027.map(x=>x[0])).size,74);
  const yeni = [], ortak = [];
  TUKETICI_2027.forEach(([k,n,ad],i) => {
    assert.equal(n,i+1);
    assert.match(k,/^\d{12}$/);
    if (!donemKodlari(donemBul('2026-12-31')).has(k)) yeni.push(n);
    if (ugd2027Bul(k,'2027-01-01').length>1) ortak.push(n);
    assert.ok(bul(k).kosul.includes('sıra '+n+' · '+ad));
    assert.doesNotMatch(metin(n),/undefined/);
    assert.equal(bul(k,'2026-12-31'),undefined);
    assert.equal(bul(k,'2027-12-31').no,'2027/12');
    assert.equal(bul(k,'2028-01-01'),undefined);
  });
  assert.deepEqual(yeni,[14,16,24,30]);
  assert.deepEqual(ortak,[1,2,7,8,9,10,11,12,17,18,19,20,21,22,23,24,30,31,32,36,49,50,53,57,59,60,61,62,63,70,71]);
  assert.equal(ugd2027Satiri('7323.93.00.00.11','2027-01-01').etiket,'2027/9, 2027/10, 2027/12, 2027/17');
  for (const d of ['732393','392690979025','851632000019','000000000000']) assert.equal(bul(d),undefined);
});

test('Ürünlere özgü kimyasal ve teknik kontroller, bölünen hücreler', () => {
  for (const [n,r] of [[1,/oyuncaklar hariç.*TBK/],[3,/PAH, organokalay/],[12,/evde.*DOK/],[13,/Kadmiyum, kurşun/],[14,/ekran koruma filmi/],
    [16,/TS 3808/],[20,/Kılıflar için.*fitalat.*Kırtasiye ürünleri için.*DMF/],[22,/Kılıflar için.*Kırtasiye ürünleri için/],
    [25,/Yalnız metal/],[29,/adi metaller hariç/],[30,/96.17 pozisyonundakiler hariç/],[33,/15338.*15570/],[34,/15338.*15570/],
    [35,/sadece menteşe ve raylar.*15570/],[37,/60825-1\/A11/],[43,/Kol saati/],[47,/Saat kordonu/],[48,/takma damak.*ara yüz fırçaları hariç.*20126.*PAH/],
    [63,/DMF.*TBK/],[69,/9994.*22702/],[74,/DOK.*fitalat/]]) assert.match(metin(n),r);
  assert.doesNotMatch(metin(21),/DMF/);
});

test('Başvuru, ruhsat, bildirim makamı ve geçiş koşulları', () => {
  for (let n=1;n<=74;n++) {
    const s=metin(n), ruhsat=n>=4 && n<=10;
    assert.equal(s.includes('Ek-2/4'),ruhsat);
    assert.equal(s.includes('Sağlık Bakanlığına'),ruhsat);
    assert.equal(s.includes('Piyasa Gözetimi Genel Müdürlüğüne'),!ruhsat);
    if (ruhsat) assert.ok(s.includes(n<7?'el ve yüzey dezenfektanları':'el ve yüz dezenfektanları'));
  }
  assert.match(metin(4),/Hariçte İşleme.*A.TR.*20 iş günü.*1 yıl.*28.02.2027.*ithalatçı talebiyle/);
});
