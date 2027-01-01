import test from 'node:test';
import assert from 'node:assert/strict';
import { hizliOtvHesapla } from '../modules/hizli-otv.js';
import { ucuncuListeBul } from '../modules/ucuncu-liste.js';
import { fixed } from '../modules/decimal.js';

const T = '2026-12-28';
const r = kod => ucuncuListeBul(kod, T)[0];
const bira = r('220300100000');
test('bira: nispi ile asgari maktu karşılaştırılır; Aralık 2026 tutarı', () => {
  const a = hizliOtvHesapla(bira, { matrah: '60', litre: '0,5', derece: '5' });
  assert.deepEqual([a.nispi,a.asgari,a.maktu,a.total].map(x => fixed(x)), ['37.80','44.57','0.00','44.57']);
  assert.equal(fixed(hizliOtvHesapla(bira, { matrah:'100', litre:'0,5', derece:'5' }).total), '63.00');
  assert.equal(ucuncuListeBul('220300100000','2026-12-12')[0].asgari, '14.4937');
  assert.equal(ucuncuListeBul('220300100000','2027-01-03').length,1);
  assert.equal(ucuncuListeBul('220300100000','2027-01-04').length,0);
});
test('sigara: toplam PSF, adet ve 20 adet başına maktu', () => {
  const sigara = { cetvel:'B', gtip:'2402.20', oran:'42', birim:'adet', asgari:'2.2953', maktu:'23.7404', maktuBirim:'adet' };
  const a = hizliOtvHesapla(sigara, { matrah:'100', miktar:'20' });
  assert.deepEqual([a.nispi,a.asgari,a.maktu,a.total].map(x=>fixed(x)), ['42.00','45.91','23.74','69.65']);
  assert.throws(() => hizliOtvHesapla(sigara,{matrah:'100',miktar:'1,5'}), /tam sayı/);
});
test('puro, şarap ve saf alkol ölçüleri', () => {
  const puro = hizliOtvHesapla(r('240210000019'),{matrah:'100',miktar:'50'});
  assert.equal(fixed(puro.total),'111.34');
  assert.equal(fixed(hizliOtvHesapla(r('220421000000'),{litre:'0,75'}).total),'53.45');
  assert.equal(fixed(hizliOtvHesapla(r('220860000000'),{litre:'1',derece:'40'}).total),'891.17');
  assert.throws(()=>hizliOtvHesapla(bira,{matrah:'100',litre:'1',derece:'101'}), /%100/);
  assert.throws(()=>hizliOtvHesapla(bira,{litre:'1',derece:'5'}), /matrah/);
  assert.throws(()=>hizliOtvHesapla(null,{}), /Doğrulanmış/);
});
