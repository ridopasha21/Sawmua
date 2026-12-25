import { validDate } from '../hesaplama.js';
import { donemBul, donemKodlari } from '../modules/donem.js';
import { kulturUygulanmaz } from '../modules/kultur-kesintisi.js?v=kemt-kultur';
import { kapsamUyarisi } from '../modules/veri-kapsami.js';
import { trtBandrolSatirlari, trtOlasi } from '../modules/vergi-onlem.js';

// Arşiv, bu iki alanı saklamaz. Sadece doğrulanabilir liste sonucunu doldur.
export function arsivOpsiyonelVergiler(gtip,date){
  const d=String(gtip??'').replaceAll('.','');
  const taxes={};
  if(!/^\d{12}$/.test(d)||!validDate(date)||kapsamUyarisi(date))return taxes;
  const donem=donemBul(date), degisiklik=donem.degisiklik;
  if(!donemKodlari(donem).has(d)||(date<degisiklik.yururluk&&degisiklik.eklenen.includes(d)))return taxes;
  if(kulturUygulanmaz(d,date))taxes.culture={amount:'0'};
  const rates=[...new Set(trtBandrolSatirlari(d).map(s=>s.oran))];
  if(rates.length===1)taxes.trt={rate:rates[0]};
  else if(!rates.length&&!trtOlasi(d).length)taxes.trt={amount:'0'};
  return taxes;
}
