import { CETVEL } from '../data/cetvel.js';
export const TGTC_SOURCE = 'https://www.ticaret.gov.tr/gumruk-islemleri/mevzuat/cumhurbaskanligi-karari-bkk';
export const TARA = 'https://uygulama.gtb.gov.tr/Tara/TarifeBasitArama';
const BTB = 'https://uygulama.gtb.gov.tr/BTBBasvuru/BtbWebArama';
const SELECTOR = 'input[data-gtip-picker]';
const LIMIT = 8;
const datasets = new Map(), trees = new Map();

export function gtipPrefix(value) {
  const s = value.trim().replace(/[.\s]/g, '');
  return /^\d{1,12}$/.test(s) ? s : '';
}
export function gtipDisplay(code) {
  return [code.slice(0,4), ...(code.slice(4).match(/.{1,2}/g) ?? [])].join('.');
}
export function suggestions(rows, prefix, filter = () => true) {
  return rows.filter(row => row[0].startsWith(prefix) && filter(row[0]));
}
async function loadRows(digit) {
  if (!datasets.has(digit)) {
    datasets.set(digit, fetch(new URL('../data/tgtc/' + digit + '.json', import.meta.url))
      .then(response => {
        if (!response.ok) throw new Error('Tarife cetveli yüklenemedi');
        return response.json();
      }).catch(err => { datasets.delete(digit); throw err; }));
  }
  return datasets.get(digit);
}
// Pozisyon ve alt pozisyonlar bağlamdır; öneri olarak yalnız 12 haneli yaprak satırı döner.
export function treeSuggestions(rows, prefix, filter = () => true) {
  const parents=[], found=[];
  for (let i=0;i<rows.length;i++) {
    const [code, depth, description]=rows[i];
    while(parents.length&&parents.at(-1).depth>=depth)parents.pop();
    if(code.length===12){
      if(code.startsWith(prefix)&&filter(code))found.push([code,description,'',parents.slice()]);
    } else if(description?.trim())parents.push({id:i,code,depth,description});
  }
  return found;
}
// Tıklanan başlığın altındaki 12 haneli satırlar; üstteki başlıklar yinelenmez.
export function headingSuggestions(rows, id, filter = () => true) {
  return treeSuggestions(rows,'',filter).flatMap(([code,description,note,parents])=>{
    const at=parents.findIndex(h=>h.id===id);
    return at<0 ? [] : [[code,description,note,parents.slice(at)]];
  });
}
async function loadTree(chapter){
  if(!trees.has(chapter)){
    trees.set(chapter,fetch(new URL('../data/tarife/agac/'+chapter+'.json',import.meta.url))
      .then(response=>{if(!response.ok)throw new Error('Tarife ağacı yüklenemedi');return response.json();})
      .then(tree=>tree.satirlar).catch(err=>{trees.delete(chapter);throw err;}));
  }
  return trees.get(chapter);
}
function node(tag, value = '') {
  return Object.assign(document.createElement(tag), {textContent:value});
}
function link(label, href) {
  return Object.assign(node('a',label), {href, target:'_blank', rel:'noopener noreferrer'});
}

if (typeof document !== 'undefined') mountPicker();

function mountPicker() {
  let input = null, token = 0, active = -1, options = [];
  const popup = node('div'), list = node('div'), summary = node('p');
  popup.hidden = true; popup.className = 'gtip-popup';
  list.id = 'gtip-options'; list.setAttribute('role','listbox'); list.setAttribute('aria-label','GTİP önerileri');
  summary.setAttribute('role','status');
  const footer = node('div'); footer.className='gtip-footer';
  footer.append(summary, link(CETVEL.karar + ' sayılı cetvel', CETVEL.url), link('Güncel TARA', TARA), link('BTB', BTB));
  popup.append(list, footer);
  // Listeye basınca odak GTİP alanında kalır; yoksa liste seçim yapılmadan kapanır.
  for (const type of ['pointerdown','mousedown']) list.addEventListener(type,e=>e.preventDefault());
  for (const a of footer.querySelectorAll('a')) a.tabIndex=-1;

  function prepare(field) {
    field.autocomplete='off';
    field.inputMode='decimal';
    field.setAttribute('role','combobox');
    field.setAttribute('aria-autocomplete','list');
    field.setAttribute('aria-controls',list.id);
    field.setAttribute('aria-expanded','false');
  }
  function close() {
    token++;
    if (input) {
      input.setAttribute('aria-expanded','false');
      input.removeAttribute('aria-activedescendant');
    }
    popup.hidden=true; options=[]; active=-1; input=null;
  }
  function position() {
    if (!input?.isConnected || !input.getClientRects().length) return close();
    const rect=input.getBoundingClientRect(), w=document.documentElement.clientWidth;
    if (rect.bottom<0 || rect.top>innerHeight) return close();
    popup.style.width = Math.min(510,w-16) + 'px';
    popup.style.left = Math.max(8, Math.min(rect.left,w-popup.offsetWidth-8)) + 'px';
    const availableBelow = innerHeight-rect.bottom-8, availableAbove = rect.top-8;
    const above = availableBelow < 225 && availableAbove > availableBelow;
    const height = Math.max(48,Math.min(325,above?availableAbove:availableBelow));
    popup.style.maxHeight=height+'px';
    popup.style.top = (above ? Math.max(8,rect.top-popup.offsetHeight-3) : rect.bottom+3) + 'px';
  }
  function select(row) {
    const field=input;
    if (!field) return;
    close();
    if (document.activeElement !== field) field.focus();
    close();
    field.value=gtipDisplay(row[0]);
    field.dispatchEvent(new Event('input',{bubbles:true}));
    field.dispatchEvent(new Event('change',{bubbles:true}));
    close();
  }
  // Başlık 12 haneli kod değildir: tıklanınca yalnız altındaki 12 haneli kodlar listelenir.
  async function openHeading(heading, chapter) {
    const field=input, request=++token, scope=field.dataset.gtipPicker;
    let found;
    try { found=headingSuggestions(await loadTree(chapter),heading.id,code=>!scope || code.startsWith(scope)); }
    catch { return; }
    if(token!==request || input!==field || !found.length) return;
    render(found, 'Bu başlıkta '+found.length+' GTİP var. Birini seçince 12 haneli kod yazılır.');
    popup.scrollTop=0;
  }
  function render(rows, message) {
    active=-1;options=rows;
    input.removeAttribute('aria-activedescendant');
    let prior=[];
    list.replaceChildren(...rows.flatMap((row,i)=>{
      const headings=row[3]??[];
      let shared=0;
      while(shared<headings.length&&headings[shared].id===prior[shared]?.id)shared++;
      const headers=headings.slice(shared).map(h=>{
        const group=node('div');group.className='gtip-option-heading';group.setAttribute('role','presentation');
        group.style.setProperty('--gtip-depth',Math.min(h.depth,4));
        if(h.code)group.append(node('strong',gtipDisplay(h.code)));
        group.append(node('span',h.description));
        group.addEventListener('click',()=>void openHeading(h,row[0].slice(0,2)));
        return group;
      });
      prior=headings;
      const item=node('div');item.className='gtip-option';
      item.id='gtip-option-'+i;item.setAttribute('role','option');item.setAttribute('aria-selected','false');
      item.append(node('strong',gtipDisplay(row[0])),node('span',row[1]));
      if(row[2]) item.append(node('small',row[2]));
      item.addEventListener('click',()=>select(row));
      return [...headers,item];
    }));
    summary.textContent=message;
    position();
  }
  async function show(field) {
    const prefix=gtipPrefix(field.value);
    if (!prefix) return close();
    if (input && input !== field) close();
    input=field;
    const request=++token;
    const host=field.closest('dialog[open]') || document.body;
    if(popup.parentNode!==host) host.append(popup);
    popup.hidden=false;field.setAttribute('aria-expanded','true');
    render([], 'Tarife cetveli yükleniyor…');
    try {
      const scope=field.dataset.gtipPicker;
      const filter=code=>!scope || code.startsWith(scope);
      const groups=Boolean(field.closest('.kemt-page'))&&prefix.length>=4;
      let found, context;
      if(groups){
        try{
          found=treeSuggestions(await loadTree(prefix.slice(0,2)),prefix,filter);
          context=CETVEL.yil+' tarife ağacı. Kaleme 12 haneli GTİP seçilir.';
        }catch{
          found=suggestions(await loadRows(prefix[0]),prefix,filter);
          context='Tarife başlıkları yüklenemedi. Güncel kodu TARA’dan teyit et.';
        }
      }else{
        found=suggestions(await loadRows(prefix[0]),prefix,filter);
        context=CETVEL.yil+' ilk yayımı. Güncel kodu TARA’dan teyit et.';
      }
      if(token!==request || input!==field) return;
      render(found.slice(0,LIMIT), (found.length>LIMIT ? found.length+' eşleşme. Daraltmak için rakam ekle. ' : found.length ? '' : 'Bu yayımda eşleşme yok. ')+context);
    } catch {
      if(token===request && input===field) render([], 'Yerel cetvel yüklenemedi. TARA’dan kontrol edebilirsin.');
    }
  }
  document.addEventListener('focusin',e=>{
    if(e.target.matches?.(SELECTOR)) {prepare(e.target);void show(e.target);}
    else if(!popup.contains(e.target)) close();
  });
  document.addEventListener('input',e=>{
    if(e.target.matches?.(SELECTOR) && e.isTrusted) void show(e.target);
  });
  document.addEventListener('pointerdown',e=>{
    if(!popup.contains(e.target) && e.target!==input) close();
  });
  document.addEventListener('keydown',e=>{
    if(!e.target.matches?.(SELECTOR)) return;
    if (e.key==='Escape' && input) {
      e.preventDefault();e.stopPropagation();close();return;
    }
    if(e.key==='Tab') { close(); return; }
    if (e.key==='Enter' && input && active>=0) {
      e.preventDefault();select(options[active]);return;
    }
    if (!['ArrowDown','ArrowUp'].includes(e.key) || !gtipPrefix(e.target.value)) return;
    e.preventDefault();
    if(!input) {void show(e.target);return;}
    if(!options.length) return;
    const visibleOptions=list.querySelectorAll('[role=option]');
    const prev=visibleOptions[active];prev?.setAttribute('aria-selected','false');
    active=active<0 ? (e.key==='ArrowDown'?0:options.length-1) :
       (active+(e.key==='ArrowDown'?1:-1)+options.length)%options.length;
    const next=visibleOptions[active];next.setAttribute('aria-selected','true');
    input.setAttribute('aria-activedescendant',next.id);
    next.scrollIntoView({block:'nearest'});
  },true);
  window.addEventListener('resize',()=>{if(input)position();});
  window.visualViewport?.addEventListener('resize',()=>{if(input)position();});
  document.addEventListener('scroll',e=>{if(input && !popup.contains(e.target))position();},true);
  document.addEventListener('close',e=>{if(e.target.contains(input))close();},true);
}
