// Gümrük kıymeti: arayüz. Hesap ve yöntem modules/kiymet.js’te, metinler data/kiymet/’te. Girilen tutarlar saklanmaz; yalnız hangi dersin okunduğu bu tarayıcıda tutulur.
import { KONTROL, MADDELER, GENELGELER } from '../data/kiymet/mevzuat.js';
import { BOLUMLER, DERSLER } from '../data/kiymet/dersler.js';
import { KATEGORILER, SORULAR } from '../data/kiymet/sss.js';
import { OLAYLAR, TEST } from '../data/kiymet/olaylar.js';
import { TESLIM, ILAVELER, INDIRIMLER, YONTEM_SORULARI, kiymetHesapla, navlunBol, yontemSec, indirge, amortisman, noksanCeza, ihracatAraligi, emsalFarki, tamamlayiciGun, atifParcala, katla } from '../modules/kiymet.js';
import { kurAlani } from '../modules/kur.js';
import { atifAcici, resmiMetinKutusu } from '../modules/madde-metni.js';

const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const trTarih = s => s.split('-').reverse().join('.');
const para = s => { const [t, k = '00'] = String(s).split('.'); return t.replace(/\B(?=(\d{3})+$)/g, '.') + ',' + k; };
const yuzdeYaz = s => String(s).replace(/\.?0+$/, '').replace('.', ',') || '0';
$('#kontrol-gunu').textContent = 'Kaynaklar son kontrol: ' + trTarih(KONTROL) + '. Kanun, Yönetmelik, royalti tebliği ve ' + GENELGELER.length + ' genelge okundu.';

// ---------- Atıflar ----------
const HEPSI = MADDELER.flatMap(g => g.maddeler);
const kayit = ref => HEPSI.find(m => m.ref === ref) ?? HEPSI.find(m => m.ref === ref.split('/')[0]);
const KISA = { GK: 'Gümrük Kanunu', GY: 'Gümrük Yönetmeliği', KIYMET: 'Kıymet Tebliği (Seri No: 2)', KDV: 'KDV Kanunu', 5607: '5607 sayılı Kanun' };
atifAcici({ bilgi: ref => { const m = kayit(ref), [b, no] = ref.split(':'); return { baslik: (KISA[b] ?? b) + ' ' + no, ozet: m?.ozet, ozetBaslik: 'Kısaca', muayene: m?.muayene }; }, git: ref => maddeGoster(ref) });
// Aynı atıf bir paragrafta yalnız ilk geçtiği yerde düğme olur.
function A(yazi) {
  const g = new Set();
  return atifParcala(yazi).map(p => p.genelge ? `<a href="../mevzuat/#belge=${esc(p.genelge)}" target="_blank" rel="noopener">${esc(p.metin)}</a>`
    : !p.ref || g.has(p.ref) ? esc(p.metin) : (g.add(p.ref), `<button type="button" class="ref ref-metin" data-ref="${esc(p.ref)}" title="Maddenin metnini aç">${esc(p.metin)}</button>`)).join('')
    .replace(/\(?<button[^>]*>[^<]*<\/button>(?:’\p{L}+|[).,;:]+)*/gu, '<span class="atif-yan">$&</span>');
}

// ---------- Sekmeler ----------
const SEKMELER = $$('.tasit-sekmeler [role=tab]').map(b => b.getAttribute('aria-controls'));
function sekme(id, odak) {
  if (!SEKMELER.includes(id)) id = 'dersler';
  for (const s of SEKMELER) { $('#' + s).hidden = s !== id; const t = $('#t-' + s); t.setAttribute('aria-selected', String(s === id)); t.tabIndex = s === id ? 0 : -1; }
  if (odak) $('#t-' + id).focus();
}
const sekmeyeGit = (id, odak) => { sekme(id, odak); if (location.hash !== '#' + id) history.replaceState(null, '', '#' + id); };
for (const s of SEKMELER) $('#t-' + s).addEventListener('click', () => sekmeyeGit(s));
$('.tasit-sekmeler').addEventListener('keydown', e => {
  const y = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (!y) return;
  const i = SEKMELER.findIndex(s => $('#t-' + s).tabIndex === 0); sekmeyeGit(SEKMELER[(i + y + SEKMELER.length) % SEKMELER.length], true);
});

// ---------- Dersler ----------
const DEPO = 'sawmua-kiymet-okunan';
let okunan = new Set(); try { okunan = new Set(JSON.parse(localStorage.getItem(DEPO) ?? '[]')); } catch { /* depo kapalıysa yalnız bu ziyarette tutulur */ }
$('#ders-liste').innerHTML = BOLUMLER.map(b => `<section class="ders-bolum"><h2>${esc(b.ad)}</h2>${b.dersler.map(d => { const i = DERSLER.indexOf(d), sonraki = DERSLER[i + 1];
  return `<details class="sss-madde ders" id="ders-${d.id}" data-ders="${d.id}"><summary><span class="sayi">${i + 1}.</span>${esc(d.ad)}<small>${esc(d.ozet)}</small></summary>
  ${d.p.map(p => `<p>${A(p)}</p>`).join('')}<div class="ornek-kutu"><strong>Örnek</strong><p>${A(d.ornek)}</p></div><div class="dikkat"><strong>Dikkat</strong><p>${A(d.dikkat)}</p></div>
  <div class="ders-git"><button type="button" class="primary" data-okudum="${d.id}">${sonraki ? 'Anladım, sonraki derse geç' : 'Anladım, dersleri bitir'}</button></div></details>`; }).join('')}</section>`).join('');
function ilerleme() {
  const n = DERSLER.filter(d => okunan.has(d.id)).length;
  $('#ders-ilerleme').textContent = n ? `${DERSLER.length} dersin ${n} tanesini okudun.` : `${DERSLER.length} kısa ders. İlk kez öğreniyorsan sırayla git.`;
  $('#ders-sifirla').hidden = !n; for (const d of DERSLER) $('#ders-' + d.id).classList.toggle('okundu', okunan.has(d.id));
}
const sakla = () => { try { localStorage.setItem(DEPO, JSON.stringify([...okunan])); } catch { /* depo kapalı */ } ilerleme(); };
$('#ders-sifirla').addEventListener('click', () => { okunan.clear(); sakla(); });
$('#ders-liste').addEventListener('click', e => {
  const b = e.target.closest('[data-okudum]'); if (!b) return;
  okunan.add(b.dataset.okudum); sakla(); const d = $('#ders-' + b.dataset.okudum), s = DERSLER[DERSLER.findIndex(x => x.id === b.dataset.okudum) + 1]; d.open = false;
  if (s) dersAc(s.id); else sekmeyeGit('olaylar', true);
});
function dersAc(id) { const d = $('#ders-' + id); d.open = true; d.scrollIntoView({ block: 'start' }); d.querySelector('summary').focus({ preventScroll: true }); }
ilerleme();

// ---------- Kıymet hesabı ----------
const girdi = (id, ad, ip = '') => `<label data-alan="${id}">${esc(ad)}<input name="${id}" inputmode="decimal" placeholder="${esc(ip)}"></label>`;
$('#kiymet-alanlar').innerHTML = `<label>Teslim şekli<select name="teslim">${TESLIM.map(t => `<option value="${t.id}"${t.id === 'FOB' ? ' selected' : ''}>${esc(t.ad)}</option>`).join('')}</select></label>`
  + girdi('fiyat', 'Fatura bedeli', 'Örn. 20.000') + '<label>Faturanın para birimi<select name="doviz"><option value="">Seç</option>' + ['USD', 'EUR', 'GBP', 'CHF', 'CNY', 'JPY'].map(b => `<option>${b}</option>`).join('') + '</select></label>'
  + `<label>Tescil tarihi<input name="tescil" type="date" value="${new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Istanbul' }).format(new Date())}"></label>` + girdi('kur', 'Kur (TL)', 'Tescil günü, döviz satış') + girdi('on', 'Teslim yerinden çıkış yerine kadar taşıma ve yükleme', 'Yoksa 0')
  + girdi('navlun', 'Navlun (giriş yerine kadar)') + girdi('sigorta', 'Sigorta') + girdi('navlunKur', 'Navlunun kuru', 'Para birimi faturadakiyle aynıysa boş bırak') + girdi('sigortaKur', 'Sigortanın kuru', 'Para birimi faturadakiyle aynıysa boş bırak')
  + '<label data-alan="emsalsiz">Navlun ya da sigorta belgesi<select name="emsalsiz"><option value="">Var ya da emsal biliniyor</option><option value="1">Yok; %10 navlun ve %3 sigorta şartları tamam</option></select></label>' + girdi('fob', 'FOB kıymeti (sigortanın %3’ü için)');
const satir = ([id, ad, ip]) => girdi(id, ad, ip);
$('#ilave-alanlar').innerHTML = ILAVELER.map(satir).join(''); $('#indirim-alanlar').innerHTML = INDIRIMLER.map(satir).join('');
const kf = $('#kiymet-form');
function alanlariAyarla() {
  const t = TESLIM.find(x => x.id === kf.teslim.value), g = (id, v) => { kf.querySelector(`[data-alan=${id}]`).hidden = !v; if (!v) kf.elements[id].value = ''; };
  g('on', t.on === 'ekle'); g('navlun', t.navlun === 'ekle'); g('navlunKur', t.navlun === 'ekle'); g('sigorta', t.sigorta !== 'icinde'); g('sigortaKur', t.sigorta !== 'icinde');
  g('emsalsiz', t.sigorta === 'ekle'); g('fob', t.sigorta === 'ekle' && t.navlun === 'icinde' && kf.emsalsiz.value === '1');
  $('#teslim-aciklama').textContent = t.acik;
}
const kur = kurAlani({ alan: kf.kur, not: $('#kur-not'), birim: () => kf.doviz.value, tarih: () => kf.tescil.value, degisti: () => { $('#kiymet-sonuc').innerHTML = ''; } });
kf.doviz.addEventListener('change', () => kur.guncelle(true)); kf.tescil.addEventListener('change', () => kur.guncelle());
kf.addEventListener('change', alanlariAyarla); kf.addEventListener('input', () => { $('#kiymet-sonuc').innerHTML = ''; });
kf.addEventListener('reset', () => setTimeout(() => { alanlariAyarla(); kur.guncelle(); $('#kiymet-sonuc').innerHTML = ''; })); alanlariAyarla();
kf.addEventListener('submit', e => {
  e.preventDefault(); const r = kiymetHesapla(Object.fromEntries(new FormData(kf))), k = $('#kiymet-sonuc');
  if (!r.tamam) { k.innerHTML = hataKutu(r); return; }
  k.innerHTML = `<div class="sonuc-kutu s-uygun"><p class="sonuc-baslik">Gümrük kıymeti: ${para(r.kiymet)} ${esc(r.para)}</p><div class="kiymet-tablo-kap"><table class="kiymet-tablo"><tbody>
  ${r.satirlar.map(s => `<tr><td>${esc(s.ad)}<small>${esc(s.neden)} ${A(s.dayanak)}</small></td><td class="tutar">${s.isaret} ${para(s.tutar)}</td></tr>`).join('')}
  <tr class="toplam"><td>Gümrük kıymeti</td><td class="tutar">${para(r.kiymet)}</td></tr></tbody></table></div>
  ${r.notlar.map(n => `<p class="uyari">${A(n)}</p>`).join('')}<p class="muted">KDV matrahı bundan geniştir: vergiler ve tescile kadar yapılan diğer giderler de eklenir ${A('(KDV Kanunu m.21).')}</p>
  ${r.para === 'TL' ? `<p><a class="action" href="../hesap/?kiymet=${encodeURIComponent(para(r.kiymet))}">Bu kıymetle vergileri hesapla</a></p>` : '<p class="muted">Kur yazarsan sonuç Türk lirasına çevrilir ve Vergi Masası’na aktarılabilir.</p>'}</div>`;
});
function hataKutu(r) { return `<div class="sonuc-kutu s-eksik"><p class="sonuc-baslik">${r.eksik?.length ? 'Eksik bilgi var' : 'Hesaplanamadı'}</p>${r.eksik?.length ? `<ul>${r.eksik.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : `<p>${esc(r.hata)}</p>`}</div>`; }

// ---------- Hangi yöntem? ----------
let cevap = {};
function yontemCiz(odak) {
  const r = yontemSec(cevap);
  $('#yontem-sorular').innerHTML = r.sorulan.map((id, i) => { const q = YONTEM_SORULARI.find(x => x.id === id);
    return `<fieldset class="yontem-soru" data-soru="${id}"><legend>${i + 1}. ${esc(q.s)}</legend><p class="muted">${esc(q.y)}</p><div class="tasit-dugmeler">${[['1', 'Evet'], ['0', 'Hayır']].map(([v, a]) => `<button type="button" data-cevap="${v}" aria-pressed="${cevap[id] === v}">${a}</button>`).join('')}</div></fieldset>`; }).join('');
  $('#yontem-sonuc').innerHTML = r.tamam ? `<div class="sonuc-kutu s-uygun"><p class="sonuc-baslik">${r.no}. ${esc(r.ad)}</p><p>Dayanak: ${A(r.dayanak.join(', '))}</p>
    ${r.gerekce.length ? `<p><strong>Dosyaya yazılacak gerekçeler</strong></p><ol>${r.gerekce.map(g => `<li>${g.no}. yöntem uygulanamadı: ${esc(g.neden)} ${A('(' + g.dayanak + ')')}</li>`).join('')}</ol>` : ''}
    ${r.no === 6 ? `<p class="uyari">${A('Son yöntemde yasak ölçülere dayanma (GK m.26/2).')}</p>` : ''}</div>` : '';
  if (odak) $(`[data-soru="${odak}"] [aria-pressed=true]`)?.focus();
}
$('#yontem-sorular').addEventListener('click', e => {
  const b = e.target.closest('[data-cevap]'); if (!b) return; const id = b.closest('[data-soru]').dataset.soru;
  // Bir cevap değişince ondan sonraki cevaplar silinir; eski yolun cevabı yeni yola karışmaz.
  const s = yontemSec(cevap).sorulan; for (const x of s.slice(s.indexOf(id) + 1)) delete cevap[x];
  cevap[id] = b.dataset.cevap; yontemCiz(id);
});
$('#yontem-bastan').addEventListener('click', () => { cevap = {}; yontemCiz(); });
yontemCiz();

// ---------- Şüphe adımları ----------
$('#suphe-adim').innerHTML = [
  'Şüphenin nedenini yaz: emsalden düşük fiyat, hammadde değerinin altında fiyat, belgeler arasında çelişki, eksik fatura bilgisi. Düşük fiyat tek başına ret nedeni değildir.',
  'Satışın dört şartını kontrol et: kısıtlama, belirsiz koşul, hasılat payı, ilişki (GK m.24/1). Fark buradan geliyorsa ve ölçülebiliyorsa fiyatı düzelt; satış bedeli yönteminde kal.',
  'Emsalin gerçekten emsal olduğunu doğrula: aynı ülke üretimi, yakın tarih, yakın miktar ve ticari düzey, daha önce kabul edilmiş kıymet (GY m.43, m.46). Yalnız GTİP’in aynı olması yetmez.',
  'Beyan sahibine yazı yaz; hangi belgeyi neden istediğini belirt ve 45 gün süre ver (2012/29 sayılı Genelge, GK m.65/1). Sözleşme, fiyat listesi, ödeme dekontu, navlun ve sigorta belgesi, ihracat beyannamesi istenebilir.',
  'Eşyanın çekilmesi istenirse vergi farkının teminata bağlanmasını sağla (GY m.587/1-d).',
  'Cevabı değerlendir. Belgeler tutarlı ve açıklama yeterliyse beyanı kabul et. Yetersizse nedenini açıkça yazarak reddet.',
  'Gerekiyorsa yurt dışı araştırması iste. Emsal farkını, ekonomik nedeni ve banka araştırmasının sonucunu forma yaz; bölge müdürlüğü gerekçesiz talebi reddeder.',
  'Satış bedeli bırakıldıysa sıradaki yöntemlere geç ve her birinin neden uygulanamadığını yaz (GY m.44/1, 2021/27 sayılı Genelge).',
  'Noksan kıymet kesinleşirse vergi farkı, ceza ve faizi hesapla (GK m.234, m.193/3). Sahte ya da çifte fatura varsa adli yönü amirine bildir (5607 m.3/2).',
].map(x => `<li>${A(x)}</li>`).join('');

// ---------- Küçük hesaplar ----------
const v = id => $('#' + id).value;
const form = (id, f) => { const el = $('#' + id); el.addEventListener('submit', e => { e.preventDefault(); el.querySelector('.sonuc').innerHTML = f(); }); el.addEventListener('input', () => { el.querySelector('.sonuc').innerHTML = ''; }); };
const kutu = (baslik, ...p) => `<div class="sonuc-kutu s-uygun"><p class="sonuc-baslik">${esc(baslik)}</p>${p.filter(Boolean).map(x => `<p>${A(x)}</p>`).join('')}</div>`;
form('emsal-form', () => { const r = emsalFarki({ beyan: v('emsal-beyan'), emsal: v('emsal-emsal') }); return r.tamam ? kutu(`Emsal %${yuzdeYaz(r.yuzde)} daha yüksek`, r.esik ? 'Yurt dışı araştırması için aranan %10’luk fark var. Öbür koşullara da bak: ekonomik neden, KDV dışında vergi, gözetim durumu (2012/29 sayılı Genelge).' : 'Aranan %10’luk fark yok. Başka ciddi şüphe yoksa yalnız bu farkla yurt dışı araştırmasına gidilmez (2012/29 sayılı Genelge).') : hataKutu(r); });
form('navlun-form', () => { const r = navlunBol({ navlun: v('nb-navlun'), disKm: v('nb-dis'), icKm: v('nb-ic') }); return r.tamam ? kutu('Kıymete girecek navlun: ' + para(r.dis), `Girmeyecek yurt içi kısım: ${para(r.ic)}. Dayanak: GY m.51/6. Geçerli tarifeden sınıra kadar navlun belgelenirse o tutar esas alınır.`) : hataKutu(r); });
form('amortisman-form', () => { const r = amortisman({ kiymet: v('am-kiymet'), model: v('am-model'), fatura: v('am-fatura'), tescil: v('am-tescil'), navlun: v('am-navlun') }); return r.tamam ? kutu('Vergiye esas kıymet: ' + para(r.toplam),
  r.adimlar.length ? 'İndirim: ' + r.adimlar.map(([y, o]) => `${y} için %${o}`).join(', ') + `. Kalan %${r.oran}: ${para(r.kalan)}.` : 'Bu yıl için amortisman düşülmez.', r.faturaDuzeni ? 'Fatura model yılından bir yıldan fazla sonra düzenlendiği için indirim fatura yılından sonraki yıllara uygulandı.' : '',
  Number(r.navlun) ? `Navlun ve sigorta: ${para(r.navlun)}.` : 'Gerçek navlun ve sigortayı ayrıca ekle.', 'Dayanak: 2025/6 sayılı Genelge. Komisyonun belirlediği kıymetten amortisman düşülmez.') : hataKutu(r); });
form('indirge-form', () => { const r = indirge({ fiyat: v('in-fiyat'), kar: v('in-kar'), icGider: v('in-ic'), vergi: v('in-vergi') }); return r.tamam ? kutu('Birim gümrük kıymeti: ' + para(r.kiymet), 'Dayanak: GY m.48/2.') : hataKutu(r); });
form('ceza-form', () => { const r = noksanCeza({ fark: v('ce-fark'), tur: v('ce-tur'), kendi: v('ce-kendi') === '1' }); return r.tamam ? kutu('Para cezası: ' + para(r.ceza) + ' TL', `Vergi farkıyla birlikte ${para(r.toplam)} TL. Dayanak: ${r.dayanak}${v('ce-kendi') === '1' ? ', m.234/3' : ''}. Faiz ayrıca hesaplanır (GK m.193/3).`, 'Bu ceza, GK m.241/1’de her yıl yenilenen usulsüzlük tutarından az olamaz (GK m.234/6).') : hataKutu(r); });
form('gun-form', () => { const g = tamamlayiciGun(v('gu-tarih')); return g ? kutu('Son gün: ' + trTarih(g), 'Beyan da ödeme de bu günün akşamına kadar yapılır (GY m.53/5). Gün tatile rastlarsa ayrıca kontrol et.') : hataKutu({ eksik: ['Kayıt günü'] }); });
form('ihracat-form', () => { const r = ihracatAraligi({ beyan: v('ih-beyan'), ortalama: v('ih-ortalama') }); return r.tamam ? kutu(r.icinde ? 'Araştırmaya gidilmez' : 'Bölge müdürlüğüne iletilir', `Aralık ${para(r.alt)} ile ${para(r.ust)} arasında; beyan bu aralığın ${r.yon}. Dayanak: 2018/23 sayılı Genelge.`, r.icinde ? '' : 'Araştırma ihracatı ve beyannamenin kapanmasını durdurmaz. Yetkilendirilmiş yükümlüde araştırmaya gidilmez.') : hataKutu(r); });

// ---------- Bilgi bankası ----------
let kat = '';
$('#sss-kat').innerHTML = [['', 'Tümü'], ...Object.entries(KATEGORILER)].map(([k, a]) => `<button type="button" aria-pressed="${!k}" data-kat="${k}">${esc(a)}</button>`).join('');
$('#sss-kat').addEventListener('click', e => { const b = e.target.closest('[data-kat]'); if (!b) return; kat = b.dataset.kat; $$('#sss-kat button').forEach(x => x.setAttribute('aria-pressed', String(x === b))); sssCiz(); });
$('#sss-q').addEventListener('input', () => sssCiz());
function sssCiz() {
  const w = katla($('#sss-q').value).split(' ').filter(Boolean), l = SORULAR.filter(s => (!kat || s.kat === kat) && w.every(x => katla(s.s + ' ' + s.c + ' ' + s.m).includes(x)));
  $('#sss-sayi').textContent = l.length ? l.length + ' soru' : 'Bu aramayla eşleşen soru yok.';
  $('#sss-liste').innerHTML = Object.entries(KATEGORILER).filter(([k]) => l.some(s => s.kat === k)).map(([k, a]) => `<section class="sss-grup"><h2>${esc(a)}</h2>${l.filter(s => s.kat === k).map(s => `<details class="sss-madde" id="sss-${s.id}"><summary>${esc(s.s)}</summary><p>${A(s.c)}</p><div class="muayene"><strong>Memur ne yapar?</strong><p>${A(s.m)}</p></div></details>`).join('')}</section>`).join('');
}
sssCiz();

// ---------- Örnek olaylar ve test ----------
const karistir = (a, t) => a.map((x, i) => [((i + 3) * 7919 + t * 104729) % 97, x]).sort((p, q) => p[0] - q[0]).map(p => p[1]);
const soruKart = (o, i) => `<article class="panel olay" id="${o.id}"><h3>${i + 1}. ${esc(o.ad || o.olay)}</h3>${o.ad ? `<p>${esc(o.olay)}</p>` : ''}<fieldset><legend class="sr">Cevap</legend>${karistir([o.d, ...o.y], i).map(c => `<label class="secenek"><input type="radio" name="${o.id}" value="${esc(c)}"> ${esc(c)}</label>`).join('')}</fieldset><button type="button" class="cevap" data-olay="${o.id}">Cevabı göster</button><div class="olay-cevap" aria-live="polite" hidden></div></article>`;
$('#olay-liste').innerHTML = OLAYLAR.map(soruKart).join(''); $('#test-liste').innerHTML = TEST.map(soruKart).join('');
const puan = new Map();
$('#olaylar').addEventListener('click', e => {
  const b = e.target.closest('[data-olay]'); if (!b) return;
  const o = [...OLAYLAR, ...TEST].find(x => x.id === b.dataset.olay), art = b.closest('.olay'), sec = art.querySelector('input:checked')?.value;
  art.querySelectorAll('.secenek').forEach(l => { const x = l.querySelector('input').value; l.classList.toggle('dogru', x === o.d); l.classList.toggle('yanlis', x === sec && x !== o.d); });
  const k = art.querySelector('.olay-cevap'); k.hidden = false; k.innerHTML = `<p class="sonuc-baslik">${sec ? (sec === o.d ? 'Doğru.' : 'Yanlış.') : 'Doğru cevap:'} ${sec === o.d ? '' : esc(o.d)}</p><p>${A(o.a)}</p>`;
  if (TEST.includes(o) && sec && !puan.has(o.id)) { puan.set(o.id, sec === o.d); $('#puan').textContent = `${puan.size} soruda ${[...puan.values()].filter(Boolean).length} doğru.`; }
});

// ---------- Mevzuat ----------
const maddeKimlik = ref => 'm-' + ref.replace(/[^A-Za-z0-9]+/g, '_');
$('#madde-liste').innerHTML = MADDELER.map(g => `<section class="sss-grup"><h2>${esc(g.grup)}</h2>${g.maddeler.map(m => `<details class="madde" id="${maddeKimlik(m.ref)}"><summary>${esc(m.ref.split(':')[1])} · ${esc(m.ad)}</summary><p>${A(m.ozet)}</p>${m.muayene ? `<div class="muayene"><strong>Muayenede nasıl uygulanır?</strong><p>${A(m.muayene)}</p></div>` : ''}${resmiMetinKutusu(m.ref)}</details>`).join('')}</section>`).join('');
$('#genelge-liste').innerHTML = GENELGELER.map(g => `<p class="genelge"><a href="../mevzuat/#belge=gnl-${g.no.replace('/', '-')}" target="_blank" rel="noopener">${esc(g.no)} · ${esc(g.ad)}</a><br>${esc(g.ozet)}</p>`).join('');
function maddeGoster(ref) { sekmeyeGit('mevzuat'); const m = kayit(ref); const d = m && document.getElementById(maddeKimlik(m.ref)); if (d) { d.open = true; d.scrollIntoView({ block: 'start' }); d.querySelector('summary').focus({ preventScroll: true }); } }

// Adresten açma: #hesapla, #ders-royalti
function yon() { const h = decodeURIComponent(location.hash.slice(1)); const d = DERSLER.find(x => 'ders-' + x.id === h); if (d) { sekme('dersler'); dersAc(d.id); } else sekme(h); }
addEventListener('hashchange', yon); yon();
