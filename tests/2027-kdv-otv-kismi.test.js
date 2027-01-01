import test from 'node:test';
import assert from 'node:assert/strict';
import { exciseGuidance, reviewedImportRate, kdvKarari, otvKarari, vatGuidance } from '../modules/ithalat-otv-kdv.js';
import { donemBul, donemKodlari } from '../modules/donem.js';

const tarih = '2027-01-01';
const oran = (v, k, t=tarih) => reviewedImportRate(v,k,t);

test('GİB: doğrulanan 2027 standart KDV ve IV ÖTV oranları', () => {
  for (const [kod,kdv,otv] of [
    ['851632000019','20','6.7'],
    ['330300100000','20','20'],
    ['640399930000','10','0'],
    ['070200100000','1','0'],
    ['570110100012','10','0'],
    ['480100001000','10','0'],
    ['851640000011','20','0'],
    ['850870000000','20','0'],
  ]) {
    assert.equal(oran('KDV',kod).percent,kdv);
    assert.equal(oran('ÖTV',kod).percent,otv);
    assert.equal(Boolean(oran('ÖTV',kod).notApplicable),otv==='0');
    assert.equal(oran('KDV',kod).verifiedOn,tarih);
  }
});
test('2027 yeni/değişen kodlarda KDV, özel ÖTV ve doğrulanmayan gruplar boş kalır', () => {
  for (const kod of ['401512000011','240411000000','240220900018','090961000011','030289310000','999999999999']) {
    assert.equal(oran('KDV',kod),null,kod);
  }
  for (const kod of ['240411000000','851713000000','999999999999']) assert.equal(oran('ÖTV',kod),null,kod);
});
test('2026 arşivi kendi kaynağıyla kalır, 2028 için varsayım yapılmaz', () => {
  for(const [v,k] of [['KDV','851632000019'],['ÖTV','640399930000']]) {
    assert.notEqual(oran(v,k,'2026-12-31').verifiedOn,tarih);
    assert.equal(oran(v,k,'2028-01-01'),null);
  }
});
// KDV Sirküleri/60 ve özelgelerle 2026 kaydından farklı sonuç veren kodlar (kaynak/2027/kdv-50-60.md, kdv-41-65.md, kdv-72-85.md).
// Koşulludan orana geçen kodda yeni oran, 2026’da sunulan seçeneklerden biridir.
const secimdenOrana = d => /^(510320000010|5505|42023|43|630[56]|630710|650[15]|8424(4|82)|4802|701810)/.test(d) || ['650699100000','830810000011'].includes(d);
// Özelge ve Sirküler 5.8.1: vulkanize kauçuktan iplik; 2026 kaydında genel oran duruyor.
const indirimliye = ['400700000000'];
const genelOran = ['550340000011','420292150000'];
// 2027'de açılan ya da liste metnindeki koşula göre düzeltilen (IV) kodları
const OTV_FARKLI=/^(850760|850980|852341900000|852349|851989|950430900000)/;
test('(IV) sayılı liste 2027: tam açık, koşullu eşya seçime, aksam kapsam dışına', () => {
  const o=k=>otvKarari(k,tarih), yuzde=k=>exciseGuidance(k,tarih)?.choices?.map(s=>s.percent);
  for(const [k,y] of [['160431000000','20'],['330710009011','6.7'],['330720000000','20'],['430110000000','0'],['430310100000','25'],['841821100000','6.7'],['841590009012','6.7'],['851714000012','20'],['852721300000','20'],['852791000000','6.7'],['850980000012','6.7'],['930200000000','20'],['940511500011','20'],['950430100000','20']]) {
    assert.equal(oran('ÖTV',k).percent,y,k); assert.equal(oran('ÖTV',k).verifiedOn,tarih); assert.ok(!oran('ÖTV',k).notApplicable,k);
  }
  for(const k of ['330300900011','430310900016','950430900000','841590001000','850790800000','852852100000']) assert.equal(oran('ÖTV',k).notApplicable,true,k);
  for(const [k,y] of [['330710009019',['6.7','20']],['340111009000',['6.7','0']],['850760100001',['3','0']],['852341900000',['6.7','0']],['852349100000',['6.7','0']],['852589000000',['20','0']],['851989000000',['6.7','0']],['490210000000',['0','20']]]) {
    assert.deepEqual(yuzde(k),y,k); assert.equal(oran('ÖTV',k),null,k);
  }
  assert.equal(o('851713000019').durum,'ozel'); assert.match(exciseGuidance('851713000019',tarih).message,/4\.500 TL/);
  // Doğrulanmadı: katı yakıt koşulu, taklit kürk istisnası, akıllı saat eşleşmesi
  for(const k of ['841919000011','430400000011','430400000012','851713000011']) { assert.equal(o(k),null,k); assert.equal(exciseGuidance(k,tarih),null,k); assert.equal(oran('ÖTV',k),null,k); }
  assert.match(oran('ÖTV','852721300000').authority,/8527\.21\.20, \.52 ve \.59/);
  assert.match(exciseGuidance('490199000019',tarih).choices[1].label,/1117 sayılı Kanun/);
  for(const k of ['330720000000','850760100001']) { assert.equal(otvKarari(k,'2028-01-01'),null); assert.equal(exciseGuidance(k,'2028-01-01'),null); }
  // 2026 kayıtları değişmedi
  assert.equal(otvKarari('852349100000','2026-12-31').oran,'6.7');
});
test('(I)–(III) ve listelerin dışı 2027', () => {
  const yok=k=>assert.equal(oran('ÖTV',k).notApplicable,true,k);
  // Değişmeyen, yeni ve tanımı değişen kodlar; listede yalnız bir bölümü sayılan pozisyonlar
  for(const k of ['847130000000','620342310000','020130100000','381010000013','401512000011','853650800015','940511900011','841912000000','845020000000','330510000000','290250000000']) yok(k);
  const r=oran('ÖTV','847130000000'); assert.match(r.authority,/hiçbirinde/); assert.match(r.source,/ozel-tuketim-vergisi-oran/);
  for(const k of ['271012450011','870323191111','870590801012']) { assert.equal(otvKarari(k,tarih).durum,'ozel',k); assert.equal(oran('ÖTV',k),null,k); assert.ok(exciseGuidance(k,tarih).message,k); }
  // (III): nispi satırlar orana, maktu satırlar özel hesaba
  assert.equal(oran('ÖTV','220210000013').percent,'35'); assert.match(oran('ÖTV','220210000013').source,/13122026_III/);
  for(const k of ['220830300000','240311000000','481310008000']) { assert.equal(otvKarari(k,tarih).durum,'ozel',k); assert.equal(oran('ÖTV',k),null,k); }
  assert.deepEqual(exciseGuidance('200911190000',tarih).choices.map(s=>s.percent),['10','0']);
  assert.equal(oran('ÖTV','871160900011').percent,'37'); assert.match(oran('ÖTV','871160900011').source,/31072026_II_sayili/);
  assert.equal(otvKarari('999999999999',tarih),null);
});
test('açılan bütün kayıtlar iki cetvelde de mevcut ve önceki yılın kararından farklılaşmıyor', () => {
  const once=donemKodlari(donemBul('2026-12-31'));
  const sayac={ KDV:0, ÖTV:0 };
  for(const kod of donemKodlari(donemBul(tarih))) for(const [v,f] of [['KDV',kdvKarari],['ÖTV',otvKarari]]) {
    const k=f(kod,tarih); if(!k)continue;
    sayac[v]++;
    if(v==='ÖTV' && (OTV_FARKLI.test(kod) || !once.has(kod)))continue;
    assert.ok(once.has(kod),kod);
    const eski=f(kod,'2026-12-31');
    if (v === 'KDV' && secimdenOrana(kod)) { assert.equal(eski.durum,'secim',kod); assert.ok(eski.secenekler.some(s => s.oran === k.oran),kod); continue; }
    if (v === 'KDV' && genelOran.includes(kod)) { assert.deepEqual([eski.oran,k.oran],['10','20'],kod); continue; }
    if (v === 'KDV' && indirimliye.includes(kod)) { assert.deepEqual([eski.oran,k.oran],['20','10'],kod); continue; }
    assert.equal(k.durum,eski?.durum,kod);
    assert.equal(k.oran,eski?.oran,kod);
  }
  assert.deepEqual(sayac,{KDV:9239,ÖTV:15834});
});

test('48.02 indirimli KDV yalnız baskı ve yazı kâğıdı için; otomatik oran yok, koşullu rehber var', () => {
  for (const kod of ['480240100000','480220000000']) {
    assert.equal(oran('KDV',kod),null,kod);
    assert.equal(kdvKarari(kod,tarih),null,kod);
    assert.equal(oran('ÖTV',kod).notApplicable,true,kod);
    assert.deepEqual(vatGuidance(kod,tarih).choices.map(s=>s.percent),['10','20']);
  }
});
test('geçersiz takvim günü ve biçimde kısmi oran verilmez', () => {
  for(const t of ['2027-02-29','2027-02-31','2027-04-31','2027-01-00','2027-1-01']) {
    assert.equal(oran('KDV','851632000019',t),null,t);
    assert.equal(oran('ÖTV','851632000019',t),null,t);
  }
});
