// Vergi Masası › Gecikme faizi ve zammı. Hesap modules/gecikme.js içindedir; bu dosya yalnız formu okur ve sonucu yazar.
import { gecikmeHesapla } from '../modules/gecikme.js';
import { GECIKME_KAYNAK, GECIKME_KONTROL, GECIKME_ORANLARI } from '../data/gecikme-zammi.js';
import { ondalik } from '../modules/kiymet.js';
import { asTl } from '../kemt/model.js?v=kdv-matrah-onayi';

const form = document.getElementById('gecikme-form'), f = form.elements, sonuc = document.getElementById('gecikme-sonuc');
const el = (tag, text = '', cls = '') => { const n = document.createElement(tag); if (text) n.textContent = text; if (cls) n.className = cls; return n; };
const link = ({ ad, yol }) => { const a = el('a', ad); a.href = yol; if (/^https:/.test(yol)) Object.assign(a, { target: '_blank', rel: 'noopener noreferrer' }); return a; };
const bugun = () => new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Istanbul' }).format(new Date());
const tr = s => s.split('-').reverse().join('.'), yuzde = o => '%' + o.replace('.', ','), tl = n => asTl(n) + ' TL';

function satir(ad, tutar, cls = '') {
  const d = el('div', '', 'gecikme-satir ' + cls); d.append(el('span', ad), el('strong', tl(tutar))); return d;
}
function dokum(satirlar) {
  const ul = el('ul', '', 'gecikme-dokum');
  for (const s of satirlar) {
    const li = el('li'), sure = s.tur === 'ay' ? s.ay + ' ay' : s.gun + ' gün';
    li.append(el('span', tr(s.bas) + ' – ' + tr(s.son) + ' · ' + sure + ' · aylık ' + yuzde(s.oran.oran)), el('span', tl(s.tutar))); ul.append(li);
  }
  return ul;
}
function ciz() {
  const g = Object.fromEntries(['baslangic', 'kesinlesme', 'vade', 'odeme'].map(k => [k, f[k].value]));
  const s = gecikmeHesapla({ ...g, tutar: ondalik(f.tutar.value), erken: f.erken.checked });
  if (!s.tamam) {
    const basla = !f.tutar.value.trim() && !g.baslangic && !g.vade;
    sonuc.replaceChildren(el('p', basla ? 'Vergi tutarını ve tarihleri yaz; sonuç burada çıkar.' : 'Eksik: ' + s.eksik.join(' · '), basla ? 'muted' : 'gecikme-eksik')); return;
  }
  const parca = [satir('Vergi', s.vergi)];
  if (s.faiz) parca.push(satir('Gecikme faizi (' + s.faiz.gun + ' gün)', s.faiz.toplam), dokum(s.faiz.satirlar));
  if (s.zam) {
    const sure = [s.zam.ay && s.zam.ay + ' ay', s.zam.gun && s.zam.gun + ' gün'].filter(Boolean).join(' ') || 'vadesinde ödendi';
    parca.push(satir('Gecikme zammı (' + sure + ')', s.zam.toplam), dokum(s.zam.satirlar));
  }
  parca.push(satir(s.onHesap ? 'Ön hesap toplamı (kesin değil)' : s.faiz ? 'Ödenecek toplam' : 'Vergi ve gecikme zammı', s.toplam, 'gecikme-toplam'));
  if (s.notlar.length) { const ul = el('ul', '', 'notlar'); for (const n of s.notlar) ul.append(el('li', n)); parca.push(ul); }
  sonuc.replaceChildren(...parca);
}

if (!f.odeme.value) f.odeme.value = bugun();
form.addEventListener('input', ciz);
form.addEventListener('submit', e => e.preventDefault());
form.addEventListener('reset', () => setTimeout(() => { f.odeme.value = bugun(); ciz(); }));

document.getElementById('gecikme-oranlar').append(...[...GECIKME_ORANLARI].reverse().map(o => {
  const li = el('li'), a = link({ ad: o.karar, yol: o.url }); li.append(el('strong', yuzde(o.oran)), ' · ' + tr(o.bas) + ' gününden itibaren · ', a, ' (RG ' + tr(o.rg) + ', ' + o.sayi + ')'); return li;
}));
document.getElementById('gecikme-dayanak').append('Dayanak: ', ...Object.values(GECIKME_KAYNAK).flatMap((k, i) => i ? [', ', link(k)] : [link(k)]), '. Oranların kontrol günü: ' + tr(GECIKME_KONTROL) + '.');
ciz();
