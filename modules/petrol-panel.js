// Araştırma kartı ve GTİP Sörfü’nde aynı kapalı satır. İlgisiz kodda null döner; içerik ilk açılışta yüklenip çizilir.
import { petrolBul } from './petrol.js';

const el = (tag, text = '', cls = '') => { const n = document.createElement(tag); if (text) n.textContent = text; if (cls) n.className = cls; return n; };
const ETIKET = { alinmaz: 'Şartla alınmaz', istisnayok: 'İstisna yok', belirsiz: 'Doğrulanmadı' };
let acilacak = '';
/** Aramada konudan gelindiyse bu kodun (ya da altı hanenin) bölümü açık çizilir ve ekrana getirilir. */
export const petrolAc = kod => { acilacak = kod; };

function dayanakYaz(liste, KAYNAKLAR) {
  const p = el('p', '', 'ptr-dayanak');
  liste.forEach(([id, yer], i) => {
    const k = KAYNAKLAR[id], ad = k.ad + (yer ? ' ' + yer : '');
    p.append(i ? ' · ' : '', k.url ? Object.assign(el('a', ad), { href: k.url, target: '_blank', rel: 'noopener noreferrer' }) : ad);
  });
  return p;
}
const sonuc = (kim, s) => { const x = el('span', '', 'ptr-sonuc ptr-' + s); x.append(el('b', kim), ' ' + ETIKET[s]); return x; };

/** Arama ile üretimi yan yana koyar: ayrılan vergiler önde, aynı olanlar tek satırda toplu. */
function farkTablosu({ farkli, ayni }) {
  const t = el('table', '', 'ptr-fark'), bas = el('tr'), satir = (ad, cls) => { const r = el('tr', '', cls), h = el('th', ad); h.scope = 'row'; r.append(h); t.append(r); return r; };
  t.append(el('caption', 'Arama ile üretimin vergi farkı'));
  bas.append(el('td'), ...['Arama', 'Üretim'].map(y => Object.assign(el('th', y), { scope: 'col' }))); t.append(bas);
  for (const s of farkli) satir(s.ad, 'ptr-ayrilan').append(...[s.arama, s.uretim].map(y => el('td', ETIKET[y], 'ptr-' + y)));
  for (const [durum, adlar] of ayni) satir(adlar.join(', '), 'ptr-ayni').append(Object.assign(el('td', 'İkisinde de aynı: ' + ETIKET[durum].toLocaleLowerCase('tr')), { colSpan: 2 }));
  return t;
}

/** Kıymet girilince arama, üretim ve muafiyetsiz ithalatın vergisi yan yana. Hesap motoru ilk kıymette yüklenir. */
function tutarHesabi(gtip, tarih, satirlar) {
  const kap = el('div', '', 'ptr-tutar'), alan = (yazi, ad) => { const l = el('label', yazi), i = el('input'); i.name = ad; i.inputMode = 'decimal'; i.maxLength = 24; i.autocomplete = 'off'; l.append(i); return [l, i]; };
  const [etiket, kiymet] = alan('Vergi farkını hesapla: CIF kıymet (TL)', 'petrol-kiymet'); kiymet.placeholder = '0,00';
  const elle = el('div', '', 'ptr-elle'), cikti = el('div'), oranlar = {}; cikti.setAttribute('aria-live', 'polite');
  kap.append(etiket, elle, cikti);
  const tl = k => (k / 100n).toLocaleString('tr-TR') + ',' + (k % 100n).toString().padStart(2, '0');
  let sira = 0, sorulan = '';
  const ciz = async () => {
    const no = ++sira;
    if (!kiymet.value.trim()) { cikti.replaceChildren(); elle.replaceChildren(); sorulan = ''; return; }
    let r;
    try { const { petrolTutarlari } = await import('./petrol-hesap.js'); if (no !== sira) return; r = petrolTutarlari({ gtip, tarih, kiymet: kiymet.value, satirlar, oranlar }); }
    catch { if (no === sira) cikti.replaceChildren(el('p', 'Hesap yapılamadı. Bağlantını ve kıymeti kontrol edip yeniden dene.', 'ptr-istisnayok')); return; }
    if (r.hata) { cikti.replaceChildren(el('p', r.hata, 'ptr-istisnayok')); return; }
    const anahtar = r.sorulacak.map(x => x.key).join();
    if (anahtar !== sorulan) {
      sorulan = anahtar;
      elle.replaceChildren(...r.sorulacak.flatMap(x => {
        const [l, i] = alan(x.ad + ' oranı (%)', 'petrol-' + x.key), yaz = v => { oranlar[x.key] = v; ciz(); };
        i.value = oranlar[x.key] ?? ''; i.addEventListener('input', () => yaz(i.value)); l.append(el('small', x.tescil ? 'Listeden gelmeyen oranla sonuç varsayımdır.' : x.neden));
        if (!x.tescil) return [l];
        const s = el('label', 'Taşıt kayıt ve tescile tabi mi?'), sec = el('select'); sec.name = 'petrol-tescil';
        for (const [v, ad] of [['', 'Seç'], [x.tescil, 'Evet: ÖTV %' + x.tescil], ['0', 'Hayır: ÖTV’ye girmez'], ['elle', 'Başka oran yaz']]) sec.append(Object.assign(el('option', ad), { value: v }));
        const eski = oranlar[x.key] ?? ''; sec.value = ['', '0', x.tescil].includes(eski) ? eski : 'elle'; l.hidden = sec.value !== 'elle';
        sec.addEventListener('change', () => { l.hidden = sec.value !== 'elle'; if (!l.hidden) i.value = ''; yaz(l.hidden ? sec.value : ''); });
        s.append(sec); return [s, l];
      }));
    }
    const t = el('table', '', 'ptr-fark ptr-tutarlar'), YOL = [['arama', 'Arama'], ['uretim', 'Üretim'], ['muafiyetsiz', 'Muafiyetsiz']];
    const satir = (ad, hucreler, cls = '') => { const tr = el('tr', '', cls), h = el('th', ad); h.scope = 'row'; tr.append(h, ...hucreler); t.append(tr); return h; };
    const bas = el('tr'); bas.append(el('td'), ...YOL.map(([, ad]) => Object.assign(el('th', ad), { scope: 'col' }))); t.append(el('caption', 'Hesaplanan vergiler (TL)'), bas);
    for (const s of r.satirlar) {
      const h = satir(s.ad, YOL.map(([y]) => s[y].durum ? el('td', s[y].durum === 'alinmaz' ? 'Alınmaz' : ETIKET.belirsiz, 'ptr-' + s[y].durum) : el('td', s[y].tutar === null ? 'Eksik' : tl(s[y].tutar), s[y].tutar === null ? 'ptr-belirsiz' : '')));
      if (s.oran) h.append(' ', el('small', s.oran + (r.varsayim.includes(s.ad) ? ' varsayım' : '')));
    }
    const tutarYaz = (k, on) => el('td', k === null ? 'Eksik' : (on ? on + ' ' : '') + tl(k), k === null ? 'ptr-belirsiz' : '');
    satir('Ara toplam', YOL.map(([y]) => tutarYaz(r.toplam[y], r.enAz[y] ? 'en az' : '')), 'ptr-ayrilan');
    satir('Bu kalemlerdeki fark', [...['arama', 'uretim'].map(y => tutarYaz(r.fark[y], r.enAz[y] ? r.belirsiz.map(x => x.ad).join(' ve ') + ' alınmazsa' : '')), el('td')], 'ptr-ayrilan');
    const haric = el('ul', '', 'ptr-sart'), madde = (ad, ne) => { const li = el('li'); li.append(el('b', ad + ': '), ne); haric.append(li); };
    for (const x of r.belirsiz) madde(x.ad, 'Doğrulanmadı. ' + (x.tutar === null ? 'Tutarı da belirlenemedi.' : 'Muafiyet uygulanmazsa ' + tl(x.tutar) + ' TL alınır.') + ' KDV alınan ithalatta KDV’yi de artırır.');
    const kalan = satirlar.filter(s => s.arama === 'belirsiz' && s.uretim === 'belirsiz' && !r.belirsiz.some(x => x.key === s.id) && s.id !== 'igv').map(s => s.ad);
    if (kalan.length) madde(kalan.join(', '), 'Petrol ithalatında doğrulanmadı. Menşeye veya ödeme şekline bağlı olduğu için muafiyetsiz sütunda da yok. Alınırsa KDV alınan ithalatta KDV’yi de artırır.');
    for (const ad of r.disarida) madde(ad, 'Eşyaya bağlı ve petrol için kayıt yok; hiçbir sütunda yok. Alınırsa KDV alınan ithalatta KDV’yi de artırır.');
    madde('Damga vergisi ve harç', 'Muafiyette şartla alınmaz; muafiyetsiz ithalattaki tutarı ve KDV’ye etkisi burada yok.');
    madde('Diğer giderler', 'Beyannamenin tesciline kadar yapılan ve KDV matrahına giren gider ve ödemeler (3065 m.21/c) burada yok.');
    // Telefonda satırlar ızgara olur; ekran okuyucu tabloyu yine tablo olarak okusun.
    t.setAttribute('role', 'table');
    for (const n of t.querySelectorAll('tr, th, td')) n.setAttribute('role', n.tagName === 'TR' ? 'row' : n.tagName === 'TD' ? 'cell' : n.scope === 'row' ? 'rowheader' : 'columnheader');
    cikti.replaceChildren(t, el('p', 'Muafiyet şartları sağlanmışsa geçerlidir. Oranlar Diğer Ülkeler sütunundan; menşe indirimi yok. Ara toplam ve fark yalnız tablodaki vergiler içindir.' + (r.varsayim.length ? ' ' + r.varsayim.join(' ve ') + ' oranı elle yazıldı; sonuç varsayımdır.' : ''), 'ptr-not'), el('p', 'Hesapta olmayanlar', 'ptr-haric'), haric);
  };
  kiymet.addEventListener('input', ciz);
  return kap;
}

function doldur(kap, x, gtip, tarih, { SARTLAR, KAYNAKLAR, petrolSatirlari, petrolFarki }) {
  const satirlar = petrolSatirlari(x.onek, tarih);
  kap.append(el('p', 'Muafiyet koda değil, MAPEG’in o eşya için verdiği izne ve şartlara bağlıdır.', 'ptr-not'), farkTablosu(petrolFarki(satirlar)), tutarHesabi(gtip, tarih, satirlar));
  const ul = el('ul', '', 'ptr-liste');
  for (const s of satirlar) {
    const li = el('li'), bas = el('div', '', 'ptr-bas'); li.dataset.vergi = s.id;
    bas.append(el('strong', s.ad), ...(s.arama === s.uretim ? [sonuc('Arama ve üretim', s.arama)] : [sonuc('Arama', s.arama), sonuc('Üretim', s.uretim)]));
    li.append(bas);
    if (s.metin) li.append(el('p', s.metin));
    for (const [kim, ne] of s.gorusler ?? []) { const p = el('p'); p.append(el('b', kim + ': '), ne); li.append(p); }
    if (s.dayanak.length) li.append(dayanakYaz(s.dayanak, KAYNAKLAR));
    ul.append(li);
  }
  const sart = el('details', '', 'kul-kat'), dl = el('ul', '', 'ptr-sart'); sart.append(el('summary', 'Şartlar ve belge'));
  for (const [ad, ne, d] of SARTLAR) { const li = el('li'); li.append(el('b', ad + ': '), ne, dayanakYaz(d, KAYNAKLAR)); dl.append(li); }
  sart.append(dl);
  const neden = el('details', '', 'kul-kat'); neden.append(el('summary', 'Neden bu kodda görünüyor?'),
    el('p', x.neden + ' Resmî bir GTİP listesi yok. Bu kod tek başına muafiyet sağlamaz; burada görünmeyen eşya da izin alabilir.'));
  kap.append(ul, el('p', 'Danıştay kararları yalnız kendi davasını bağlar. “Doğrulanmadı” yazan yükümlülüğü muaf sayma.', 'ptr-not'), sart, neden,
    el('p', 'Son kontrol: 26.12.2026', 'muted'));
}

export function petrolPanel(gtip, tarih, { acik = false } = {}) {
  const x = petrolBul(gtip, tarih); if (!x) return null;
  const d = el('details', '', 'kul-panel ptr-panel'), ozet = el('summary');
  const yazi = el('span', 'Petrol araması veya üretimi için mi? '); yazi.append(el('small', 'PETR kodları')); ozet.append(yazi); d.append(ozet);
  const ac = async () => {
    if (!d.open || d.dataset.dolu) return; d.dataset.dolu = '1';
    const k = el('div', '', 'kul-ic'); d.append(k);
    try { doldur(k, x, gtip, tarih, await import('../data/petrol-muafiyeti.js')); }
    catch { k.append(el('p', 'Bilgi yüklenemedi. Bağlantını kontrol edip satırı yeniden aç.')); d.addEventListener('toggle', () => { if (!d.open) { k.remove(); delete d.dataset.dolu; } }, { once: true }); }
  };
  d.addEventListener('toggle', ac);
  const getir = acilacak && String(gtip).replace(/\D/g, '').startsWith(acilacak); acilacak = '';
  if (acik || getir) { d.open = true; ac(); }
  if (getir) requestAnimationFrame(() => { d.scrollIntoView({ block: 'center' }); ozet.focus({ preventScroll: true }); });
  return d;
}
