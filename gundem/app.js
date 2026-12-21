import { gundemKartlari } from './model.js';

const el = (tag, value, cls) => {
  const n = document.createElement(tag);
  if (value) n.textContent = value;
  if (cls) n.className = cls;
  return n;
};
const tr = d => d.split('-').reverse().join('.');
const today = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Istanbul' }).format(new Date());
const time = d => Object.assign(el('time', tr(d)), { dateTime: d });
const link = (text, href) => Object.assign(el('a', text), {href});
function card(d) {
  const a = el('article', '', 'gundem-card');
  const pub = el('p', 'RG ' + d.sayi + ' · ' + d.kunye + ' · ', 'gundem-meta');
  pub.append(time(d.tarih));
  const valid = el('p', 'Yürürlük: ', 'gundem-effective');
  valid.append(time(d.yururluk));
  const list = el('dl');
  for (const [label, value] of [
    ['Ne değişti?', d.ozet],
    ['Kimi etkiliyor?', d.kapsam],
    ['Muayenede kontrol', d.kontrol],
  ]) list.append(el('dt', label), el('dd', value));
  const links = el('div', '', 'gundem-links');
  const official = Object.assign(link('Resmî Gazete', d.url), {target:'_blank', rel:'noopener noreferrer'});
  links.append(official, link('Mevzuat kaydı', d.mevzuat));
  if (d.tarife) links.append(link('GTİP ' + d.tarifeGtip + ' · yürürlük tarihinde incele', d.tarife));
  a.append(pub, el('h4', d.baslik), valid, list, links);
  return a;
}
const { yururlukte, gelecek } = gundemKartlari(today);
for (const [id, items] of [['gundem-current', yururlukte], ['gundem-future', gelecek]]) {
  if (!items.length) continue;
  const section = document.getElementById(id);
  section.querySelector('.gundem-grid').replaceChildren(...items.map(card));
  section.hidden = false;
}
if (yururlukte.length || gelecek.length) {
  document.getElementById('gundem').hidden = false;
  document.getElementById('gundem-jump').hidden = false;
}
