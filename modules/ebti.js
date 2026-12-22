// European Commission public archive, indexed by the six internationally shared HS digits.
const BASE = 'https://ec.europa.eu/taxation_customs/dds2/ebti/';
const DATA = new URL('../data/ebti/', import.meta.url);
export const EBTI_PORTAL = BASE + 'ebti_consultation.jsp?Lang=en';
export const CROSS_PORTAL = 'https://rulings.cbp.gov/home';
export const ebtiHs = code => { const g = String(code ?? '').replace(/[.\s]/g, ''); return /^(?:\d{6}|\d{8}|\d{10}|\d{12})$/.test(g) ? g.slice(0, 6) : ''; };
const files = new Map();
function load(name) {
  if (!files.has(name)) files.set(name, fetch(new URL(name + '?v=20261221', DATA)).then(r => {
    if (!r.ok) throw new Error('EBTI arşivi yüklenemedi');
    return r.json();
  }).catch(e => { files.delete(name); throw e; }));
  return files.get(name);
}

export async function ebtiYukle() {
  const data = await load('index.json');
  if (!data || typeof data.hs6 !== 'object' || !data.hs6 || !/^\d{4}-\d{2}-\d{2}$/.test(data.meta?.tarih)) throw new Error('EBTI arşivi geçersiz');
  return data;
}

export function ebtiEsle(index, gtip) {
  const hs = ebtiHs(gtip);
  if (!index?.hs6 || !hs) return null;
  return { hs, adet: Object.hasOwn(index.hs6, hs) ? index.hs6[hs] : 0 };
}

/** Bir HS6'nın arşivdeki kararları, yenisi önce: [{ no, ulke, kod, tarih, tanim, dil }]. */
export async function ebtiKayitlari(gtip) {
  const hs = ebtiHs(gtip);
  if (!hs || !ebtiEsle(await ebtiYukle(), hs)?.adet) return [];
  const rows = await load('kart-' + String(Math.floor(Number(hs.slice(0, 2)) / 5) * 5).padStart(2, '0') + '.json');
  return (rows[hs] ?? []).map(([no, ulke, kod, tarih, , dil, tanim]) => ({ no, ulke, kod, tarih, tanim, dil })).sort((a, b) => b.tarih.localeCompare(a.tarih));
}

export function ebtiKarar(ref) {
  return BASE + 'ebti_details.jsp?showHeader=false&Lang=en&reference=' + encodeURIComponent(ref);
}

export function ebtiFoto(path) {
  if (!/^[A-Z]{2}\/[A-Za-z0-9_.-]+\.(?:jpeg|jpg|png)$/i.test(String(path))) return null;
  return BASE + 'imagesLocation/' + path;
}

const el = (tag, text = '', cls = '') => {
  const node = document.createElement(tag);
  if (text) node.textContent = text;
  if (cls) node.className = cls;
  return node;
};
const url = (label, href) => Object.assign(el('a', label), { href, target: '_blank', rel: 'noopener noreferrer' });
const day = iso => iso.split('-').reverse().join('.');

function card(fields, photoMap) {
  const [ref, country, code, start, end, language, desc, reason] = fields;
  const article = el('article', '', 'btb-dis-kaynak btb-dis-ab ebti-karar');
  article.append(el('h5', ref + ' · ' + country), el('p', 'AB kodu: ' + code + ' · ' + day(start) + '–' + day(end), 'muted'));
  for (const [label, value] of [['Eşyanın açıklaması', desc], ['Sınıflandırma gerekçesi', reason]]) {
    const block = el('p');
    const copy = el('span', value || 'Kaynakta metin yok.');
    if (/^[a-z]{2}$/i.test(language)) copy.lang = language;
    block.append(el('b', label + ' (kısa alıntı): '), copy);
    article.append(block);
  }
  const photos = (Object.hasOwn(photoMap, ref) ? photoMap[ref] : []).map(ebtiFoto).filter(Boolean);
  if (photos.length) {
    const gallery = el('div', '', 'ebti-fotolar');
    for (const photo of photos) {
      const image = Object.assign(el('img'), { src: photo, alt: 'AB EBTI resmî eşya görseli', loading: 'lazy', referrerPolicy: 'no-referrer' });
      const a = url('', ebtiKarar(ref)); a.setAttribute('aria-label', 'Fotoğrafın resmî kararını aç'); a.append(image);
      image.addEventListener('error', () => a.replaceChildren('Fotoğraf yüklenemedi, resmî kararda aç.'));
      gallery.append(a);
    }
    article.append(gallery);
  }
  article.append(url('Resmî kararın tam metnini ve varsa diğer görselleri aç ↗', ebtiKarar(ref)));
  return article;
}

/** Opens on demand so details and photos aren't downloaded for hidden cards. */
export function ebtiPanel(gtip, index = null) {
  const hs = ebtiHs(gtip);
  const details = el('details', '', 'ebti-emsaller');
  const heading = el('summary', 'AB EBTI emsalleri');
  const body = el('div', '', 'ebti-icerik');
  details.append(heading, body);
  if (!hs) { body.append(el('p', 'Kararları görmek için GTİP seç.'), url('AB EBTI resmî araması ↗', EBTI_PORTAL)); return details; }
  const known = ebtiEsle(index, hs);
  if (known?.adet) heading.append(' · ' + known.adet.toLocaleString('tr-TR') + ' karar');
  let loaded = false;
  details.addEventListener('toggle', async () => {
    if (!details.open || loaded) return;
    loaded = true;
    body.replaceChildren(el('p', 'AB karar arşivi yükleniyor…', 'muted'));
    try {
      const archive = index ?? await ebtiYukle();
      const { adet } = ebtiEsle(archive, hs);
      const stamp = day(archive.meta.tarih);
      heading.textContent = 'AB EBTI emsalleri' + (adet ? ' · ' + adet.toLocaleString('tr-TR') + ' karar' : '');
      body.replaceChildren(el('p', 'HS6 ' + hs + ' · ' + stamp + ' tarihli AB arşivi. Ortak alt pozisyon eşleşmesi; aynı eşya anlamına gelmez ve Türkiye’de bağlayıcı değildir.', 'muted'));
      if (adet) {
        const file = String(Math.floor(Number(hs.slice(0, 2)) / 5) * 5).padStart(2, '0');
        const [rows, photos] = await Promise.all([load('kart-' + file + '.json'), load('fotograf.json').catch(() => ({}))]);
        if (!Array.isArray(rows[hs]) || !rows[hs].length) throw new Error('Kart bulunamadı');
        for (const record of rows[hs]) body.append(card(record, photos));
      } else {
        body.append(el('p', 'Bu arşivde HS6 bazında eşleşme yok.'));
      }
    } catch {
      loaded = false;
      body.replaceChildren(el('p', 'AB karar arşivi yüklenemedi. Resmî aramayı kullanabilirsin.', 'muted'));
    }
    body.append(url('Tüm AB kararlarını resmî aramada incele ↗', EBTI_PORTAL));
  });
  return details;
}
