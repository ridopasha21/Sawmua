import { BACKUP_MAX_BYTES, birimliMi, exportBackup, exportRows, importBackup, makeItem, readBank, removeRecipe, rowsToBackup, todayTR } from '../modules/tax-bank.js';
import { xlsxOku, xlsxYaz } from '../modules/xlsx-mini.js';
import { asTl, cents } from './model.js';

const keys=['gv','igv','otvTotal','kdv'];
const money=a=>asTl(a)+' TL';
const taxes=item=>keys.reduce((sum,key)=>sum+(cents(item[key])??0n),0n);
const $=id=>document.getElementById(id);
const node=(tag,text='')=>Object.assign(document.createElement(tag),{textContent:text});
const button=(text,action)=>{
  const el=node('button',text);el.type='button';el.onclick=action;return el;
};
const fold=text=>String(text).toLocaleLowerCase('tr-TR');
const quantity=(v,birimli=false)=>birimli?/^\d{1,12}(?:[.,]\d{1,6})?$/.test(String(v))&&Number(String(v).replace(',','.'))>0:/^\d{1,8}$/.test(String(v))&&Number(v)>=1;
const kiymet=item=>cents(item.cif)??cents(item.directValue);

export function prepareCart(entries, cart, date) {
  if(!cart.size)throw new Error('Sepet boş.');
  const recipes=new Map(entries.map(r=>[r.id,r]));
  return [...cart].map(([id,n])=>makeItem(recipes.get(id),n,date));
}

export function mountCart(transfer) {
  let entries=[];
  const cart=new Map();
  const chosen=new Map();
  const date=$('bank-date'), search=$('bank-search');
  const status=message=>$('bank-status').textContent=message;
  date.value=todayTR();

  function field(value,title,onChange,onStep,birimli=false,birim='adet'){
    const wrap=node('div');wrap.className='quantity-control';
    const input=node('input');input.type='number';input.min=birimli?'0.000001':'1';input.max='99999999';input.step=birimli?'any':'1';input.inputMode=birimli?'decimal':'numeric';
    input.setAttribute('aria-label',title+' '+(birimli?'miktarı ('+birim+')':'adedi'));input.value=value;
    input.oninput=()=>onChange(input.value);
    function step(delta) {
      const v=quantity(input.value,birimli)?Number(String(input.value).replace(',','.')):1;
      input.value=birimli?String(Math.max(1,Math.round(v+delta))):Math.max(1,Math.min(99_999_999,v+delta));
      onStep(input.value);
    }
    const less=button('−',()=>step(-1)), more=button('+',()=>step(1));
    less.setAttribute('aria-label',title+' adedini azalt');more.setAttribute('aria-label',title+' adedini artır');
    wrap.append(less,input,more);
    return {wrap,input};
  }

  // Sayfalama: ürün kataloğu ve sepet 10’ar kayıtla gösterilir; ilk, önceki, sonraki ve son sayfaya geçilir.
  const SAYFA=10, sayfa={urun:0,sepet:0};
  function sayfala(anahtar,toplam,ciz){
    const son=Math.max(0,Math.ceil(toplam/SAYFA)-1);
    sayfa[anahtar]=Math.min(Math.max(0,sayfa[anahtar]),son);
    const kutu=node('nav');kutu.className='sayfalama';kutu.setAttribute('aria-label',(anahtar==='urun'?'Ürün kataloğu':'Sepet')+' sayfaları');
    if(toplam<=SAYFA)return {bas:0,bit:toplam,kutu:null};
    const git=n=>()=>{sayfa[anahtar]=n;ciz();};
    const d=(metin,etiket,n,kapali)=>{const b=button(metin,git(n));b.setAttribute('aria-label',etiket);b.disabled=kapali;return b;};
    const yer=node('span','Sayfa '+(sayfa[anahtar]+1)+' / '+(son+1)+' · '+toplam+' kayıt');
    kutu.append(d('«','İlk sayfa',0,sayfa[anahtar]===0),d('‹','Önceki sayfa',sayfa[anahtar]-1,sayfa[anahtar]===0),yer,
      d('›','Sonraki sayfa',sayfa[anahtar]+1,sayfa[anahtar]===son),d('»','Son sayfa',son,sayfa[anahtar]===son));
    return {bas:sayfa[anahtar]*SAYFA,bit:Math.min(toplam,(sayfa[anahtar]+1)*SAYFA),kutu};
  }
  function refresh(){
    try {entries=readBank();renderProducts();renderCart();}
    catch {entries=[];renderProducts();renderCart();status('Kayıtlı hesaplar okunamadı.');}
  }
  function renderProducts(){
    const host=$('bank-products');host.replaceChildren();
    const q=fold(search.value.trim());
    const list=entries.filter(r=>!q||fold(r.name).includes(q)||r.gtip.replaceAll('.','').includes(q.replaceAll('.','')));
    if(!entries.length){
      const link=node('a','Genel Vergi’den');link.href='../vergi/';
      const p=node('p','Henüz kayıtlı ürün yok. Bir kalemi hesapladıktan sonra “Ürün havuzuna kaydet” ile ya da ');
      p.append(link,' kaydedebilirsin.');host.append(p);return;
    }
    if(!list.length){host.append(node('p','Bu aramayla eşleşen kayıt yok.'));return;}
    list.sort((a,b)=>(b.date===date.value)-(a.date===date.value)||a.name.localeCompare(b.name,'tr'));
    const {bas,bit,kutu}=sayfala('urun',list.length,renderProducts);
    if(kutu)host.append(kutu);
    for(const item of list.slice(bas,bit)){
      const card=node('article');card.className='catalog-product';
      const available=item.date===date.value;
      const birimli=birimliMi(item);
      const controls=field(chosen.get(item.id)||'1',item.name,v=>chosen.set(item.id,v),v=>chosen.set(item.id,v),birimli,item.unit);
      const add=button('Sepete ekle',()=>{
        try {
          const n=String(controls.input.value).replace(',','.');
          if(!quantity(n,birimli))throw new Error(birimli?'Miktar pozitif sayı olmalı.':'Adet pozitif tam sayı olmalı.');
          const prior=cart.get(item.id)??'0';
          const next=birimli?String(Number((Number(prior)+Number(n)).toFixed(6))):String(Number(prior)+Number(n));
          makeItem(item,next,date.value);
          cart.set(item.id,next);renderCart();status(item.name+' sepete eklendi.');
        } catch(e){status(e.message);}
      });
      add.className='primary';add.disabled=!available;add.setAttribute('aria-label',item.name+' sepete ekle');
      const remove=button('Kaydı sil',()=>{
        if(!window.confirm(item.name+' kaydı silinsin mi? Belgeye aktarılmış satırlar kalır.'))return;
        try {removeRecipe(item.id);cart.delete(item.id);refresh();status('Kayıt silindi.');}catch(e){status(e.message);}
      });
      remove.setAttribute('aria-label',item.name+' kaydını sil');
      card.append(node('h4',item.name),node('p','GTİP '+item.gtip+' · '+item.date),node('strong',item.unitValue+' TL / '+(item.unit||'adet')));
      if(!available)card.append(node('small','Seçilen hesap tarihine ait değil.'));
      const actions=node('div');actions.className='catalog-actions';actions.append(controls.wrap,add,remove);card.append(actions);host.append(card);
    }
    if(kutu)host.append(sayfala('urun',list.length,renderProducts).kutu);
  }
  function renderTotals(){
    const out=$('bank-totals'), send=$('bank-transfer');
    $('bank-badge').textContent='Sepet: '+cart.size;
    if(!cart.size){send.disabled=true;out.textContent='';return;}
    try {
      const items=prepareCart(entries,cart,date.value);
      const value=items.reduce((n,item)=>n+(kiymet(item)??0n),0n);
      const tax=items.reduce((n,item)=>n+taxes(item),0n);
      const birimler=new Map();for(const r of items)birimler.set(r.unit||'adet',(birimler.get(r.unit||'adet')??0)+Number(r.quantity));
      out.textContent=[...birimler].map(([b,n])=>String(Number(n.toFixed(6))).replace('.',',')+' '+b).join(' + ')+' · Kıymet: '+money(value)+' · Vergi ön toplamı: '+money(tax);
      send.disabled=false;
    } catch(e){send.disabled=true;out.textContent=e.message;}
  }
  function renderCart(){
    const host=$('bank-cart');host.replaceChildren();
    if(!cart.size)host.append(node('p','Sepet boş.'));
    const satirlar=[...cart], {bas,bit,kutu}=sayfala('sepet',satirlar.length,renderCart);
    if(kutu)host.append(kutu);
    for(const [id,n] of satirlar.slice(bas,bit)){
      const product=entries.find(r=>r.id===id);
      const line=node('article');line.className='cart-line';
      const name=product?.name||'Bulunamayan kayıt';
      const total=node('small');
      const update=()=>{
        try {
          const item=makeItem(product,cart.get(id),date.value);
          total.textContent=(item.cif?'CIF: ':'Kıymet: ')+money(kiymet(item))+' · Vergi: '+money(taxes(item));
        }
        catch(e){total.textContent=e.message;}
      };
      const change=v=>{cart.set(id,v);update();renderTotals();};
      const controls=field(n,'Sepetteki '+name,v=>change(String(v).replace(',','.')),v=>change(String(v).replace(',','.')),birimliMi(product),product?.unit);
      const drop=button('Çıkar',()=>{cart.delete(id);renderCart();status(name+' sepetten çıkarıldı.');});drop.setAttribute('aria-label',name+' sepetten çıkar');
      const actions=node('div');actions.className='catalog-actions';actions.append(controls.wrap,drop);
      line.append(node('strong',name),total,actions);host.append(line);update();
    }
    if(kutu)host.append(sayfala('sepet',satirlar.length,renderCart).kutu);
    renderTotals();
  }

  const backupStatus=message=>$('bank-backup-status').textContent=message;
  $('bank-export').onclick=()=>{
    try {
      const url=URL.createObjectURL(new Blob([exportBackup()],{type:'application/json'}));
      const a=node('a');
      a.href=url;a.download='saw-gumruk-urun-arsivi-'+todayTR()+'.json';
      document.body.append(a);a.click();a.remove();
      setTimeout(()=>URL.revokeObjectURL(url),30000);
      backupStatus('Yedek indirmesi başlatıldı.');
    } catch(e){backupStatus(e.message);}
  };
  const XLSX='application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';
  $('bank-excel').onclick=()=>{
    try {
      const url=URL.createObjectURL(new Blob([xlsxYaz(exportRows(),'Ürün arşivi')],{type:XLSX}));
      const a=node('a');a.href=url;a.download='saw-gumruk-urun-arsivi-'+todayTR()+'.xlsx';
      document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),30000);
      backupStatus('Excel yedeği indirildi. Açıp okuyabilir, aynı dosyayı “Yedeği geri yükle” ile geri yükleyebilirsin.');
    } catch(e){backupStatus(e.message);}
  };
  // Paylaşım menüsü (Web Share): dosya cihazın seçtiği uygulamaya (iCloud Drive, Google Drive, Dosyalar) gider; sawmua'ya gönderilmez.
  $('bank-share').onclick=async()=>{
    let file;
    try {file=new File([xlsxYaz(exportRows(),'Ürün arşivi')],'saw-gumruk-urun-arsivi-'+todayTR()+'.xlsx',{type:XLSX});}
    catch(e){backupStatus(e.message);return;}
    if(!navigator.canShare?.({files:[file]})){$('bank-export').click();backupStatus('Bu tarayıcı paylaşım menüsünü desteklemiyor; yedek indirildi. Dosyayı Google Drive veya iCloud Drive klasörüne taşı.');return;}
    try {await navigator.share({files:[file],title:'sawmua ürün arşivi yedeği'});backupStatus('Yedek paylaşım menüsüne verildi. Kaydettiğin yeri seçtiysen tamamdır.');}
    catch(e){backupStatus(e.name==='AbortError'?'Paylaşım iptal edildi.':'Paylaşılamadı: '+e.message);}
  };
  const fileInput=$('bank-file');
  $('bank-import').onclick=()=>fileInput.click();
  // Birden çok yedek (ör. ekip arkadaşlarının Excel dosyaları) tek seferde seçilebilir; hepsi bu arşivde birleşir.
  fileInput.onchange=async()=>{
    try{
      const files=[...(fileInput.files??[])];
      if(!files.length)return;
      let added=0,skipped=0;const conflicts=[],hatalar=[];
      for(const file of files){
        try{
          if(file.size>BACKUP_MAX_BYTES)throw new Error('en fazla 512 KB olabilir');
          const excel=/\.xlsx$/i.test(file.name)||file.type===XLSX;
          const r=importBackup(excel?rowsToBackup(await xlsxOku(new Uint8Array(await file.arrayBuffer()))):await file.text());
          added+=r.added;skipped+=r.skipped;conflicts.push(...r.conflicts);
        }catch(e){hatalar.push(file.name+': '+e.message);}
      }
      refresh();
      backupStatus([(files.length>1?files.length+' dosya okundu. ':'')+added+' yeni ürün eklendi. '+skipped+' mevcut veya tekrarlı kayıt atlandı. Mevcut kayıtlar değiştirilmedi.',
        conflicts.length?'Aynı ad ve tarihte farklı kıymet veya oranlı kayıt (mevcut olan korundu): '+conflicts.join(', ')+'.':'',
        hatalar.length?'Okunamayan: '+hatalar.join(' · '):''].filter(Boolean).join(' '));
    } catch(e){backupStatus(e.message);}
    finally{fileInput.value='';}
  };

  search.addEventListener('input',()=>{sayfa.urun=0;renderProducts();});
  date.addEventListener('input',()=>{renderProducts();renderCart();});
  $('tax-bank').addEventListener('toggle',()=>{if($('tax-bank').open)refresh();});
  window.addEventListener('storage',refresh);
  $('bank-transfer').onclick=()=>{
    try {
      const items=prepareCart(readBank(),cart,date.value);
      transfer(items);
      cart.clear();renderCart();status(items.length+' farklı ürün KEMT varakasına aktarıldı. Eşya tablosundan önizleyip yazdırabilirsin.');
    } catch(e){status(e.message);}
  };
  refresh();
  return {
    refresh,
    snapshot:()=>({entries:[...cart],date:date.value,search:search.value}),
    restore(data){
      cart.clear();
      date.value=typeof data?.date==='string'?data.date:todayTR();
      search.value=typeof data?.search==='string'?data.search:'';
      if(Array.isArray(data?.entries)){
        for(const pair of data.entries.slice(0,250)){
          if(Array.isArray(pair)&&typeof pair[0]==='string'&&typeof pair[1]==='string')cart.set(pair[0],pair[1]);
        }
      }
      refresh();
    }
  };
}
