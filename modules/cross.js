// Küçük, resmî kaynağa karşı kontrol edilmiş karar seçkisi; tam CROSS dökümü değildir.
import { ebtiHs, CROSS_PORTAL } from './ebti.js';

const URL_VERI = new URL('../data/cross/kararlar.json?v=20261221', import.meta.url);
const kararNo = /^(?:[HN]\d{6}|\d{6})$/;
const kod = /^\d{4}\.\d{2}\.\d{2}(?:\d{2})?$/;
const tarih = /^\d{4}-\d{2}-\d{2}$/;

export function crossKaynak(url, no) {
  if (!kararNo.test(no)) return false;
  if (typeof url !== 'string') return false;
  if (/^https:\/\/www\.cbp\.gov\/sites\/default\/files\/(?:documents|\d{4}-\d{2})\/[\w.-]+\.pdf#page=[1-9]\d*$/i.test(url)) return true;
  if (url.toUpperCase() === ('https://rulings.cbp.gov/ruling/' + no).toUpperCase() && url.startsWith('https://rulings.cbp.gov/ruling/')) return true;
  return /^https:\/\/rulings\.cbp\.gov\/api\/getdoc\/(?:ny|hq)\/\d{4}\/[HN]?\d{6}\.pdf(?:#page=[1-9]\d*)?$/.test(url) &&
    url.split('/').pop().split('.')[0] === no;
}

export function crossDizin(data) {
  if (!tarih.test(data?.tarih) || !Array.isArray(data.kararlar) || !data.kararlar.length) throw new Error('CROSS arşivi geçersiz');
  const hs6 = new Map(), kimlik = new Set();
  for (const r of data.kararlar) {
    if (!r || !kod.test(r.htsus) || !tarih.test(r.tarih) || r.tarih > data.tarih ||
      ![r.tanim, r.gerekce].every(x => typeof x === 'string' && x.trim()) || !crossKaynak(r.kaynak, r.no)) throw new Error('CROSS kararı geçersiz');
    const id = r.no + '/' + r.htsus, hs = ebtiHs(r.htsus);
    if (kimlik.has(id)) throw new Error('CROSS kararı tekrarlı');
    kimlik.add(id);
    if (!hs6.has(hs)) hs6.set(hs, []);
    hs6.get(hs).push(r);
  }
  for (const kararlar of hs6.values()) kararlar.sort((a, b) => b.tarih.localeCompare(a.tarih));
  return { hs6, tarih: data.tarih, adet: kimlik.size };
}

let bekleyen;
export function crossYukle() {
  return bekleyen ??= fetch(URL_VERI).then(r => {
    if (!r.ok) throw new Error('CROSS seçkisi yüklenemedi');
    return r.json();
  }).then(crossDizin).catch(e => { bekleyen = null; throw e; });
}

export function crossEsle(index, gtip) {
  return index?.hs6.get(ebtiHs(gtip)) ?? [];
}

const el = (tag, text = '', cls = '') => {
  const node = document.createElement(tag);
  node.textContent = text;
  if (cls) node.className = cls;
  return node;
};
const link = (text, href) => Object.assign(el('a', text), { href, target: '_blank', rel: 'noopener noreferrer' });

export function crossPanel(gtip, index = null) {
  const hs = ebtiHs(gtip);
  const details = el('details', '', 'ebti-emsaller cross-emsaller');
  const heading = el('summary', 'ABD CROSS emsalleri');
  const body = el('div', '', 'ebti-icerik');
  const portal = link('CBP CROSS resmî araması ↗', CROSS_PORTAL);
  details.append(heading, body);
  if (!hs) { body.append(el('p', 'Kararları görmek için GTİP seç.'), portal); return details; }
  const known = crossEsle(index, hs);
  if (known.length) heading.append(' · ' + known.length + ' karar');
  let loaded = false;
  details.addEventListener('toggle', async () => {
    if (!details.open || loaded) return;
    loaded = true;
    body.replaceChildren(el('p', 'ABD kararları yükleniyor…', 'muted'));
    try {
      const archive = index ?? await crossYukle(), rows = crossEsle(archive, hs);
      heading.textContent = 'ABD CROSS emsalleri' + (rows.length ? ' · ' + rows.length + ' karar' : '');
      body.replaceChildren(el('p', 'HS6 ' + hs + ' · CBP’nin doğrulanmış karar seçkisi, tam CROSS arşivi değil. Ortak HS6 aynı eşya veya aynı ulusal kod anlamına gelmez. Kararlar Türkiye’de bağlayıcı değildir. Karar tarihinden sonraki değişiklikleri kaynaktan kontrol edin.', 'muted'));
      if (!rows.length) body.append(el('p', 'Bu HS6 için seçkide kayıt yok. Tam arşivi resmî CROSS sayfasında arayabilirsin.'));
      for (const r of rows) {
        const article = el('article', '', 'btb-dis-kaynak btb-dis-abd ebti-karar');
        article.append(
          el('h5', r.no),
          el('p', 'ABD HTSUS: ' + r.htsus + ' · Karar: ' + r.tarih.split('-').reverse().join('.'), 'muted'),
          el('p', 'Eşyanın açıklaması: ' + r.tanim),
          el('p', 'Sınıflandırma gerekçesi: ' + r.gerekce),
          el('p', 'Doğrulanmış kamuya açık eşya fotoğrafı yok.', 'muted'),
          link('Resmî kararın tam metnini aç ↗', r.kaynak),
        );
        body.append(article);
      }
    } catch {
      loaded = false;
      body.replaceChildren(el('p', 'ABD karar seçkisi yüklenemedi.', 'muted'));
    }
    body.append(portal);
  });
  return details;
}
