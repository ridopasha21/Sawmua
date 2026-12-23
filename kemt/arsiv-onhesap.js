import { validDate } from '../hesaplama.js';
import { arsivOpsiyonelVergiler } from './arsiv-vergileri.js';
import { calculateItem } from './calculate.js?v=kdv-matrah-onayi';
import { asTl,cents,kemtTaxColumns,moneyKeys,taxColumns } from './model.js?v=kdv-matrah-onayi';

const fieldsToCheck=[...moneyKeys,'directValue','otvFixed','otvApplied',...taxColumns.map(([key])=>key)];

// Eski sepet sürümü dört vergiyle tamamlanmış satır yazabiliyordu.
// Yalnız o biçime uyan satırı yeniden incelemeye al; kıymet, oran girdileri ve doğrulanmış eski satırlar korunur.
export function eskiArsivVergileriniKontrolEt(row){
  const date=row._bankDate, prior=row._savedCalc;
  if(!validDate(date)||row._calcDirection!=='İthalat'||row._calcStale||row._bankReview||
    prior?.taxDate!==date||prior.complete!==true)return row;
  const optional=['trt','culture'];
  if(optional.some(key=>String(row[key]??'').trim()||Object.values(prior.taxes?.[key]??{}).some(x=>String(x??'').trim())))return row;
  const known=arsivOpsiyonelVergiler(row.gtip,date);
  if(optional.every(key=>known[key]?.amount==='0'))return row;
  return {...row,...Object.fromEntries(['tax','value',...taxColumns.map(([key])=>key)].map(key=>[key,''])),
    _savedCalc:{...prior,complete:false},_bankReview:{date,archivedDate:date,opsiyonelBekliyor:true}};
}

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
    const taxes=arsivOpsiyonelVergiler(row.gtip,date);
    const optionalNames={trt:'TRT bandrolü',culture:'kültür kesintisi'};
    const pending=Object.keys(optionalNames).filter(key=>!taxes[key]);
    // Yalnız koşullu ön hesap için; doğrulanmamış iki vergi gösterilen satıra veya kayda yazılmaz.
    for(const key of pending)taxes[key]={amount:'0'};
    const result=calculateItem({...row,quantity:String(row.quantity).replace(',','.')},{
      ...(cif?{cif}:{directValue:row.directValue}),standardImport:true,useTariff:true,taxDate:date,taxes
    },direction);
    const fields={...result.fields,tax:'',value:''};
    for(const key of pending)fields[key]='';
    if(result.missingTariff.length||result.knownTax==='')return {fields,label:''};
    const tax=cents(result.knownTax), value=cif?cents(cif)+tax:cents(result.directTotal);
    fields.tax=asTl(tax);
    if(value!==null)fields.value=asTl(value);
    return {fields,label:value===null?'':asTl(value)+' TL'+(cif?'':' · CIF onaysız')+
      (result.kulceKdvOnHesap?' · külçe düşülmedi':'')+(taxes.trt.rate?' · TRT: yayın alabilen cihazın ticari ithalatı varsayıldı':'')+
      (pending.length?' · '+pending.map(k=>optionalNames[k]).join(' ve ')+' doğrulanmadı; uygulanmıyorsa':'')};
  }catch{return null;}
}
