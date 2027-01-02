import { renderExciseGuide, renderGeneralVatChoice } from '../modules/otv-guide-controls.js';
import { validDate } from '../hesaplama.js';
import { kulturDayanagi, kulturUygulanmaz } from '../modules/kultur-kesintisi.js?v=kemt-kultur';
import { kapsamUyarisi } from '../modules/veri-kapsami.js';
import { TARIM_EKSIK, GECEN_YIL, gecenYilKaydi, gecenYilOku, gecenYilOranlari, gecenYilUyarisi } from '../modules/gecen-yil.js';
import { gtipTaxes,tariffRateFill,taxRateText,taxPeriodText } from '../modules/gtip-tax.js';
import { readDraft, saveDraft, clearDraft } from './draft.js';
import { autoPool, findRecipe, readBank, recipeFill } from '../modules/tax-bank.js?v=kemt-ozel-kdv-havuzu';
import { mountCart } from './cart.js?v=kemt-ozel-kdv-havuzu';
import { tuhafliklar, tuhaflikImzasi } from '../modules/ikinci-goz.js';
import { kararlar } from '../modules/kararlar.js';
import { hazirListe } from '../modules/hazir-esya.js';
import { arsivOnHesap, eskiArsivVergileriniKontrolEt } from './arsiv-onhesap.js?v=denetim-261223';
import { xlsxOku } from '../modules/xlsx-mini.js?v=sepet-cif';
import { LIMIT, asTl, cents, columns, exciseInput, templateColumns, moneyKeys, parseTsv, primaryTaxes, kemtTaxColumns, taxColumns, validate, reportTotals } from './model.js?v=kdv-matrah-onayi';
import { calculateItem } from './calculate.js?v=kdv-matrah-onayi';
import { atifAcici, atifliMetin } from '../modules/madde-metni.js';
import { miktarlaOlcekle } from './olcek.js';
import { trtBandrolSatirlari, trtOlasi } from '../modules/vergi-onlem.js';
import { payMetni, tarimPayi } from '../modules/tarim-payi.js';
import { ozgulMetni, ozgulSatir } from '../modules/ozgul-gv.js';
import { donemUyarilari, dtoDipnotu, emyBekleyen, emyDipnotlari, tabloOrani, uyariMetni } from '../modules/gumruk-tablosu.js';
import { kulceDusumluKdv, requiresSpecialExcise } from '../modules/ithalat-otv-kdv.js?v=kulce-kdv';
import { ucuncuListeBul, ucuncuListeMetni, maktuTabani, tagyirNedeni, TUTAR_YOK } from '../modules/ucuncu-liste.js';
import { birimCarpimi, birimBolumu, birimToplami, birimGecerli, birimKiymetYaz, hazirIbare, kulceBedeli, AYAR_MILYEM, kulceKodu } from './birim.js?v=toplam-birim';

const $=id=>document.getElementById(id);
const tag=(type,text='')=>Object.assign(document.createElement(type),{textContent:text});
atifAcici();
let rows=[];
let activeRow=null;
let documentDirection="İthalat";
const preferredKeys=kemtTaxColumns.map(([key])=>key);
const extraTaxFields=taxColumns.filter(([key])=>!preferredKeys.includes(key));
const directColumn=['directValue','Kıymet (TL)'];
const documentColumns=(direct,knownOnly=false)=>[...columns.slice(0,6),['unitValue','Birim kıymet (TL)'],columns[6],...(direct?[directColumn]:[]),['gv','GV'],['igv','İGV'],['otv','ÖTV'],['kdv','KDV'],['trt','TRT bandrolü'],['culture','Kültür kesintisi'],
  ['tax',knownOnly?'Hesaplanan vergiler':'Vergi toplamı'],...columns.slice(8).filter(([key])=>key!=='source')];
const editorColumns=()=>[...columns.slice(0,7),directColumn,...kemtTaxColumns,...columns.slice(7).filter(([key])=>key!=='source')];
const widths=[3,8,6,8,4,4,6,8,8,5,5,5,5,5,5,8,7];
const status=text=>$('status').textContent=text;
function resetSummary() {
  $('screen-summary').replaceChildren(tag('p','Önizlemeyi güncelleyerek tüm kalemlerin toplamını görün.'));
}
function applyFilter() {
  const query=$('filter').value.trim().toLocaleLowerCase('tr-TR');
  let visible=0;
  const rendered=$('editor').querySelectorAll('tbody tr');
  rows.forEach((row,i)=>{
    const match=!query || ['description','model','gtip'].some(key=>String(row[key] ?? '').toLocaleLowerCase('tr-TR').includes(query));
    rendered[i].hidden=!match;
    if(match) visible++;
  });
  $('sheet-count').textContent=rows.length+' kalem';
  $('filter-status').textContent=query ? visible+' / '+rows.length+' kalem görünüyor. Belgeye tümü alınır.' : '';
}
function invalidate() {
  clearPrintAction();
  $('document').hidden=true;
  resetSummary();
  status('Kalemler değişti. Yazdırmadan önce önizlemeyi güncelleyin.');
}
function makeHeader(table, editor=false, direct=false, knownOnly=false) {
  const schema=editor ? editorColumns() : documentColumns(direct,knownOnly);
  const tr=tag('tr');tr.className='column-head';
  tr.append(tag('th','No'));
  for(const [,title] of schema)tr.append(tag('th',title));
  if(editor)tr.append(tag('th','İşlem'));
  for(const th of tr.children) th.scope='col';
  const groups=tag('tr');groups.className='doc-groups';
  const partitions=[['Eşya kimliği',4],['Miktar',2],['Kıymet (TL)',editor?3:direct?4:3],
    ['Vergiler (TL)',kemtTaxColumns.length+1],['Sonuç',editor?2:1]];
  for(const [label,count] of partitions) {
    const cell=tag('th',label);cell.colSpan=count;cell.scope='colgroup';groups.append(cell);
  }
  table.append(groups,tr);
}
const reviewKeys=['quantity','unit','gtip'];
const reviewAmounts=[...moneyKeys,'directValue','otvFixed','otvApplied',...taxColumns.map(([key])=>key)];
function reviewIdentity(f){return JSON.stringify(reviewKeys.map(key=>f[key].value));}
function clearReviewRow(row){
  if(validDate(row._savedCalc?.taxDate))row._bankReview.date=row._savedCalc.taxDate;
  for(const key of reviewAmounts)delete row[key];
  for(const key of ['_savedCalc','_calcStale','_olcekKaynak','_editedKeys'])delete row[key];
  row._bankReview.freshValue=true;
  delete row._bankReview.kulceBekliyor;
}
function editor() {
  clearPrintAction();
  document.body.toggleAttribute('data-kemt-review',rows.some(row=>row._bankReview));
  const table=tag('table'),head=tag('thead'),body=tag('tbody');
  makeHeader(head,true);
  rows.forEach((row,i)=>{
    const tr=tag('tr');tr.append(tag('td',i+1));
    const hucreler={};
    const archivePreview=row._bankReview||row._bankDate?tag('small'):null;
    const paintArchivePreview=()=>{
      if(!archivePreview)return;
      const preview=arsivOnHesap(row,documentDirection);
      const amount=preview?.label;
      archivePreview.textContent=amount?'Ön hesap: '+amount:'';
      archivePreview.hidden=!amount;
      for(const [key,el] of Object.entries(hucreler)){
        if(!taxColumns.some(([k])=>k===key)&&key!=='tax'&&key!=='value')continue;
        const n=preview?.fields[key]?cents(preview.fields[key]):null;
        el.placeholder=n===null?'':n===0n?'-':asTl(n);
        if(n!==null&&!el.value)el.setAttribute('title','Ön hesap; kesin belge toplamına dahil değil.');
        else el.removeAttribute('title');
      }
    };
    for (const [key,label] of editorColumns()) {
      const td=tag('td'), input=tag('input');
      input.value=row[key]??'';input.maxLength=300;
      if(key==='gtip'){input.dataset.gtipPicker='';input.inputMode='decimal';}
      if(key==='otvTotal'&&row[key]==null){
        try { const v=exciseInput(row); if(v.amount!==null) {input.value=asTl(v.amount); if(v.partial)input.title='Eski tablodan bir bileşen eksik.';} } catch {}
      }
      if(taxColumns.some(([k])=>k===key)||key==='tax')td.classList.add('tax-cell');
      input.setAttribute('aria-label',(i+1)+'. kalem '+label);
      if(key==='directValue'||moneyKeys.includes(key)||taxColumns.some(([k])=>k===key)||key==='quantity') input.inputMode='decimal';
      hucreler[key]=input;
      if(key==='quantity')input.addEventListener('focus',()=>{
        // Miktar değişince kıymet ve vergiler aynı oranda yeniden hesaplanır (yalnız hesabı güncel kalemde).
        if(row._savedCalc&&typeof row._savedCalc==='object'&&!row._calcStale&&!row._savedCalc.kdvMatrahOnayi&&!row._olcekKaynak)row._olcekKaynak={miktar:row.quantity,request:row._savedCalc};
      });
      input.addEventListener('input',()=>{
        const reviewChanged=row._bankReview&&reviewKeys.includes(key)&&input.value!==row[key];
        row[key]=input.value;
        if(reviewChanged){
          clearReviewRow(row);paintArchivePreview();
          for(const k of reviewAmounts)if(hucreler[k])hucreler[k].value='';
          invalidate();status('Kalem değişti. Yeniden hesapla ile yeni toplam kıymeti gir.');
          return;
        }
        if(key==='otvTotal'){delete row.otvFixed;delete row.otvApplied;}
        if(key==='quantity'&&row._olcekKaynak&&!(row._editedKeys&&[...row._editedKeys].some(k=>k!=='quantity'))){
          const r=/^\d+([.,]\d+)?$/.test(input.value.trim())?miktarlaOlcekle({...row,quantity:input.value.trim().replace(',','.')},row._olcekKaynak.request,row._olcekKaynak.miktar,input.value.trim().replace(',','.'),row._calcDirection):null;
          if(r){
            Object.assign(row,r.fields,{_savedCalc:r.request,_calcStale:false});delete row._editedKeys;
            for(const [k,el] of Object.entries(hucreler))if(k!=='quantity'&&k in r.fields)el.value=row[k]??'';
            input.title='Kıymet ve vergiler yeni miktara göre yeniden hesaplandı.';
            invalidate();return;
          }
          input.title='Bu kalemde kıymet miktarla otomatik değişmiyor (navlun, sabit tutar veya tam bölünmeyen kıymet). Hesapla ile yeniden hesaplayın.';
        }
        if(row._savedCalc && key!=='model') {row._calcStale=true;(row._editedKeys??=new Set()).add(key);}
        paintArchivePreview();
        invalidate();
      });
      td.append(input);
      if(key==='value'&&archivePreview){archivePreview.dataset.archiveValuePreview='';td.append(archivePreview);}
      tr.append(td);
    }
    paintArchivePreview();
    const td=tag('td'),button=tag('button','Sil'),calc=tag('button',row._bankReview?'Yeniden hesapla':'Hesapla');
    calc.type='button';calc.setAttribute('aria-label',(i+1)+'. kalemi '+(row._bankReview?'yeniden ': '')+'hesapla');
    calc.addEventListener('click',()=>openCalculator(row,i+1));
    button.type='button';button.setAttribute('aria-label',(i+1)+'. kalemi sil');
    button.addEventListener('click',()=>{rows.splice(i,1);editor();invalidate();});
    td.append(calc,button);tr.append(td);body.append(tr);
  });
  table.append(head,body);$('editor').replaceChildren(table);applyFilter();
}
// These fields are deliberately outside the draft and product bank.
const personEntries=$('case-person-entries');
function renderPeople() {
  const people=[...personEntries.children].map(row=>[...row.querySelectorAll('input')].map(el=>el.value.trim()))
    .filter(v=>v.some(Boolean));
  const list=$('document-people');
  list.replaceChildren(...people.map(([ad,soyad,pasaport])=>tag('li','Adı soyadı: '+([ad,soyad].filter(Boolean).join(' ')||'-')+' · Pasaport no: '+(pasaport||'-'))));
  list.hidden=!people.length;
  $('document-person-blank').hidden=Boolean(people.length);
}
$('case-person-add').addEventListener('click',()=>{
  const row=tag('div');row.className='case-person-entry';
  for(const [title,length] of [['Adı',80],['Soyadı',80],['Pasaport no',40]]){
    const label=tag('label',title);
    const input=tag('input');input.maxLength=length;input.autocomplete='off';input.spellcheck=false;
    label.append(input);row.append(label);
  }
  const remove=tag('button','Kişiyi kaldır');remove.type='button';
  remove.addEventListener('click',()=>{row.remove();renderPeople();$('case-person-add').focus();});
  row.append(remove);personEntries.append(row);row.querySelector('input').focus();
});
personEntries.addEventListener('input',()=>renderPeople());
window.addEventListener('pagehide',()=>{personEntries.replaceChildren();renderPeople();});
const belgeBasligi='Kaçak Eşyaya Mahsus Tespit Varakası';
function arsivKontrolNotu(row){
  const basis=documentDirection==='İhracat'?'FOB':'CIF';
  const steps=[];
  if(!String(row[basis.toLowerCase()]??'').trim()){
    steps.push(row.directValue&&basis==='CIF'
      ?'Arşiv tutarı geçerliyse “Doğrulanmış CIF olarak kullan”a bas.'
      :'Doğrulanmış '+basis+' kıymetini gir.');
  }
  if(row._bankReview.kulceBekliyor)steps.push('Külçe düşümü bilgisini veya doğrulanmış KDV’yi tamamla.');
  const onceHesaplandi=Boolean(row._savedCalc)&&!row._bankReview.kulceBekliyor;
  if(onceHesaplandi){
    const eksik=kemtTaxColumns.filter(([key])=>!String(row[key]??'').trim()).map(([key,label])=>key==='otvTotal'?'ÖTV':label);
    if(eksik.length)steps.push('Eksik vergi: '+eksik.join(', ')+'.');
  }
  if(!row._savedCalc?.complete||!onceHesaplandi)steps.push('Vergileri kontrol et, “Vergilerin tamamını girdim” kutusunu işaretle.');
  steps.push('Hesapla → Kaydet.');
  return steps.join(' ');
}
let sonKalemler=[], onaylananTuhaflik='';
function show({printing=false}={}) {
  // The selection affects the copy only, never stored rows or tax rules.
  try {
    const direction=documentDirection;
    const review=rows.findIndex(row=>row._bankReview);
    if(printing&&review>=0)throw new Error((review+1)+'. kalem arşiv kaydı. Yazdırmadan önce kontrolü tamamla. '+arsivKontrolNotu(rows[review]));
    const stale=rows.findIndex(row=>row._savedCalc && (row._calcStale || row._calcDirection!==direction));
    if(stale>=0)throw new Error((stale+1)+'. kalemin girdisi veya işlem yönü değişti. Satırdan yeniden hesaplayın.');
    const {items,sums,byTax,unallocated}=validate(rows);
    sonKalemler=items;
    const {provisional,unchecked,firstUnchecked,basisKey}=reportTotals(items,direction);
    // Tek çıktı: varakanın kendisi. Eksik doğrulama yalnız ekranda uyarılır, çıktıya yazılmaz.
    $('print-check').textContent=review>=0?(review+1)+'. kalem arşiv kaydı. '+arsivKontrolNotu(rows[review]) : firstUnchecked>=0
      ? items[firstUnchecked].num+'. kalemi kontrol et: '+basisKey.toUpperCase()+' ve vergilerin tamamı girilmeden gümrüklenmiş değer hesaplanmaz; çıktıda o kalemin değeri boş kalır.'
      : '';
    $('document-title').textContent=belgeBasligi;
    document.title=belgeBasligi+' · sawmua';
    renderPeople();
    const meta=$('metadata');meta.replaceChildren();
    const dateText=id=>$(id).value?$(id).value.split('-').reverse().join('.'):'—';
    for(const [label,value] of [['Olay tarihi',dateText('event-date')],
      ['Tespit tarihi',dateText('detection-date')],['Gümrük birimi',$('office').value.trim()||'—'],['Eşya kalemi',items.length]])
      meta.append(tag('dt',label),tag('dd',value));
    const head=$('lines').tHead,body=$('lines').tBodies[0], summary=$('summary');
    const taxSummary=$('tax-summary');
    // Çıktıya yalnız memurun yazdığı not girer; KDV seçimi kalem ekranında görünür.
    $('notes-text').textContent=$('notes').value.trim();
    $('doc-notes').hidden=!$('notes-text').textContent;
    const colgroup=$('lines').querySelector('colgroup');
    const direct=items.some(row=>row.directValue!==null);
    const docWidths=direct?[3,7,5,8,4,4,5,8,8,7,4,4,4,4,5,5,8,7]:widths;
    colgroup.replaceChildren(...docWidths.map(width=>{const el=tag('col');el.style.width=width+'%';return el;}));
    head.replaceChildren();makeHeader(head,false,direct,sums.tax.missing>0);body.replaceChildren();summary.replaceChildren();taxSummary.replaceChildren();
    let anyPartial=false;
    items.forEach((row,i)=>{
      const tr=tag('tr');tr.append(tag('td',row.num));
      const taxes=primaryTaxes(row);
      for (const [key] of documentColumns(direct)) {
        const entry=taxes[key];
        const numerical=Boolean(entry)||key==='directValue'||moneyKeys.includes(key);
        // Doğrulanmamış kalemin gümrüklenmiş değeri boş (-) kalır; sıfır sayılmaz.
        const value=key==='value'&&unchecked[i]?null:key==='unitValue'
          ?row.unitValue||birimBolumu(row.quantity,birimToplami(row,direction)[1])
          :entry?entry.amount:row[key];
        const yok=value===null||(entry&&key!=='tax'&&value===0n);
        const td=tag('td',key==='unitValue'?(birimKiymetYaz(value)||'-'):numerical?(yok?'-':asTl(value)):(value||'—'));
        if(numerical) td.className='amount';
        td.dataset.column=key;
        if(key==='value')td.classList.add('customs-value');
        if(key==='gtip'&&row.shortGtip)td.append(tag('sup','†'));
        if(key==='unitValue'||key==='cif'){td.classList.add('amount','value-column');td.dataset.valueColumn=key;}
        if(entry?.partial)anyPartial=true;
        tr.append(td);
      }
      body.append(tr);
    });
    $('partial-legend').hidden=!anyPartial;
    $('direct-value-legend').hidden=!direct;
    $('short-code-legend').hidden=!items.some(row=>row.shortGtip);
    const extraKeys=extraTaxFields.filter(([key])=>items.some(row=>row.taxes[key]!==null&&row.taxes[key]!==0n));
    const showUnallocated=unallocated>0n;
    $('tax-appendix').hidden=extraKeys.length===0&&!showUnallocated;
    if(!$('tax-appendix').hidden) {
      const t=$('tax-appendix-table');
      const eh=tag('tr');
      eh.append(tag('th','Kalem no'));
      for(const [,label] of extraKeys)eh.append(tag('th',label));
      if(showUnallocated)eh.append(tag('th','Türlere ayrılmamış'));
      for(const th of eh.children)th.scope='col';
      t.tHead.replaceChildren(eh);t.tBodies[0].replaceChildren();
      items.forEach(row=>{
        if(!extraKeys.some(([key])=>row.taxes[key]!==null&&row.taxes[key]!==0n) && !(showUnallocated&&row.unallocatedTax>0n))return;
        const tr=tag('tr');tr.append(tag('td',row.num));
        for(const [key] of extraKeys){const td=tag('td',row.taxes[key]===null||row.taxes[key]===0n?'-':asTl(row.taxes[key]));td.className='amount';tr.append(td);}
        if(showUnallocated){const td=tag('td',row.unallocatedTax?asTl(row.unallocatedTax):'—');td.className='amount';tr.append(td);}
        t.tBodies[0].append(tr);
      });
    }
    const describe=({amount,entered})=> !entered ? '-' : asTl(amount)+' TL';
    for(const [key,title] of columns.filter(([key])=>moneyKeys.includes(key))) {
      const label=tag('dt',key==='value'?'Toplam gümrüklenmiş değer (TL)':key==='tax'&&sums.tax.missing?'Hesaplanan vergiler (TL)':title);
      const amount=tag('dd',key==='value'&&firstUnchecked>=0?'-':describe(sums[key]));
      if(key==='value'){label.className='customs-value';amount.className='customs-value';}
      summary.append(label,amount);
    }
    if(provisional.entered||provisional.missing)summary.append(tag('dt','Kıymet + hesaplanan vergi'),tag('dd',describe(provisional)));
    for(const [key,title] of [...kemtTaxColumns,...extraKeys]) {
      taxSummary.append(tag('dt',title),tag('dd',byTax[key].amount===0n?'-':describe(byTax[key])));
    }
    if(unallocated>0n) taxSummary.append(tag('dt','Türlere ayrılamayan vergi'),
      tag('dd',asTl(unallocated)+' TL'));
    $('document').hidden=false;status(items.length+' kalem tek belgeye alındı.');
    const live=summary.cloneNode(true);
    live.removeAttribute('id');
    const liveTaxes=taxSummary.cloneNode(true);
    liveTaxes.removeAttribute('id');
    const taxSection=tag('details','');
    taxSection.append(tag('summary','Vergi türleri'),liveTaxes);
    $('screen-summary').replaceChildren(live,taxSection);
    return true;
  } catch(err) { $('document').hidden=true; resetSummary(); status(err.message); return false; }
}
$('template').addEventListener('click',async()=>{
  const text=templateColumns.map(([,label])=>label).join('\t');
  try {await navigator.clipboard.writeText(text);status('Başlıklar kopyalandı.');}
  catch { if (!$('paste').value.trim()) { $('paste').value=text; $('paste').select(); status('Seçili başlıkları kopyalayın.'); }
    else status('Pano erişimi yok. Sütun sırası düzenleme tablosunda gösteriliyor.'); }
});
$('append').addEventListener('click',()=>{
  try {
    const next=parseTsv($('paste').value);
    if(rows.length+next.length>LIMIT) throw new Error('Belgede en fazla '+LIMIT+' kalem olabilir.');
    validate(next);
    rows.push(...next);$('paste').value='';editor();show();
  } catch(err){status(err.message);}
});
function excelSepete(next){
  if(documentDirection!=='İthalat')throw new Error('Sepet KEMT ithalat akışı içindir. İhracat için Kalemleri ekle ve önizle’yi kullanın.');
  cartDraft.addExcel(next);
  $('tax-bank').open=true;
  status(next.length+' Excel kalemi sepete eklendi. “Sepeti belgeye aktar” ile devam edin.');
}
$('append-cart').addEventListener('click',()=>{
  try{excelSepete(parseTsv($('paste').value));$('paste').value='';}
  catch(err){status(err.message);}
});
const excelFile=$('excel-cart-file');
$('choose-excel-cart').onclick=()=>excelFile.click();
excelFile.onchange=async()=>{
  const file=excelFile.files?.[0];if(!file)return;
  try {
    if(!/\.xlsx$/i.test(file.name)||file.size>512*1024)throw new Error('En fazla 512 KB boyutunda .xlsx dosyası seçin.');
    const grid=(await xlsxOku(new Uint8Array(await file.arrayBuffer()))).filter(r=>r.some(v=>String(v).trim()));
    const headers=templateColumns.map(([,label])=>label), head=grid[0]??[];
    if(![9,15].includes(head.length)||!head.every((label,i)=>String(label).trim()===headers[i]))
      throw new Error('KEMT Excel dosyasında 9 veya 15 sütunlu KEMT başlıkları gerekli. Ürün arşivi yedeğini “Yedeği geri yükle” ile yükleyin.');
    const tsv=grid.map(row=>Array.from({length:Math.max(row.length,head.length)},(_,i)=>'"'+String(row[i]??'').replaceAll('"','""')+'"').join('\t')).join('\n');
    excelSepete(parseTsv(tsv));queueDraft();
  } catch(err){status(err.message);}
  finally{excelFile.value='';}
};
$('add').addEventListener('click',()=>{
  if(rows.length>=LIMIT){status('Kalem sınırına ulaşıldı.');return;}
  openCalculator({},rows.length+1);
});
$('filter').addEventListener('input',applyFilter);
$('notes').addEventListener('input',invalidate);
$('wide-table').addEventListener('click',()=>{
  const wide=document.body.classList.toggle('wide-sheet');
  $('wide-table').setAttribute('aria-pressed',String(wide));
  $('wide-table').textContent=wide?'Özeti geri aç':'Geniş tablo';
});
$('editor').addEventListener('keydown',event=>{
  if(event.key!=='Enter' || event.isComposing || event.altKey || !event.target.matches('input')) return;
  const td=event.target.closest('td');
  const step=event.shiftKey ? 'previousElementSibling' : 'nextElementSibling';
  let next=td.parentElement[step];
  while(next?.hidden) next=next[step];
  const input=next?.cells[td.cellIndex]?.querySelector('input');
  if(input){event.preventDefault();input.focus();input.select();}
});
// Vergi Masası'ndan öneri kurla gelen avrolu vergi (“gv:45.2:361.60|emy:…”, vergi:kur:tutar): alanda aynı tutar durdukça ön hesap sayılır; matrah ya da oran değişmesi işareti kaldırmaz. Yalnız ekranda görünür.
const AVRO_KURU_NOTU='avroyla alınan vergi, doğrulanmamış avro kuruyla ön hesaplandı. Kuru doğrula; tutar farklıysa düzelt.';
const avroKuruKalan=form=>form.elements.avroKuru.value.split('|').filter(x=>{
  const [key,,tutar]=x.split(':');if(!tutar)return false;
  try{return cents(form.elements[key+'-amount']?.value??'')===cents(tutar);}catch{return false;}
}).join('|');
function avroKuruYaz(){
  const kayit=avroKuruKalan($('row-calc')),not=$('calc-avro-kuru');not.hidden=!kayit;
  not.textContent=kayit?'Bu kalemde '+AVRO_KURU_NOTU+' '+kayit.split('|').map(x=>x.split(':')).map(([k,v])=>(k==='gv'?'GV':'Tarım payı')+': 1 € = '+v.replace('.',',')+' TL').join(' · '):'';
}
// İmza öncesi ikinci göz: tuhaflık varsa ilk Yazdır durur ve sorar; kullanıcı onaylayınca aynı uyarı yeniden durdurmaz. Çıktıya yazılmaz.
function ikinciGoz(){
  const l=tuhafliklar(sonKalemler,{kararlar:kararlar(),hazir:hazirListe});
  const gecenler=rows.flatMap((r,i)=>r._savedCalc?.gecenYil&&!r._calcStale?[i+1]:[]);
  if(gecenler.length)l.unshift({tur:'gecen-yil',kalemler:gecenler,metin:gecenler.join(', ')+'. kalemde '+gecenYilUyarisi(rows[gecenler[0]-1]._savedCalc.taxDate)});
  const avrolu=rows.flatMap((r,i)=>r._savedCalc?.avroKuru&&!r._calcStale?[i+1]:[]);
  if(avrolu.length)l.unshift({tur:'avro-kuru',kalemler:avrolu,metin:avrolu.join(', ')+'. kalemde '+AVRO_KURU_NOTU});
  if(!l.length||tuhaflikImzasi(l)===onaylananTuhaflik)return false;
  $('ikinci-goz-baslik').textContent='İmzadan önce bak: '+l.length+' nokta dikkat çekiyor. Hata olmayabilir.';
  $('ikinci-goz-liste').replaceChildren(...l.map(x=>{
    const li=tag('li');li.append(tag('p',x.metin));
    for(const no of x.kalemler.slice(0,4)){const row=rows[no-1];if(!row)continue;
      const open=tag('button',no+'. kalemi aç');open.type='button';open.onclick=()=>openCalculator(row,no);li.append(open,' ');}
    return li;
  }));
  $('ikinci-goz-yazdir').onclick=()=>{onaylananTuhaflik=tuhaflikImzasi(l);$('print').click();};
  $('ikinci-goz').hidden=false;$('ikinci-goz').focus();
  return true;
}
function clearPrintAction(){
  $('ikinci-goz').hidden=true;
  $('print-action').hidden=true;
  $('print-browser-help').hidden=true;
  $('print-action-open').onclick=null;
  $('print-action-rest').replaceChildren();
}
function printAction(message, detail='', rowIndex=null){
  const box=$('print-action'), action=$('print-action-open');
  $('print-action-message').textContent=message;
  $('print-action-detail').textContent=detail;
  const row=Number.isInteger(rowIndex)?rows[rowIndex]:null;
  action.hidden=!row;
  if(row){
    action.textContent=(rowIndex+1)+'. kalemin hesabını aç';
    action.onclick=()=>openCalculator(row,rowIndex+1);
  }else action.onclick=null;
  box.hidden=false;
  box.focus();
}
function printBlocked(){
  const reason=$('status').textContent;
  const match=/^(\d+)\. kalem\b/.exec(reason), rowIndex=match?Number(match[1])-1:null;
  const row=rows[rowIndex];
  let next='Kalem ekle veya sepetteki kalemleri belgeye aktar; sonra Yazdır’a tekrar bas.';
  if(row?._bankReview){
    next=arsivKontrolNotu(row);
  }else if(row){
    next='Hesabı aç, belirtilen bilgiyi düzelt, ardından Hesapla → Kaydet. Yazdır’a tekrar bas.';
  }
  const diğer=rows.map((item,i)=>({item,i})).filter(({item,i})=>item._bankReview&&i!==rowIndex);
  const header=diğer.length?('PDF yazdırılmadı. '+(diğer.length+(row?._bankReview?1:0))+' arşiv kalemi kontrol bekliyor. '):'PDF yazdırılmadı. ';
  printAction(header+reason,next,rowIndex);
  $('print-action-rest').replaceChildren(...diğer.map(({item,i})=>{
    const li=tag('li'), open=tag('button',(i+1)+'. kalemin hesabını aç');
    open.type='button';open.onclick=()=>openCalculator(item,i+1);
    li.append(tag('p',(i+1)+'. kalem: '+arsivKontrolNotu(item)),open);
    return li;
  }));
}
$('preview').addEventListener('click',()=>{clearPrintAction();show();});
$('print').addEventListener('click',()=>{
  clearPrintAction();
  if(!show({printing:true})){printBlocked();return;}
  if(ikinciGoz())return;
  try {window.print();}
  catch {
    printAction('Tarayıcı yazdırmayı başlatamadı.','Tarayıcının menüsünden Yazdır’ı seç veya sayfayı başka bir tarayıcıda aç.');
    return;
  }
  $('print-browser-help').hidden=false;
});
for (const id of ['office','event-date','detection-date']) $(id).addEventListener('change',invalidate);
editor();


let checkedCalculation=null;
const arsivKdvTaslagi=result=>Boolean(activeRow?._bankReview&&result.kulceKdvOnHesap);
const kdvKaydinaUygun=(result,pending)=>Boolean(result?.kulceKdvOnHesap&&result.fields.cif&&
  !pending.length&&!result.missingTariff.length&&!$('kulce-uygula').checked&&$('all-taxes').checked);
const kaydedilebilir=(result,pending)=>!pending.length&&(!result.kulceKdvOnHesap||arsivKdvTaslagi(result)||kdvKaydinaUygun(result,pending));
function saveButtons(enabled,taslak=false,kdvSecimi=false){
  const save=$('save-item'), next=$('save-next-item'), pool=$('save-pool-item');
  save.textContent=kdvSecimi?'Külçe düşümsüz KDV ile kaydet':taslak?'Taslak kaydet ve kapat':'Kaydet';
  next.textContent=kdvSecimi?'Külçe düşümsüz KDV ile kaydet ve sonraki kaleme geç':taslak?'Taslak kaydet ve sonraki kaleme geç':'Kaydet ve sonraki kaleme geç';
  save.disabled=next.disabled=!enabled;
  pool.textContent=kdvSecimi?'Külçe düşümsüz KDV ile kaydet ve havuza ekle':'Kaydet ve havuza ekle';
  pool.disabled=!enabled||taslak;
}
function resetCalculation(message='Vergi tutarlarını görmek için Hesapla’ya bas.'){
  checkedCalculation=null;
  $('unit-value-result').textContent='';
  saveButtons(false);
  $('save-next-item').disabled=true;
  $('calc-preview').textContent=message;
  $('calc-results').hidden=true;
  $('calc-optional-resolve').hidden=true;
  $('calc-matrah-status').textContent='';
  $('calc-result-lines').replaceChildren();
  $('calc-bases').textContent='';
  $('calc-error').hidden=true;
  for(const el of $('calc-taxes').querySelectorAll('input[data-auto-basis]')){
    delete el.dataset.autoBasis;
    el.removeAttribute('title');
    el.placeholder=el.dataset.defaultValue?($('direction').value==='İthalat'?'Otomatik: CIF':'Otomatik: FOB'):'';
  }
}
const tariffFields=['taxDate','exciseCount','exciseRetail','exciseLitres','exciseAbv','exciseImportBase','specificQuantity','specificUnit','specificRate','specificSince','specificSource',
  'ozelOran','ozelAsgari','ozelBirim','ozelMiktar','ozelLitre','ozelDerece','ozelMatrah','ozelPsf','ozelMaktu','ozelMaktuAdet','ozelKaynak','ozelYururluk','kulceGram','kulceMilyem','kulceFiyat'];
// Vergiye esas tarih boşsa kendiliğinden dolar: belge bilgilerindeki olay tarihi, yoksa bugün (İstanbul).
// Kullanıcının yazdığı veya kalemle kaydedilmiş tarih ezilmez; elle değiştirilince not kalkar.
const bugunIstanbul=()=>new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Istanbul'}).format(new Date());
function otomatikVergiTarihi(form){
  const alan=form.elements.taxDate, not=$('tax-date-note');
  delete alan.dataset.otomatik;not.textContent='';
  if(alan.value)return;
  const olay=$('event-date').value;
  alan.value=validDate(olay)?olay:bugunIstanbul();
  alan.dataset.otomatik=validDate(olay)?'olay':'bugun';
  not.textContent=validDate(olay)?'Olay tarihinden dolduruldu; farklıysa değiştir.':'Olay tarihi girilmediği için bugünün tarihi yazıldı; farklıysa değiştir.';
}
$('row-calc').elements.taxDate.addEventListener('input',e=>{delete e.target.dataset.otomatik;$('tax-date-note').textContent='';});
const rowValue=v=>{
  try { const n=cents(v); return n===null?'':(n/100n).toString()+'.'+(n%100n).toString().padStart(2,'0'); }
  catch { return ''; }
};
// Hesap penceresindeki vergi satırı. EMY satırı yalnız gerektiğinde eklenir (updateCalcPreview).
function vergiSatiriEkle([key,label],row,direction){
  const form=$('row-calc'),prior=row._savedCalc;
  const tr=tag('tr'), head=tag('th',key==='otvTotal'?'ÖTV':label);head.scope='row';tr.append(head);
  let existing=row[key];
  if(key==='otvTotal'&&existing==null){
    try { const v=exciseInput(row); existing=v.amount===null?'':asTl(v.amount); } catch {}
  }
  const values=(row._editedKeys?.has(key)?null:prior?.taxes[key])??{amount:rowValue(existing)};
  const eskiOtomatikKultur=key==='culture'&&prior?.cultureAutoZero===true&&!gecenYilOku(prior.gecenYil).alanlar.includes('culture-amount')&&!row._editedKeys?.has(key);
  for(const [field,title] of [['base','Matrah'],['rate','Oran'],['amount','Doğrudan tutar']]) {
    const td=tag('td'), control=tag('input');
    control.name=key+'-'+field;control.type='number';control.step=field==='rate'?'any':'0.01';control.min='0';
    control.setAttribute('aria-label',(key==='otvTotal'?'ÖTV':label)+' '+title);
    control.value=eskiOtomatikKultur&&field==='amount'?'':values[field]??'';td.append(control);
    if(field==='base'&&['gv','igv','emy'].includes(key)){
      control.dataset.defaultValue='true';control.placeholder=direction==='İthalat'?'Otomatik: CIF':'Otomatik: FOB';
    }
    if(field==='amount'&&['trt','culture'].includes(key)){
      const skip=tag('button','Uygulanmıyor: 0 TL');
      skip.type='button';
      skip.className='tax-not-applicable';
      skip.setAttribute('aria-label',label+' uygulanmıyor: 0 TL gir');
      skip.addEventListener('click',()=>{
        if(['amount','rate','base'].some(f=>form.elements[key+'-'+f].value.trim()))return;
        control.value='0';
        control.dispatchEvent(new Event('input',{bubbles:true}));
      });
      td.append(skip);
    }
    tr.append(td);
  }
  $('calc-taxes').append(tr);
}
function openCalculator(row, number, dialogFields=null) {
  activeRow=row;
  const prior=row._savedCalc;
  const direction=documentDirection;
  const form=$('row-calc');
  form.reset();
  $('calc-rate-details').open=false;
  $('calc-otv-methods').open=false;delete $('calc-otv-methods').dataset.oturum;
  form.elements.manualTariff.checked=prior?.manualTariff??(prior?.useTariff===false);
  form.elements.pureSpecific.checked=prior?.pureSpecific===true;
  form.elements.ozelOtv.checked=prior?.ozelOtv===true;
  delete form.elements.ozelOtv.dataset.kullanici;delete form.elements.ozelOtv.dataset.otomatik;delete form.dataset.ozelSecim;
  if(prior?.ozelOtv===true)form.elements.ozelOtv.dataset.kullanici='true';
  delete $('standard-import').dataset.kullanici;
  for(const name of tariffFields)form.elements[name].value=prior?.[name]??'';
  form.elements.gecenYil.value=prior?.gecenYil??'';
  form.elements.avroKuru.value=prior?.avroKuru??'';
  form.elements.kulceUygula.checked=prior?.kulceUygula??Boolean(prior?.kulceMilyem||prior?.kulceFiyat);
  $('kulce-elle-giris').open=false;
  form.dataset.kdvMatrahOnayi=String(prior?.kdvMatrahOnayi===true&&!row._calcStale);
  delete form.elements.kulceGram.dataset.miktardan;
  if(!form.elements.taxDate.value&&row._bankReview)form.elements.taxDate.value=row._bankReview.date;
  otomatikVergiTarihi(form);
  $('bank-review-note').hidden=!row._bankReview;
  $('bank-review-note').textContent=row._bankReview?'Arşiv hesap tarihi: '+row._bankReview.archivedDate.split('-').reverse().join('.')+'. Eski vergiler taşınmadı. Arşiv kıymetini yeni tarih için kontrol et, gerekirse değiştir ve geçerliyse CIF olarak doğrula.':'';
  if(row._bankReview?.opsiyonelBekliyor)$('bank-review-note').textContent='Bu arşiv kaydında TRT bandrolü veya kültür kesintisi doğrulanmadı. Vergileri kontrol et; uygulanmayanı açıkça belirt.';
  if(row._bankReview?.freshValue)$('bank-review-note').textContent='Kalem değişti; eski toplam kıymet kaldırıldı. Yeni toplam kıymeti gir.';
  if(row._bankReview?.kulceBekliyor)$('bank-review-note').textContent='Arşiv kaydında seçili tarih için külçe düşümü doğrulanmadı. '+arsivKontrolNotu(row);
  for(const name of ['description','model','gtip','quantity','unit']){
    const value=String(row[name]??'');form.elements[name].value=name==='quantity'?value.replace(',','.'):value;
  }
  form.dataset.reviewIdentity=reviewIdentity(form.elements);
  $('direction').value=direction;
  $('direction').closest('details').open=false;
  $('calc-title').textContent='Kalem '+number+' · Hesapla';
  updateDirectionFields();
  $('calc-error').hidden=true;
  form.elements.directValue.value=rowValue(row.directValue);
  form.elements.directValue.dataset.entered=String(Boolean(form.elements.directValue.value));
  $('detailed-values').open=Boolean(row.fob||row.cif||prior?.freight||prior?.insurance||prior?.zeroCosts);
  form.elements.unitFob.value=row._editedKeys?.has('fob')?'':prior?.unitFob??'';
  form.elements.totalFob.value=form.elements.unitFob.value?'':rowValue(row.fob);
  form.elements.cif.value=row._editedKeys?.has('cif')?rowValue(row.cif):prior?.cif??rowValue(row.cif);
  form.elements.freight.value=row._editedKeys?.has('cif')?'':prior?.freight??'';
  form.elements.insurance.value=row._editedKeys?.has('cif')?'':prior?.insurance??'';
  form.elements.zeroCosts.checked=!row._editedKeys?.has('cif')&&prior?.zeroCosts===true;
  form.elements.standardImport.checked=(prior?.standardImport===true||Boolean(row._bankReview))&&direction==='İthalat';
  form.elements.vatExtras.value=prior?.vatExtras??'';
  form.elements.unitValue.value=prior?.unitValue??'';birimKiymetNotu();$('kulce-ayar').value='';kulceGuncelle();
  updateStandardFields();
  $('all-taxes').checked=prior?.complete===true && !row._calcStale && row._calcDirection===direction;
  const taxBody=$('calc-taxes');taxBody.replaceChildren();
  const hasLegacy=([key])=>[row[key],prior?.taxes[key]?.amount,prior?.taxes[key]?.rate,...['amount','rate','base'].map(field=>dialogFields?.[key+'-'+field])]
    .some(value=>String(value??'').trim()!=='' && !/^0+(?:[.,]0+)?$/.test(String(value).trim()));
  for(const sutun of [...kemtTaxColumns,...extraTaxFields.filter(hasLegacy)])vergiSatiriEkle(sutun,row,direction);
  resetCalculation();
  $('calc-pool').open=false;
  delete form.dataset.poolUnit;delete form.dataset.poolValue;delete form.dataset.poolKey;delete form.dataset.poolFill;
  $('pool-fill-note').textContent='';
  try {
    const names=[...new Set(readBank().map(r=>r.name))].sort((a,b)=>a.localeCompare(b,'tr'));
    $('pool-names').replaceChildren(...names.map(name=>Object.assign(document.createElement('option'),{value:name})));
  } catch {$('pool-names').replaceChildren();}
  $('pool-name').placeholder='Boş bırakırsan eşya cinsi ve model kullanılır';
  if(!$('row-dialog').open)$('row-dialog').showModal();
  $('row-dialog').scrollTop=0;
  $('calc-description').focus();
  if(!dialogFields){updateDirectionFields();updateCalcPreview();}
}
$('calc-close').addEventListener('click',()=>$('row-dialog').close());
$('row-dialog').addEventListener('close',()=>{activeRow=null;});
function calcInputs() {
  const form=$('row-calc'), data=new FormData(form);
  const taxes=Object.fromEntries(taxColumns.map(([key])=>[key,{
    amount:data.get(key+'-amount')??'',rate:form.elements[key+'-rate']?.dataset.tariffRate==='true'?'':data.get(key+'-rate')??'',base:data.get(key+'-base')??''
  }]));
  return {directValue:data.get('directValue')??'',unitValue:String(data.get('unitValue')??'').trim(),unitFob:data.get('unitFob')??'',cif:data.get('cif')??'',freight:data.get('freight')??'',
    cultureAutoZero:form.elements['culture-amount']?.dataset.otomatik==='true',insurance:data.get('insurance')??'',zeroCosts:data.has('zeroCosts'),standardImport:data.has('standardImport'),vatExtras:data.get('vatExtras')??'',complete:$('all-taxes').checked,taxes,gecenYil:data.get('gecenYil')??'',avroKuru:avroKuruKalan(form),useTariff:!data.has('manualTariff')&&validDate(data.get('taxDate')),manualTariff:data.has('manualTariff'),pureSpecific:data.has('pureSpecific'),ozelOtv:data.has('ozelOtv'),kulceUygula:data.has('kulceUygula'),kdvMatrahOnayi:form.dataset.kdvMatrahOnayi==='true'&&!data.has('kulceUygula'),...Object.fromEntries(tariffFields.map(n=>[n,data.get(n)??'']))};
}
function readCalcRow(){
  const data=new FormData($('row-calc'));
  const candidate={...activeRow};
  for(const name of ['description','model','gtip','quantity','unit'])candidate[name]=String(data.get(name)??'').trim();
  candidate.fob=String(data.get('totalFob')??'').trim();
  if(candidate.fob&&String(data.get('unitFob')??'').trim())throw new Error('Toplam FOB veya birim FOB’dan yalnız birini girin.');
  if(!candidate.description||!candidate.unit||!/^\d{1,12}(?:\.\d{1,6})?$/.test(candidate.quantity)||Number(candidate.quantity)<=0)
    throw new Error('Eşya cinsi, pozitif miktar ve birim gerekli.');
  if(candidate.gtip&&!/^(?:\d{6}|\d{8}|\d{10}|\d{12})$/.test(candidate.gtip.replace(/\./g,'')))
    throw new Error('GTİP 6, 8, 10 veya 12 haneli olmalı ya da boş bırakılmalı.');
  return candidate;
}
const optionalNames={trt:'TRT bandrolü',culture:'Kültür kesintisi'};
function optionalBlanks(request,direction){
  if(direction!=='İthalat'||!request.standardImport||!request.useTariff)return [];
  return Object.keys(optionalNames).filter(key=>!Object.values(request.taxes[key]).some(v=>String(v).trim()));
}
function calculateWithBases(row,request,direction){
  const pending=optionalBlanks(request,direction);
  if(!pending.length)return {result:calculateItem(row,request,direction),pending};
  // Only a labelled, unsavable preview; never pass these assumed amounts to the saved calculation.
  const taxes={...request.taxes};
  for(const key of pending)taxes[key]={amount:'0'};
  return {result:calculateItem(row,{...request,complete:false,taxes},direction),pending};
}
function pendingLabel(pending){return pending.map(k=>optionalNames[k]).join(' ve ');}
function putAutoBases(result,conditional){
  for(const t of result.audit.filter(t=>t.automatic)){
    const el=$('row-calc').elements[t.key+'-base'];
    if(el){
      el.dataset.autoBasis='true';
      el.placeholder=t.basis+' TL';
      el.title=(conditional&&['otvTotal','kdv','trt'].includes(t.key)?'Koşullu matrah: ':'Otomatik matrah: ')+t.basis+' TL';
    }
  }
}
// KEMT’te menşe seçimi yoktur (22.12.2026): GV ve İGV her zaman “Diğer Ülkeler” sütunundandır. Ülkeye göre oranlar Araştırma’da.
function updateCalcPreview() {
  avroKuruYaz();
  if(!activeRow)return;
  birimKiymetNotu();
  $('calc-bases').textContent='';
  const form=$('row-calc'), importing=$('direction').value==='İthalat';
  renderExciseGuide($('calc-otv-guide'),{
    code:importing?form.elements.gtip.value:'', date:form.elements.taxDate.value,
    rate:form.elements['otvTotal-rate'], amount:form.elements['otvTotal-amount'],
    disabled:form.elements.pureSpecific.checked,
    onChoice:()=>form.elements['otvTotal-rate'].dispatchEvent(new Event('input',{bubbles:true}))
  });
  const code=importing?form.elements.gtip.value:'',date=form.elements.taxDate.value;
  const gecen=gecenYilHazirla(code,date,importing);
  let matches=importing&&!form.elements.manualTariff.checked?gtipTaxes(code,date):[];
  if(importing&&!form.elements.manualTariff.checked&&validDate(date)&&!matches.some(r=>r.kind==='KDV')){
    const vat=kulceDusumluKdv(code,date);
    if(vat)matches.push(vat);
  }
  $('calc-emy-note').textContent='';
  const emyGv=matches.find(r=>r.kind==='GV'&&r.emy);
  const pay=importing&&!form.elements.manualTariff.checked?tarimPayi(code,date):null,payVar=Boolean(pay&&!pay.pay.sifir);
  const emyBekler=importing&&!form.elements.manualTariff.checked?emyBekleyen(code,date):null;
  emySatiri(Boolean(emyBekler||emyGv||payVar||gecen?.alanlar.emy||gecen?.eksik.includes(TARIM_EKSIK)));
  if(payVar)$('calc-emy-note').textContent='Tarım payı: '+payMetni(pay.pay)+' (Diğer Ülkeler). TL tutarını EMY satırına yaz; Vergi Masası net kilo, kur ve bileşimden hesaplar. Alınmıyorsa 0 yaz.'+(pay.notlar.length?' '+pay.notlar.map(n=>n.metin).join(' '):'');
  if(emyGv)$('calc-emy-note').textContent='Bu GTİP için Ek Mali Yükümlülük %'+emyGv.emy.replace('.',',')+' (Diğer Ülkeler) ayrıca uygulanır; EMY satırına yazılır.';
  renderGeneralVatChoice($('calc-kdv-guide'),{
    code,date,record:matches.find(r=>r.kind==='KDV'),standard:form.elements.standardImport.checked,
    rate:form.elements['kdv-rate'],base:form.elements['kdv-base'],amount:form.elements['kdv-amount'],
    onChoice:()=>form.elements['kdv-rate'].dispatchEvent(new Event('input',{bubbles:true}))
  });
  $('calc-tariff').hidden=!importing;
  $('calc-excise').hidden=!importing;
  const fills=tariffRateFill(matches,calcInputs());
  for(const key of ['gv','igv','otvTotal','kdv']){
    const field=form.elements[key+'-rate'];
    if(!field)continue;
    if(field.dataset.tariffRate==='true'){
      field.value='';
      field.readOnly=false;
      field.removeAttribute('title');
      delete field.dataset.tariffRate;delete field.dataset.kulceOrani;
    }
    const {rate,rule}=fills[key];
    if(rate!==null){
      field.value=rate;
      field.readOnly=!rule.kulceDusumu;
      if(rule.kulceDusumu)field.dataset.kulceOrani='true';
      field.dataset.tariffRate='true';
      field.title='Tarife: '+taxRateText(rule)+' · '+taxPeriodText(rule);
    }
  }
  const kind=matches.find(r=>r.kind==='ÖTV')?.method;
  const otoNot=otomatikAlanlar(code,date,matches,importing);
  // Önizleme ve kaydetme imzası, az önce doldurulan alanları da içermeli.
  const context=calcInputs();
  const ozelGtip=importing&&/^\d{12}$/.test(dig(code))&&requiresSpecialExcise(code,date)&&!['sigara','bira'].includes(kind);
  $('calc-ozel-sec').hidden=!(ozelGtip||form.elements.ozelOtv.checked);
  $('calc-ozel-fields').hidden=!form.elements.ozelOtv.checked;
  if(form.elements.ozelOtv.checked){
    const b=form.elements.ozelBirim.value, tutun=/^24/.test(dig(code));
    for(const el of $('calc-ozel-fields').querySelectorAll('[data-ozel]')){
      const t=el.dataset.ozel;
      el.hidden=t==='miktar'?!['adet','gram'].includes(b):t==='litre'?!['litre','saf-litre','litre-derece'].includes(b):t==='derece'?!['saf-litre','litre-derece'].includes(b):t==='tutun'?!tutun:t==='alkol'?tutun:false;
    }
  }
  $('calc-specific-fields').hidden=!context.pureSpecific;
  const manual=context.pureSpecific||context.ozelOtv||Object.values(context.taxes.otvTotal).some(v=>String(v).trim());
  $('calc-cig-fields').hidden=manual||kind!=='sigara';
  $('calc-beer-fields').hidden=manual||kind!=='bira';
  const note=$('calc-tariff-note'), ozet=$('calc-rate-summary');note.replaceChildren();ozet.replaceChildren();
  const uyari=$('calc-rate-warning');uyari.replaceChildren();
  const onemli=otoNot.filter(x=>/^Dikkat|^(?:GV|İGV) oranı menşeye bağlı|^Gümrük vergisi/.test(x));
  for(const metin of onemli)uyari.append(atifliMetin(metin),' ');
  uyari.hidden=!onemli.length;
  const satirlar=importing&&!form.elements.manualTariff.checked&&validDate(date)&&!['sigara','bira'].includes(kind)?ucuncuListeBul(code,date):[];
  const nikotin=/^2404/.test(dig(code))&&!matches.some(r=>r.kind==='ÖTV')&&!satirlar.length;
  const otvKaydi=matches.find(r=>r.kind==='ÖTV');
  otvOranKartlari($('calc-otv-rates'),otvKaydi,satirlar);
  $('calc-otv-2404-note').hidden=!nikotin;
  const kayitli=!nikotin&&Boolean(satirlar.length||['sigara','bira'].includes(kind));
  const tutar=form.elements['otvTotal-amount'].value.trim(), tagyir=ozelGtip?tagyirNedeni(code):'';
  $('calc-otv-status').textContent=!importing?'':tutar?'Elle girilen ÖTV tutarı kullanılacak.'
    : tagyir?tagyir+' Tutarı doğrulayıp yaz.'
    : nikotin?'ÖTV oranı ve tutarı doğrulanmadı.'
    : kayitli?'ÖTV hesap kaydı var. Eşyaya uygun alanları doldur.'
    : matches.some(r=>r.kind==='ÖTV')?'Tarife ÖTV kaydı bulundu.'
    : form.elements.manualTariff.checked?'ÖTV, elle girilen verilere göre hesaplanır.'
    : /^\d{12}$/.test(dig(code))&&validDate(date)?'Otomatik ÖTV kaydı bulunamadı.':'ÖTV durumunu görmek için 12 haneli GTİP ve vergi tarihini gir.';
  $('calc-otv-manual').hidden=!nikotin||context.pureSpecific||context.ozelOtv;
  const kilit=Boolean(context.pureSpecific||context.ozelOtv||satirlar.length);
  const yontem=$('calc-otv-methods');
  if(kilit)yontem.open=true;
  else if(yontem.dataset.oturum===undefined)yontem.open=false;
  if(nikotin){
    const p=$('calc-otv-guide').querySelector('p'), kaynak=p?.querySelector('a');
    if(kaynak)p.replaceChildren(kaynak);
  }
  if(importing&&!context.manualTariff&&!validDate(context.taxDate)){
    note.textContent='Oranların otomatik dolması için vergiye esas tarihi gir.';
  }else if(importing&&context.useTariff&&kapsamUyarisi(context.taxDate)){
    note.textContent=kapsamUyarisi(context.taxDate)+' Geçerli oranı veya tutarı elle gir; manuel giriş önceliklidir.';
  }else if(importing&&context.useTariff){
    if(!/^\d{12}$/.test(form.elements.gtip.value.trim().replaceAll('.',''))){
      note.textContent='Otomatik oran için 12 haneli GTİP gir veya listeden seç.';
    } else {
      for(const r of matches){
        if(r.kind==='ÖTV')continue; // Oran, birim, tarih ve kaynak kendi bölümünde gösterilir.
        const a=tag('a',r.kind+' '+taxRateText(r));a.href=r.source;a.title=r.authority;
        const sat=tag('div');sat.append(a,' · '+taxPeriodText(r));note.append(sat);
        if(r.kind!=='ÖTV'){const c=tag('span',r.kind+' '+taxRateText(r));c.title=taxPeriodText(r);ozet.append(c);}
      }
      const missing=['GV','İGV','KDV',...Object.entries(optionalNames)
        .filter(([key])=>!['rate','amount'].some(field=>form.elements[key+'-'+field]?.dataset.otomatik==='true'))
        .map(([,label])=>label)].filter(k=>!matches.some(r=>r.kind===k));
      if(missing.length)note.append('Otomatik kayıt yok: '+missing.join(', ')+'. Geçerli tutarı gir; uygulanmıyorsa 0 yaz. Manuel giriş önceliklidir.');
      if(kind==='nispi'&&!context.standardImport)note.append(' Kaynaklı nispi ÖTV ve KDV için standart ithalat matrahını aç. Alternatif olarak oran ve matrahı elle gir.');
      if(otoNot.length)note.append(' ',atifliMetin(otoNot.join(' ')));
    }
  }

  if(!ozet.childElementCount)ozet.textContent=note.textContent;
  for(const button of $('calc-taxes').querySelectorAll('.tax-not-applicable')){
    button.disabled=[...button.closest('tr').querySelectorAll('input')].some(el=>el.value.trim());
  }
  const direction=$('direction').value, pending=optionalBlanks(context,direction);
  const resolve=$('calc-optional-resolve');
  resolve.hidden=!pending.length;
  resolve.textContent=pending.length?pendingLabel(pending)+' uygulanmıyor: 0 TL gir ve hesapla':'';
  const hint=$('calc-matrah-status');
  hint.textContent=pending.length?pendingLabel(pending)+' henüz belirlenmedi. Bu kalemler netleşene kadar matrah önizlemesi koşulludur.':'';
  try {
    const draft=readCalcRow(), preview=calculateWithBases(draft,context,direction);
    birimKiymetNotu(preview.result.fields);
    putAutoBases(preview.result,preview.pending.length>0);
    // Canlı hesap: girdiler yeterliyse sonuç kendiliğinden görünür; Hesapla’ya basmak gerekmez.
    if(preview.result.audit.some(t=>!preview.pending.includes(t.key))){
      if(kaydedilebilir(preview.result,preview.pending))checkedCalculation={signature:hesapImzasi(draft,context,direction),result:preview.result};
      showCalculation(preview.result,preview.pending,draft,{sessiz:true});
    }else {
      renderKulceKdv(null);
      showUnitValueResult(preview.result,preview.pending);
    }
  } catch(err) {
    renderKulceKdv(null);
    if(importing&&context.unitValue&&context.cif)$('unit-value-result').textContent='Gümrüklenmiş değer: '+err.message;
  }
}
// Salt gösterim: doğrulanmış kayıtları kullanır, seçili hesabı veya alan değerlerini değiştirmez.
function otvOranKartlari(kap,kayit,satirlar){
  kap.replaceChildren();
  kap.hidden=!kayit&&!satirlar.length;
  const kart=(ad,metin,tarih,url,kaynakAdi)=>{
    const grup=tag('div');grup.className='calc-otv-rate';
    if(ad)grup.append(tag('strong',ad));
    grup.append(tag('span',metin));
    const kaynak=tag('small',tarih+' · '), link=tag('a',kaynakAdi);
    link.href=url;link.target='_blank';link.rel='noopener noreferrer';kaynak.append(link);
    grup.append(kaynak);kap.append(grup);
  };
  if(kayit)kart('',taxRateText(kayit),taxPeriodText(kayit),kayit.source,kayit.authority);
  else for(const x of satirlar.filter(x=>!x.tutarYok))kart(satirlar.length>1?x.ad:'','Nispi '+ucuncuListeMetni(x),
    'Otomatik kullanım: '+x.baslangic+' – '+x.bitis,x.kaynak,'Resmî liste / karar');
}
// Yeni yılın oranları işlenene kadar “2026 oranlarıyla doldur” düğmesi. Alanlar yalnız basınca dolar; elle yazılan ezilmez.
function gecenYilHazirla(code,date,importing){
  const form=$('row-calc'),kayit=form.elements.gecenYil,kutu=$('calc-gecen-yil');
  const g=importing&&!form.elements.manualTariff.checked?gecenYilOranlari(code,date):null;
  if(kayit.value){
    const o=gecenYilOku(kayit.value);
    // Kod veya tarih değişti ya da yeni yılın oranları geldi: eski yıldan dolan alanlar boşalır.
    if(!g||o.gtip!==dig(code)||o.tarih!==date){
      for(const n of o.alanlar)if(form.elements[n])form.elements[n].value='';
      kayit.value='';
    }
  }
  const dolu=Boolean(kayit.value);
  kutu.hidden=!g;
  $('calc-gecen-yil-doldur').hidden=!g||dolu||!Object.keys(g.alanlar).some(k=>gecenYilBos(k));
  $('calc-gecen-yil-doldur').textContent=GECEN_YIL+' oranlarıyla doldur';
  $('calc-gecen-yil-not').textContent=!g?'':dolu?gecenYilUyarisi(date)+(g.eksik.length?' Elle yaz: '+g.eksik.join(', ')+'.':''):'';
  return g;
}
const gecenYilBos=key=>['rate','base','amount'].every(t=>!$('row-calc').elements[key+'-'+t]?.value.trim());
// Kullanıcı bir vergiyi elle değiştirince o alan artık geçen yılın oranı sayılmaz.
function gecenYilBirak(key){
  const kayit=$('row-calc').elements.gecenYil;if(!kayit.value)return;
  const o=gecenYilOku(kayit.value),kalan=o.alanlar.filter(n=>!n.startsWith(key+'-'));
  kayit.value=kalan.length?gecenYilKaydi(o.gtip,o.tarih,kalan):'';
}
$('calc-gecen-yil-doldur').addEventListener('click',()=>{
  const form=$('row-calc'),code=form.elements.gtip.value,date=form.elements.taxDate.value,g=gecenYilOranlari(code,date);
  if(!activeRow||!g)return;
  const yazilan={};
  for(const [key,x] of Object.entries(g.alanlar)){
    const alan=form.elements[key+(x.oran!==undefined?'-rate':'-amount')];
    if(alan&&gecenYilBos(key)){alan.value=x.oran??x.tutar;yazilan[key]=x;}
  }
  form.elements.gecenYil.value=Object.keys(yazilan).length?gecenYilKaydi(code,date,yazilan):'';
  resetCalculation();updateDirectionFields();updateCalcPreview();
});
// KEMT’te EMY satırı yalnız GTİP’te Ek Mali Yükümlülük varsa görünür.
function emySatiri(gerekli){
  const alan=$('row-calc').elements['emy-rate'];
  if(gerekli&&!alan)vergiSatiriEkle(extraTaxFields.find(([key])=>key==='emy'),activeRow,$('direction').value);
  else if(!gerekli&&alan&&(gecenYilBos('emy')||alan.dataset.otomatik==='true'))alan.closest('tr').remove();
}
const dig=v=>String(v??'').replace(/\D/g,'');
function hesapImzasi(draft,request,direction){
  const itemKeys=Object.fromEntries(['description','model','gtip','quantity','unit','fob'].map(key=>[key,draft[key]]));
  return JSON.stringify([itemKeys,request,direction]);
}
// GTİP'ten kendiliğinden dolan diğer alanlar: Ek Mali Yükümlülük (GV kaydı) ve TRT bandrolü (2022/5610 listesi).
// Kullanıcı alana yazarsa değer onun olur ve bir daha ezilmez. Kayıt yoksa alan boş kalır; sıfır sayılmaz.
const OTO_ALANLAR=['emy-rate','trt-rate','trt-amount','culture-amount','ozelOran','ozelAsgari','ozelBirim','ozelMaktu','ozelMaktuAdet','ozelKaynak','ozelYururluk'];
function otomatikAlanlar(code,date,matches,importing){
  const form=$('row-calc'), d=dig(code);
  $('calc-trt-guide').replaceChildren();
  for(const n of OTO_ALANLAR){const f=form.elements[n];if(f?.dataset.otomatik==='true'){f.value='';f.removeAttribute('title');delete f.dataset.otomatik;}}
  $('calc-ozel-guide').replaceChildren();
  if(form.elements.ozelOtv.dataset.otomatik==='true'){form.elements.ozelOtv.checked=false;delete form.elements.ozelOtv.dataset.otomatik;}
  if(!importing||form.elements.manualTariff.checked||d.length!==12||!validDate(date)||kapsamUyarisi(date))return [];
  const bos=key=>['rate','base','amount'].every(t=>!form.elements[key+'-'+t]?.value.trim());
  const yaz=(n,v,baslik)=>{const f=form.elements[n];f.value=v;f.dataset.otomatik='true';f.title=baslik;};
  const not=[];
  if(bos('culture')&&kulturUygulanmaz(d,date)){
    yaz('culture-amount','0',kulturDayanagi(date)+' ek listesi · Bu GTİP kapsamda değil');
    not.push('Kültür kesintisi: bu GTİP ek liste kapsamında değil, 0 yazıldı.');
  }
  const gv=matches.find(r=>r.kind==='GV'), ozgul=gv?null:ozgulSatir(d,date);
  if(ozgul)not.push('Gümrük vergisi '+ozgulMetni(ozgul.diger)+' (Diğer Ülkeler). TL tutarını GV satırına yaz; Vergi Masası miktar ve kurdan hesaplar.'+ozgul.notlar.map(n=>' '+n.metin).join(''));
  const emy=gv?.emy??null;
  if(emy&&Number(emy)>0&&bos('emy')){yaz('emy-rate',emy,gv.authority.split(',')[0]+', IV sayılı Liste');not.push('EMY %'+String(emy).replace('.',',')+' kayıttan dolduruldu.');}
  // Dipnotla gelen EMY (ton veya adet başına ya da “%25 veya en az … $”) kendiliğinden doldurulmaz; tutar elle girilir.
  else if(!emy){const dip=emyDipnotlari(gv?.footnotes??tabloOrani('GV',d,date)?.footnotes).diger;
    if(dip.length)not.push('Dikkat, EMY dipnotta: '+dip.map(n=>n.metin).join(' ')+' Tutarı hesaplayıp EMY satırına gir.');}
  not.push(...donemUyarilari(d,date).map(u=>'Dikkat, EMY: '+uyariMetni(u)));
  for(const t of ['GV','İGV']){const dto=dtoDipnotu(matches.find(r=>r.kind===t)?.footnotes,date);
    const r=matches.find(x=>x.kind===t);
    if(dto)not.push(dto.oran?t+' oranı menşeye bağlı, elle yaz. Menşe ülke DTÖ üyesiyse '+taxRateText(r)+'; değilse dipnot uygulanır: '+dto.metin:'Dikkat, menşe ülke DTÖ üyesi değilse '+t+' dipnotu uygulanır: '+dto.metin);}
  if(bos('trt')){
    const s=trtBandrolSatirlari(d), oranlar=[...new Set(s.map(x=>x.oran))];
    if(oranlar.length===1){yaz('trt-rate',oranlar[0],'2022/5610 sayılı Karar · '+s[0].cihaz);not.push('TRT bandrolü %'+oranlar[0].replace('.',',')+' ('+s[0].cihaz+') listeden dolduruldu; yalnız ticari ithalatta ve yayın alabilen cihazda alınır, değilse 0 yaz.');}
    else if(oranlar.length>1){
      // Aynı kod birden çok cihaz satırında: eşyaya uyan satır kullanıcı tarafından seçilir (tahmin edilmez).
      const kap=$('calc-trt-guide');
      kap.append(tag('p','TRT bandrolü: bu kod listede birden çok cihaz satırında. Eşyaya uyanı seç:'));
      for(const x of s){
        const b=tag('button',x.cihaz.split(' (')[0]+' %'+x.oran.replace('.',','));b.type='button';b.title=x.cihaz;
        b.addEventListener('click',()=>{const f=form.elements['trt-rate'];f.value=x.oran;f.title='2022/5610 sayılı Karar · '+x.cihaz;f.dispatchEvent(new Event('input',{bubbles:true}));});
        kap.append(b,' ');
      }
    }
    else if(!trtOlasi(d).length){yaz('trt-amount','0','2022/5610 sayılı Karar listesinde yok');not.push('TRT bandrolü: bu GTİP bandrol listesinde yok, 0 yazıldı.');}
  }
  // III sayılı liste (alkol, tütün): oran, asgari maktu, maktu, kaynak ve yürürlük kayıttan dolar.
  // Bira (13.12.2026'dan) ve sigara kendi yardımcılarıyla hesaplanır; birden çok satır varsa kullanıcı seçer.
  const ozel=matches.some(r=>r.kind==='ÖTV'&&['sigara','bira'].includes(r.method))?[]:ucuncuListeBul(d,date);
  const ozelYaz=x=>{
    const elle=['ozelOran','ozelAsgari','ozelBirim','ozelMaktu','ozelKaynak','ozelYururluk'].some(n=>form.elements[n].value.trim()&&form.elements[n].dataset.otomatik!=='true');
    if(elle)return false;
    if(!form.elements.ozelOtv.checked&&!form.elements.ozelOtv.dataset.kullanici){form.elements.ozelOtv.checked=true;form.elements.ozelOtv.dataset.otomatik='true';}
    const baslik=x.dayanak;
    yaz('ozelOran',x.oran,baslik);yaz('ozelAsgari',x.asgari,baslik);yaz('ozelBirim',x.birim,baslik);
    if(x.maktu){yaz('ozelMaktu',x.maktu,baslik);
      const miktar=Number(form.elements.ozelMiktar.value), taban=maktuTabani(x);
      if(miktar>0&&!(form.elements.ozelMaktuAdet.value.trim()&&form.elements.ozelMaktuAdet.dataset.otomatik!=='true'))yaz('ozelMaktuAdet',String(Math.round(miktar/taban*10000)/10000),'Maktu tutar '+taban+' '+x.maktuBirim+' başına: '+miktar+' ÷ '+taban);}
    yaz('ozelKaynak',(x.dayanak+' · '+x.gtip).slice(0,170),baslik);yaz('ozelYururluk',x.baslangic,baslik);
    return true;
  };
  const secili=ozel.length>1?ozel.find(x=>form.dataset.ozelSecim===d+':'+x.secim):null;
  const tek=ozel.length===1?ozel[0]:secili;
  if(tek?.tutarYok)not.push('Dikkat: '+tek.ad+'. '+TUTAR_YOK+' Resmî listeden doğrulayıp yaz.');
  else if(tek&&ozelYaz(tek))not.push('Özel ÖTV (III sayılı liste '+tek.gtip+(secili?', '+tek.ad:'')+'): '+ucuncuListeMetni(tek)+' kayıttan dolduruldu'+(tek.maktu?'; maktu tutar '+maktuTabani(tek)+' '+tek.maktuBirim+' başına, birim sayısı miktardan hesaplanır; paketin kaç gram olduğu önemli değildir (ÖTV Kanunu m.12/2-b: farklı gramajda oranlanır)':'')+'.');
  if(ozel.length>1){
    const kap=$('calc-ozel-guide');
    kap.append(tag('p','Özel ÖTV: bu kod III sayılı listede birden çok satırda. Eşyaya uyanı seç:'));
    for(const x of ozel){
      const b=tag('button',x.ad.replace('Tütün yerine geçen maddelerden yapılmış ','')+' · '+ucuncuListeMetni(x));b.type='button';b.title=x.dayanak;
      if(secili===x)b.setAttribute('aria-pressed','true');
      b.addEventListener('click',()=>{form.dataset.ozelSecim=d+':'+x.secim;form.elements.gtip.dispatchEvent(new Event('input',{bubbles:true}));});
      kap.append(b,' ');
    }
  }
  return not;
}
function documentValuePreview(result,draft){
  if(!result.fields.value)return '—';
  const activeIndex=rows.indexOf(activeRow), proposed=[...rows];
  const calculated={...draft,...result.fields,_savedCalc:true,_calcDirection:result.direction,_calcStale:false};
  if(activeIndex===-1)proposed.push(calculated);
  else proposed[activeIndex]=calculated;
  if(proposed.some(row=>row._savedCalc && (row._calcStale||row._calcDirection!==result.direction)))return '— (diğer kalemleri yeniden hesapla)';
  try {
    const {items,sums}=validate(proposed);
    return reportTotals(items,result.direction).firstUnchecked<0
      ? asTl(sums.value.amount)+' TL'
      : '— (diğer kalemlerde doğrulama eksik)';
  } catch {
    return '— (diğer kalemleri kontrol et)';
  }
}
function showUnitValueResult(result,pending){
  const {unitValue,quantity,cif}=$('row-calc').elements;
  const out=$('unit-value-result');
  out.textContent='';
  if(result.direction!=='İthalat'||!unitValue.value.trim()||
     birimCarpimi(quantity.value,unitValue.value)!==cif.value||!result.fields.cif)return;
  if(!pending.length&&result.fields.value){
    out.textContent='Gümrüklenmiş değer: '+asTl(cents(result.fields.value))+' TL';
    return;
  }
  const missing=kemtTaxColumns.filter(([key])=>pending.includes(key)||!result.fields[key])
    .map(([key,label])=>key==='otvTotal'?'ÖTV':label);
  if(missing.length){
    out.textContent='Gümrüklenmiş değer: —. Eksik vergi: '+missing.join(', ')+'.';
    return;
  }
  const preview=cents(result.fields.cif)+cents(result.knownTax);
  if(result.kulceKdvOnHesap){
    out.textContent='Gümrüklenmiş değer ön hesabı: '+asTl(preview)+' TL (külçe düşümü yapılmadı).';
    return;
  }
  out.textContent='Gümrüklenmiş değer ön hesabı: '+asTl(preview)+' TL. Belgeye aktarmak için vergilerin tamamını onayla.';
}
function renderKulceKdv(result,pending=[]) {
  const el=$('kulce-kdv-sonuc');
  const vat=result?.audit.find(line=>line.key==='kdv'), tutar=vat?cents(vat.amount):null;

  let metin='KDV: hesap bekleniyor';
  if(tutar!==null){
    const oran=String(vat.rate??'');
    const etiket=result.kulceKdvOnHesap||pending.length||result.provisionalBasis?'KDV (ön hesap)':result.kdvMatrahOnayli?'KDV (kullanıcı seçimi)':vat.manual?'KDV (elle girilen)':'KDV';
    const matrah=vat.basis?cents(vat.basis):null;
    const aciklama=matrah!==null&&/^\d+(?:[.,]\d+)?$/.test(oran)?' ('+asTl(matrah)+' TL × %'+oran.replace('.',',')+')':'';
    metin=etiket+': '+asTl(tutar)+' TL'+aciklama;
  }
  if(el.textContent!==metin)el.textContent=metin;
}
function showCalculation(result,pending=[],draft,{sessiz=false}={}){
  renderKulceKdv(result,pending);
  const f=result.fields,taslak=arsivKdvTaslagi(result);
  const lines=$('calc-result-lines');lines.replaceChildren();
  for(const t of result.audit){
    if(pending.includes(t.key))continue;
    const row=tag('tr'), label=tag('th',t.short);label.scope='row';
    const rate=t.rule?taxRateText(t.rule):t.rate&&/^\d+(?:[.,]\d+)?$/.test(t.rate)?'%'+t.rate.replace('.',','):t.rate||'—';
    const amount=tag('td',cents(t.amount)===0n?'-':t.amount+' TL');amount.className='amount';
    if(t.key==='kdv'&&result.kulceKdvOnHesap)label.textContent+=' (ön hesap)';
    if(t.key==='kdv'&&result.kdvMatrahOnayli)label.textContent+=' (kullanıcı seçimi)';
    row.append(label,tag('td',t.basis||'—'),tag('td',rate),amount);lines.append(row);
  }
  putAutoBases(result,pending.length>0);
  const provisional=!result.complete?' (ön hesap)':'';
  // Gümrüklenmiş değer belirgin ve ayrı satırda; koşullu sonuçta (TRT/kültür belirtilmeden) değer gösterilmez.
  const calcValue=pending.length?null:f.value;
  showUnitValueResult(result,pending);
  $('calc-preview').replaceChildren(
    tag('strong','Kalemin gümrüklenmiş değeri: '+(calcValue?asTl(cents(calcValue))+' TL':'—')),
    tag('span','Belge toplam gümrüklenmiş değeri (önizleme): '+(pending.length?'—':documentValuePreview(result,draft))),
    tag('span',(pending.length?'Koşullu: '+pendingLabel(pending)+' uygulanmıyorsa. ':'')+'Vergi toplamı'+provisional+': '+result.knownTax+' TL'));
  if(!result.directTotal&&result.kulceKdvOnHesap&&!pending.length&&!result.missingTariff.length&&f.cif){
    const toplam=cents(f.cif)+cents(result.knownTax);
    $('calc-preview').append(tag('span','Gümrüklenmiş değer ön hesabı (külçe düşülmedi): '+asTl(toplam)+' TL'));
  }
  if(result.directTotal){
    const archivePreview=activeRow?._bankReview&&result.provisionalBasis==='Kıymet'&&!pending.length&&!result.missingTariff.length;
    $('calc-preview').append(tag('span',(archivePreview?'Gümrüklenmiş değer ön hesabı (CIF onaysız): ':'Kıymet + hesaplanan vergi (ön hesap): ')+asTl(cents(result.directTotal))+' TL'));
  }
  $('calc-bases').textContent=[
    ...(pending.length?['Kaydetmek için '+pendingLabel(pending)+' durumunu belirt. Uygulanmıyorsa aşağıdaki düğmeyle doğrula. Uygulanıyorsa vergi satırına tutar veya matrah ve oran girip tekrar hesapla.']:[]),
    ...(result.kulceKdvOnHesap?[kdvKaydinaUygun(result,pending)
      ?'Görünen matrahı ayrıca doğruladıysan “Külçe düşümsüz KDV ile kaydet” düğmesini kullan.'
      :'Özel KDV için külçe bilgilerini tamamla. Düşümsüz matrahı ayrıca doğruladıysan vergileri onayla; kaydetme seçeneği açılır.']:[]),
    ...result.audit.filter(t=>t.notes).map(t=>t.notes),
    ...(result.missingTariff.length?['Eksik vergi kalemleri var; toplam koşulludur.']:[]),
    ...(result.provisionalBasis?['Gümrüklenmiş değer için '+(result.direction==='İthalat'?'CIF':'FOB')+' gerekli. Kullanılan kıymet: '+result.provisionalBasis+'.']:!f.value?['Vergi dökümü tamamlanmadan gümrüklenmiş değer hesaplanmaz.']:[])
  ].join(' · ');
  $('calc-results').hidden=false;
  saveButtons(kaydedilebilir(result,pending),taslak,kdvKaydinaUygun(result,pending));
  if(!sessiz)$(pending.length?'calc-optional-resolve':'calc-preview').focus();
}
function updateDirectionFields(){
  if(!activeRow)return;
  const direction=$('direction').value,row=activeRow;
  const form=$('row-calc');
  const label=form.elements.description.value.trim(), qty=form.elements.quantity.value, unit=form.elements.unit.value.trim();
  $('calc-item').textContent=[label||'Eşya cinsi girilmedi',qty&&unit?qty+' '+unit:'Miktar/birim girilmedi',direction].join(' · ');
  $('use-verified-value-wrap').hidden=!form.elements.directValue.value||form.elements.directValue.validity.stepMismatch;
  $('use-verified-value').textContent='Doğrulanmış '+(direction==='İthalat'?'CIF':'FOB')+' olarak kullan';
  $('use-verified-value').disabled=Boolean(['totalFob','unitFob','cif','freight','insurance'].some(name=>form.elements[name].value)||form.elements.zeroCosts.checked);
  $('import-values').hidden=direction!=='İthalat';
  $('standard-import-fields').hidden=direction!=='İthalat';
  $('standard-import').disabled=direction!=='İthalat';
  kulceGuncelle();
  updateStandardFields();
  for(const input of $('import-values').querySelectorAll('input'))input.disabled=direction!=='İthalat';
  for(const el of $('calc-taxes').querySelectorAll('input[data-default-value]'))el.placeholder=direction==='İthalat'?'Otomatik: CIF':'Otomatik: FOB';
}
function updateStandardFields(){
  const enabled=!$('standard-import').disabled&&$('standard-import').checked;
  $('standard-import-more').hidden=!enabled;
  $('row-calc').elements.vatExtras.disabled=!enabled;
}
$('calc-otv-amount').addEventListener('click',()=>{
  const alan=$('row-calc').elements['otvTotal-amount'];
  alan.scrollIntoView({block:'center',inline:'nearest'});
  alan.focus({preventScroll:true});
});
$('calc-otv-methods').querySelector('summary').addEventListener('click',()=>{$('calc-otv-methods').dataset.oturum='true';});
$('standard-import').addEventListener('input',updateStandardFields);
$('row-calc').elements.directValue.addEventListener('input',()=>{
  const control=$('row-calc').elements.directValue;
  const first=Boolean(control.value)&&control.dataset.entered!=='true';
  control.dataset.entered=String(Boolean(control.value));
  if(first&&$('direction').value==='İthalat'&&!$('standard-import').dataset.kullanici)
    $('standard-import').checked=true;
});
$('use-verified-value').addEventListener('click',()=>{
  const form=$('row-calc'),f=form.elements;
  if(!activeRow||!f.directValue.value||!f.directValue.validity.valid||$('use-verified-value').disabled)return;
  const target=$('direction').value==='İthalat'?f.cif:f.totalFob;
  target.value=f.directValue.value;
  form.dataset.kdvMatrahOnayi='false';
  f.directValue.value='';
  f.directValue.dataset.entered='false';
  $('detailed-values').open=true;
  resetCalculation();
  updateDirectionFields();
  updateCalcPreview();
  target.focus();
});
$('direction').addEventListener('change',()=>{$('row-calc').dataset.kdvMatrahOnayi='false';resetCalculation();updateDirectionFields();$('all-taxes').checked=false;updateCalcPreview();});
// Havuzdan doldurma: eşya adı havuzdaki bir kayıtla tam eşleşince GTİP, birim, kıymet ve
// (yalnız aynı vergiye esas tarihte) oranlar yazılır. Elle doldurulmuş GTİP/kıymet ezilmez.
const poolFields=f=>[f.gtip,f.directValue,f.cif,f.unitValue,f.totalFob,f.unitFob,f.freight,f.insurance].map(x=>x.value).concat(f.zeroCosts.checked);
function poolFillAllowed(form){
  const values=poolFields(form.elements);
  return form.dataset.poolFill===JSON.stringify(values)||!values.some(x=>String(x||'').trim());
}
// Havuzdaki özel ÖTV ölçüsünü (birim başına) miktarla çarpar; tam ondalık, yuvarlama yok.
function poolOlcu(v,qty){if(v===undefined||v==='')return '';const [a,b='']=String(v).split('.');const n=BigInt(a+b)*BigInt(qty),d=10n**BigInt(b.length);
  const t=(n/d).toString(), r=(n%d).toString().padStart(b.length,'0').replace(/0+$/,'');return r?t+'.'+r:t;}
function poolOtvAlanlari(f,otv,qty,ustuneYaz){
  const yaz=(ad,v)=>{if(f[ad]&&v!==''&&(ustuneYaz||!f[ad].value.trim()))f[ad].value=v;};
  if(otv.yol==='sigara'){yaz('exciseCount',poolOlcu(otv.olcu,qty));yaz('exciseRetail',poolOlcu(otv.psf,qty));}
  else {yaz('ozelMiktar',poolOlcu(otv.olcu,qty));yaz('ozelLitre',poolOlcu(otv.litre,qty));yaz('ozelPsf',poolOlcu(otv.psf,qty));}
}
function fillFromPool(){
  const form=$('row-calc'), f=form.elements;
  if(!activeRow||activeRow._bankReview||$('direction').value!=='İthalat'||!poolFillAllowed(form))return;
  let recipe;
  try {recipe=findRecipe(readBank(),f.description.value,f.taxDate.value);} catch {return;}
  if(!recipe)return;
  const fill=recipeFill(recipe,{quantity:f.quantity.value,taxDate:f.taxDate.value});
  f.gtip.value=fill.gtip;f.unit.value=fill.unit;f.quantity.value=fill.quantity;f.taxDate.value=fill.taxDate;
  if(fill.birimli){f.unitValue.value=fill.unitValue;birimKiymetUygula();$('detailed-values').open=true;}
  else {
    f.unitValue.value='';f.cif.value=fill.cif;f.directValue.value=fill.directValue;
    f.directValue.dataset.entered=String(Boolean(fill.directValue));
    if(fill.cif)$('detailed-values').open=true;
  }
  $('standard-import').checked=true;
  if(fill.birimli){delete form.dataset.poolUnit;delete form.dataset.poolValue;delete form.dataset.poolKey;}
  else {form.dataset.poolUnit=fill.unitValue;form.dataset.poolKey=fill.cif?'cif':'directValue';form.dataset.poolValue=fill.cif||fill.directValue;}
  resetCalculation();updateDirectionFields();updateCalcPreview();
  if(fill.rates)for(const [key,rate] of Object.entries(fill.rates)){
    const field=f[key+'-rate'];
    if(field&&field.dataset.tariffRate!=='true'&&!field.value.trim()&&!f[key+'-amount'].value.trim()&&!f[key+'-base'].value.trim())field.value=rate;
  }
  // Özel ÖTV'li havuz kaydı (sigara, III sayılı liste): ölçüler birim başına saklandı, miktarla çarpılarak dolar.
  delete form.dataset.poolOtv;
  if(fill.otv&&fill.rates){poolOtvAlanlari(f,fill.otv,fill.quantity,false);form.dataset.poolOtv=JSON.stringify(fill.otv);}
  form.dataset.poolFill=JSON.stringify(poolFields(f));
  updateCalcPreview();
  $('pool-fill-note').textContent=fill.note;
}
function followPoolQuantity(){
  const form=$('row-calc'), f=form.elements;
  const target=f[form.dataset.poolKey];
  if(!form.dataset.poolUnit||!target||target.value!==form.dataset.poolValue||!/^\d{1,8}$/.test(f.quantity.value)||+f.quantity.value<1)return;
  const [lira,kurus]=form.dataset.poolUnit.split('.');
  const total=(BigInt(lira)*100n+BigInt(kurus))*BigInt(f.quantity.value);
  target.value=(total/100n)+'.'+String(total%100n).padStart(2,'0');
  form.dataset.poolValue=target.value;
  if(form.dataset.poolOtv)try{poolOtvAlanlari(f,JSON.parse(form.dataset.poolOtv),f.quantity.value,true);}catch{}
  form.dataset.poolFill=JSON.stringify(poolFields(f));
}
$('calc-description').addEventListener('change',fillFromPool);
$('calc-description').addEventListener('input',fillFromPool);
$('row-calc').elements.quantity.addEventListener('input',followPoolQuantity);
// Birim kıymet: kıymet = miktar × birim kıymet (altında gram × gram fiyatı).
function birimKiymetNotu(hesaplanan=null){
  const f=$('row-calc').elements, u=f.unitValue.value.trim(), not=$('unit-value-note');
  if(!u){
    const tutar=v=>{try{return cents(v);}catch{return null;}};
    const direction=$('direction').value;
    const [tur,toplam]=birimToplami(hesaplanan
      ?{cif:tutar(hesaplanan.cif),fob:tutar(hesaplanan.fob),directValue:tutar(hesaplanan.directValue)}
      :{cif:direction==='İthalat'?tutar(f.cif.value):null,fob:tutar(f.totalFob.value),directValue:tutar(f.directValue.value)},direction);
    const birim=birimKiymetYaz(birimBolumu(f.quantity.value,toplam));
    f.unitValue.placeholder=birim||'ör. 6.150,0000';
    not.textContent=birim?tur+' toplamı ÷ miktar: '+asTl(toplam)+' TL ÷ '+f.quantity.value.replace('.',',')+' = '+birim+' TL / '+(f.unit.value||'birim')+'.':'';
    return;
  }
  f.unitValue.placeholder='ör. 6.150,0000';
  if(!birimGecerli(u)){not.textContent='Birim kıymet sayı olmalı (ör. 6.150,0000).';return;}
  const k=birimCarpimi(f.quantity.value,u);
  if(k===null){not.textContent='Kıymeti hesaplamak için miktarı gir.';return;}
  not.textContent='CIF kıymeti: '+f.quantity.value.replace('.',',')+' '+(f.unit.value||'birim')+' × '+u+' TL = '+asTl(cents(k))+' TL (Ayrıntılı kıymet girişindeki CIF alanına yazıldı).';
}
// Birim kıymetle bulunan tutar CIF kıymetidir (kaçak eşyada tespit edilen kıymet): CIF alanına yazılır, böylece
// vergiler tamamlanınca gümrüklenmiş değer (CIF + vergiler) hesaplanır. Navlun ve sigorta ayrıca girilmez.
function birimKiymetUygula(){
  const f=$('row-calc').elements, k=birimCarpimi(f.quantity.value,f.unitValue.value);
  if(k!==null&&f.cif.value!==k){
    f.cif.value=k;f.directValue.value='';f.directValue.dataset.entered='false';f.totalFob.value='';f.unitFob.value='';
    f.cif.dispatchEvent(new Event('input',{bubbles:true}));f.directValue.dispatchEvent(new Event('input',{bubbles:true}));
  }
  birimKiymetNotu();
}
for(const n of ['unitValue','quantity','unit'])$('row-calc').elements[n].addEventListener('input',birimKiymetUygula);
// Ziynet eşyası ve sikke: KDV matrahından külçe bedeli düşümü (KDV Kanunu m.23/e).
function kulceGuncelle(){
  const f=$('row-calc').elements, goster=$('direction').value==='İthalat'&&kulceKodu(f.gtip.value);
  const etkin=goster&&f.kulceUygula.checked;
  $('kulce-options').hidden=!goster;
  f.kulceUygula.disabled=!goster;
  $('kulce-fields').disabled=!etkin;
  $('kulce-fields').hidden=!etkin;
  $('kulce-kapali').hidden=etkin;
  if(!etkin){$('kulce-note').textContent='';return;}
  if(!f.kulceGram.value||f.kulceGram.dataset.miktardan==='true'){
    const miktar=/^gr(am)?$/i.test(f.unit.value.trim())?f.quantity.value:'';
    f.kulceGram.value=miktar;
    if(miktar)f.kulceGram.dataset.miktardan='true';
  }
  const k=kulceBedeli(f.kulceGram.value,f.kulceMilyem.value,f.kulceFiyat.value);
  $('kulce-note').textContent=k===null?'Gram, milyem veya külçe gram fiyatı eksikse KDV yalnız düşümsüz ön hesap olarak gösterilir.'
    :'Düşülecek külçe bedeli: '+asTl(cents(k))+' TL. Otomatik düşüm için KDV matrahını boş bırak.';
}
for(const n of ['gtip','unit','quantity','kulceUygula','kulceGram','kulceMilyem','kulceFiyat']){
  $('row-calc').elements[n].addEventListener('input',event=>{
    if(n==='kulceGram')delete event.target.dataset.miktardan;
    kulceGuncelle();
  });
}
$('kdv-tutarina-git').addEventListener('click',()=>{
  const f=$('row-calc').elements;
  f.kulceUygula.checked=false;
  f.kulceUygula.dispatchEvent(new Event('input',{bubbles:true}));
  f['kdv-amount'].focus();
});
$('kulce-ayar').addEventListener('change',()=>{
  const m=AYAR_MILYEM[$('kulce-ayar').value];if(!m)return;
  const f=$('row-calc').elements;f.kulceMilyem.value=m;f.kulceMilyem.dispatchEvent(new Event('input',{bubbles:true}));
  if($('kulce-ayar').value==='24')$('kulce-note').textContent+=' 24 ayar için külçe standardı 995 yazıldı; eşyanın milyemi biliniyorsa düzelt.';
});
$('ibare-ekle').addEventListener('click',()=>{
  const ilk=rows.find(r=>r?._savedCalc?.unitValue);
  const metin=hazirIbare($('ibare-tur').value,{tarih:$('event-date').value,birim:ilk?.unit||'',birimKiymet:ilk?._savedCalc.unitValue||'',ayar:$('ibare-ayar').value.trim()||'……'});
  const n=$('notes');n.value=(n.value.trim()?n.value.trim()+'\n':'')+metin;n.dispatchEvent(new Event('input',{bubbles:true}));n.focus();
});
$('row-calc').addEventListener('input',event=>{
  if(event.target.closest('#calc-pool'))return; // Havuz adı hesabı değiştirmez.
  if(event.target.id!=='all-taxes')$('row-calc').dataset.kdvMatrahOnayi='false';
  if(activeRow?._bankReview&&reviewKeys.includes(event.target.name)){
    const form=event.target.form, f=form.elements, identity=reviewIdentity(f);
    if(identity!==form.dataset.reviewIdentity){
      for(const key of ['directValue','unitValue','cif','totalFob','unitFob','freight','insurance','vatExtras',
        ...tariffFields.filter(key=>key!=='taxDate'),
        ...taxColumns.flatMap(([key])=>['rate','base','amount'].map(field=>key+'-'+field))])if(f[key])f[key].value='';
      f.zeroCosts.checked=false;
      $('all-taxes').checked=false;
      $('bank-review-note').textContent='Kalem değişti; eski kıymet ve vergi girdileri kaldırıldı. Yeni toplam kıymeti gir.';
      birimKiymetNotu();kulceGuncelle();
    }
    form.dataset.reviewIdentity=identity;
  }
  if(event.target.dataset.kulceOrani==='true'){delete event.target.dataset.kulceOrani;delete event.target.dataset.tariffRate;event.target.removeAttribute('title');}
  if(event.target.dataset.otomatik==='true'){delete event.target.dataset.otomatik;event.target.removeAttribute('title');}
  if(event.target.name==='ozelOtv')event.target.dataset.kullanici='true';
  if(event.target.id==='standard-import')event.target.dataset.kullanici='true';
  else if($('direction').value==='İthalat'&&!$('standard-import').dataset.kullanici&&/^\d{12}$/.test(dig(event.target.form.elements.gtip.value))&&['gtip','directValue','cif','totalFob','unitFob'].includes(event.target.name))
    $('standard-import').checked=true;
  if(['gtip','taxDate','manualTariff'].includes(event.target.name))$('all-taxes').checked=false;
  if(/-(rate|amount|base)$/.test(event.target.name))gecenYilBirak(event.target.name.split('-')[0]);
  resetCalculation(checkedCalculation?'Girdi değişti. Kaydetmeden önce yeniden hesapla.':undefined);
  updateDirectionFields();updateCalcPreview();
});
$('calc-optional-resolve').addEventListener('click',()=>{
  if(!activeRow)return;
  const form=$('row-calc'), pending=optionalBlanks(calcInputs(),$('direction').value);
  if(!pending.length)return;
  for(const key of pending)form.elements[key+'-amount'].value='0';
  resetCalculation();
  updateCalcPreview();
  form.requestSubmit($('calculate-item'));
});
$('row-calc').addEventListener('submit',event=>{
  event.preventDefault();
  if(!activeRow) return;
  const request=calcInputs();
  try {
    const draft=readCalcRow();
    const direction=$('direction').value;
    const itemKeys=Object.fromEntries(['description','model','gtip','quantity','unit','fob'].map(key=>[key,draft[key]]));
    const signature=JSON.stringify([itemKeys,request,direction]);
    if(!event.submitter||event.submitter.id==='calculate-item'){
      resetCalculation();
      const {result,pending}=calculateWithBases(draft,request,direction);
      updateCalcPreview();
      if(!result.audit.some(t=>!pending.includes(t.key)))throw new Error('En az bir vergi hesapla. Yalnız uygulanmadığını doğruladığın vergiye 0 gir.');
      if(kaydedilebilir(result,pending))checkedCalculation={signature,result};
      showCalculation(result,pending,draft);
      return;
    }
    if(!checkedCalculation||checkedCalculation.signature!==signature){
      resetCalculation();
      throw new Error('Kaydetmeden önce Hesapla’ya bas.');
    }
    let {result}=checkedCalculation;
    if(kdvKaydinaUygun(result,[])){
      request.kdvMatrahOnayi=true;
      const onayli=calculateWithBases(draft,request,direction);
      if(onayli.pending.length||!onayli.result.kdvMatrahOnayli||!onayli.result.complete)
        throw new Error('KDV seçimini kaydetmeden önce kıymet ve vergileri kontrol et.');
      result=onayli.result;
    }
    const activeIndex=rows.indexOf(activeRow);
    if(activeIndex<0){if(rows.length>=LIMIT)throw new Error('Kalem sınırına ulaşıldı.');rows.push(activeRow);}
    documentDirection=direction;
    delete activeRow.otvFixed;delete activeRow.otvApplied;
    const taslak=arsivKdvTaslagi(result);
    // Taslakta yalnız girdileri sakla; düşümsüz KDV ve diğer ön hesaplar belgeye taşınmaz.
    const fields=taslak?{...result.fields,tax:'',value:'',...Object.fromEntries(taxColumns.map(([key])=>[key,'']))}:result.fields;
    Object.assign(activeRow,itemKeys,fields,
      {_savedCalc:{...request,kdvMatrahOnayi:result.kdvMatrahOnayli,complete:taslak?false:request.complete},_calcDirection:documentDirection,_calcStale:false,_editedKeys:null,_olcekKaynak:null});
    if(activeRow._bankReview){
      activeRow._bankReview.kulceBekliyor=taslak;
      if(taslak&&validDate(request.taxDate))activeRow._bankReview.date=request.taxDate;
    }
    if(result.complete&&kemtTaxColumns.every(([key])=>result.fields[key]))delete activeRow._bankReview;
    let pool;
    if(event.submitter?.id==='save-pool-item'){
      const poolName=$('pool-name').value.trim()||[draft.description,draft.model].filter(Boolean).join(' · ').slice(0,120);
      pool=activeRow._bankReview?{message:'Arşiv kaleminin kıymet ve vergi kontrolü tamamlanmadığı için havuza eklenmedi.'}:request.gecenYil?{message:GECEN_YIL+' oranıyla hesaplanan kalem ürün havuzuna eklenmedi.'}:request.avroKuru?{message:'Doğrulanmamış avro kuruyla hesaplanan kalem ürün havuzuna eklenmedi.'}:autoPool(poolName,draft,request,result);
      if(pool.saved)cartDraft.refresh();
    }
    const at=rows.indexOf(activeRow),next=at+1;
    editor();
    if(show() && !result.complete) status(taslak?'Arşiv taslağı kaydedildi. '+arsivKontrolNotu(activeRow):result.provisionalBasis
      ? result.provisionalBasis==='Kıymet'?'Kıymet üzerinden vergi ön hesabı kaydedildi. Resmî gümrüklenmiş değer hesaplanmadı.':result.provisionalBasis+' üzerinden ön hesap satıra aktarıldı. '+(result.direction==='İthalat'?'CIF':'FOB')+' eksik; gümrüklenmiş değer hesaplanmadı.'
      : 'Kalem hesaplandı. Vergiler eksiksiz onaylanmadığı için gümrüklenmiş değer boş bırakıldı.');
    if(pool?.message)status([$('status').textContent,pool.message].filter(Boolean).join(' '));
    if(event.submitter?.id==='save-next-item'&&next<LIMIT)openCalculator(rows[next]??{},next+1);
    else $('row-dialog').close();
  } catch(err) {
    updateCalcPreview();
    $('calc-error').textContent=err.message;$('calc-error').hidden=false;
  }
});


const cartDraft=mountCart(items=>{
  if(documentDirection!=='İthalat')throw new Error('Kayıtlı hesaplar yalnız ithalat yönünde kullanılabilir.');
  if(rows.length+items.length>LIMIT)throw new Error('Belgede en fazla '+LIMIT+' kalem olabilir.');
  const count=rows.length;
  rows.push(...items);
  if(!show()){
    const reason=$('status').textContent;
    rows.length=count;
    throw new Error('Sepet aktarılmadı. '+reason);
  }
  $('filter').value='';editor();
});

const draftFields=['office','event-date','detection-date','paste','notes','filter'];
let draftTimer;
function getDialogDraft(){
  if(!$('row-dialog').open||!activeRow)return null;
  const form=$('row-calc');
  return {
    row:rows.indexOf(activeRow),direction:$('direction').value,
    detailed:$('detailed-values').open,
    fields:Object.fromEntries([...form.querySelectorAll('input[name],select[name]')]
      .filter(el=>el.dataset.tariffRate!=='true'&&!(el.name==='culture-amount'&&el.dataset.otomatik==='true'))
      .map(el=>[el.name,el.type==='checkbox'?el.checked:el.value])),
    allTaxes:$('all-taxes').checked,
    kdvMatrahOnayi:form.dataset.kdvMatrahOnayi==='true',
  };
}
function persistDraft(){
  clearTimeout(draftTimer);
  try {
    const fields=Object.fromEntries(draftFields.map(id=>[id,$(id).value]));
    const dialog=getDialogDraft(),cart=cartDraft.snapshot();
    if(!rows.length&&!dialog&&!cart.entries.length&&!cart.hazir.length&&!cart.excel.length&&!Object.values(fields).some(Boolean)){
      clearDraft();$('draft-status').textContent='Belge bu sekmede otomatik saklanır.';return;
    }
    saveDraft({
      rows,direction:documentDirection,bankOpen:$('tax-bank').open,
      noteOpen:$('notes').closest('details').open,
      fields,dialog,cart
    });
    $('draft-status').textContent='Belge bu sekmede kaydedildi.';
  } catch(e){
    $('draft-status').textContent='Belge kaydedilemedi. Bu sekmeyi yenilemeden önce yazdır.';
  }
}
function queueDraft(){
  clearTimeout(draftTimer);
  draftTimer=setTimeout(persistDraft,200);
}
function restoreDraft(){
  try {
    const draft=readDraft();
    if(!draft)return;
    rows=draft.rows.map(eskiArsivVergileriniKontrolEt);
    documentDirection=draft.direction==='İhracat'?'İhracat':'İthalat';
    for(const id of draftFields)if(typeof draft.fields[id]==='string')$(id).value=draft.fields[id];
    $('tax-bank').open=Boolean(draft.bankOpen);
    $('notes').closest('details').open=Boolean(draft.noteOpen);
    cartDraft.restore(draft.cart);
    editor();
    if(rows.length)show();
    if(draft.dialog){
      const i=draft.dialog.row, form=$('row-calc');
      if(i===-1||Number.isInteger(i)&&rows[i]){
        openCalculator(i===-1?{}:rows[i],i===-1?rows.length+1:i+1,draft.dialog.fields);
        for(const el of form.querySelectorAll('input[name],select[name]')){
          const value=draft.dialog.fields?.[el.name];
          if(el.type==='checkbox'){if(typeof value==='boolean')el.checked=value;}
          else if(typeof value==='string')el.value=value;
        }
        form.dataset.reviewIdentity=reviewIdentity(form.elements);
        $('direction').value=draft.dialog.direction==='İhracat'?'İhracat':'İthalat';
        $('all-taxes').checked=Boolean(draft.dialog.allTaxes);
        form.dataset.kdvMatrahOnayi=String(draft.dialog.kdvMatrahOnayi===true&&rows[i]?._savedCalc?.kdvMatrahOnayi===true);
        $('detailed-values').open=Boolean(draft.dialog.detailed);
        form.elements.directValue.dataset.entered=String(Boolean(form.elements.directValue.value));
        updateDirectionFields();
        updateCalcPreview();
      }
    }
    $('draft-status').textContent='Belge bu sekmede geri yüklendi.';
  } catch(e){$('draft-status').textContent='Bu sekmedeki belge açılamadı. Yeni bir belgeyle devam edebilirsin.';}
}
restoreDraft();
for(const event of ['input','change','submit','click']){
  // Save after row, dialog and cart event handlers have updated application state.
  $('workspace').addEventListener(event,queueDraft);
}
$('row-dialog').addEventListener('close',queueDraft);
window.addEventListener('pagehide',persistDraft);
$('draft-clear').addEventListener('click',()=>{
  if(!window.confirm('Bu sekmedeki belge taslağı ve sepet temizlensin mi? Kayıtlı ürünler silinmez.'))return;
  if($('row-dialog').open)$('row-dialog').close();
  activeRow=null;rows=[];documentDirection='İthalat';
  for(const id of draftFields)$(id).value='';
  personEntries.replaceChildren();renderPeople();
  cartDraft.restore(null);
  try{clearDraft();}catch {}
  editor();invalidate();
  $('draft-status').textContent='Belge temizlendi. Kayıtlı ürünler duruyor.';
});
