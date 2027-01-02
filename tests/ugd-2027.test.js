import test from 'node:test';
import assert from 'node:assert/strict';
import { ugd2027Bul, ugd2027Satiri } from '../modules/ugd-2027.js';
import { TASIT_GTP_2027, TASIT_HARIC_2027 } from '../data/ugd-2027.js';
test('2027/31 ve /33 16 GTP, 3 hariç, iki dayanak',()=>{
  assert.equal(TASIT_GTP_2027.length,16);
  assert.deepEqual(TASIT_HARIC_2027,['870310110000','871680','871690']);
  const r=ugd2027Satiri('870323191111','2027-01-01');
  assert.equal(r.durum,'var');assert.equal(r.etiket,'2027/31, 2027/33');assert.equal(r.kaynaklar.length,2);
  assert.match(r.liste[0], /Serbest Dolaşıma Giriş.*Uygunluk Yazısı/);
  assert.match(r.liste[1], /tip onayına tabi.*AB ve STA.*İzin Belgesi.*A.TR.*TSE/);
  assert.match(r.liste[1], /20 yetkili servis.*40 personelli/);
  assert.match(r.metin,/Diğer tebliğ ve ekler henüz doğrulanmadı/);
});
test('Tarih sınırı, hariç, geçersiz kod; yok sonucu üretilmez',()=>{
  for(const d of ['2026-12-31','2028-01-01']) assert.deepEqual(ugd2027Bul('870323191111',d),[]);
  for(const k of ['871680001000','871690000000','010121000000','870399999999']){
    assert.equal(ugd2027Satiri(k,'2027-01-01').durum,'bilgi');
    assert.equal(ugd2027Satiri(k,'2027-01-01').donemDisi,'kontrol');
  }
});
test('2026 eski eşleşme 2027 için yalnız olası; yeni tablo hariç genel kapsam bilinmiyor',()=>{
  const r=ugd2027Satiri('010121000000','2027-01-01',['2026/1']);
  assert.equal(r.durum,'bilgi'); assert.equal(r.donemDisi,'olasi');assert.match(r.liste[0],/^2026 karşılaştırması:/);
});

test('8703.10.11 kodu tek başına muafiyet değil; tanım koşulu ayrıca yazılır',()=>{
  const r=ugd2027Satiri('870310110000','2027-01-01');
  assert.equal(r.durum,'bilgi');assert.equal(r.donemDisi,'olasi');assert.match(r.metin,/arama kurtarma.*paletli.*eşya tanımı/);
});

test('Araştırma ve Sörf 2027 belge eşleşmesini aynı kaynakla gösterir, geçmiş 2026 kalır',async()=>{
  const {digerSatirlar}=await import('../modules/vergi-onlem.js');
  const {satirOzeti}=await import('../modules/sorf.js');
  const {readFileSync}=await import('node:fs');
  const ugd=JSON.parse(readFileSync(new URL('../data/gumruk/urun-guvenligi.json',import.meta.url)));
  const g='870323191111',t='2027-01-01';
  const satir=digerSatirlar(g,t,{ugd}).find(x=>x.id==='denetim');
  assert.equal(satir.durum,'var');assert.equal(satir.kaynaklar.length,2);
  assert.equal(satirOzeti(g,t,{ugd}).onlem.denetim.etiket,'2027/31, 2027/33');
  assert.equal(satirOzeti(g,t,{}).onlem.denetim.durum,'var');
  assert.match(satirOzeti(g,'2026-12-31',{ugd}).onlem.denetim.etiket,/2026\/31/);
  assert.notEqual(satirOzeti('851632000011',t,{ugd}).onlem.denetim.durum,'yok');
  assert.match(digerSatirlar('851632000011',t,{ugd}).find(x=>x.id==='denetim').liste[0],/2027\/9/);
});

import { CE_2027 } from '../data/ugd-ce-2027.js';
import { TELSIZ_2027 } from '../data/ugd-telsiz-2027.js';

test('2027 eklerinde tüm satırlar tam kodla ve yalnız kendi döneminde eşleşir',()=>{
  for(const [rows,total,no] of [[CE_2027,338,'2027/9'],[TELSIZ_2027,26,'2027/8']]){
    assert.equal(rows.length,total);
    assert.equal(new Set(rows.map(r=>r[0])).size,total);
    rows.forEach(([kod,...alanlar],i)=>{
      assert.match(kod,/^\d{12}$/);
      if(no==='2027/9') assert.equal(alanlar[0],i+1);
      const [t]=ugd2027Bul(kod,'2027-12-31');
      assert.equal(t?.no,no,kod);
      for(const x of alanlar) assert.ok(x && t.kosul.includes(x));
      for(const tarih of ['2026-12-31','2028-01-01']) assert.deepEqual(ugd2027Bul(kod,tarih),[]);
    });
  }
});
test('CE ve telsiz koşulları başka satırlara taşınmaz',()=>{
  const satir=k=>ugd2027Satiri(k,'2027-01-01').liste.join(' ');
  assert.match(satir('8516.32.00.00.19'),/sıra 189 · Diğerleri · LVD, EMC/);
  assert.doesNotMatch(satir('851632000019'),/RoHS|IMEI|kurum onayı|m\.9\/3/);
  assert.match(satir('851632000011'),/RoHS/);
  assert.match(satir('851830009011'),/m\.5\/4.*kriptolu.*BTK.*kurum onayı.*TAREKS.*m\.9\/3.*farklı bir teknik düzenleme/);
  assert.match(satir('851769909015'),/yüzer araç üzerinde gelenler hariç.*IMEI/);
  assert.match(satir('843131000019'),/hız regülatörü.*Yürüyen merdivenlere/);
  assert.match(satir('940569800000'),/75-1500 volt/);
  for(const k of ['851632','851632000099','851769909099']) {
    const r=ugd2027Satiri(k,'2027-01-01');
    assert.equal(r.durum,'bilgi');
    assert.match(r.metin,/doğrulanmadı/);
  }
});

import { OYUNCAK_2027 } from '../data/ugd-oyuncak-2027.js';
test('2027/10 Ek-1 tam kodları, sıraları ve dönem sınırı',()=>{
  assert.equal(OYUNCAK_2027.length,65);
  assert.equal(new Set(OYUNCAK_2027.map(x=>x[0])).size,65);
  OYUNCAK_2027.forEach(([kod,sira,ad,kosul],i)=>{
    assert.equal(sira,i+1);
    assert.match(kod,/^\d{12}$/);
    const eslesen=t=>ugd2027Bul(kod,t).find(x=>x.no==='2027/10');
    assert.equal(eslesen('2026-12-31'),undefined);
    assert.equal(eslesen('2028-01-01'),undefined);
    for(const tarih of ['2027-01-01','2027-12-31']){
      const r=eslesen(tarih);
      assert.ok(r?.kosul.includes(ad),kod);
      if(kosul) assert.ok(r.kosul.includes(kosul));
    }
  });
  assert.equal(ugd2027Bul('950300','2027-01-01').length,0);
  assert.equal(ugd2027Bul('961700000018','2027-01-01').length,0);
});
test('Oyuncak koşulları ve aynı koddaki CE kaynağı korunur',()=>{
  const satir=k=>ugd2027Satiri(k,'2027-01-01');
  assert.match(satir('871200300000').liste[0],/435 mm veya daha az/);
  assert.match(satir('950300490011').liste[0],/Yüzme oturakları hariç/);
  assert.match(satir('961700000012').liste[0],/sıra 65.*oyuncak benzeri/);
  const r=satir('732393000011');
  assert.equal(r.etiket,'2027/9, 2027/10, 2027/12, 2027/17');
  assert.equal(r.kaynaklar.length,4);
  assert.match(r.liste.join(' '),/2027\/10.*20 iş günü.*Ek-17.*28.02.2027/);
});

test('ÜGD 2027/10 aykırılık bildirimi ve ithalat sonrası olumsuz değerlendirme koşulu',()=>{
  const kart=ugd2027Satiri('950300100011','2027-01-01');
  const bildirim=kart.liste.find(x=>x.startsWith('m.10/3'));
  const kontrol=kart.liste.find(x=>x.startsWith('m.12/4'));
  assert.match(bildirim,/aykırılık.*gümrük idaresine.*yazıyla ve sistem üzerinden/);
  assert.match(kontrol,/Ek-1.*Tüketicinin Korunması ve Piyasa Gözetimi Genel Müdürlüğüne.*güvenli olmadığını.*gümrük idaresine bildirirse.*olumsuz/);
  assert.equal(kart.kaynaklar[0].url,'https://www.resmigazete.gov.tr/eskiler/2026/12/20261231M4-36.pdf');
});
