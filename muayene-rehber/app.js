import { ADIM_BASLIKLARI, HIZLI_KONULAR, ADIM_DAYANAKLARI } from '../data/muayene-rehber/adimlar.js';
import { IHRACAT } from '../data/muayene-rehber/ihracat.js';
import { TRANSIT } from '../data/muayene-rehber/transit.js';
import { YARGI } from '../data/muayene-rehber/yargi.js';
import { evalRehber, REHBER_GUNU } from '../modules/muayene-rehber.js';
import { $, element, add, p, h, panel, kutu, zengin, list, button, a, select, field, input, details, trTarih } from './ortak.js';
import { sema, cizelge, bolum, hatalar, ornekBelge, guvence, cozum, zincirListesi, karsilastirma, sureHesabi, kararAgaci } from './gorsel.js';

const mode = new URLSearchParams(location.search).get('mod') === 'transit' ? 'transit' : 'ihracat';
const data = mode === 'transit' ? TRANSIT : IHRACAT;
const transit = mode === 'transit';
const sources = new Map(data.sources.map(s => [s.id, s]));
const lessonMap = new Map(data.lessons.map(l => [l.id, l]));
const statuses = [['required','Gerekli'],['conditional','Koşula bağlı'],['irrelevant','İlgisiz']];
const checkStatuses = [['','İşaretlenmedi'],['ok','Kontrol edildi'],['missing','Eksik'],['na','Uygulanmaz'],['review','İnceleme gerekli']];
const sourceHeading = 'Hukuki dayanak';
const allowedSource = (href) => {
  try {
    const u = new URL(href);
    return u.protocol === 'https:' && !u.username && !u.password && /(?:^|\.)(?:gov\.tr|europa\.eu|unece\.org|un\.org|gov\.pl)$/.test(u.hostname) ? u.href : null;
  } catch { return null; }
};
const dayanaklar = (ids) => {
  const div = element('div');
  const entries = [...new Set(ids ?? [])].map(id => sources.get(id)).filter(Boolean);
  if (!entries.length) return add(div, p('Bu işlem için rehberde eşleşen bir dayanak yok. İşlem tarihinde yürürlükte olan resmî metni kontrol et.', 'muted'));
  for (const s of entries) {
    const url = allowedSource(s.url);
    const link = url ? element('a', 'Resmî kaynağı aç', { href: url, target: '_blank', rel: 'noopener noreferrer' }) : null;
    add(div, details([s.title, s.provision].filter(Boolean).join(' · '),
      s.yururluk ? p(s.yururluk) : null, p(s.scope),
      s.checked ? p('Kaynağın son kontrol tarihi: ' + trTarih(s.checked) + '. İşlem tarihinde hangi hükmün yürürlükte olduğunu ayrıca kontrol et.', 'muted kucuk') : null, link));
  }
  return div;
};
const konuDayanagi = (title, ids) => add(element('div'), h(title, 4), dayanaklar(ids));
const stepBasis = (lesson, index) => {
  const [sourceId, citation, explanation] = ADIM_DAYANAKLARI[lesson?.id]?.[index] ?? [];
  const url = allowedSource(sources.get(sourceId)?.url);
  if (!url || !explanation) return null;
  // Metni sitede bulunan madde yerinde açılır; bulunmayan için resmî kaynağa bağlantı verilir.
  const atif = zengin('span', citation);
  return add(element('div', '', {class:'rehber-adim-dayanak'}),
    add(element('div'), element('strong','Hukuki dayanak: '),
      atif.querySelector('[data-ref]') ? atif : element('a', citation, {href:url, target:'_blank', rel:'noopener noreferrer'})),
    p(explanation));
};
const adimBasligi = (lesson, index) => lesson.basliklar?.[index] ?? ADIM_BASLIKLARI[lesson.id]?.[index] ?? 'Kontrol adımı';
const lessonSteps = lesson => add(element('ol', '', {class:'rehber-adimlar'}),
  ...lesson.steps.map((step, index) =>
    add(element('li'), add(element('div'),
      h(adimBasligi(lesson, index), 4), p(step), stepBasis(lesson, index)))));
const duplicate = ids => [...new Set(ids)];
const docs = items => {
  const host = element('div');
  for (const [value, label] of statuses) {
    const filtered = items.filter(x => x.status === value);
    if (!filtered.length) continue;
    const entries = element('ul');
    for (const d of filtered) add(entries, add(element('li'), element('strong', d.name), p(d.reason, 'muted')));
    add(host, h(label, 4), entries);
  }
  return host;
};
const links = () => add(element('nav', '', { class: 'rehber-links', 'aria-label': 'Diğer SAWMUA araçları' }),
  a('GTİP Araştırma', '../kart/'), a('Vergi Masası', '../hesap/'), a('Gümrüklenmiş değer ve belge', '../kemt/'),
  a('GTİP Görsel Tanıtım', '../tanitim/'), a('Mevzuat', '../mevzuat/'),
  transit ? null : a('Muayene · TEV', '../muayene-kontrol/#tev'));
document.querySelector('.ust-sayfa').textContent = data.title;
document.title = data.title + ' · sawmua';
$('rehber-title').textContent = data.title;
$('rehber-intro').textContent = transit
  ? 'Hareketten ibraya: beyanı, teminatı, mührü ve varış kaydını sırasıyla kontrol et.'
  : 'Önündeki beyannamede neyi kontrol edeceğini, hangi belgeyi arayacağını ve işlemin dayanağını adım adım gör.';

const sectionIds = ['ogren','islem','analiz','sss','ornekler','testler'];
const switchSection = (id, focus = false) => {
  const selected = sectionIds.includes(id) ? id : 'ogren';
  for (const name of sectionIds) {
    $(name).hidden = name !== selected;
    const link = document.querySelector('#rehber-sekmeler a[href="#' + name + '"]');
    if (name === selected) link.setAttribute('aria-current','location');
    else link.removeAttribute('aria-current');
  }
  if (focus) $(selected + '-baslik').focus();
};
const go = id => {
  if (location.hash === '#' + id) switchSection(id, true);
  else location.hash = id;
};
switchSection(location.hash.slice(1));
addEventListener('hashchange', () => switchSection(location.hash.slice(1), true));
for (const link of document.querySelectorAll('#rehber-sekmeler a')) {
  link.addEventListener('click', e => { e.preventDefault(); go(link.hash.slice(1)); });
}

const makeLessonSelect = (placeholder = null, name) =>
{
  const s = select(placeholder ? [['',placeholder]] : [], name), gruplar = new Map();
  for (const x of data.lessons) {
    const o = element('option', x.title, { value: x.id });
    if (!x.grup) { s.append(o); continue; }
    if (!gruplar.has(x.grup)) { const g = element('optgroup', '', { label: x.grup }); gruplar.set(x.grup, g); s.append(g); }
    gruplar.get(x.grup).append(o);
  }
  return s;
};
const levelHost = element('div');
const levelButtons = element('div', '', { class: 'seviye-sec', role: 'group', 'aria-label': 'Anlatım seviyesi' });
const activeLesson = makeLessonSelect();
const shortcuts = add(element('div', '', {class:'rehber-hizli-konular',role:'group','aria-label':'Sık kullanılan konular'}),
  ...HIZLI_KONULAR[mode].map(([id, title]) => {
    const b = button(title);
    b.dataset.lesson = id;
    b.addEventListener('click', () => { activeLesson.value = id; learn(); });
    return b;
  }));
const jurisprudence = () => details('Yargıdan uygulama dersleri',
  p('Bu örnekler, mahkemenin hangi olgulara ve delillere baktığını gösterir. Rehber güncel içtihadı taramaz ve tüm rejimleri kapsamaz.', 'muted'),
  ...YARGI[mode].map(v => details(v.title, p(v.summary), p(v.lesson), p(v.limit, 'muted'), a('Resmî karar metni', v.url))));

const levels = ['Başlangıç','Uygulama','Uzman'];
let currentLevel = 0;
const guvenceler = lesson => (data.guvence?.[lesson?.id] ?? []).map(guvence);
const learn = () => {
  const lesson = lessonMap.get(activeLesson.value) || data.lessons[0];
  if (!lesson) return;
  const useLesson = button('Bu konunun kontrol listesini aç', 'primary');
  const exercise = button('Bu konuda örnek çöz');
  useLesson.addEventListener('click', () => { operationForm.reset(); operationLesson.value = lesson.id; operationForm.requestSubmit(); go('islem'); });
  exercise.addEventListener('click', () => { caseFilter.value = lesson.id; renderCases(); go('ornekler'); });
  for (const [index,b] of [...levelButtons.children].entries()) b.setAttribute('aria-pressed', String(index === currentLevel));
  for (const b of shortcuts.children) b.setAttribute('aria-pressed', String(b.dataset.lesson === lesson.id));
  const sample = data.cases.find(v => v.lesson === lesson.id);
  const soru = data.sorular?.find(v => v.lesson === lesson.id) ?? sample;
  const groupedDocs = details('Hangi belgeleri aramalıyım?', docs(lesson.docs));
  if (currentLevel === 1) groupedDocs.open = true;
  const bolumler = (lesson.detay ?? []).filter(b => (b.seviye ?? 0) === currentLevel).map(bolum);
  const cizelgem = lesson.cizelge ? kutu('', h('Süreler'), cizelge(lesson.cizelge)) : null;
  const body = currentLevel < 2
    ? [p(lesson.intro), lesson.sema ? kutu('', h('İşlemin akışı'), sema(lesson.sema)) : null, ...bolumler,
      h('Muayene adımları',3), lessonSteps(lesson),
      groupedDocs, ...(data.ornekBelgeler ?? []).filter(b => b.ders === lesson.id).map(ornekBelge),
      currentLevel === 1 ? cizelgem : null, h('Kim ne yapar?',3), p(lesson.roles), h('Sonraki işlem',3), p(lesson.next),
      details('Sık yapılan hatalar', hatalar(lesson.mistakes)),
      sample ? details('Örnek: ' + sample.title, p(sample.story)) : null]
    : [h('İstisnalar ve yorum sınırı'), p(lesson.expert), ...bolumler, cizelgem, h('Sık yapılan hatalar'), hatalar(lesson.mistakes),
      data.guvence?.[lesson.id] ? h('Yaptırımdan önce hukuki denetim') : null, ...guvenceler(lesson),
      p('Kurum içi ekranlar ve güncel içtihat bu rehberde taranmaz. Tereddütte işlem tarihinde yürürlükte olan metni kontrol et ve yetkili birime danış.', 'muted'), jurisprudence()];
  levelHost.replaceChildren(add(element('div', '', { class: 'rehber-grid' }),
    panel(h(lesson.title), ...body, soru ? details('Kısa test · beş seçenek', quizBody(soru, null, 'ders-secim')) : null, add(element('div', '', { class: 'rehber-islemler' }), useLesson, exercise)),
    panel(h(sourceHeading), dayanaklar(lesson.refs),
      details('Kaynakları hangi sırayla incelerim?', list([
        'Kanun ve işlem için uygulanabilir uluslararası sözleşme',
        'Yetki ve kapsamı düzenleyen karar, yönetmelik ve tebliğ',
        'Alt düzenleme ve uygulama genelgesi',
        'Kılavuz veya SSS: açıklama niteliğindedir, hükmün yerine geçmez'
      ], true, 'rehber-piramit')))));
};
for (const [index,t] of levels.entries()) {
  const b = button(t); b.addEventListener('click', () => { currentLevel = index; learn(); }); levelButtons.append(b);
}
activeLesson.addEventListener('change', learn);
const lessonToolbar = add(element('div','',{class:'rehber-ders-araclari'}),field('Tüm konular',activeLesson), levelButtons);
const araclar = [karsilastirma(data.karsilastirma), sureHesabi(data.sureler)].filter(Boolean);
add($('dersler'), panel(h('Konunu seç'), shortcuts, lessonToolbar, ...araclar), levelHost);

let printView = null;
const operationLesson = makeLessonSelect('Konu seç ya da rejim kodunu yaz', 'lesson');
const commonFields = [
  field('Konu', operationLesson),
  field('Beyanname / işlem tarihi', input('date',{type:'date',maxlength:'10'})),
  field('Eşya tanımı (temsili)', input('description',{placeholder:'Ör. Makine parçası'})),
  field('GTİP (varsa)', input('gtip',{inputmode:'numeric',maxlength:'20'})),
  field('Miktar ve birimi (varsa)', input('amount',{maxlength:'40',placeholder:'Ör. 10 adet'}))
];
const verified = [['unknown','Bilinmiyor'],['yes','Dosyada kontrol edildi'],['no','Eksik / uygunluğu gösterilmedi'],['na','Uygulanmadığı değerlendirildi']];
const specificFields = transit ? [
  field('Transit türü', select([['','Seçin'],['ulusal','Ulusal'],['ortak','Ortak'],['tir','TIR']], 'transitType')),
  field('İdare / işlem aşaması', select([['','Seçin'],['hareket','Hareket'],['transit','Transit idaresi'],['varis','Varış'],['ibra','İbra / araştırma']], 'stage')),
  field('Örnek işlem numarası (gerçek MRN değil)', input('sampleMrn',{placeholder:'Ör. EĞİTİM-01',maxlength:'24'})),
  field('Teminat durumu', select(verified,'guarantee')),
  field('Mühür durumu', select([['unknown','Bilinmiyor'],['intact','Sağlam / uyumlu'],['broken','Bozuk / uyuşmuyor'],['na','Mühür uygulanmamış']], 'seal')),
  field('Tespit edilen farklılık', select([
    ['unknown','Bilinmiyor'],['none','Fark bildirilmedi'],['sure','Süre aşımı'],['muhur','Mühür'],['eksik','Eşya eksikliği'],['fazla','Eşya fazlalığı'],
    ['bosaltma','İzinsiz boşaltma'],['beyan','Beyana aykırılık'],['sunulmama','Varışa sunulmama'],['varis','Yanlış varış idaresi'],
    ['tasit','Taşıt değişikliği'],['kaza','Kaza veya mücbir sebep'],['kayip','Eşyanın kaybolması'],['diger','Diğer']
  ],'issue')),
  field('Eşyanın statüsü', select([['','Seçin'],['sdo','Serbest dolaşımda değil'],['sd','Serbest dolaşımda (ihraç eşyası)']], 'status')),
  field('Bulunan eşyanın 6’lı kodu', select([['','Bilinmiyor'],['same','Beyanla aynı'],['diff','Beyandan farklı']], 'hs6')),
  field('Süre aşımı varsa kaç saat?', input('delay',{inputmode:'decimal',maxlength:'6',placeholder:'Ör. 30'})),
  field('Gecikme için resmî belge', select([['unknown','Bilinmiyor'],['yes','Var'],['no','Yok']], 'excuse')),
  field('Olay notu (kişisel bilgi girmeyin)',input('notes',{maxlength:'160'}))
] : [
  field('Rejim kodu (varsa)',input('code',{inputmode:'numeric',maxlength:'4',placeholder:'Ör. 1000'})),
  field('Kıymet ve para birimi (varsa)',input('value',{maxlength:'40',placeholder:'Ör. 1000 EUR'})),
  field('Gideceği ülke (varsa)',input('country',{maxlength:'50'})),
  field('İşlemin amacı (varsa)',select([['','Seçin'],['kesin','Kesin satış'],['dir','Dahilde işleme'],['isleme','Yurt dışında işlenecek'],['tamir','Bedelli tamir'],['garanti','Garanti kapsamında tamir'],['fuar','Aynen geri gelecek (fuar, sergi, ekipman)'],['iade','İhraç edilen eşya geri geliyor'],['zati','Kişisel eşya, ev eşyası'],['bedelsiz','Numune, bağış, garanti parçası gibi bedelsiz gönderim'],['konsinye','Satılana kadar bekleyecek (konsinye)'],['kiralama','Kiralık eşya'],['sayilan','Yurt içi teslim, ihracat sayılan satış']], 'purpose')),
  field('İzin / belge durumu',select(verified,'permit'))
];
const submit = element('button', transit ? 'Transit Beyannamesinde Ne Yapmalıyım?' : 'Beyannamemi İncele', {type:'submit',class:'primary'});
const reset = element('button','Formu temizle',{type:'reset'});
const operationForm = add(element('form','',{id:'rehber-form',autocomplete:'off',name:'rehber',method:'post'}),
  add(element('div','',{class:'rehber-form-grid'}), ...commonFields, ...specificFields),
  add(element('div','',{class:'rehber-islemler'}), submit, reset),
  p('Bu form BİLGE veya NCTS’de beyanname sorgulamaz. Girdiğin örneğe göre kontrol adımlarını gösterir, resmî işlem sonucu vermez.', 'muted kucuk'));
const resultHost = element('div','',{id:'rehber-sonuc','aria-live':'polite'});
const toast = p('', 'muted');
toast.setAttribute('role','status');
const agac = kararAgaci(data.agac, s => {
  if (!s) { printView = null; resultHost.replaceChildren(); toast.textContent = ''; return; }
  if (s.girdi) {   // Transit: ağacın yanıtları formdaki seçeneklere karşılık gelir.
    renderResult({ ...evalRehber(data, { ...s.girdi, lesson: s.ders, date: REHBER_GUNU, description: '-', amount: '-', guarantee: s.girdi.guarantee ?? 'yes' }), headline: s.ad });
    toast.textContent = 'Kontrol listesi hazır.';
    return;
  }
  const lesson = lessonMap.get(s.ders);
  renderResult({ lesson, status: 'incele', headline: s.ad, refs: lesson.refs, checks: lesson.steps, flags: s.uyari ?? [], next: lesson.next, risk: true, legal: '../mevzuat/', kod: s.kod });
  toast.textContent = 'Kontrol listesi hazır.';
});
if (transit) add($('islem-icerik'), panel(operationForm), panel(details('Fark buldum: soruları yanıtla, yolu bul', agac)), resultHost, toast);
else add($('islem-icerik'), agac ? panel(h('Soruları yanıtla, işlemi bulalım'), agac) : null,
  agac ? panel(details('Bilgileri kendim gireceğim', operationForm)) : panel(operationForm), resultHost, toast);
if (agac && !transit) operationForm.parentElement.id = 'rehber-form-kutusu';

const legalLink = raw => {
  const fallbacks = new Set(['../mevzuat/','../mevzuat/?q=4458%20235','../mevzuat/?q=4458%20238']);
  const valid = fallbacks.has(raw);
  const href = valid ? raw : '../mevzuat/';
  return a('Yaptırım dayanaklarını incele (Mevzuat)', href);
};
const checks = (entries, lesson) => {
  const host = element('ul','',{class:'rehber-checks'});
  const rows = entries.map((entry,index) => {
    const lbl = 'Kontrol durumu ' + (index + 1) + ': ' + entry.metin;
    const control = select(checkStatuses);
    control.setAttribute('aria-label',lbl);
    const not = input('', { placeholder: 'Not (isteğe bağlı)', maxlength: '160', 'aria-label': 'Not ' + (index + 1) });
    not.removeAttribute('name');
    const adim = lesson?.steps.indexOf(entry.metin) ?? -1;
    host.append(add(element('li'),add(element('div'),
      entry.grup ? element('span', entry.grup, { class: 'rehber-badge' }) : adim >= 0 ? element('strong', adimBasligi(lesson, adim)) : null,
      p(entry.metin),stepBasis(lesson, adim)),kutu('rehber-durum', control, not)));
    return { ...entry, baslik: adim >= 0 ? adimBasligi(lesson, adim) : null, control, not };
  });
  return {host, rows};
};
const printSheet = () => {
  $('rehber-baski').replaceChildren();
  if (!printView) return;
  const { lesson, refs, rows } = printView;
  const statusLabel = new Map(checkStatuses);
  const sayac = checkStatuses.map(([k, ad]) => [ad, rows.filter(r => r.control.value === k).length]).filter(([, n]) => n).map(([ad, n]) => ad + ': ' + n).join(' · ');
  const tablo = add(element('table'), add(element('thead'), add(element('tr'), ...['No','Kontrol','Durum','Not'].map(x => element('th', x)))),
    add(element('tbody'), ...rows.map((r, i) => add(element('tr'), element('td', String(i + 1)),
      add(element('td'), r.baslik || r.grup ? element('strong', (r.baslik ?? r.grup) + '. ') : null, r.metin.replace(/^\d{4}: .+$/u, 'Rejim kodu ve rejim geçmişi kontrolü')),
      element('td', statusLabel.get(r.control.value)), element('td', r.not.value)))));
  const printable = add(element('div'), element('h1','Muayene kontrol listesi',{id:'baski-baslik'}),
    p(data.title + (lesson ? ' · ' + lesson.title : '')),
    element('p', 'Beyanname no: ........................   Tarih: ................   Kontrol eden: ........................'),
    p('Çalışma kopyası. Resmî belge, tahakkuk veya işlem kararı değildir. Formdaki beyanname bilgileri çıktıya alınmaz; yalnız işaretlediğin durumlar ve yazdığın notlar yer alır.'),
    element('p', sayac), tablo);
  const printSources = refs.map(id => sources.get(id)).filter(Boolean);
  if (printSources.length) add(printable,h('İşlemin hukuki dayanağı',2),list(printSources.map(s =>
    [s.title,s.provision,allowedSource(s.url)].filter(Boolean).join(' · '))));
  $('rehber-baski').append(printable);
};
addEventListener('beforeprint', printSheet);
addEventListener('afterprint', () => $('rehber-baski').replaceChildren());
const renderResult = (r) => {
  const l = r.lesson;
  const entries = [...duplicate(r.checks || []).map(metin => ({ metin })),
    ...(l?.docs ?? []).filter(d => d.status !== 'irrelevant').map(d => ({ metin: d.name + '. ' + d.reason, grup: d.status === 'required' ? 'Gerekli belge' : 'Koşula bağlı belge' }))];
  const {host, rows} = checks(entries, l);
  const refs = duplicate(r.refs ?? []);
  printView = r.checks?.length ? {lesson:l,refs,rows} : null;
  const pdf = printView ? button('Yazdır / PDF olarak kaydet') : null;
  pdf?.addEventListener('click', () => { printSheet(); window.print(); });
  const status = panel(h(r.headline, 2), r.kod ? p(r.kod) : null, (r.flags || []).length ? list(r.flags) : null);
  status.classList.add('rehber-status'); status.dataset.status = r.status;
  const checklist = printView ? details('Muayene kontrol listesi (' + entries.length + ' satır)', p('Her satırı ancak dosyada kontrol ettikten sonra işaretle. Hiçbir satır kendiliğinden işaretlenmez.', 'muted'),host,pdf) : null;
  if (checklist) checklist.open = true;
  const sourceTitle = h('İşlemin hukuki dayanağı');
  sourceTitle.tabIndex = -1;
  const sourceButton = button('İşlemin hukuki dayanağına git');
  sourceButton.addEventListener('click', () => sourceTitle.focus());
  const denetim = guvenceler(l);
  const section = add(element('div','',{class:'rehber-grid'}),
    panel(l ? h('İşlem türü: ' + l.title) : null, l ? p(l.intro) : null, sourceButton,
      ...(r.bolumler ?? []).map(b => kutu('rehber-plan', bolum(b))), checklist,
      l ? details('Belgeler: gerekli, koşula bağlı, ilgisiz',docs(l.docs)) : null,
      l ? details('Dikkat edilecek riskler',hatalar(l.mistakes)) : null,
      l?.roles ? details('Kim ne yapar?',p(l.roles)) : null,
      l?.sonuc ? details('İşlemin sonucu',list(l.sonuc)) : null,
      r.next ? details('Sonraki aşama',p(r.next)) : null,
      r.risk || denetim.length ? details('Yargısal risk',p('İdari yaptırım ile adli değerlendirme ayrı yapılır. Bu sonuç yaptırım önerisi değildir.'),...denetim,
        add(element('p'), element('a', 'Hukuki Güvence ve Yargı Denetimi’ni aç', {href:'../hukuki-guvence/', referrerpolicy:'no-referrer'})),
        add(element('p'), legalLink(r.legal)),jurisprudence()) : null,
      l?.hesap ? details('Vergi hesabı', p(l.hesap), a('Vergi Masası’nda hesapla', '../hesap/')) : null,
      links()),
    panel(sourceTitle, dayanaklar(refs)));
  resultHost.replaceChildren(status,section);
};
operationForm.addEventListener('submit', event => {
  event.preventDefault();
  const values = Object.fromEntries(new FormData(operationForm));
  delete values.sampleMrn; // Örnek numara dahi sonuç, bağlantı veya baskıya taşınmaz.
  try {
    const r = evalRehber(data, values);
    renderResult(r); toast.textContent = r.lesson ? 'Kontrol listesi hazır.' : 'Önce işlemin konusunu belirle.';
  }
  catch { printView = null; resultHost.replaceChildren(); toast.textContent = 'Kontrol listesi açılamadı. Konuyu ve işlem bilgilerini kontrol et.'; }
});
operationForm.addEventListener('input', () => {
  if (resultHost.childNodes.length) {
    printView = null; resultHost.replaceChildren();
    toast.textContent = 'Bilgileri değiştirdin. Kontrol listesini yeniden oluştur.';
  }
});
operationForm.addEventListener('reset', () => { printView = null; resultHost.replaceChildren(); toast.textContent = ''; $('rehber-baski').replaceChildren(); });
addEventListener('pagehide', () => operationForm.reset());

const JARGON = [
  ['Ardiye', 'Eşyanın depolama veya muhafazası için alınan hizmet bedeli. Geçici depolama yeri ve antrepo ise yer veya rejim kavramlarıdır. Ardiye gümrük vergisi değildir.'],
  ['Ayniyet', 'Sunulan eşyanın önceki beyandaki eşya olduğunun seri numarası, işaret veya diğer tespitlerle doğrulanması.'],
  ['Kap eksiği / kap fazlası', 'Fiilen sayılan kap adedinin beyan edilenden az veya çok çıkması. Kap farkı, ağırlık farkı veya fireyle aynı şey değildir.'],
  ['Tescil', 'Beyannamenin gümrük sisteminde kayıt altına alınması. Tescil, muayenenin tamamlandığı veya sevke izin verildiği anlamına gelmez.'],
  ['Muayene sonucu', 'Muayene görevlisinin yaptığı kontrolün fiilî bulguları ve işlem için kayda aldığı sonucu.'],
  ...(transit ? [
    ['Mühür fekki', 'Mührün açılması veya sökülmesi. Yetkili açma ve yeniden mühürleme kaydını, kayıtsız açılma ya da hasarla karıştırma. Bu terim tek başına suç tespiti değildir.'],
    ['Transit işleminin sonlandırılması / ibra', 'Varışta sunum ve kontrol kaydı ile hareket idaresinin transit yükümlülüklerinin tamamlanmasını teyit etmesi ayrı aşamalardır.'],
    ['Uyuşmazlık bildirimi', 'Beyanla fiilî tespit arasındaki farkın ilgili idareye işlem kaydı üzerinden bildirilmesi.'],
  ] : []),
  ...(data.terimler ?? []),
];
const faq = $('sss-icerik');
faq.append(details('Gümrük terimleri · sahada kullanılan dil',
  ...JARGON.map(([term, meaning]) => details(term,p(meaning)))));
const sssSec = data.faq.some(q => q.lesson) ? makeLessonSelect('Bütün konular') : null;
const sssKart = data.faq.map(q => { const d = details(q.q, p(q.a), q.yap ? kutu('rehber-yap', h('Muayene memuru ne yapar?', 4), p(q.yap)) : null, konuDayanagi('Yanıtın hukuki dayanağı', q.refs)); d.dataset.ders = q.lesson ?? ''; return d; });
faq.append(...sssKart);
if (sssSec) {
  sssSec.addEventListener('change', () => sssKart.forEach(d => { d.hidden = Boolean(sssSec.value) && d.dataset.ders !== sssSec.value; }));
  faq.before(panel(field('Konuya göre süz', sssSec)));
}
const quizBody = (q, onAnswered, prefix) => {
  const wrap = element('div');
  const form = element('form','',{method:'post',autocomplete:'off'});
  const options = add(element('fieldset','',{class:'rehber-options'}), element('legend','En uygun yaklaşımı seçin.'));
  for (const [index,option] of q.options.entries()) {
    const choice = element('input','',{type:'radio',name:prefix,value:String(index),required:'required'});
    options.append(add(element('label'),choice,element('span',option)));
  }
  const check = element('button','Yanıtı değerlendir',{type:'submit',class:'primary'});
  const feedback = element('div','',{role:'status'});
  let done = false;
  form.addEventListener('submit', e => {
    e.preventDefault();
    const selected = new FormData(form).get(prefix);
    if (selected == null || done) return;
    done = true;
    const correct = Number(selected) === q.answer;
    options.disabled = true;
    check.disabled = true;
    feedback.replaceChildren(h(correct ? 'Doğru' : 'Bu seçenek uymuyor',4),p('En uygun yaklaşım: ' + q.options[q.answer]),p(q.explanation),...[cozum(q)].filter(Boolean),konuDayanagi('Olayın hukuki dayanağı', q.refs));
    onAnswered?.(correct);
  });
  add(wrap,p(q.story),add(form,options,check),feedback);
  return wrap;
};
const defaultCase = data.cases[0];
const analysis = $('analiz-icerik');
const analysisPick = select(data.cases.map((c,i) => [String(i),c.title]));
const analysisView = element('div');
const renderAnalysis = () => {
  const item = data.cases[Number(analysisPick.value)] || defaultCase;
  if (!item) return;
  const lesson = lessonMap.get(item.lesson);
  analysisView.replaceChildren(panel(h(item.title),quizBody(item,null,'analiz-secim'),
    lesson ? details('Belge ve yetki rehberi',p('Bu bölüm genel rejim rehberidir. Senaryo yanıtı yerine geçmez.'),
      h('Kontrol edilebilecek belgeler',4),docs(lesson.docs),h('Yetkili işlem',4),p(lesson.roles)) : null));
};
analysisPick.addEventListener('change', renderAnalysis);
add(analysis,panel(p('Bir eğitim vakası seç. Gerçek beyanname veya işlem bilgisi girme.', 'muted'),field('Eğitim vakası',analysisPick)),analysisView);
renderAnalysis();
// Usulsüzlük olayları: olaydan mevzuat dayanağına kadar aynı sırayla.
if (data.olaylar) analysis.append(add(panel(h('Usulsüzlükler: olaydan dayanağa'),
  p('Bir olayı aç. Her olayda sıra aynıdır: olay, hukuki nitelendirme, delil, yetkili makam, işlem ve dayanak.', 'muted'),
  ...data.olaylar.map(o => {
    const ders = button('Bu konunun dersini aç');
    ders.addEventListener('click', () => { activeLesson.value = o.ders; learn(); go('ogren'); });
    return details(o.title, zincirListesi(o.zincir), h('Ne zaman adli bildirim gerekir?', 4), p(o.adli), h('Sık yapılan hata', 4), p(o.hata), ders);
  }))));

const caseFilter = makeLessonSelect('Bütün konular');
const casesHost = element('div');
const renderCases = () => {
  const filtered = data.cases.map((c,i) => [c,i]).filter(([c]) => !caseFilter.value || c.lesson === caseFilter.value);
  casesHost.replaceChildren(p(filtered.length + ' örnek olay', 'muted'));
  for (const [item,index] of filtered) {
    const d = details(item.title);
    // Yalnız açılan vakada alan kur, böylece yüzlerce form ilk açılışta yüklenmez.
    d.addEventListener('toggle', () => { if (d.open && d.children.length === 1) d.append(quizBody(item,null,'ornek-' + index)); });
    casesHost.append(d);
  }
};
caseFilter.addEventListener('change', renderCases);
add($('ornekler-icerik'),panel(field('Konuya göre filtrele',caseFilter)),casesHost);
renderCases();

const testFilter = makeLessonSelect('Bütün konular');
const start = button('Testi başlat','primary');
const testItems = element('div');
const progress = p('', 'muted');
progress.setAttribute('role','status');
start.addEventListener('click', () => {
  const pool = [...(data.sorular ?? []), ...data.cases].filter(c => !testFilter.value || c.lesson === testFilter.value);
  let completed = 0, correct = 0, next = 0; const yanlis = [];
  const renderQuestion = () => {
    const item = pool[next];
    if (!item) { testItems.replaceChildren(panel(p('Test tamamlandı: ' + correct + ' / ' + pool.length + ' doğru.'), yanlis.length ? p('Tekrar bak: ' + duplicate(yanlis).map(id => lessonMap.get(id)?.title).join(', ') + '.') : null)); return; }
    const advance = button(next + 1 < pool.length ? 'Sonraki soru' : 'Sonucu gör');
    advance.hidden = true;
    advance.addEventListener('click', () => { next++; renderQuestion(); testItems.querySelector('h3')?.focus(); });
    const qHeading = h((next + 1) + '. ' + (item.title ?? lessonMap.get(item.lesson)?.title));
    qHeading.tabIndex = -1;
    testItems.replaceChildren(panel(qHeading,quizBody(item,ok => {
      completed++; if (ok) correct++; else yanlis.push(item.lesson);
      progress.textContent = completed + ' / ' + pool.length + ' yanıtlandı · ' + correct + ' doğru';
      advance.hidden = false;
    },'test-secim'),add(element('div','',{class:'rehber-islemler'}),advance)));
  };
  progress.textContent = pool.length ? '0 / ' + pool.length + ' yanıtlandı' : 'Bu konuda test bulunamadı.';
  if (pool.length) { renderQuestion(); testItems.querySelector('h3')?.focus(); }
  else testItems.replaceChildren();
});
add($('testler-icerik'),panel(p('Bu test eğitim içindir, beyanname incelemesine geçmez. Tarayıcıyı kapatınca yanıtlar silinir.','muted'),
  field('Test konusu',testFilter),add(element('div','',{class:'rehber-islemler'}),start),progress),testItems);

learn();
