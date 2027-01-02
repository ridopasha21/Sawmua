import test from 'node:test';
import assert from 'node:assert/strict';
import { SANAYI_KONTENJAN } from '../data/sanayi-kontenjan.js';
import { UKRAYNA_KONTENJAN_2027 } from '../data/ukrayna-kontenjan-2027.js';
import { sanayiBul, kontenjanSatiri, ukraynaKontenjanBul, ekKontenjanBul, kontenjanDonemi } from '../modules/kontenjan.js';
import { readFileSync } from 'node:fs';
import { EK_KONTENJAN } from '../data/ek-kontenjan.js';
import { TGTC_KODLARI } from '../data/tgtc-kodlari.js';
import { onlemOzeti, onlemFarki } from '../modules/takip.js';
const by=(kod,tarih,no)=>sanayiBul(kod,tarih).filter(r=>r.kararNo===no);
test('12206 Ek-1: 8 kayıt, tarih ve miktar, GV',()=>{
  const r=SANAYI_KONTENJAN.filter(r=>r.kararNo===12206);
  assert.equal(r.length,12);
  assert.deepEqual(by('292145000000','2027-01-01',12206).map(x=>x.miktar),['160.000','105.000']);
  assert.equal(by('292145000000','2026-12-31',12206).length,0);
  assert.equal(by('292145000000','2027-12-31',12206).length,2);
  assert.equal(by('292145000000','2028-01-01',12206).length,0);
  assert.ok(r.every(x=>x.karar.vergi==='GV' && x.birim==='Kg' && x.oran==='0'));
});
test('12206 Ek-2: 16 Şubat sınırı; eski 10792 son gün korunur',()=>{
  assert.equal(by('271220900000','2027-02-15',12206).length,0);
  assert.equal(by('271220900000','2027-02-15',10792).length,1);
  assert.equal(by('271220900000','2027-02-16',10792).length,0);
  assert.equal(by('271220900000','2027-02-16',12206)[0].miktar,'10.000.000');
});
test('12207: ortak 8 milyon m², üç kod, İGV (GV değil), tarih',()=>{
  const rows = SANAYI_KONTENJAN.filter(r=>r.kararNo===12207);
  assert.equal(rows.length,1);
  assert.equal(rows[0].kodlar.length,3);
  for (const k of ['590310909000','590320909000','590390999000']) {
    assert.equal(by(k,'2026-12-31',12207).length,0);
    assert.equal(by(k,'2026-12-31',10794).length,1);
    const r=by(k,'2027-01-01',12207)[0];
    assert.equal(r.karar.vergi,'İGV'); assert.equal(r.miktar,'8.000.000'); assert.equal(r.birim,'m²');
    assert.match(r.karar.kosul,/ortak kontenjan/);
    assert.equal(by(k,'2028-01-01',12207).length,0);
    assert.match(kontenjanSatiri(null,k,null,'2027-01-01').liste[0],/İGV %0.*ortak/);
  }
});
test('2027 tamamlanmamış listede “yok” denmez; doğrulanmış yeni satır korunur',()=>{
  const v={meta:{kaynak:'eski',url:'https://ticaret.gov.tr'},kararlar:[]};
  assert.equal(kontenjanSatiri(v,'851632000019',null,'2026-12-31').durum,'yok');
  assert.equal(kontenjanSatiri(v,'851632000019',null,'2027-01-01').durum,'bilgi');
  assert.equal(kontenjanSatiri(v,'590310909000',null,'2027-01-01').durum,'var');
  assert.match(kontenjanSatiri(v,'590310909000',null,'2027-01-01').metin,/Resmî Gazete’den 02\.01\.2027/);
});


test('Takip: gelecekteki sanayi kontenjanı geçmişe taşınmaz; kısmi yeni dönem fark üretmez', () => {
  const veri = { kontenjan: { meta: { kaynak: 'eski' }, kararlar: [] } };
  const eski = onlemOzeti('590310909000', '2026-12-31', veri);
  assert.equal(eski.kota.length, 1);
  assert.match(eski.kota[0], /31\.12\.2026/);
  assert.equal(onlemOzeti('292145000000', '2026-12-31', veri).kota.some(x => x.includes('160.000')), false);
  const yeni = onlemOzeti('590310909000', '2027-01-01', veri);
  assert.equal(yeni.kota, null);
  assert.equal(onlemFarki(eski, yeni).some(x => x.id === 'kota'), false);
});


test('12205: 24 ayrı kaynak satırı, ortak miktarlar, tarih ve karar örtüşmesi', () => {
  const r = SANAYI_KONTENJAN.filter(x=>x.kararNo===12205);
  assert.equal(r.length,24);
  assert.ok(r.every(x=>x.karar.vergi==='GV' && x.oran==='0' && x.karar.baslangic==='2027-01-01' && x.karar.bitis==='2028-02-15'));
  assert.equal(by('291521000000','2026-12-31',12205).length,0);
  assert.equal(by('291521000000','2027-01-01',10792)[0].miktar,'70.000');
  assert.equal(by('291521000000','2027-01-01',12205)[0].miktar,'250.000');
  const s=kontenjanSatiri(null,'291521000000',null,'2027-01-01');
  assert.match(s.metin,/Miktarlar toplanmaz/);
  assert.match(s.kaynak.url,/M3-3\.pdf$/);
  assert.equal(s.liste.length,2);
  assert.equal(by('291521000000','2027-02-16',10792).length,0);
  assert.equal(by('291521000000','2028-02-15',12205)[0].miktar,'250.000');
  assert.equal(by('291521000000','2028-02-16',12205).length,0);
  assert.deepEqual(by('390729200000','2027-01-01',12205).map(x=>x.miktar),['2.200','14.500']);
  assert.equal(by('381519900000','2027-01-01',12205)[0],by('381511000000','2027-01-01',12205)[0]);
  assert.equal(by('381519900000','2027-01-01',12205)[0].miktar,'800');
  assert.equal(by('290949800000','2027-01-01',12205)[0].miktar,'1.000');
  assert.equal(by('960720900000','2027-01-01',12205)[0].miktar,'10.000');
  assert.equal(by('950300690011','2027-01-01',12205)[0].miktar,'5.000.000');
  assert.equal(by('850760100011','2027-01-01',12205).length,3);
});


test('12208: 30 kaynak satırı, 13 miktar grubu, menşe, hariç ve oran',()=>{
 const ua={ad:'Ukrayna',gruplar:[]}, cn={ad:'Çin',gruplar:[]}, v={meta:{kaynak:'eski',url:'https://ticaret.gov.tr'},kararlar:[]};
 const bul=(kod,t='2027-01-01',u=ua)=>ukraynaKontenjanBul(kod,u,t);
 assert.equal(UKRAYNA_KONTENJAN_2027.length,30);
 assert.equal(new Set(UKRAYNA_KONTENJAN_2027.map(x=>x.grup)).size,13);
 for(const [kod,oran,miktar] of [['720890201011','0','120.000'],['720916900000','6','70.000'],['721391100000','10','50.000'],['722410100000','2,1','15.000'],['722490050000','9,8','15.000'],['722490310000','2,9','15.000'],['722810200000','3,5','5.000'],['722830200000','5','5.000'],['722870100000','4,5','5.000'],['722880000000','1,8','5.000']]) {
  const r=bul(kod)[0]; assert.equal(r.oran,oran); assert.equal(r.miktar,miktar);
  assert.equal(bul(kod,'2026-12-31').length,0); assert.equal(bul(kod,'2027-01-01',cn).length,0);
 }
 for(const kod of ['720890800000','720990800000','721410000000','721899190000','721899800000','722220000000','722230510000','722230910000','722240500000','722240900000','722530900000','722592000090','722599000090','722611000090','722619800012','722699700000','722820990000','722870900000']) assert.equal(bul(kod).length,0,kod);
 assert.equal(bul('722490050000')[0].grup,bul('722410100000')[0].grup);
 assert.equal(bul('722810200000')[0].grup,bul('722880000000')[0].grup);
 assert.equal(bul('721931000000')[0].grup,bul('721935000000')[0].grup);
 assert.equal(bul('720890201011','2028-01-01').length,0);
 const s=kontenjanSatiri(v,'720890201011',ua,'2027-01-01');
 assert.equal(s.durum,'var'); assert.match(s.liste[0],/Ukrayna.*120\.000 ton.*GV %0/); assert.match(s.metin,/varsa EMY/);
 assert.equal(kontenjanSatiri(v,'720890201011',null,'2027-01-01').durum,'bilgi');
 assert.equal(kontenjanSatiri(v,'720890201011',cn,'2027-01-01').durum,'bilgi');
});


test('2027/1–3 ve Ukrayna tahsis usulleri birbirine karıştırılmaz',()=>{
 const r=SANAYI_KONTENJAN.filter(x=>x.kararNo===12206);
 assert.deepEqual(r.map(x=>x.azami),["25.000","29.000","15.000","19.000","16.000","4.000.000","45.000","3.000","1.000.000","110.000","80.000","180.000"]);
 const y=kontenjanSatiri(null,'380610000000',null,'2027-01-01');
 assert.match(y.liste.join(' '),/4\.000\.000 Kg.*BSGTY.*ayrı ithal lisansı aranmaz.*7 gün/);
 assert.match(y.kaynaklar[0].url,/M3-29\.pdf/);
 const i=kontenjanSatiri(null,'590310909000',null,'2027-01-01');
 assert.match(i.liste.join(' '),/3351 sayılı Karar.*normal İGV/);
 assert.match(i.liste.join(' '),/TPS-0955/);
 const a=kontenjanSatiri(null,'291521000011',null,'2027-01-01');
 assert.match(a.liste.join(' '),/TPS-0955.*%10.*15 gün/);
 const u=kontenjanSatiri(null,'720890201011',{ad:'Ukrayna',gruplar:[]},'2027-01-01');
 assert.match(u.liste[0],/UKR055.*1\.500 ton/); assert.match(u.metin,/BSGTY.*7 gün.*devredilmez/);
 assert.match(u.kaynaklar[0].url,/M3-31\.pdf/);
});


test('8507.60 bölündü: 10792 kayıtları 15.02.2027 dahil yeni kodlarda da görünür', () => {
  for (const kod of ['850760100001', '850760100040', '850760900001', '850760900040']) {
    assert.equal(by(kod, '2027-02-15', 10792).length, 3, kod);
    assert.equal(by(kod, '2027-02-16', 10792).length, 0, kod);
    assert.equal(by(kod, '2027-02-16', 12205).length, 3, kod);
  }
  assert.equal(by('850760000021', '2026-12-31', 10792).length, 3);
});

test('Ek kararlar: ayçiçeği, TMO hububatı, BAE polietileni ve 2026 mısırı; tarih, menşe ve miktar', () => {
  const v={meta:{kaynak:'eski',url:'https://ticaret.gov.tr'},kararlar:[]}, bae={ad:'Birleşik Arap Emirlikleri',gruplar:[]}, cn={ad:'Çin',gruplar:[]};
  const ek=(k,t,u=null)=>ekKontenjanBul(k,u,t).map(r=>[r.kararNo,r.miktar,r.vergi]);
  for (const [t,n] of [['2027-01-10',0],['2027-01-11',1],['2027-05-31',1],['2027-06-01',0]]) assert.equal(ek('120600990019',t).length,n,t);
  assert.deepEqual(ek('120600990011','2027-02-01'),[]); // çerezlik
  for (const k of ['151211910011','151211910019']) assert.deepEqual(ek(k,'2027-02-01'),[[11499,'500.000','GV %20']]);
  assert.deepEqual(ek('151211990000','2027-02-01'),[]); // aspir
  assert.deepEqual(ek('100199000018','2027-01-02'),[[649,'1.500.000','GV ve/veya EMY %0']]);
  assert.deepEqual(ek('100590000019','2026-05-01').map(x=>x[0]),[649,11166]);
  assert.match(kontenjanSatiri(v,'100590000019',null,'2026-05-01').liste.join(' '),/azami 8\.000 ton.*ikinci bir denetimle doğrulanmadı/);
  assert.deepEqual(ek('100590000019','2027-05-01'),[[649,'1.000.000','GV ve/veya EMY %0']]);
  assert.equal(ek('390110900011','2027-01-02',bae).length,1); assert.equal(ek('390110900011','2027-01-02',cn).length,0);
  assert.equal(ek('390110900011','2028-01-01',bae).length,0); assert.equal(ek('390110900018','2027-01-02',bae).length,0);
  const s=kontenjanSatiri(v,'390120900011',bae,'2027-01-02');
  assert.equal(s.durum,'var'); assert.match(s.liste[0],/80\.000 ton.*azami 4\.000 ton.*7546/); assert.match(s.kaynak.url,/20230831-4\.pdf$/);
  assert.equal(kontenjanSatiri(v,'390120900011',cn,'2027-01-02').durum,'bilgi');
  const tmo=kontenjanSatiri(v,'100390000018',null,'2027-01-02');
  assert.equal(tmo.durum,'var'); assert.match(tmo.liste[0],/Toprak Mahsulleri Ofisine/);
});

test('Ek kararların kodları 2027 cetvelinde var; sürekli tarım kararları 2027 tarihinde “var”', () => {
  const c=TGTC_KODLARI.split('|').flatMap(g=>{const [b,s]=g.split(':');return s.split(',').map(x=>b+x);});
  for (const r of EK_KONTENJAN) for (const k of r.kodlar) assert.ok(c.some(x=>x.startsWith(k)),k);
  const veri=JSON.parse(readFileSync(new URL('../data/gumruk/kontenjan.json',import.meta.url)));
  const s=kontenjanSatiri(veri,'060311000000',null,'2027-01-02');
  assert.equal(s.durum,'var'); assert.equal(s.donemDisi,undefined);
  assert.equal(kontenjanSatiri(veri,'060311000000',null,'2028-01-01').donemDisi,'olasi');
  assert.equal(kontenjanSatiri(veri,'060311000000',{ad:'ABD',gruplar:[]},'2027-01-02').durum,'bilgi');
});

test('7546 BAE: 31.03 dahil açık, 01.04–30.06 olası, 01.07 dönem dışı; menşesiz olası', () => {
  const v={meta:{kaynak:'eski',url:'https://ticaret.gov.tr'},kararlar:[]}, bae={ad:'Birleşik Arap Emirlikleri',gruplar:[]};
  const s=(t,u=bae)=>kontenjanSatiri(v,'390110900011',u,t);
  for (const t of ['2027-01-01','2027-03-31']) { assert.equal(s(t).durum,'var'); assert.equal(s(t).donemDisi,undefined); }
  for (const t of ['2027-04-01','2027-06-30']) { assert.equal(s(t).durum,'bilgi'); assert.equal(s(t).donemDisi,'olasi'); assert.match(s(t).metin,/kalan miktar doğrulanmadı/); }
  for (const t of ['2027-07-01','2027-12-31']) { assert.equal(s(t).durum,'bilgi'); assert.equal(s(t).donemDisi,'kontrol'); assert.match(s(t).liste[0],/^Dönem dışı/); }
  assert.equal(s('2027-01-02',null).donemDisi,'olasi'); assert.match(s('2027-01-02',null).metin,/menşeini seç/);
});

test('Tarım kontenjanı dönemi: ilk ve son gün, yılı aşan dönem, eksik dönem; açık satır korunur', () => {
  const veri=JSON.parse(readFileSync(new URL('../data/gumruk/kontenjan.json',import.meta.url)));
  const ab={ad:'Almanya',gruplar:['AB']}, fi={ad:'Filistin',gruplar:[]};
  const d=(k,t,u)=>{const s=kontenjanSatiri(veri,k,u,t);return s.durum==='var'?'var':s.donemDisi;};
  assert.equal(d('080930100000','2027-01-02',ab),'kontrol'); // 15.07-31.12
  assert.equal(d('080930100000','2027-07-14',ab),'kontrol'); assert.equal(d('080930100000','2027-07-15',ab),'var'); assert.equal(d('080930100000','2027-12-31',ab),'var');
  const k=(no,donem,t)=>kontenjanDonemi({donem,karar:{satirlar:[{donem:'01.01-31.12'}]}},t);
  for (const [t,b] of [['2027-01-02','icinde'],['2027-05-31','icinde'],['2027-06-01','disinda'],['2027-08-31','disinda'],['2027-09-01','icinde']]) assert.equal(k(2,'01.09-31.05',t),b,t);
  assert.equal(k(2,'','2027-01-02'),'belirsiz'); assert.equal(k(2,'yaz','2027-01-02'),'belirsiz');
  assert.equal(kontenjanDonemi({donem:'',karar:{satirlar:[{donem:''}]}},'2027-07-01'),'icinde');
  // 1001 AB: 2 Temmuz'da AB dönemi kapalı; 649 TMO kaydı açık kalır, AB satırı ayrı gösterilir
  const bug=kontenjanSatiri(veri,'100199000018',ab,'2027-07-02');
  assert.match(bug.liste[0],/^Buğday ve mahlut/); assert.ok(bug.liste.filter(x=>/Avrupa Birliği/.test(x)).every(x=>/^Dönem dışı/.test(x)));
  assert.equal(d('070200100000','2027-05-31',fi),'kontrol'); assert.equal(d('070200100000','2027-06-01',fi),'var'); assert.equal(d('070200100000','2027-10-01',fi),'kontrol');
  // Aynı denetim 2026 tarihinde de geçerli
  assert.equal(d('080930100000','2026-07-14',ab),'kontrol');
  // Dönem sütunu olan kararlarda boş ya da okunamayan dönem yok
  for (const kr of veri.kararlar) for (const r of kr.satirlar) assert.notEqual(kontenjanDonemi({...r,karar:kr},'2027-01-02'),'belirsiz',kr.no+' '+r.gtipMetni);
});
