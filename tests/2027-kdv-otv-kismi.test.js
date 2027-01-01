import test from 'node:test';
import assert from 'node:assert/strict';
import { reviewedImportRate, kdvKarari, otvKarari, vatGuidance } from '../modules/ithalat-otv-kdv.js';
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
test('2027 yeni/değişen kodlar, özel ÖTV ve doğrulanmayan gruplar boş kalır', () => {
  for (const kod of ['401512000011','240411000000','240220900018','090961000011','030289310000','999999999999']) {
    assert.equal(oran('KDV',kod),null,kod);
    assert.equal(oran('ÖTV',kod),null,kod);
  }
  assert.equal(oran('ÖTV','851713000000'),null);
});
test('2026 arşivi kendi kaynağıyla kalır, 2028 için varsayım yapılmaz', () => {
  for(const [v,k] of [['KDV','851632000019'],['ÖTV','640399930000']]) {
    assert.notEqual(oran(v,k,'2026-12-31').verifiedOn,tarih);
    assert.equal(oran(v,k,'2028-01-01'),null);
  }
});
// KDV Sirküleri/60 ve özelgelerle 2026 kaydından farklı sonuç veren kodlar (kaynak/2027/kdv-50-60.md).
const secimdenOrana = d => d === '510320000010' || d.startsWith('5505') || d === '560749190000';
const genelOran = ['550340000011','590210100000','590220100000'];
test('açılan bütün kayıtlar iki cetvelde de mevcut ve önceki yılın kararından farklılaşmıyor', () => {
  const once=donemKodlari(donemBul('2026-12-31'));
  const sayac={ KDV:0, ÖTV:0 };
  for(const kod of donemKodlari(donemBul(tarih))) for(const [v,f] of [['KDV',kdvKarari],['ÖTV',otvKarari]]) {
    const k=f(kod,tarih); if(!k)continue;
    assert.ok(once.has(kod),kod);
    const eski=f(kod,'2026-12-31');
    if (v === 'KDV' && secimdenOrana(kod)) { assert.deepEqual([eski.durum,k.oran],['secim','10'],kod); sayac[v]++; continue; }
    if (v === 'KDV' && genelOran.includes(kod)) { assert.deepEqual([eski.oran,k.oran],['10','20'],kod); sayac[v]++; continue; }
    assert.equal(k.durum,eski?.durum,kod);
    assert.equal(k.oran,eski?.oran,kod);
    sayac[v]++;
  }
  assert.deepEqual(sayac,{KDV:4069,ÖTV:2495});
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
