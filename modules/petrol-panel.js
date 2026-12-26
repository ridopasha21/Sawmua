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

function doldur(kap, x, tarih, { SARTLAR, KAYNAKLAR, petrolSatirlari, petrolFarki }) {
  const satirlar = petrolSatirlari(x.onek, tarih);
  kap.append(el('p', 'Muafiyet koda değil, MAPEG’in o eşya için verdiği izne ve şartlara bağlıdır.', 'ptr-not'), farkTablosu(petrolFarki(satirlar)));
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
    try { doldur(k, x, tarih, await import('../data/petrol-muafiyeti.js')); }
    catch { k.append(el('p', 'Bilgi yüklenemedi. Bağlantını kontrol edip satırı yeniden aç.')); d.addEventListener('toggle', () => { if (!d.open) { k.remove(); delete d.dataset.dolu; } }, { once: true }); }
  };
  d.addEventListener('toggle', ac);
  const getir = acilacak && String(gtip).replace(/\D/g, '').startsWith(acilacak); acilacak = '';
  if (acik || getir) { d.open = true; ac(); }
  if (getir) requestAnimationFrame(() => { d.scrollIntoView({ block: 'center' }); ozet.focus({ preventScroll: true }); });
  return d;
}
