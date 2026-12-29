import { validDate } from '../hesaplama.js';
import { arsivKulceEksik, BACKUP_MAX_BYTES, birimliMi, exportBackup, exportRows, importBackup, makeCartItem, readBank, removeRecipe, rowsToBackup, todayTR } from '../modules/tax-bank.js?v=kemt-ozel-kdv-havuzu';
import { xlsxOku, xlsxYaz } from '../modules/xlsx-mini.js?v=sepet-cif';
import { LIMIT, asTl, cents, columns, kemtTaxColumns, reportTotals, taxColumns, validate } from './model.js';

import { arsivOnHesap } from './arsiv-onhesap.js?v=denetim-261223';
import { hazirAra, hazirBul, hazirGeriGetir, hazirGruplar, hazirHesap, hazirListe, hazirSatir, hazirSil, masaBaglantisi, silinenler } from '../modules/hazir-esya.js';
import { HAZIR_KIYMET_NOTU } from '../data/hazir-esya.js';

const money=a=>asTl(a)+' TL';
const vergiDokumu=item=>kemtTaxColumns.map(([key,,label])=>{
  const val=cents(item[key]);return label+': '+(val===null?'?':val===0n?'-':money(val));
}).join(' · ');
const taxes=item=>cents(item.tax)??taxColumns.reduce((sum,[key])=>sum+(cents(item[key])??0n),0n);
const $=id=>document.getElementById(id);
const node=(tag,text='')=>Object.assign(document.createElement(tag),{textContent:text});
const button=(text,action)=>{
  const el=node('button',text);el.type='button';el.onclick=action;return el;
};
const fold=text=>String(text).toLocaleLowerCase('tr-TR');
const quantity=(v,birimli=false)=>birimli?/^\d{1,12}(?:[.,]\d{1,6})?$/.test(String(v))&&Number(String(v).replace(',','.'))>0:/^\d{1,8}$/.test(String(v))&&Number(v)>=1;
const kiymet=item=>cents(item.cif)??cents(item.directValue);

// Excel tutarları miktara bağlı, sabit belge satırlarıdır; oran türetilmez.
export function prepareExcelCartRows(rows) {
  const {items}=validate(rows);
  const fields=[...columns,...taxColumns].map(([k])=>k).concat('otvFixed','otvApplied');
  return items.map(item=>{
    const raw=rows[item.num-1];
    const row=Object.fromEntries(fields.filter(k=>typeof raw[k]==='string').map(k=>[k,raw[k]]));
    if(item.value===null&&item.cif!==null&&item.tax!==null&&!item.taxPartial&&!item.otvPartial&&item.unallocatedTax===0n&&
      kemtTaxColumns.every(([k])=>item.taxes[k]!==null)) row.value=asTl(item.cif+item.tax);
    return row;
  });
}

export function prepareCart(entries, cart, date, excel=[]) {
  if(!cart.size&&!excel.length)throw new Error('Sepet boş.');
  const recipes=new Map(entries.map(r=>[r.id,r]));
  return [...[...cart].map(([id,n])=>makeCartItem(recipes.get(id),n,date)),...excel];
}

export function mountCart(transfer) {
  let entries=[];
  const cart=new Map();
  let excel=[];
  // Hazır eşya: no → {miktar, kiymet}. Tarih değişince yeniden hesaplanır; sabit satır tutulmaz.
  const hazir=new Map(), hazirGirdi=new Map();
  const hazirSatirlari=()=>[...hazir].map(([no,h])=>hazirSatir(hazirBul(no),date.value,h.miktar,h.kiymet));
  const chosen=new Map();
  const date=$('bank-date'), search=$('bank-search');
  const status=message=>$('bank-status').textContent=message;
  const eventDate=$('event-date');
  let dateSource='default';
  function syncDate(){
    if(dateSource==='default')date.value=validDate(eventDate.value)?eventDate.value:todayTR();
    $('bank-date-note').textContent=dateSource==='manual'?'Elle seçildi.':dateSource==='archive'?'Arşiv yedeğinin ortak tarihi.':
      validDate(eventDate.value)?'Olay tarihinden alındı.':'Olay tarihi boş; bugünün tarihi kullanılıyor.';
  }
  syncDate();

  function field(value,title,onChange,onStep,birimli=false,birim='adet'){
    const wrap=node('div');wrap.className='quantity-control';
    const input=node('input');input.type='number';input.min=birimli?'0.000001':'1';input.max=birimli?'999999999999.999999':'99999999';input.step=birimli?'any':'1';input.inputMode=birimli?'decimal':'numeric';
    input.setAttribute('aria-label',title+' '+(birimli?'miktarı ('+birim+')':'adedi'));input.value=value;
    input.oninput=()=>onChange(input.value);
    function step(delta) {
      const v=quantity(input.value,birimli)?Number(String(input.value).replace(',','.')):1;
      if(birimli){
        const [whole,fraction='']=String(quantity(input.value,true)?input.value:'1').replace(',','.').split('.');
        const scale=1_000_000n;
        const amount=BigInt(whole)*scale+BigInt(fraction.padEnd(6,'0'))+BigInt(delta)*scale;
        if(amount<=0n||amount>=1_000_000_000_000n*scale)return;
        const rest=String(amount%scale).padStart(6,'0').replace(/0+$/,'');
        input.value=String(amount/scale)+(rest?'.'+rest:'');
      }else input.value=Math.max(1,Math.min(99_999_999,v+delta));
      onStep(input.value);
    }
    const less=button('−',()=>step(-1)), more=button('+',()=>step(1));
    less.setAttribute('aria-label',title+' adedini azalt');more.setAttribute('aria-label',title+' adedini artır');
    wrap.append(less,input,more);
    return {wrap,input};
  }

  // Sayfalama: ürün kataloğu ve sepet 10’ar kayıtla gösterilir; ilk, önceki, sonraki ve son sayfaya geçilir.
  const SAYFA=10, sayfa={urun:0,sepet:0,hazir:0};
  function sayfala(anahtar,toplam,ciz){
    const son=Math.max(0,Math.ceil(toplam/SAYFA)-1);
    sayfa[anahtar]=Math.min(Math.max(0,sayfa[anahtar]),son);
    const kutu=node('nav');kutu.className='sayfalama';kutu.setAttribute('aria-label',({urun:'Ürün kataloğu',sepet:'Sepet',hazir:'Hazır eşya'})[anahtar]+' sayfaları');
    if(toplam<=SAYFA)return {bas:0,bit:toplam,kutu:null};
    const git=n=>()=>{sayfa[anahtar]=n;ciz();};
    const d=(metin,etiket,n,kapali)=>{const b=button(metin,git(n));b.setAttribute('aria-label',etiket);b.disabled=kapali;return b;};
    const yer=node('span','Sayfa '+(sayfa[anahtar]+1)+' / '+(son+1)+' · '+toplam+' kayıt');
    kutu.append(d('«','İlk sayfa',0,sayfa[anahtar]===0),d('‹','Önceki sayfa',sayfa[anahtar]-1,sayfa[anahtar]===0),yer,
      d('›','Sonraki sayfa',sayfa[anahtar]+1,sayfa[anahtar]===son),d('»','Son sayfa',son,sayfa[anahtar]===son));
    return {bas:sayfa[anahtar]*SAYFA,bit:Math.min(toplam,(sayfa[anahtar]+1)*SAYFA),kutu};
  }
  function refresh(){
    try {entries=readBank();renderProducts();renderHazir();renderCart();}
    catch {entries=[];renderProducts();renderHazir();renderCart();status('Kayıtlı hesaplar okunamadı.');}
  }
  function renderProducts(){
    const host=$('bank-products');host.replaceChildren();
    const q=fold(search.value.trim());
    const list=entries.filter(r=>!q||fold(r.name).includes(q)||r.gtip.replaceAll('.','').includes(q.replaceAll('.','')));
    $('bank-count').textContent=q?list.length+' / '+entries.length+' kayıt':entries.length+' kayıt';
    if(!entries.length){
      const link=node('a','Genel Vergi’den');link.href='../vergi/';
      const p=node('p','Henüz kayıtlı ürün yok. KEMT’te Hesapla’dan sonra “Kaydet ve havuza ekle” ile uygun kalem havuza eklenir. Ayrıca ');
      p.append(link,' kaydedebilirsin.');host.append(p);return;
    }
    if(!list.length){host.append(node('p','Bu aramayla eşleşen kayıt yok.'));return;}
    list.sort((a,b)=>(b.date===date.value)-(a.date===date.value)||a.name.localeCompare(b.name,'tr'));
    const {bas,bit,kutu}=sayfala('urun',list.length,renderProducts);
    if(kutu)host.append(kutu);
    for(const item of list.slice(bas,bit)){
      const card=node('article');card.className='catalog-product';
      const sameDate=item.date===date.value;
      const birimli=birimliMi(item);
      const controls=field(chosen.get(item.id)||'1',item.name,v=>chosen.set(item.id,v),v=>chosen.set(item.id,v),birimli,item.unit);
      const add=button('Sepete ekle',()=>{
        try {
          const n=String(controls.input.value).replace(',','.');
          if(!quantity(n,birimli))throw new Error(birimli?'Miktar pozitif sayı olmalı.':'Adet pozitif tam sayı olmalı.');
          const prior=cart.get(item.id)??'0';
          const next=birimli?String(Number((Number(prior)+Number(n)).toFixed(6))):String(Number(prior)+Number(n));
          const added=makeCartItem(item,next,date.value);
          if(!cart.has(item.id)&&sepetBoyutu()>=LIMIT)throw new Error('Sepette en fazla '+LIMIT+' kalem olabilir.');
          cart.set(item.id,next);renderCart();renderProducts();status(item.name+' sepete eklendi.'+(!sameDate?' Belgeye aktarılınca seçilen tarih için yeniden hesaplanmalı.':added._bankReview?.kulceBekliyor?' Külçe düşümü kontrol edilecek.':added._bankReview?.opsiyonelBekliyor?' TRT bandrolü ve kültür kesintisi kontrol edilecek.':''));
        } catch(e){status(e.message);}
      });
      add.className='primary';add.setAttribute('aria-label',item.name+' sepete ekle');
      const remove=button('Kaydı sil',()=>{
        if(!window.confirm(item.name+' kaydı silinsin mi? Belgeye aktarılmış satırlar kalır.'))return;
        try {removeRecipe(item.id);cart.delete(item.id);refresh();status('Kayıt silindi.');}catch(e){status(e.message);}
      });
      remove.setAttribute('aria-label',item.name+' kaydını sil');
      card.append(node('h4',item.name),node('p','GTİP '+item.gtip+' · '+item.date),node('strong',item.unitValue+' TL / '+(item.unit||'adet')+(item.valueBasis==='CIF'||birimli?' · CIF':'')));
      if(!sameDate)card.append(node('small','Farklı tarih · Eski vergiler aktarılmaz.'));
      else if(item.valueOnly)card.append(node('small','Yalnız kıymet kaydı · KDV ve külçe düşümü yeniden kontrol edilir.'));
      else if(arsivKulceEksik(item,date.value))card.append(node('small','Külçe bilgisi yok · Belgeye kontrol bekleyen kalem olarak aktarılır.'));
      const actions=node('div');actions.className='catalog-actions';actions.append(controls.wrap,add,remove);card.append(actions);host.append(card);
    }
    if(kutu)host.append(sayfala('urun',list.length,renderProducts).kutu);
  }
  // Hazır eşya listesi: kıymet tahmindir ve kartta değiştirilebilir; vergiler seçilen tarihe göre canlı hesaplanır.
  const grup=$('hazir-grup'), hazirArama=$('hazir-ara');
  hazirArama.oninput=()=>{sayfa.hazir=0;renderHazir();};
  grup.append(new Option('Bütün gruplar',''),...hazirGruplar.map(g=>new Option(g,g)),new Option('Silinenler','silinen'));
  $('hazir-not').textContent=HAZIR_KIYMET_NOTU+' Resmî kıymet veya emsal değildir; gerçek kıymeti yaz. GTİP’ler öneridir, eşyaya göre kontrol et.';
  const kiymetYaz=v=>asTl(BigInt(v)*100n);
  function renderHazir(){
    const host=$('hazir-esyalar'), silinen=silinenler();
    $('hazir-sayi').textContent=(hazirListe.length-silinen.size)+' eşya';
    grup.lastElementChild.textContent='Silinenler ('+silinen.size+')';
    if(!$('hazir').open){host.replaceChildren();return;}
    host.replaceChildren();
    const copte=grup.value==='silinen';
    const list=hazirAra(hazirArama.value).filter(x=>silinen.has(x.no)===copte&&(copte||!grup.value||x.grup===grup.value));
    $('hazir-geri').hidden=!copte||!silinen.size;
    if(!list.length){host.append(node('p',copte&&!silinen.size?'Silinen hazır eşya yok.':'Bu aramayla eşleşen hazır eşya yok.'+(grup.value?' Grubu “Bütün gruplar” yapıp yeniden dene.':'')));return;}
    const {bas,bit,kutu}=sayfala('hazir',list.length,renderHazir);
    if(kutu)host.append(kutu);
    for(const x of list.slice(bas,bit))host.append(hazirKart(x,copte));
    if(kutu)host.append(sayfala('hazir',list.length,renderHazir).kutu);
  }
  function hazirKart(x,copte){
    const card=node('article');card.className='catalog-product';card.dataset.hazir=x.no;
    card.append(node('h4',x.ad),node('p','GTİP '+x.gtip+' · '+x.grup));
    if(copte){
      const geri=button('Geri getir',()=>{try{hazirGeriGetir(x.no);renderHazir();status(x.ad+' listeye geri geldi.');}catch(e){status(e.message);}});
      geri.setAttribute('aria-label',x.ad+' geri getir');card.append(geri);return card;
    }
    if(x.kontrol)card.append(node('small','GTİP’i özellikle kontrol et.'));
    const g=hazirGirdi.get(x.no)??{miktar:'1',kiymet:kiymetYaz(x.kiymet)};
    const birimli=x.birim!=='adet';
    const label=node('label','1 '+x.birim+' kıymeti (TL, CIF)'), fiyat=node('input');
    fiyat.inputMode='decimal';fiyat.value=g.kiymet;fiyat.maxLength=20;fiyat.setAttribute('aria-label',x.ad+' birim kıymeti');label.append(fiyat);
    const etiket=node('small'), sonuc=node('strong'), dokum=node('small'), actions=node('div');actions.className='catalog-actions';
    const add=button('Sepete ekle',()=>{
      try {
        const n=String(g.miktar).replace(',','.');
        if(!quantity(n,birimli))throw new Error(birimli?'Miktar pozitif sayı olmalı.':'Adet pozitif tam sayı olmalı.');
        if(!hazir.has(x.no)&&sepetBoyutu()>=LIMIT)throw new Error('Sepette en fazla '+LIMIT+' kalem olabilir.');
        const once=hazir.get(x.no), toplam=String(Number((Number(once?.miktar??0)+Number(n)).toFixed(6)));
        hazirSatir(x,date.value,toplam,g.kiymet);
        hazir.set(x.no,{miktar:toplam,kiymet:g.kiymet});renderCart();
        status(x.ad+' sepete eklendi.'+(tahmini(x,g.kiymet)?' Kıymeti tahmindir; gerçek kıymeti biliyorsan karttan yaz.':''));
      } catch(e){status(e.message);}
    });
    add.className='primary';add.setAttribute('aria-label',x.ad+' sepete ekle');
    const masa=node('a','Hesapla’da tamamla');masa.className='hazir-masa';masa.setAttribute('aria-label',x.ad+' Hesapla’da tamamla');
    const hesapla=()=>{
      hazirGirdi.set(x.no,g);
      etiket.textContent=tahmini(x,g.kiymet)?'Tahmini kıymet':'Kıymeti sen yazdın';
      const s=hazirHesap(x,date.value,'1',g.kiymet);
      add.hidden=!s.tamam;masa.hidden=s.tamam||Boolean(s.hatalar.length);
      masa.href=masaBaglantisi(x,date.value,String(g.miktar),g.kiymet);
      sonuc.textContent=s.tamam?'Gümrüklenmiş değer: '+money(s.deger):s.hatalar.length?s.hatalar[0].metin:'Eksik: '+s.eksik.map(e=>e.ad).join(', ');
      dokum.textContent=s.tamam?'1 '+x.birim+' · Vergi: '+money(s.toplam)+' · '+vergiDokumu(s.alanlar):s.hatalar.length?'':'Bu eşyada oran veya tutar seçimi sana kalıyor; eksik vergi sıfır sayılmaz.';
    };
    fiyat.oninput=()=>{g.kiymet=fiyat.value;hesapla();};
    const miktar=v=>{g.miktar=String(v).replace(',','.');hesapla();};
    const controls=field(g.miktar,x.ad,miktar,miktar,birimli,x.birim);
    const remove=button('Listeden sil',()=>{
      if(!window.confirm(x.ad+' hazır eşya listesinden silinsin mi? “Silinenler”den geri getirebilirsin.'))return;
      try {hazirSil(x.no);hazir.delete(x.no);renderHazir();renderCart();status(x.ad+' listeden silindi. Grup seçiminde “Silinenler”den geri getirebilirsin.');}catch(e){status(e.message);}
    });
    remove.setAttribute('aria-label',x.ad+' hazır listeden sil');
    actions.append(controls.wrap,add,masa,remove);card.append(label,etiket,sonuc,dokum,actions);hesapla();
    return card;
  }
  const tahmini=(x,v)=>{try{return cents(v)===BigInt(x.kiymet)*100n;}catch{return false;}};
  grup.onchange=()=>{sayfa.hazir=0;renderHazir();};
  $('hazir').addEventListener('toggle',renderHazir);
  $('hazir-geri').onclick=()=>{try{hazirGeriGetir();grup.value='';renderHazir();status('Silinen bütün hazır eşyalar geri geldi.');}catch(e){status(e.message);}};

  const sepetBoyutu=()=>cart.size+hazir.size+excel.length;
  function renderTotals(){
    const out=$('bank-totals'), send=$('bank-transfer');
    $('bank-badge').textContent='Sepet: '+sepetBoyutu();
    if(!sepetBoyutu()){send.disabled=true;out.textContent='';return;}
    try {
      const items=prepareCart(entries,cart,date.value,[...hazirSatirlari(),...excel]);
      const pending=items.filter(item=>item._bankReview).length;
      const confirmed=items.filter(item=>!item._bankReview);
      const value=confirmed.some(item=>kiymet(item)!==null)?confirmed.reduce((n,item)=>n+(kiymet(item)??0n),0n):null;
      const tax=items.some(item=>cents(item.tax)!==null||taxColumns.some(([k])=>cents(item[k])!==null))?items.reduce((n,item)=>n+taxes(item),0n):null;
      const birimler=new Map();for(const r of items)birimler.set(r.unit||'adet',(birimler.get(r.unit||'adet')??0)+Number(r.quantity));
      out.textContent=[...birimler].map(([b,n])=>String(Number(n.toFixed(6))).replace('.',',')+' '+b).join(' + ')+' · Kıymet: '+(value===null?'—':money(value))+' · Vergi ön toplamı: '+(tax===null?'—':money(tax))+(pending?' · '+pending+' kalemin kıymeti ve vergileri kontrol edilecek; toplamda yok.':'');
      send.disabled=false;
    } catch(e){send.disabled=true;out.textContent=e.message;}
  }
  function hazirSepetSatiri(no){
    const x=hazirBul(no), h=hazir.get(no), line=node('article');line.className='cart-line';line.dataset.hazir=no;
    const total=node('small'), dokum=node('small');dokum.dataset.cartTaxPreview='';
    const update=()=>{
      const kiymetTuru=tahmini(x,h.kiymet)?'Tahmini CIF: ':'CIF: ';
      try {const r=hazirSatir(x,date.value,h.miktar,h.kiymet);total.textContent=kiymetTuru+money(kiymet(r))+' · Vergi: '+money(taxes(r))+' · Gümrüklenmiş değer: '+money(cents(r.value));dokum.textContent=vergiDokumu(r);}
      catch(e){total.textContent=e.message;dokum.textContent='';}
    };
    const change=v=>{h.miktar=String(v).replace(',','.');update();renderTotals();};
    const controls=field(h.miktar,'Sepetteki '+x.ad,change,change,x.birim!=='adet',x.birim);
    const drop=button('Çıkar',()=>{hazir.delete(no);renderCart();status(x.ad+' sepetten çıkarıldı.');});drop.setAttribute('aria-label',x.ad+' sepetten çıkar');
    const actions=node('div');actions.className='catalog-actions';actions.append(controls.wrap,drop);
    line.append(node('strong',x.ad),total,dokum,actions);update();return line;
  }
  function renderCart(){
    const host=$('bank-cart');host.replaceChildren();
    if(!sepetBoyutu())host.append(node('p','Sepet boş.'));
    const satirlar=[...cart,...[...hazir].map(([no])=>[{no}]),...excel.map((row,i)=>[i,row])], {bas,bit,kutu}=sayfala('sepet',satirlar.length,renderCart);
    if(kutu)host.append(kutu);
    for(const [id,n] of satirlar.slice(bas,bit)){
      if(typeof id==='object'){host.append(hazirSepetSatiri(id.no));continue;}
      if(typeof id==='number'){
        const line=node('article');line.className='cart-line';
        const drop=button('Çıkar',()=>{excel.splice(id,1);renderCart();status(n.description+' sepetten çıkarıldı.');});
        drop.setAttribute('aria-label',n.description+' sepetten çıkar');
        const value=kiymet(n);
        const {items}=validate([n]);
        const customs=reportTotals(items,'İthalat').unchecked[0]?null:items[0].value;
        line.append(node('strong',n.description),node('small','Excel · '+n.quantity+' '+n.unit+(value!==null?' · CIF: '+money(value):' · CIF girilmedi')+
          (customs!==null?' · Gümrüklenmiş değer: '+money(customs):' · Gümrüklenmiş değer: -')),drop);
        host.append(line);continue;
      }
      const product=entries.find(r=>r.id===id);
      const line=node('article');line.className='cart-line';
      const name=product?.name||'Bulunamayan kayıt';
      const total=node('small'), dokum=node('small');
      dokum.dataset.cartTaxPreview='';
      const update=()=>{
        try {
          const item=makeCartItem(product,cart.get(id),date.value);
          const preview=arsivOnHesap(item);
          if(item._bankReview){
            total.textContent=(item.cif?'Kayıtlı CIF: ':'Arşiv kıymeti: ')+money(kiymet(item))+
              (preview?.label?' · Gümrüklenmiş değer ön hesabı: '+preview.label:' · '+date.value+' için doğrulama gerekli');
            dokum.textContent=preview?'Ön hesap · '+vergiDokumu(preview.fields)+
              (preview.fields.tax?' · Vergi toplamı: '+money(cents(preview.fields.tax)):''):'';
            return;
          }
          total.textContent=(item.cif?'CIF: ':'Kıymet: ')+money(kiymet(item))+' · Vergi: '+money(taxes(item))+
            (item.value?' · Gümrüklenmiş değer: '+money(cents(item.value)):preview?.label?' · Gümrüklenmiş değer ön hesabı: '+preview.label:' · Gümrüklenmiş değer için CIF’i doğrula');
          dokum.textContent=vergiDokumu(item);
        }
        catch(e){total.textContent=e.message;dokum.textContent='';}
      };
      const change=v=>{cart.set(id,v);update();renderTotals();};
      const controls=field(n,'Sepetteki '+name,v=>change(String(v).replace(',','.')),v=>change(String(v).replace(',','.')),birimliMi(product),product?.unit);
      const drop=button('Çıkar',()=>{cart.delete(id);renderCart();renderProducts();status(name+' sepetten çıkarıldı.');});drop.setAttribute('aria-label',name+' sepetten çıkar');
      const actions=node('div');actions.className='catalog-actions';actions.append(controls.wrap,drop);
      line.append(node('strong',name),total,dokum,actions);host.append(line);update();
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
      const onceki=new Set(readBank().map(r=>r.id));
      let added=0,skipped=0;const conflicts=[],hatalar=[];
      for(const file of files){
        try{
          if(file.size>BACKUP_MAX_BYTES)throw new Error('en fazla 512 KB olabilir');
          const excel=/\.xlsx$/i.test(file.name)||file.type===XLSX;
          const r=importBackup(excel?rowsToBackup(await xlsxOku(new Uint8Array(await file.arrayBuffer()))):await file.text());
          added+=r.added;skipped+=r.skipped;conflicts.push(...r.conflicts);
        }catch(e){hatalar.push(file.name+': '+e.message);}
      }
      const tarihler=new Set(readBank().filter(r=>!onceki.has(r.id)).map(r=>r.date));
      const tekTarih=!cart.size&&dateSource==='default'&&!validDate(eventDate.value)&&tarihler.size===1?[...tarihler][0]:'';
      if(tekTarih){date.value=tekTarih;dateSource='archive';syncDate();}
      if(added){search.value='';sayfa.urun=0;}
      refresh();
      backupStatus([tekTarih?'Eklenen kayıtların ortak hesap tarihi seçildi: '+tekTarih+'.':'',(files.length>1?files.length+' dosya okundu. ':'')+added+' yeni ürün eklendi. '+skipped+' mevcut veya tekrarlı kayıt atlandı. Mevcut kayıtlar değiştirilmedi.',
        conflicts.length?'Aynı ad ve tarihte farklı kıymet veya oranlı kayıt (mevcut olan korundu): '+conflicts.join(', ')+'.':'',
        hatalar.length?'Okunamayan: '+hatalar.join(' · '):''].filter(Boolean).join(' '));
    } catch(e){backupStatus(e.message);}
    finally{fileInput.value='';}
  };

  search.addEventListener('input',()=>{sayfa.urun=0;renderProducts();});
  date.addEventListener('input',()=>{dateSource='manual';syncDate();renderProducts();renderHazir();renderCart();});
  for(const event of ['input','change'])eventDate.addEventListener(event,()=>{
    if(dateSource==='default'){syncDate();renderProducts();renderHazir();renderCart();}
  });
  $('tax-bank').addEventListener('toggle',()=>{if($('tax-bank').open)refresh();});
  window.addEventListener('storage',refresh);
  $('bank-transfer').onclick=()=>{
    try {
      const items=prepareCart(readBank(),cart,date.value,[...hazirSatirlari(),...excel]);
      const tahminli=[...hazir].filter(([no,h])=>tahmini(hazirBul(no),h.kiymet)).length;
      transfer(items);
      cart.clear();hazir.clear();excel=[];renderCart();renderProducts();
      const pending=items.filter(i=>i._bankReview);
      const countLabel=pending.every(i=>i._bankReview.date!==i._bankReview.archivedDate)?'farklı tarihli kalem':'kontrol bekleyen kalem';
      status(items.length+' kalem KEMT varakasına aktarıldı. '+(pending.length?pending.length+' '+countLabel+' için vergiler eşya tablosunda ön hesap olarak gösterilir; yazdırmadan önce doğrula.':'Eşya tablosundan önizleyip yazdırabilirsin.')+(tahminli?' '+tahminli+' kalemin kıymeti tahmindir; yazdırmadan önce gerçek kıymetle değiştir.':''));
    } catch(e){status(e.message);}
  };
  refresh();
  return {
    refresh,
    addExcel(rows){
      if(sepetBoyutu()+rows.length>LIMIT)throw new Error('Sepette en fazla '+LIMIT+' kalem olabilir.');
      excel.push(...prepareExcelCartRows(rows));renderCart();
    },
    snapshot:()=>({entries:[...cart],hazir:[...hazir],excel,date:date.value,dateSource,search:search.value}),
    restore(data){
      cart.clear();hazir.clear();excel=[];
      if(Array.isArray(data?.hazir))for(const pair of data.hazir.slice(0,LIMIT)){
        if(Array.isArray(pair)&&hazirBul(pair[0])&&typeof pair[1]?.miktar==='string'&&typeof pair[1]?.kiymet==='string')hazir.set(pair[0],{miktar:pair[1].miktar,kiymet:pair[1].kiymet});
      }
      if(Array.isArray(data?.excel)&&data.excel.length)excel=prepareExcelCartRows(data.excel.slice(0,LIMIT));
      dateSource=['default','archive','manual'].includes(data?.dateSource)?data.dateSource:
        typeof data?.date==='string'?'manual':'default';
      date.value=typeof data?.date==='string'?data.date:'';
      syncDate();
      search.value=typeof data?.search==='string'?data.search:'';
      if(Array.isArray(data?.entries)){
        for(const pair of data.entries.slice(0,Math.max(0,Math.min(250,LIMIT-excel.length-hazir.size)))){
          if(Array.isArray(pair)&&typeof pair[0]==='string'&&typeof pair[1]==='string')cart.set(pair[0],pair[1]);
        }
      }
      refresh();
    }
  };
}
