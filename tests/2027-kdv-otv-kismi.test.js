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
  // 24. fasıl KDV'si kaynak/2027/kdv-tarim.md, kalan yeni kodlar kdv-yeni-kodlar.md ile işlendi; yeni açılan gıda kodunda oran yalnız seçime sunulur.
  for (const kod of ['401512000011','401490000013','848180810021','160100910011','090961000011','030289310000','999999999999']) {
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
const secimdenOrana = d => /^(510320000010|5505|42023|43|630[56]|630710|650[15]|8424(4|82)|4802|701810|90112010|90178010901|90200010|902219|902229|90251900110)/.test(d) || ['650699100000','830810000011'].includes(d);
