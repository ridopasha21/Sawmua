import { validDate } from '../hesaplama.js';
import { kulturUygulanmaz } from '../modules/kultur-kesintisi.js?v=kemt-kultur';
import { trtOlasi } from '../modules/vergi-onlem.js';
import { calculateItem } from './calculate.js?v=kdv-matrah-onayi';
import { asTl,cents,kemtTaxColumns,moneyKeys,taxColumns } from './model.js?v=kdv-matrah-onayi';

const fieldsToCheck=[...moneyKeys,'directValue','otvFixed','otvApplied',...taxColumns.map(([key])=>key)];

// Bir önizleme üretir. Kaleme sonuç yazmaz, arşiv oranı veya onaysız CIF aktarmaz.
export function arsivOnHesap(row,direction='İthalat'){
  if(direction!=='İthalat'||row._calcStale)return null;
  try {
    if(!row._bankReview){
      if(!row._bankDate||!row.directValue||row.cif||row.value)return null;
      const vergiler=kemtTaxColumns.map(([key])=>cents(row[key]));
      if(vergiler.some(a=>a===null))return null;
      const tax=vergiler.reduce((a,b)=>a+b,0n), value=cents(row.directValue)+tax;
      return {fields:{...row,tax:asTl(tax),value:asTl(value)},label:asTl(value)+' TL · CIF onaysız'};
    }
    const date=row._bankReview.date, cif=row.cif;
    if(!validDate(date)||(!row.directValue&&!cif)||
      fieldsToCheck.some(key=>key!=='directValue'&&(key!=='cif'||!cif)&&row[key]))return null;
    const taxes={};
    if(kulturUygulanmaz(String(row.gtip??'').replaceAll('.',''),date))taxes.culture={amount:'0'};
    if(!trtOlasi(row.gtip).length)taxes.trt={amount:'0'};
    const result=calculateItem({...row,quantity:String(row.quantity).replace(',','.')},{
      ...(cif?{cif}:{directValue:row.directValue}),standardImport:true,useTariff:true,taxDate:date,taxes
    },direction);
    const fields={...result.fields,tax:'',value:''};
    if(result.missingTariff.length||result.knownTax==='')return {fields,label:''};
    const tax=cents(result.knownTax), value=cif?cents(cif)+tax:cents(result.directTotal);
    fields.tax=asTl(tax);
    if(value!==null)fields.value=asTl(value);
    return {fields,label:value===null?'':asTl(value)+' TL'+(cif?'':' · CIF onaysız')+
      (result.kulceKdvOnHesap?' · külçe düşülmedi':'')};
  }catch{return null;}
}
