// Rehberin ortak arayüz parçaları: öğe kurucular ve tıklanınca resmî madde metnini açan atıflar.
import { BELGELER, atifParcala, refAdi } from '../modules/muayene-atif.js';
import { atifAcici, kitaplikKaydet } from '../modules/madde-metni.js';

kitaplikKaydet(BELGELER);
atifAcici({ bilgi: ref => ({ baslik: refAdi(ref), url: BELGELER[ref.split(':')[0]]?.url }) });

export const $ = id => document.getElementById(id);
export const element = (tag, text = '', attrs = {}) => {
  const n = document.createElement(tag);
  n.textContent = text == null ? '' : String(text);
  for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, v);
  return n;
};
export const add = (parent, ...children) => { parent.append(...children.filter(n => n != null)); return parent; };

/** Metindeki “GK m.168/1” gibi atıfları, maddenin resmî metnini açan düğmeye çevirir. */
export const zengin = (tag, metin, attrs = {}) => {
  const n = element(tag, '', attrs);
  for (const x of atifParcala(metin)) {
    if (x.ref) {
      const dugme = element('button', x.metin, { type: 'button', class: 'ref ref-metin', 'data-ref': x.ref, 'aria-expanded': 'false', title: 'Maddenin resmî metnini aç' });
      const once = n.lastChild;
      // Açılan ayraç satır sonunda yalnız kalmasın.
      if (once?.nodeType === 3 && once.data.endsWith('(')) { once.data = once.data.slice(0, -1); n.append(add(element('span', '(', { class: 'ref-ayrac' }), dugme)); }
      else n.append(dugme);
    }
    else if (x.genelge) n.append(element('a', x.metin, { href: '../mevzuat/#belge=' + encodeURIComponent(x.genelge), target: '_blank', rel: 'noopener' }));
    else n.append(x.metin);
  }
  return n;
};
export const p = (s, cls) => zengin('p', s, cls ? { class: cls } : {});
export const h = (s, level = 3) => element('h' + level, s);
export const panel = (...c) => add(element('article', '', { class: 'panel' }), ...c);
export const kutu = (cls, ...c) => add(element('div', '', { class: cls }), ...c);
export const list = (items, ordered = false, cls = '') => add(element(ordered ? 'ol' : 'ul', '', cls ? { class: cls } : {}), ...items.map(s => zengin('li', s)));
export const button = (s, cls = '') => element('button', s, cls ? { type: 'button', class: cls } : { type: 'button' });
export const a = (s, url) => element('a', s, { href: url });
export const select = (values, name) => {
  const n = element('select', '', name ? { name } : {});
  for (const [value, label] of values) n.append(element('option', label, { value }));
  return n;
};
export const field = (label, control) => add(element('label', '', { class: 'field' }), element('span', label), control);
export const input = (name, opts = {}) => element('input', '', { name, type: 'text', maxlength: '100', ...opts });
export const details = (title, ...children) => add(element('details'), element('summary', title), ...children);
export const trTarih = iso => /^\d{4}-\d{2}-\d{2}$/.test(iso ?? '') ? iso.split('-').reverse().join('.') : iso;
