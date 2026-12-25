import { VERGI_DAYANAKLARI } from '../data/vergi-dayanaklari.js';

// Özelgeler, seçili tarihten sonra düzenlenmişse geçmiş işleme dayanak gibi gösterilmez.
export function vergiDayanaklari(gtip, tarih) {
  const d = String(gtip ?? '').trim().replace(/[.\s]/g, '');
  if (!/^\d{12}$/.test(d) || !/^\d{4}-\d{2}-\d{2}$/.test(tarih ?? '')) return [];
  return VERGI_DAYANAKLARI.flatMap(x => {
    const eslesen = x.kodlar.filter(k => d.startsWith(k)).sort((a, b) => b.length - a.length)[0];
    return eslesen && x.tarih <= tarih ? [{ ...x, eslesen }] : [];
  }).sort((a, b) => b.eslesen.length - a.eslesen.length || b.tarih.localeCompare(a.tarih));
}

const el = (tag, text, cls) => {
  const n = document.createElement(tag);
  if (text) n.textContent = text;
  if (cls) n.className = cls;
  return n;
};
const link = (label, url) => Object.assign(el('a', label), { href: url, target: '_blank', rel: 'noopener noreferrer' });
const yaziKod = d => d.length === 12 ? d.replace(/^(\d{4})(\d\d)(\d\d)(\d\d)(\d\d)$/, '$1.$2.$3.$4.$5') : d.slice(0, 4) + (d.length === 6 ? '.' + d.slice(4) : '');

export function vergiDayanagiPanel(kayitlar) {
  if (!kayitlar.length) return null;
  const panel = el('div', '', 'vergi-dayanak-panel');
  panel.append(el('h3', 'Vergi dayanakları'), el('p', 'Özelge yalnız ilgili başvurunun koşullarına ilişkin idari görüştür. Kod eşleşmesi sonucu tek başına belirlemez. Bu notlar oranı, istisnayı veya hesabı değiştirmez.', 'muted'));
  const liste = el('ul', '', 'vergi-dayanak-liste');
  for (const x of kayitlar) {
    const s = el('li');
    s.append(el('strong', x.vergi + ' · ' + x.baslik));
    s.append(el('p', x.tur + ' · ' + x.no + ' · Belge tarihi: ' + x.tarih.split('-').reverse().join('.') + ' · ' +
      (x.eslesen.length === 12 ? 'Belgedeki GTİP ' : 'Pozisyon bağlantısı ') + yaziKod(x.eslesen), 'muted'));
    s.append(el('p', x.sonuc), el('p', 'Kapsam: ' + x.kosul));
    const kaynak = el('p');
    kaynak.append(link('Resmî kaynağı aç', x.url));
    if (x.ilgili) kaynak.append(' · ', link(x.ilgili.ad, x.ilgili.url));
    s.append(kaynak); liste.append(s);
  }
  panel.append(liste);
  return panel;
}
