// Kullanılmış makine ithalatı: arayüz. Kurallar modules/kullanilmis-rehber.js’te, liste data/gumruk/kullanilmis.json’da.
// Yazılanlar saklanmaz ve gönderilmez; adres çubuğuna yalnız GTİP yazılır (bağlantı paylaşılabilsin diye).
import { kullanilmisYukle, kullanilmisBul } from '../modules/kullanilmis.js';
import { degerlendir, sorular, esyaAdi, listeOzeti, tanimYaz, miktarYaz, dolarYaz } from '../modules/kullanilmis-rehber.js';
import { adaGoreAra, cetvelIndeksi } from '../modules/gtip-ad-arama.js';
import { kodlaAra } from '../modules/tarife-calisma.js';
import { noktali } from '../modules/gtip-karti.js';
import { TGTC_DEGISIKLIK } from '../data/tgtc-degisiklik.js';

const $ = id => document.getElementById(id);
const el = (tag, text = '', cls = '') => { const n = document.createElement(tag); if (text) n.textContent = text; if (cls) n.className = cls; return n; };
const bag = (text, href, dis) => Object.assign(el('a', text), { href, ...(dis ? { target: '_blank', rel: 'noopener noreferrer' } : {}) });
const tr = s => s.split('-').reverse().join('.');
const bugun = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Istanbul' }).format(new Date());

const form = $('form'), g = {};
let veri = null, satirlar = null, idx = null, secili = null, aramaNo = 0, zaman;
$('tarih').value = bugun;

const hazir = Promise.all([
  kullanilmisYukle().then(v => {
    veri = v;
    const m = v.meta, p = $('kaynak-satiri');
    p.append(bag(m.teblig, m.url, true), ' · ' + v.satirlar.length.toLocaleString('tr-TR') + ' kodluk liste · ' + tr(m.donem.baslangic) + ' – ' + tr(m.donem.bitis) + ' · kontrol ' + tr(m.kontrol));
  }),
  cetvelIndeksi().then(i => { idx = i; satirlar = i.map(x => x.r); }),
]).then(() => true, () => { $('sonuc').replaceChildren(kutu('s-eksik', 'Liste yüklenemedi', 'Bağlantını kontrol edip sayfayı yenile. Liste açılmadan sonuç gösterilmez.')); return false; });

function kutu(sinif, baslik, metin) {
  const k = el('div', '', 'sonuc-kutu ' + sinif); k.append(el('p', baslik, 'sonuc-baslik'));
  if (metin) k.append(el('p', metin));
  return k;
}

// ---------- Kod seçimi ----------
async function ara() {
  const q = $('kod').value.trim(), no = ++aramaNo, ul = $('oneriler');
  if (q.length < 2) { ul.replaceChildren(); $('oneri-durum').textContent = ''; return; }
  $('oneri-durum').textContent = 'Aranıyor…';
  if (!await hazir || no !== aramaNo) return;
  const kodla = /^[\d.\s]+$/.test(q), ad = esyaAdi(q);
  const r = kodla ? kodlaAra(satirlar, q, 12) : ad ? adaGoreAra(idx, ad, 8) : [];
  ul.replaceChildren(...r.map(s => {
    const li = el('li'), b = el('button'); b.type = 'button';
    b.append(el('strong', noktali(s.gtip), 'num'), el('span', tanimYaz(s.tanim, s.ust)), ...(s.ust ? [el('small', s.ust)] : []), el('span', listeOzeti(veri, s.gtip), 'kul-ozet'));
    b.addEventListener('click', () => sec(s.gtip, true)); li.append(b); return li;
  }));
  const eski = kodla && TGTC_DEGISIKLIK.kaldirilan[q.replace(/\D/g, '')];
  $('oneri-durum').textContent = r.length ? (kodla && r.length === 12 ? 'İlk 12 kod görünüyor. Daraltmak için rakam ekle.' : '')
    : eski ? 'Bu kod ' + tr(TGTC_DEGISIKLIK.yururluk) + ' tarihinde bölündü. Yeni kodlar: ' + eski.map(noktali).join(', ')
    : !kodla && !ad ? 'Makinenin adını da yaz. Örneğin “ikinci el torna tezgahı”.' : 'Cetvelde bulunamadı. Başka bir ad ya da daha kısa bir kod dene.';
}
$('kod').addEventListener('input', () => { clearTimeout(zaman); zaman = setTimeout(ara, 220); });

function sec(gtip, odak) {
  const r = satirlar.find(x => x[0] === gtip); if (!r) return false;
  secili = gtip; delete g.amac; delete g.tesvik;
  const degistir = el('button', 'Makineyi değiştir'); degistir.type = 'button'; degistir.addEventListener('click', () => { birak(); $('kod').focus(); });
  const kod = el('p'); kod.append(el('strong', noktali(gtip), 'num'), ' ', bag('Vergi ve diğer önlemler', '../kart/?gtip=' + gtip));
  $('secili').replaceChildren(kod, el('p', tanimYaz(r[1], r[2])), ...(r[2] ? [el('p', r[2], 'muted kul-not')] : []), degistir);
  $('secili').hidden = false; $('kod-sec').hidden = true;
  const x = kullanilmisBul(veri, gtip);
  if (x?.sivil) { $('amac-soru').textContent = 'Sivil hava taşıtı mı, ya da yalnız onda kullanılacak eşya mı?'; $('amac-not').textContent = 'Liste bu kodu sivil havacılık eşyası için ayrıca işaretlemiş.'; }
  if (x?.deniz) { $('amac-soru').textContent = 'Eşya deniz taşıtı mı?'; $('amac-not').textContent = 'Liste bu kodu deniz taşıtları için işaretlemiş.'; }
  history.replaceState(null, '', '?gtip=' + gtip);
  ciz(); if (odak) $('secili').focus();
  return true;
}
function birak() {
  secili = null; delete g.amac; delete g.tesvik; $('secili').hidden = true; $('kod-sec').hidden = false;
  history.replaceState(null, '', location.pathname); ciz();
}

// ---------- Sorular ve sonuç ----------
function cevaplar() {
  const c = { ...g }; for (const ad of ['uretim', 'agirlik', 'adet', 'beyan']) c[ad] = form.elements[ad].value;
  return c;
}
const SONUC = { basvur: 's-uygun', olmaz: 's-uygun-degil', eksik: 's-eksik', donem: 's-istisna', uygunluk: 's-istisna', 'liste-disi': 's-istisna' };
const ETIKET = { tamam: 'Uygun', olmaz: 'Uygun değil', bekler: 'Bekliyor', bilgi: 'Şart' };

function hesapTablosu(a) {
  const t = el('table', '', 'kul-hesap'), b = el('tbody');
  const satir = (x, y, cls) => { const s = el('tr', '', cls); s.append(el('td', x), el('td', y)); b.append(s); };
  for (const s of a.satirlar) satir(miktarYaz(s.miktar) + ' ' + s.birim + ' × ' + s.birimKiymet + ' $', dolarYaz(s.tutar));
  if (a.satirlar[0].birim === 'kg' && a.adet > 1n) satir('× ' + a.adet + ' adet', dolarYaz(a.toplam));
  satir('En az toplam kıymet', dolarYaz(a.toplam), 'toplam'); t.append(b); return t;
}
function basvuru(r) {
  const p = [el('h3', 'Nereye, nasıl başvurulur?')], ol = el('ol');
  for (const x of ['e-Devlet’ten ya da ticaret.gov.tr’de E-Hizmetler, E-İşlemler, “İthalat Belge İşlemleri” yolundan e-imza ile gir (m.7/1). Firma adına başvuracak kişinin yetkisi önceden tanımlanmalı (m.7/2).',
    '“Başvuru İşlemleri” altındaki “Başvuru Girişi” ekranında belge türünü “' + r.belge + '”, tebliğ olarak ' + (/\(([^)]*)\)\s*$/.exec(veri.meta.teblig)?.[1] ?? 'bu tebliğ') + ' seç.',
    'Belgeleri yükle, e-imzayla tamamla.', 'Sonuç e-postayla gelir. 23 haneli belge numarası ve tarihi beyannamenin 44 no.lu kutusuna yazılır (m.8).',
    'Belge altı ay geçerlidir, süresi uzatılmaz; ithalatı belge sahibi yapar (m.9).']) ol.append(el('li', x));
  const bel = el('details', '', 'sss-madde'), ul = el('ul'); for (const x of r.belgeler) ul.append(el('li', x));
  bel.append(el('summary', 'Başvuruya eklenecek belgeler'), ul, el('p', 'Genel Müdürlük ek bilgi ve belge isteyebilir.', 'muted'));
  return [...p, ol, bel];
}
function ciz() {
  const host = $('sonuc');
  if (!veri) return;
  if (!secili) { $('soru-kap').hidden = true; host.replaceChildren(kutu('s-eksik', 'Önce makineyi seç', 'Seçince hangi soruların gerektiği ve sonuç burada görünür.')); return; }
  const c = cevaplar(), x = kullanilmisBul(veri, secili), tarih = $('tarih').value || bugun, r = degerlendir(veri, secili, tarih, c);
  const sor = r.durum === 'donem' ? [] : sorular(x, c);
  $('soru-kap').hidden = !sor.length;
  for (const d of document.querySelectorAll('[data-soru]')) d.hidden = !sor.includes(d.dataset.soru);
  for (const b of document.querySelectorAll('[data-ad]')) b.setAttribute('aria-pressed', String(g[b.dataset.ad] === b.dataset.deger));

  const k = el('div', '', 'sonuc-kutu ' + SONUC[r.durum]);
  k.append(el('p', r.baslik ?? 'Birkaç bilgi daha gerekiyor', 'sonuc-baslik'));
  if (r.asgari) k.append(el('p', 'En az ' + dolarYaz(r.asgari.toplam), 'kul-tutar'));
  if (r.aciklama) k.append(el('p', r.aciklama));
  if (r.durum === 'eksik') { const ul = el('ul'); for (const e of r.eksik) ul.append(el('li', e)); k.append(ul); }
  if (r.kontroller.length) {
    const ul = el('ul', '', 'kul-kontrol');
    for (const s of r.kontroller) { const li = el('li', '', 'k-' + s.sonuc); li.append(el('strong', s.ad), el('span', ETIKET[s.sonuc], 'durum'), el('p', s.metin)); ul.append(li); }
    k.append(ul);
  }
  if (r.asgari) k.append(hesapTablosu(r.asgari));
  if (r.belge && !['olmaz', 'eksik'].includes(r.durum)) k.append(...basvuru(r));
  if (r.notlar.length) { const ul = el('ul'); for (const n of r.notlar) ul.append(el('li', n)); k.append(el('h3', 'Bilmen gerekenler'), ul); }
  const kay = el('p', '', 'muted kul-not');
  kay.append('Dayanak: ', bag('Tebliğ metni', '../mevzuat/#belge=9.5.' + new URL(veri.meta.mevzuat).searchParams.get('MevzuatNo')), ' · ', bag('Resmî Gazete ' + veri.meta.rg, veri.meta.url, true), ...(r.satir ? [' · Ek-1, sayfa ' + r.satir.sayfa] : []));
  k.append(kay); host.replaceChildren(k);
}
form.addEventListener('click', e => { const b = e.target.closest('[data-ad]'); if (!b) return; g[b.dataset.ad] = b.dataset.deger; ciz(); });
form.addEventListener('input', e => { if (e.target.id !== 'kod') ciz(); });
form.addEventListener('submit', e => { e.preventDefault(); if (!secili) $('oneriler').querySelector('button')?.click(); });
form.addEventListener('reset', () => setTimeout(() => { $('tarih').value = bugun; $('oneriler').replaceChildren(); $('oneri-durum').textContent = ''; birak(); $('kod').focus(); }));

hazir.then(ok => {
  if (!ok) return;
  const p = new URLSearchParams(location.search), d = (p.get('gtip') ?? '').replace(/\D/g, '');
  if (d && !sec(d, false)) { $('kod').value = d; ara(); }
  if (!secili) ciz();
});
