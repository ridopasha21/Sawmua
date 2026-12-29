import { cents, asTl } from '../kemt/model.js';
import { calculateItem } from '../kemt/calculate.js';
import { normalizeTariff, validDate } from '../hesaplama.js';
import { kulceDusumluKdv } from './ithalat-otv-kdv.js?v=kulce-kdv';
import { decimal, divideBy, fixed, mul } from './decimal.js';
import { birimCarpimi } from '../kemt/birim.js?v=sepet-tarih';
import { arsivOpsiyonelVergiler } from '../kemt/arsiv-vergileri.js';

const KEY='saw-gumruk-tax-recipes-v1', LIMIT=250;
const applicable=[['GV','gv'],['İGV','igv'],['ÖTV','otvTotal'],['KDV','kdv']];
const text=v=>String(v??'').trim();
// Eski kayıtlar CIF olduğunu ispatlamaz; birimli akışın mevcut CIF davranışı saklıdır.
const cifKaydi=r=>r?.valueBasis==='CIF'||birimliMi(r);
// Birimli kayıt (gram, kg vb.): ondalık miktar, kıymet = miktar × birim kıymet (CIF). Adet kayıtlarından ayrı tutulur.
export const birimliMi=r=>Boolean(r&&!r.otv&&r.unit&&r.unit!=='adet');
const ondalikMiktar=v=>{const s=text(v).replace(',','.');if(!/^\d{1,12}(?:\.\d{1,6})?$/.test(s)||Number(s)<=0)throw new Error('Miktar pozitif sayı olmalı.');return s.replace(/(\.\d*?)0+$/,'$1').replace(/\.$/,'');};
const birimTl=v=>{const s=text(v);let n=/,/.test(s)?s.replace(/\./g,'').replace(',','.'):/^[1-9]\d{0,2}(\.\d{3})+$/.test(s)?s.replace(/\./g,''):s;
  n=n.replace(/^(\d+\.\d{2})0+$/,'$1');if(!/^\d{1,13}(?:\.\d{1,2})?$/.test(n))throw new Error('Havuz için birim kıymet kuruş hassasiyetinde olmalı (ör. 6.150,00).');return cents(n);};
const count=v=>{
  const s=text(v);
  if(!/^\d{1,8}$/.test(s)||+s<1)throw new Error('Adet pozitif tam sayı olmalı.');
  return BigInt(s);
};
export const todayTR=()=>new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Istanbul'}).format(new Date());
export function fromGeneral(name, quantity, input, result) {
  const label=text(name);
  if(!label||label.length>120)throw new Error('En fazla 120 karakterlik bir ürün adı yazın.');
  if(!result?.totals||result.preliminary||input.autoTaxBase!=='yes'||input.bandrolMode!=='none'
     ||text(input.taxBaseExtras)&&cents(input.taxBaseExtras)!==0n
     ||result.rows.find(r=>r.key==='Diğer')?.amount!=='0.00')
    throw new Error('Bu sürüm yalnız tamamlanmış, bandrolsüz ve ilave yükümlülüğü olmayan standart nispi hesapları saklar.');
  if(['manualOtvBase','manualKdvBase','manualOtvAmount','manualKdvAmount'].some(k=>text(input[k])))
    throw new Error('Manuel özel matrah veya doğrudan vergi tutarı adede göre otomatik çoğaltılmaz.');
  const gtip=normalizeTariff(input.gtip);
  if(!gtip||!validDate(input.date)||gtip.startsWith('24'))throw new Error('Standart eşya GTİP’i ve vergiye esas tarih gerekli.');
  const rates=Object.fromEntries(applicable.map(([name,key])=>{
    const line=result.rows.find(r=>r.key===name);
    const m=line?.rate.match(/^%(\d+(?:[.,]\d+)?)$/);
    if(!m)throw new Error('Bu vergi hesabında adede göre tekrarlanabilir dört oran bulunamadı.');
    return [key,{rate:m[1].replace(',','.'),source:line.manual?'Kullanıcı girişi':line.source||'',since:line.manual?'':line.start||''}];
  }));
  const amount=cents(input.value), qty=count(quantity);
  if(amount===null||amount<=0n||amount%qty!==0n)
     throw new Error('Kıymet adede tam kuruş olarak bölünmeli; arşivde birim kıymet saklanır.');
  return {id:crypto.randomUUID(),name:label,gtip,date:input.date,unitValue:asTl(amount/qty),rates};
}
// KEMTV kalem hesabını ürün havuzuna çevirir. Kayıt, makeItem ile yeniden üretildiğinde
// aynı dört vergi tutarını vermiyorsa kabul edilmez; havuz hiçbir zaman farklı tutar üretmez.
// Özel ÖTV (sigara yardımcısı veya III sayılı liste) havuz kaydı: oran ve tutarlar resmî kayıttan, ölçüler bir birim eşya başına.
// Birim başına değer tam bölünmüyorsa (ör. 7 pakete 100 TL PSF) kayıt yapılmaz; havuz yaklaşık tutar üretmez.
const tam=(v,label)=>{const s=fixed(v,8).replace(/\.?0+$/,'');if(decimal(s,label)[0]*v[1]!==v[0]*decimal(s,label)[1])throw new Error(label+' birim başına tam bölünmüyor; bu miktarla havuza kaydedilmez.');return s;};
const birimBasina=(v,qty,label)=>tam(divideBy(decimal(v,label,{positive:true}),qty),label);
function ozelOtvKaydi(yol,request,line,qty){
  if(yol==='sigara'){
    const r=line.rule;
    const adet=decimal(request.exciseCount,'Sigara adedi',{positive:true,integer:true});
    return {yol,oran:r.percent,asgari:r.minimum,birim:'adet',maktu:r.specific,
      olcu:tam(divideBy(adet,qty),'Sigara adedi'),maktuBirim:tam(divideBy(divideBy(adet,qty),r.packageSize),'Paket sayısı'),
      psf:birimBasina(request.exciseRetail,qty,'Perakende satış fiyatı'),kaynak:r.authority+' · '+r.source,yururluk:r.start};
  }
  if(text(request.ozelMatrah))throw new Error('Elle girilen özel ÖTV matrahı adede göre çoğaltılmaz.');
  const birim=request.ozelBirim, k={yol,oran:text(request.ozelOran)||'0',asgari:text(request.ozelAsgari)||'0',birim,
    maktu:text(request.ozelMaktu)||'',kaynak:text(request.ozelKaynak).slice(0,300),yururluk:request.ozelYururluk};
  if(birim==='adet'||birim==='gram')k.olcu=birimBasina(request.ozelMiktar,qty,'Vergi birimi miktarı');
  else {k.litre=birimBasina(request.ozelLitre,qty,'Hacim');if(birim!=='litre')k.derece=text(request.ozelDerece);}
  if(k.maktu&&decimal(k.maktu,'Maktu ÖTV')[0]!==0n)k.maktuBirim=birimBasina(request.ozelMaktuAdet,qty,'Maktu vergi birimi sayısı');
  if(text(request.ozelPsf))k.psf=birimBasina(request.ozelPsf,qty,'Perakende satış fiyatı');
  return k;
}
const carp=(v,qty)=>v===undefined||v===''?'':fixed(mul(decimal(v,'Havuz ölçüsü'),[qty,1n]),8).replace(/\.?0+$/,'');
function ozelOtvIstegi(o,qty){
  return {ozelOtv:true,ozelOran:o.oran,ozelAsgari:o.asgari,ozelBirim:o.birim,ozelMiktar:carp(o.olcu,qty),ozelLitre:carp(o.litre,qty),
    ozelDerece:o.derece??'',ozelMaktu:o.maktu??'',ozelMaktuAdet:carp(o.maktuBirim,qty),ozelPsf:carp(o.psf,qty),
    ozelKaynak:o.kaynak,ozelYururluk:o.yururluk};
}
const OTHER_KEMT_TAXES=['tkf','emy','trt','kkdf','tutunFon','otherTax','culture'];
const zeroOrBlank=v=>!text(v)||cents(v)===0n;
// Uygulanmayan ÖTV için açıkça girilen 0 TL, miktar değişse de 0 kalır.
// Boş alan veya pozitif doğrudan tutar oran değildir; ikisi de havuza taşınmaz.
function kemtHavuzOrani(result, kind, key) {
  const line=result.audit.find(a=>a.key===key), rate=text(line?.rate).replace(',','.');
  if(key==='otvTotal'&&line?.manual&&line.amount==='0,00'&&!rate)
    return {rate:'0',source:'Kullanıcı girişi',since:''};
  if(!line||line.manual||!/^\d{1,8}(?:\.\d{1,8})?$/.test(rate))
    throw new Error(kind+': Havuz için oranla hesaplanmış bir tutar gerekli (doğrudan tutar saklanmaz).');
  return {rate,source:line.rule?.source||'Kullanıcı girişi',since:line.rule?.start||''};
}
export function fromKemt(name, row, request, result) {
  const label=text(name);
  if(!label||label.length>120)throw new Error('Havuz için en fazla 120 karakterlik bir ürün adı yazın.');
  if(result?.direction!=='İthalat')throw new Error('Havuza yalnız ithalat yönündeki hesaplar kaydedilir.');
  if(result.kdvMatrahOnayli){
    // Bu onay yalnız mevcut belgeye ait. Havuzda vergi, matrah ve külçe hesabı tutulmaz.
    const gtip=normalizeTariff(row?.gtip), unit=text(row.unit).toLocaleLowerCase('tr-TR');
    if(!gtip||gtip.replaceAll('.','').length!==12||!validDate(request.taxDate)||!kulceDusumluKdv(gtip,request.taxDate))
      throw new Error('Özel KDV’li ürün için GTİP ve vergiye esas tarih gerekli.');
    if(!/^[\p{L} ]{1,20}$/u.test(unit))throw new Error('Havuz için miktar birimini yazın (ör. gram).');
    const qty=unit==='adet'?String(count(row.quantity)):ondalikMiktar(row.quantity);
    const total=cents(result.fields.cif);
    if(total===null||total<=0n)throw new Error('Havuz için geçerli CIF kıymeti gerekli.');
    const [n,d]=decimal(qty,'Miktar',{positive:true});
    const birim=fixed([total*d,n*100n],2);
    if(cents(birim)<=0n||birimCarpimi(qty,birim)!==plainTl(total))
      throw new Error('Kıymet, miktar × kuruş hassasiyetindeki birim kıymet ile tutmuyor.');
    return {id:crypto.randomUUID(),name:label,gtip,date:request.taxDate,unit,unitValue:asTl(cents(birim)),rates:{},valueOnly:true};
  }
  if(request?.standardImport!==true)throw new Error('Havuza kaydetmek için standart ithalat matrahını açın.');
  if(result.provisionalBasis==='FOB')throw new Error('Yalnız FOB ile yapılan ön hesap havuza kaydedilmez. Kıymet veya CIF girin.');
  if(request.pureSpecific)throw new Error('Salt maktu ÖTV hesabı havuza kaydedilmez.');
  if(text(request.vatExtras)&&cents(request.vatExtras)!==0n)throw new Error('Matraha eklenen diğer giderler havuzda saklanmaz.');
  if(OTHER_KEMT_TAXES.some(key=>!zeroOrBlank(result.fields?.[key])))
    throw new Error('TRT bandrolü, kültür kesintisi veya diğer yükümlülük içeren hesaplar havuza kaydedilmez.');
  const gtip=normalizeTariff(row?.gtip);
  if(!gtip||gtip.replaceAll('.','').length!==12)throw new Error('Havuz için 12 haneli GTİP gerekli.');
  if(!validDate(request.taxDate))throw new Error('Havuz için vergiye esas tarihi girin.');
  const otvLine=result.audit.find(a=>a.key==='otvTotal');
  const ozelYol=request.ozelOtv?'ozel':otvLine?.rule?.method==='sigara'?'sigara':otvLine?.rule&&!['nispi',undefined].includes(otvLine.rule.method)?'baska':null;
  if(ozelYol==='baska')throw new Error('Bu ÖTV türü (ör. bira) havuzda henüz saklanmıyor.');
  if(!ozelYol&&/^2[24]/.test(gtip.replaceAll('.','')))throw new Error('Alkol ve tütünde ÖTV, özel ÖTV hesabıyla (sigara yardımcısı veya III sayılı liste) yapılmalı.');
  const unit=text(row.unit);
  if(text(request.unitValue)&&!ozelYol&&unit.toLocaleLowerCase('tr-TR')!=='adet'){
    if(!/^[\p{L} ]{1,20}$/u.test(unit))throw new Error('Havuz için miktar birimini yazın (ör. gram).');
    const qty=ondalikMiktar(row.quantity), birim=birimTl(request.unitValue);
    const total=cents(result.fields.cif)??cents(result.fields.directValue);
    if(birim===null||birim<=0n||total===null||birimCarpimi(qty,(birim/100n)+'.'+String(birim%100n).padStart(2,'0'))!==(total/100n)+'.'+String(total%100n).padStart(2,'0'))
      throw new Error('Kıymet, miktar × birim kıymet ile tutmuyor; havuza kaydedilmedi.');
    const rates=Object.fromEntries(applicable.map(([kind,key])=>[key,kemtHavuzOrani(result,kind,key)]));
    const recipe={id:crypto.randomUUID(),name:label,gtip,date:request.taxDate,unit,unitValue:asTl(birim),rates};
    if([request.kulceMilyem,request.kulceFiyat].some(v=>text(v))){
      if(ondalikMiktar(request.kulceGram)!==qty)throw new Error('Külçe düşümünde has gram miktara eşit değil; havuza kaydedilmedi.');
      recipe.kulce={milyem:text(request.kulceMilyem).replace(',','.'),fiyat:text(request.kulceFiyat)};
    }
    const check=makeItem(recipe,qty,recipe.date);
    const differs=applicable.filter(([,key])=>check[key]!==result.fields[key]);
    if(differs.length)throw new Error('Havuzdan yeniden hesap aynı tutarı vermiyor ('+differs.map(([k])=>k).join(', ')+'). Kayıt yapılmadı.');
    return recipe;
  }
  if(ozelYol?!/^[\p{L} ]{1,20}$/u.test(unit):unit.toLocaleLowerCase('tr-TR')!=='adet')
    throw new Error(ozelYol?'Havuz için miktar birimini yazın (ör. adet, paket, karton, şişe).':'Havuzdaki ürünler adet birimiyle saklanır.');
  const qty=count(row.quantity);
  const total=cents(result.fields.directValue)??cents(result.fields.cif);
  if(total===null||total<=0n||total%qty!==0n)
    throw new Error('Kıymet adede tam kuruş olarak bölünmeli; havuzda birim kıymet saklanır.');
  const rates=Object.fromEntries(applicable.filter(([,key])=>!(ozelYol&&key==='otvTotal'))
    .map(([kind,key])=>[key,kemtHavuzOrani(result,kind,key)]));
  const recipe={id:crypto.randomUUID(),name:label,gtip,date:request.taxDate,unitValue:asTl(total/qty),rates};
  if(result.complete&&cents(result.fields.cif)!==null)recipe.valueBasis='CIF';
  if(ozelYol){recipe.unit=unit;recipe.otv=ozelOtvKaydi(ozelYol,request,otvLine,qty);}
  const check=makeItem(recipe,String(qty),recipe.date);
  const differs=applicable.filter(([,key])=>check[key]!==result.fields[key]);
  if(differs.length)throw new Error('Havuzdan yeniden hesap aynı tutarı vermiyor ('+differs.map(([k])=>k).join(', ')+'). Kayıt yapılmadı.');
  return recipe;
}
// KEMT’te Kaydet ve havuza ekle seçildiğinde çağrılır. Kalemin belgeye kaydını hiçbir durumda engellemez:
// uygun değilse veya depolama okunamıyorsa yalnız nedenini döndürür.
const sameRates=(a,b)=>applicable.every(([,key])=>a.rates[key]?.rate===b.rates?.[key]?.rate);
export function autoPool(name, row, request, result, storage=localStorage) {
  let recipe;
  try {recipe=fromKemt(name,row,request,result);}
  catch(e){return {saved:false,message:'Havuza eklenmedi: '+e.message};}
  try {
    const twin=readBank(storage).find(r=>r.name.toLocaleLowerCase('tr-TR')===recipe.name.toLocaleLowerCase('tr-TR')&&r.date===recipe.date);
    const same=twin&&twin.gtip===recipe.gtip&&(twin.unit??'adet')===(recipe.unit??'adet')&&twin.unitValue===recipe.unitValue&&Boolean(recipe.valueOnly)===Boolean(twin.valueOnly)&&sameRates(recipe,twin)&&
      JSON.stringify(twin.otv??null)===JSON.stringify(recipe.otv??null)&&JSON.stringify(twin.kulce??null)===JSON.stringify(recipe.kulce??null);
    if(same&&recipe.valueBasis==='CIF'&&!cifKaydi(twin)){
      // Aynı ürün ve vergi tarifinin yeniden hesaplanıp CIF olarak kaydedilmesi eski kaydı tamamlar.
      storage.setItem(KEY,JSON.stringify(readBank(storage).map(r=>r.id===twin.id?{...r,valueBasis:'CIF'}:r)));
      return {saved:true,recipe:{...twin,valueBasis:'CIF'},message:'“'+recipe.name+'” havuz kaydında CIF olarak güncellendi.'};
    }
    if(twin)return {saved:false,message:same&&cifKaydi(twin)===cifKaydi(recipe)
      ?'“'+recipe.name+'” bu tarihle havuzda zaten var.'
      :'Havuzda aynı ad ve tarihli farklı bir kayıt var; eskisi korundu. Değiştirmek için eski kaydı silip kalemi yeniden kaydet.'};
    storeRecipe(recipe,storage);
  } catch(e){return {saved:false,message:'Havuza eklenmedi: '+e.message};}
  return {saved:true,recipe,message:'“'+recipe.name+'” havuza eklendi.'+(recipe.valueOnly?' Yalnız birim kıymet saklandı; KDV yeniden kontrol edilecek.':'')};
}
// Arama için: Türkçe küçük harf + ı/i farkı yok sayılır (AIRWRAP ↔ Airwrap, İPEK ↔ ipek).
const fold=v=>text(v).normalize('NFC').toLocaleLowerCase('tr-TR').replaceAll('ı','i').replace(/\s+/g,' ');
const plainTl=v=>(v/100n).toString()+'.'+(v%100n).toString().padStart(2,'0');
const trDate=d=>d.split('-').reverse().join('.');
// Eşya adı tam eşleşirse havuz kaydını seçer. Aynı adda birden çok tarih varsa vergiye esas tarihe
// ait kayıt, yoksa en yeni kayıt seçilir.
export function findRecipe(entries, name, taxDate='') {
  const key=fold(name);
  if(!key)return null;
  const same=entries.filter(r=>fold(r.name)===key);
  return same.find(r=>r.date===taxDate)??same.sort((a,b)=>b.date.localeCompare(a.date))[0]??null;
}
// Hesap formuna yazılacak değerler. Oranlar yalnız kayıtla aynı vergiye esas tarihte verilir;
// başka tarihte null döner (bilinmeyen oran sıfır sayılmaz). Bandrol ve kesinti doldurulmaz.
export function recipeFill(recipe, {quantity='', taxDate=''}={}) {
  const unit=cents(recipe?.unitValue);
  if(!recipe||unit===null||unit<=0n)throw new Error('Havuz kaydı okunamadı.');
  const birimli=birimliMi(recipe);
  let qty=/^\d{1,8}$/.test(text(quantity))&&Number(quantity)>=1?text(quantity):'1';
  if(birimli){try{qty=ondalikMiktar(quantity);}catch{qty='1';}}
  const date=validDate(taxDate)?taxDate:recipe.date;
  const sameDate=date===recipe.date;
  const rates=sameDate&&!recipe.valueOnly?Object.fromEntries(applicable.map(([,key])=>[key,text(recipe.rates?.[key]?.rate)])):null;
  const cif=!recipe.valueOnly&&!birimli&&sameDate&&cifKaydi(recipe)?plainTl(unit*BigInt(qty)):'';
  return {gtip:recipe.gtip,unit:recipe.unit||'adet',quantity:qty,otv:recipe.otv??null,birimli,unitValue:plainTl(unit),cif,directValue:birimli||cif?'':plainTl(unit*BigInt(qty)),taxDate:date,rates,
    note:recipe.valueOnly?'Ürün havuzundan birim kıymet geldi. Önceki vergiler aktarılmadı; külçe düşümünü ve KDV’yi yeniden kontrol et.':sameDate
      ?'Havuzdan dolduruldu: “'+recipe.name+'” ('+trDate(recipe.date)+').'+(recipe.otv?' Özel ÖTV ölçüleri (adet, gram, litre, perakende fiyat) miktara göre yeniden girilmeli; sepetten eklemek bunu kendiliğinden yapar.':'')+' Otomatik gelmeyen bandrol veya kültür kesintisi varsa ayrıca belirt, sonra Hesapla’ya bas.'
      :'Havuz kaydı '+trDate(recipe.date)+' tarihli. Oranlar '+trDate(date)+' için doldurulmadı: doğrulanmış kayıt varsa otomatik gelir, yoksa elle gir.'};
}
export function readBank(storage=localStorage) {
  const raw=storage.getItem(KEY);
  const entries=raw?JSON.parse(raw):[];
  if(!Array.isArray(entries)||entries.length>LIMIT)throw new Error('Kayıtlı hesaplar okunamadı.');
  return entries;
}
export function storeRecipe(recipe, storage=localStorage) {
  const rows=readBank(storage);
  const existing=rows.findIndex(r=>r.name.toLocaleLowerCase('tr-TR')===recipe.name.toLocaleLowerCase('tr-TR')&&r.date===recipe.date);
  if(existing>=0)throw new Error('Bu ürün ve tarih zaten kayıtlı. Değiştirmek için KEMTV listesinden eski kaydı silin.');
  if(rows.length>=LIMIT)throw new Error('Kayıt sınırı (250) doldu.');
  storage.setItem(KEY,JSON.stringify([...rows,recipe]));
}
export function removeRecipe(id,storage=localStorage) {
  storage.setItem(KEY,JSON.stringify(readBank(storage).filter(r=>r.id!==id)));
}
// Farklı tarihli arşiv yalnız kalem şablonudur; kayıtlı vergi/külçe/özel ÖTV aktarılmaz.
export const arsivKulceEksik=(recipe,date)=>recipe?.valueOnly===true||((!recipe?.kulce||recipe.date!==date)&&Boolean(kulceDusumluKdv(recipe?.gtip,date)));
export function makeCartItem(recipe, quantity, date) {
  if(!recipe)throw new Error('Kayıtlı ürünü seçin.');
  if(!validDate(date)||!validDate(recipe.date))throw new Error('Geçerli bir vergiye esas tarih seçin.');
  const sameDate=recipe.date===date, eksikKulce=arsivKulceEksik(recipe,date);
  const optional=sameDate?arsivOpsiyonelVergiler(recipe.gtip,date):{};
  const opsiyonelBekliyor=sameDate&&!(optional.trt?.amount==='0'&&optional.culture?.amount==='0');
  if(sameDate&&!eksikKulce&&!opsiyonelBekliyor)return makeItem(recipe,quantity,date,optional);
  const birimli=birimliMi(recipe), qty=birimli?ondalikMiktar(quantity):count(quantity);
  const value=cents(recipe.unitValue);
  if(value===null||value<=0n)throw new Error('Kayıtlı birim kıymet geçersiz.');
  const amount=birimli?birimCarpimi(qty,plainTl(value)):plainTl(value*qty);
  if(amount===null)throw new Error('Kayıtlı kıymet miktara göre hesaplanamadı.');
  return {description:recipe.name,gtip:normalizeTariff(recipe.gtip),quantity:String(qty),unit:recipe.unit||'adet',
    ...(!recipe.valueOnly&&sameDate&&(recipe.valueBasis==='CIF'||(opsiyonelBekliyor&&!eksikKulce&&cifKaydi(recipe)))?{cif:amount}:{directValue:amount}),
    _bankReview:{date,archivedDate:recipe.date,...(eksikKulce?{kulceBekliyor:true}:{}),...(opsiyonelBekliyor?{opsiyonelBekliyor:true}:{})}};
}
export function makeItem(recipe, quantity, date, optional={}) {
  if(!recipe)throw new Error('Kayıtlı ürünü seçin.');
  if(recipe.valueOnly)throw new Error('Bu kayıt yalnız kıymet içeriyor; KDV’yi yeniden hesaplayın.');
  if(!validDate(date)||recipe.date!==date)throw new Error('Bu kayıt seçilen hesap tarihine ait değil. Yeni tarih için oran ve birim kıymeti kontrol edip hesabı yeniden kaydedin.');
  const birimli=birimliMi(recipe);
  const qty=birimli?ondalikMiktar(quantity):count(quantity);
  const value=cents(recipe.unitValue);
  if(value===null||value<=0n)throw new Error('Kayıtlı birim kıymet geçersiz.');
  const row={description:recipe.name,gtip:normalizeTariff(recipe.gtip),quantity:String(qty),unit:recipe.unit||'adet'};
  const taxes=Object.fromEntries(applicable.filter(([,key])=>!(recipe.otv&&key==='otvTotal')).map(([,key])=>{
    const rate=text(recipe.rates?.[key]?.rate);
    if(!/^\d{1,8}(?:\.\d{1,8})?$/.test(rate))throw new Error('Kayıtlı oran geçersiz.');
    return [key,{rate}];
  }));
  const birimPlain=(value/100n)+'.'+String(value%100n).padStart(2,'0');
  const request={taxDate:date,...(birimli?{cif:birimCarpimi(qty,birimPlain),unitValue:recipe.unitValue,...(recipe.kulce?{kulceGram:String(qty),kulceMilyem:recipe.kulce.milyem,kulceFiyat:recipe.kulce.fiyat}:{})}:cifKaydi(recipe)?{cif:plainTl(value*qty),unitValue:recipe.unitValue}:{directValue:plainTl(value*qty)}),standardImport:true,complete:true,taxes:{...taxes,...optional},
    ...(recipe.otv?{taxDate:date,...ozelOtvIstegi(recipe.otv,qty)}:{})};
  const result=calculateItem(row,request,'İthalat');
  return {...row,...result.fields,_savedCalc:request,_calcDirection:'İthalat',_bankDate:date};
}

const BACKUP_FORMAT='saw-gumruk-urun-arsivi';
export const BACKUP_MAX_BYTES=512*1024;
const backupKey=recipe=>recipe.name.trim().normalize('NFC').toLocaleLowerCase('tr-TR')+'\u0000'+recipe.date;
function backupRecipe(raw){
  if(!raw||typeof raw!=='object'||Array.isArray(raw))throw new Error('Ürün kaydı geçersiz.');
  const name=typeof raw.name==='string'?raw.name.trim().normalize('NFC'):'';
  if(!name||name.length>120||/[\u0000-\u001f\u007f]/.test(name))throw new Error('Ürün adı geçersiz.');
  const date=raw.date;
  if(!validDate(date))throw new Error('Hesap tarihi geçersiz.');
  const gtip=typeof raw.gtip==='string'?normalizeTariff(raw.gtip):null;
  if(!gtip||(/^2[24]/.test(gtip.replaceAll('.',''))&&!raw.otv))throw new Error('GTİP bu arşiv türüne uygun değil.');
  const value=typeof raw.unitValue==='string'?cents(raw.unitValue):null;
  if(value===null||value<=0n)throw new Error('Birim kıymet geçersiz.');
  const otv=raw.otv?yedekOtv(raw.otv):null;
  const unit=otv?(typeof raw.unit==='string'&&/^[\p{L} ]{1,20}$/u.test(raw.unit)?raw.unit:'adet'):(typeof raw.unit==='string'&&raw.unit!=='adet'&&/^[\p{L} ]{1,20}$/u.test(raw.unit)?raw.unit:undefined);
  const valueOnly=raw.valueOnly===true;
  if(valueOnly){
    if(!kulceDusumluKdv(gtip,date))throw new Error('Kıymet kaydı bu GTİP ve tarih için desteklenmiyor.');
    return {name,gtip,date,unitValue:asTl(value),rates:{},valueOnly:true,...(unit?{unit}:{})};
  }
  const rates=Object.fromEntries(applicable.filter(([,key])=>!(otv&&key==='otvTotal')).map(([,key])=>{
    const r=raw.rates?.[key];
    if(typeof r?.rate!=='string'||!/^\d{1,8}(?:\.\d{1,8})?$/.test(r.rate))throw new Error('Vergi oranı geçersiz: '+key+'.');
    const source=typeof r.source==='string'&&r.source.length<=300&&
      (r.source==='Kullanıcı girişi'||/^https:\/\//i.test(r.source))?r.source:'';
    const since=validDate(r.since)&&r.since<=date?r.since:'';
    return [key,{rate:r.rate,source,since}];
  }));
  let kulce;
  if(raw.kulce!==undefined&&raw.kulce!==null&&raw.kulce!==''){
    const k=raw.kulce;
    if(!unit||typeof k!=='object'||!/^\d{1,4}(?:\.\d{1,3})?$/.test(String(k.milyem))||Number(k.milyem)<=0||Number(k.milyem)>1000||!/^[\d.,]{1,24}$/.test(String(k.fiyat)))
      throw new Error('Külçe düşümü bilgisi geçersiz.');
    kulce={milyem:String(k.milyem),fiyat:String(k.fiyat)};
  }
  const basis=text(raw.valueBasis);
  if(basis&&basis!=='CIF')throw new Error('Birim kıymet türü geçersiz.');
  return {name,gtip,date,unitValue:asTl(value),rates,...(basis?{valueBasis:basis}:{}),...(otv?{unit,otv}:unit?{unit}:{}),...(kulce?{kulce}:{})};
}
function yedekOtv(o){
  if(typeof o!=='object'||!['sigara','ozel'].includes(o.yol)||!['adet','gram','litre','saf-litre','litre-derece'].includes(o.birim))throw new Error('Özel ÖTV kaydı geçersiz.');
  const sayi=v=>v===undefined||v===''||(typeof v==='string'&&/^\d{1,15}(?:\.\d{1,8})?$/.test(v));
  for(const k of ['oran','asgari','maktu','olcu','litre','derece','maktuBirim','psf'])if(!sayi(o[k]))throw new Error('Özel ÖTV değeri geçersiz: '+k+'.');
  if(!validDate(o.yururluk)||typeof o.kaynak!=='string'||!o.kaynak||o.kaynak.length>300)throw new Error('Özel ÖTV kaynağı veya yürürlüğü geçersiz.');
  const izin=['yol','oran','asgari','birim','maktu','olcu','litre','derece','maktuBirim','psf','kaynak','yururluk'];
  return Object.fromEntries(izin.filter(k=>o[k]!==undefined).map(k=>[k,o[k]]));
}
function validateBackupEntries(entries){
  if(!Array.isArray(entries)||entries.length>LIMIT)throw new Error('Yedek en fazla '+LIMIT+' ürün içermeli.');
  return entries.map((entry,index)=>{
    try{return backupRecipe(entry);}
    catch(e){throw new Error((index+1)+'. ürün: '+e.message);}
  });
}
export function exportBackup(storage=localStorage){
  const entries=validateBackupEntries(readBank(storage));
  if(!entries.length)throw new Error('Yedeklenecek ürün yok.');
  return JSON.stringify({format:BACKUP_FORMAT,version:1,entries},null,2);
}
export function importBackup(raw,storage=localStorage){
  if(typeof raw!=='string'||new TextEncoder().encode(raw).byteLength>BACKUP_MAX_BYTES)throw new Error('Yedek dosyası en fazla 512 KB olabilir.');
  let parsed;
  try {parsed=JSON.parse(raw.replace(/^\uFEFF/,''));}
  catch {throw new Error('Dosya geçerli bir JSON yedeği değil.');}
  if(parsed?.format!==BACKUP_FORMAT||parsed.version!==1)throw new Error('Bu dosya sawmua ürün arşivi yedeği değil veya sürümü desteklenmiyor.');
  const imported=validateBackupEntries(parsed.entries);
  const current=readBank(storage);
  const seen=new Map(current.map(r=>[backupKey(r),r]));
  const fresh=[], conflicts=[];
  // Aynı ad ve tarihte farklı kıymet veya oran: mevcut kayıt korunur, çakışma adıyla bildirilir (birleştirmede sessizce seçilmez).
  const icerik=r=>JSON.stringify([r.gtip,r.unitValue,r.unit??'adet',cifKaydi(r),Object.fromEntries(applicable.map(([,k])=>[k,r.rates?.[k]?.rate??''])),r.otv??null,r.kulce??null,r.valueOnly===true]);
  for(const recipe of imported){
    const key=backupKey(recipe), eski=seen.get(key);
    if(eski){if(icerik(eski)!==icerik(recipe))conflicts.push(recipe.name+' ('+recipe.date.split('-').reverse().join('.')+')');continue;}
    seen.set(key,recipe);fresh.push({...recipe,id:crypto.randomUUID()});
  }
  if(current.length+fresh.length>LIMIT)throw new Error('Arşiv sınırı '+LIMIT+' ürün. Hiçbir kayıt değiştirilmedi.');
  if(fresh.length)storage.setItem(KEY,JSON.stringify([...current,...fresh]));
  return {added:fresh.length,skipped:imported.length-fresh.length,total:current.length+fresh.length,conflicts};
}

// Excel (xlsx) yedeği: aynı alanlar sütun sütun. Geri yüklemede JSON yedeğiyle aynı doğrulamadan geçer.
const SUTUNLAR=[['name','Ürün adı'],['gtip','GTİP'],['date','Hesap tarihi'],['unit','Birim'],['unitValue','Birim kıymet (TL)'],
  ...[['gv','GV'],['igv','İGV'],['otvTotal','ÖTV'],['kdv','KDV']].flatMap(([k,a])=>[[k+'.rate',a+' oranı (%)'],[k+'.source',a+' kaynağı'],[k+'.since',a+' yürürlüğü']]),
  ['otv.yol','Özel ÖTV yolu'],['otv.oran','Özel ÖTV nispi oran (%)'],['otv.asgari','Asgari maktu (TL)'],['otv.birim','Asgari maktu birimi'],['otv.maktu','Maktu (TL)'],
  ['otv.olcu','Ölçü (bir birim eşyada adet veya gram)'],['otv.litre','Litre (bir birim eşyada)'],['otv.derece','Alkol derecesi'],['otv.maktuBirim','Maktu vergi birimi (bir birim eşyada)'],
  ['otv.psf','Perakende satış fiyatı (bir birim eşyada, TL)'],['otv.kaynak','Özel ÖTV kaynağı'],['otv.yururluk','Özel ÖTV yürürlüğü'],
  ['kulce.milyem','Külçe düşümü milyem'],['kulce.fiyat','Külçe gram fiyatı (TL)'],['valueBasis','Birim kıymet türü'],['valueOnly','Yalnız kıymet kaydı']];
const al=(o,yol)=>yol.split('.').reduce((x,k)=>x?.[k],o);
export function exportRows(storage=localStorage){
  const entries=validateBackupEntries(readBank(storage));
  if(!entries.length)throw new Error('Yedeklenecek ürün yok.');
  return [SUTUNLAR.map(([,b])=>b),...entries.map(e=>SUTUNLAR.map(([k])=>{const v=k.includes('.')&&!k.startsWith('otv.')&&!k.startsWith('kulce.')?al(e.rates,k):al(e,k);return v==null?'':String(v);}))];
}
const tarihCoz=v=>{const s=text(v);if(/^\d{4}-\d{2}-\d{2}$/.test(s))return s;const m=s.match(/^(\d{1,2})\.(\d{1,2})\.(\d{4})$/);
  if(m)return m[3]+'-'+m[2].padStart(2,'0')+'-'+m[1].padStart(2,'0');
  if(/^\d{5}$/.test(s))return new Date(Date.UTC(1899,11,30)+(+s)*864e5).toISOString().slice(0,10);return s;};
const sayiCoz=v=>{const s=text(v);return /^\d+,\d+$/.test(s)?s.replace(',','.'):s;};
export function rowsToBackup(rows){
  if(!Array.isArray(rows)||rows.length<2)throw new Error('Excel dosyasında ürün satırı yok.');
  const bas=rows[0].map(text), yer=SUTUNLAR.map(([,b])=>bas.indexOf(b));
  if(yer.slice(0,5).some(i=>i<0))throw new Error('Bu Excel dosyası sawmua ürün arşivi yedeği değil (başlıklar eksik).');
  const entries=rows.slice(1).filter(r=>r.some(h=>text(h))).map(r=>{
    const e={rates:{}},otv={},kulce={};
    SUTUNLAR.forEach(([k],i)=>{
      const h=yer[i]<0?'':text(r[yer[i]]);
      if(k.startsWith('kulce.')){if(h)kulce[k.slice(6)]=k==='kulce.milyem'?sayiCoz(h):h;return;}
      if(k.startsWith('otv.')){if(h)otv[k.slice(4)]=/yururluk$/.test(k)?tarihCoz(h):['yol','birim','kaynak'].includes(k.slice(4))?h:sayiCoz(h);return;}
      if(k.includes('.')){const [v,a]=k.split('.');(e.rates[v]??={})[a]=a==='since'?tarihCoz(h):a==='rate'?sayiCoz(h):h;return;}
      if(k==='valueOnly'){if(h.toLowerCase()==='true')e.valueOnly=true;return;}
      e[k]=k==='date'?tarihCoz(h):h;
    });
    if(Object.keys(otv).length)e.otv=otv;
    if(Object.keys(kulce).length)e.kulce=kulce;
    for(const [v,r] of Object.entries(e.rates))if(!text(r.rate))delete e.rates[v];
    if(!e.unit)delete e.unit;
    return e;
  });
  return JSON.stringify({format:BACKUP_FORMAT,version:1,entries});
}
