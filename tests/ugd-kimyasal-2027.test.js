import { readFileSync } from 'node:fs';
import { digerSatirlar } from '../modules/vergi-onlem.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import { ekler } from '../data/ugd-kimyasal-2027.js';
import { ugd2027Bul, ugd2027Satiri } from '../modules/ugd-2027.js';
import { donemBul, donemKodlari } from '../modules/donem.js';

const bul = (k,t='2027-01-01') => ugd2027Bul(k,t).find(x=>x.no==='2027/6');
const detay = (k,t) => bul(k,t).detay.join(' ');
test('2027/6 · 250 satır, hariçler ve fasıl örtüşmeleri',()=>{
  const kodlar=[...donemKodlari(donemBul('2027-01-01'))];
  const sayilar={'1/A':56,'1/B':10,'1/C':3,'2':106,'3/A':58,'3/B':15,'4':2};
  const tum=new Set();
  for (const [ek,adet] of Object.entries(sayilar)) {
    assert.equal(ekler[ek].length,adet);
    ekler[ek].forEach((k,i)=>{
      const alt=kodlar.filter(x=>x.startsWith(k));
      assert.ok(alt.length,k);
      for(const x of alt) {
        if (/^(841590|841891000000|841899)/.test(x)) {
          assert.equal(bul(x),undefined);
          continue;
        }
        tum.add(x);
        const t=bul(x,'2027-07-01');
        if(ek==='4') assert.match(t.detay.join(' '),/Ek-4/);
        else assert.ok(t.kosul.split(' / ').includes('Ek-'+ek+', sıra '+(i+1)));
        assert.doesNotMatch(t.detay.join(' '),/undefined/);
      }
    });
  }
  assert.equal(tum.size,2556);
});
test('Geçiş, KKS, OTİM ve dönem sınırları',()=>{
  const k='290314000000';
  for (const t of ['2026-12-31','2028-01-01']) assert.equal(bul(k,t),undefined);
  assert.match(detay(k,'2027-02-14'),/45 gün/);
  assert.doesNotMatch(detay(k,'2027-02-15'),/45 gün/);
  assert.doesNotMatch(detay(k,'2027-06-30'),/27336589000007766800120/);
  assert.match(detay(k,'2027-07-01'),/Ek-5.*27336589000007766800120.*27081269000007717586300.*27283011605289568710631/);
  assert.doesNotMatch(detay('290372000000'),/Ek-5/);
  assert.equal(bul('290314'),undefined);
});
test('Gazlarda kap, belge, kota ayrımı ve Ek-3 istisnaları',()=>{
  assert.match(detay('290341000000'),/kota.*25260780062185900123261/);
  assert.doesNotMatch(detay('281290000016'),/kota|25260780062185900123261/);
  assert.match(detay('382769000012'),/aranmaz.*kota/);
  assert.doesNotMatch(detay('382769000012'),/Ek-6/);
  assert.match(detay('293190009054'),/%0,1 ve üzeri.*referans standart.*Ek-7/);
  assert.match(detay('290499000019'),/PFHxS.*bilimsel araştırma.*Ek-7/);
});
test('Ürün tanımları ve aynı koddaki iki ayrı yasak',()=>{
  assert.match(detay('380852000000'),/aerosoller.*300 gramı aşmayan.*Ek-7/);
  assert.match(detay('290379300028'),/Triflortetraklorpropan/);
  assert.match(detay('382769000012'),/R514A/);
  assert.match(detay('382763000020'),/R410A/);
});
test('Ek-5 ve Ek-6 iade süresi, halon tarihleri ve Ek-7 alanları',()=>{
  assert.match(detay('290376100000'),/30 gün.*2018–2040.*2014–2025/);
  assert.match(detay('290341000000'),/CO₂.*30 gün/);
  assert.match(detay('252410000000'),/Ek-7.*ton\/yıl/);
});
test('Ek-3 kimlikleri ve Ek-8 uygunsuz kullanım uyarıları',()=>{
  assert.match(detay('290383000000'),/Mirex · CAS 2385-85-5/);
  assert.match(detay('290389200000'),/134237-52-8/);
  assert.match(detay('290314000000'),/kromatografik ön konsantrasyon/);
});
test('Ek-2 sıra 63 bileşen sırası ve Ek-3/A sıra 22–24 kapsamı',()=>{
  assert.ok(detay('382751000020').includes('R508B · PFC-116/HFC-23 (%54/46)'));
  for (const [k,ad] of [['290399800016','DBBT'],['290399800017','Ugilec 121 veya Ugilec 21'],['290399800018','Ugilec 141']]) {
    assert.ok(detay(k).includes(ad));
    assert.match(detay(k),/madde olarak, karışım içinde ve eşya içinde/);
  }
});

const ugd = JSON.parse(readFileSync(new URL('../data/gumruk/urun-guvenligi.json', import.meta.url)));
const denetim = (k,t) => digerSatirlar(k,t,{ugd}).find(x=>x.id==='denetim');
test('Yalnız Ek-4 olanlarda Temmuz öncesi bilgi, diğer kimyasal eşleşmelerde etkin rozet',()=>{
  let sayi=0;
  for(const k of donemKodlari(donemBul('2027-01-01'))) {
    if (!/^2[89]/.test(k)) continue;
    const haziran=ugd2027Satiri(k,'2027-06-30');
    if (k==='284910000000') {
      assert.equal(haziran.etiket,'2027/1');
      assert.equal(haziran.durum,'var');
    } else if (bul(k).kosul.startsWith('Ek-4')) {
      sayi++;
      assert.equal(haziran.durum,'bilgi',k);
      assert.equal(haziran.etiket,undefined);
      assert.doesNotMatch(haziran.metin,/GTİP tabloda yer alıyor/);
    } else assert.equal(haziran.durum,'var',k);
    assert.equal(ugd2027Satiri(k,'2027-07-01').durum,'var',k);
  }
  assert.equal(sayi,2225);
});
test('2026/6 arşivde korunur, 2027 karşılaştırmasından çıkarılır, 8415.90 hariçtir',()=>{
  const kodlar=[...donemKodlari(donemBul('2027-01-01'))].filter(k=>k.startsWith('841590'));
  assert.equal(kodlar.length,5);
  for(const k of [...kodlar,'290314000000']) {
    assert.match(denetim(k,'2026-12-31').liste.join(' '),/\(2026\/6\)/);
    const yeni=denetim(k,'2027-03-01');
    assert.doesNotMatch(yeni.liste.join(' '),/\(2026\/6\)/);
    if(k.startsWith('841590')) assert.doesNotMatch(yeni.liste.join(' '),/\(2027\/6\)/);
  }
});
