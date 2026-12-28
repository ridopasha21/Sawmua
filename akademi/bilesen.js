// Akademi ekranlarının ortak parçaları: öğe kurucu, madde metni, görsel şemalar ve soru kutusu.
import { BELGELER, dayanakAdi, duzMetin, ETIKET, HARF, resmiAdres, resmiBagMi, SEBEP, TURLER, ZORLUK } from '../modules/akademi.js';

export const el = (tag, metin = '', sinif = '') => Object.assign(document.createElement(tag), { textContent: metin, className: sinif });
export const kutu = (tag, sinif, ...cocuk) => { const e = el(tag, '', sinif); e.append(...cocuk.filter(x => x !== null && x !== undefined && x !== false)); return e; };
export const dugme = (metin, is, sinif = '') => { const b = el('button', metin, sinif); b.type = 'button'; b.onclick = is; return b; };
export const bag = (metin, href, sinif = '') => Object.assign(el('a', metin, sinif), { href });
export const disBag = (metin, href) => Object.assign(bag(metin, href), { target: '_blank', rel: 'noopener' });
export const liste = (ogeler, tag = 'ul', sinif = '') => kutu(tag, sinif, ...ogeler.map(x => x instanceof Node ? kutu('li', '', x) : el('li', x)));
export const tarihTr = g => g ? g.split('-').reverse().join('.') : '';
export const getir = (yol, secenek) => fetch(new URL('../data/' + yol, import.meta.url), secenek).then(r => { if (!r.ok) throw new Error(yol); return r.json(); });

const metinler = new Map();
const metinAl = belge => { if (!metinler.has(belge)) metinler.set(belge, getir(BELGELER[belge].metin).then(x => x.maddeler ?? x).catch(e => { metinler.delete(belge); throw e; })); return metinler.get(belge); };
/** Maddenin güncel metnini sayfadan ayrılmadan açar; metin gelmezse resmî bağlantı kalır. */
export function maddeKutusu(belge, madde, alinti = '') {
  const d = kutu('details', 'ak-madde', el('summary', BELGELER[belge].kisa + ' m.' + madde + ' metnini oku')), ic = el('div'); d.append(ic); let acildi = false;
  d.addEventListener('toggle', async () => {
    if (!d.open || acildi) return; acildi = true; ic.replaceChildren(el('p', 'Yükleniyor…', 'muted'));
    try {
      const p = (await metinAl(belge)).filter(x => x.n === madde); if (!p.length) throw new Error();
      ic.replaceChildren(...p[0].b ? [el('strong', p[0].b)] : [], ...p.flatMap(x => x.t.split('\n')).filter(x => x.trim()).map(x => { const e = el('p', x); if (alinti && duzMetin(x).includes(duzMetin(alinti))) e.className = 'ak-isaretli'; return e; }));
    } catch { acildi = false; ic.replaceChildren(el('p', 'Madde metni şu an açılamadı. Resmî kaynaktan okuyabilirsin.', 'warning')); }
    ic.append(kaynakBaglari(belge, madde));
  });
  return d;
}
export function kaynakBaglari(belge, madde) {
  const adres = resmiAdres(belge, madde);
  const p = kutu('p', 'ak-kaynak', resmiBagMi(adres) ? disBag('Resmî metin', adres) : 'Doğrulama gerekli: Resmî metnin bağlantısı bulunamadı.');
  if (BELGELER[belge].site) p.append(' · ', bag('Mevzuat bölümünde aç', '../mevzuat/#belge=' + encodeURIComponent(belge) + '&m=' + encodeURIComponent(madde)));
  return p;
}
export function tablo(t) {
  const bas = kutu('tr', '', ...t.basliklar.map(x => Object.assign(el('th', x), { scope: 'col' })));
  const govde = kutu('tbody', '', ...t.satirlar.map(r => kutu('tr', '', ...r.map((x, i) => i ? Object.assign(el('td', x)) : Object.assign(el('th', x), { scope: 'row' })))));
  govde.querySelectorAll('tr').forEach(r => [...r.children].forEach((h, i) => { h.dataset.ad = t.basliklar[i]; }));
  return kutu('div', 'ak-tablo', kutu('table', '', el('caption', t.ad), kutu('thead', '', bas), govde));
}

// ---- Görseller. Hepsi klavyeyle ve dokunarak gezilir; hareket yalnız “hareketi azalt” kapalıyken vardır.
const ayrintiListe = a => Array.isArray(a) ? liste(a) : el('p', a ?? '');
function adimli(g, ogeler, sinif) {
  const ol = el('ol', '', sinif), durum = Object.assign(el('p', '', 'ak-adim-ayrinti'), { role: 'status' }); let i = 0, zaman = null;
  const sec = n => { i = (n + ogeler.length) % ogeler.length; [...ol.children].forEach((li, k) => { li.classList.toggle('secili', k === i); li.classList.toggle('gecti', k < i); li.firstChild.setAttribute('aria-pressed', String(k === i)); }); durum.replaceChildren(el('strong', ogeler[i].ad), ' ' + (ogeler[i].ayrinti ?? '')); };
  const dur = () => { clearInterval(zaman); zaman = null; oynat.textContent = '▶ Adım adım oynat'; };
  ogeler.forEach((o, k) => { const b = dugme('', () => { dur(); sec(k); }); b.append(kutu('span', 'ak-no', String(k + 1)), kutu('span', '', el('strong', o.ad), o.sure ? el('small', o.sure) : null)); ol.append(kutu('li', '', b)); });
  const oynat = dugme('▶ Adım adım oynat', () => { if (zaman) return dur(); if (i === ogeler.length - 1) sec(0); oynat.textContent = '❚❚ Durdur'; zaman = setInterval(() => { if (!ol.isConnected) return dur(); if (i >= ogeler.length - 1) return dur(); sec(i + 1); }, 2600); });
  sec(0); return [ol, durum, kutu('div', 'ak-dugmeler', dugme('‹ Önceki', () => { dur(); sec(i - 1); }), oynat, dugme('Sonraki ›', () => { dur(); sec(i + 1); }))];
}
export function gorselCiz(g) {
  const kap = kutu('figure', 'ak-gorsel ak-' + g.tip, el('figcaption', g.ad));
  if (g.tip === 'piramit') {
    const n = g.katlar.length;
    kap.append(kutu('div', 'ak-katlar', ...g.katlar.map((k, i) => { const d = kutu('details', 'ak-kat', kutu('summary', '', el('strong', k.ad), k.alt ? el('small', k.alt) : null), ayrintiListe(k.ayrinti)); d.name = 'kat-' + g.ad; d.style.setProperty('--en', 46 + 54 * (i + 1) / n + '%'); d.style.setProperty('--sira', i); d.style.setProperty('--ton', Math.round(100 - 70 * i / Math.max(1, n - 1)) + '%'); return d; })), el('p', 'Ayrıntıyı görmek için bir basamak seç.', 'muted'));
  } else if (g.tip === 'akis') kap.append(...adimli(g, g.adimlar, 'ak-akis-yol'));
  else if (g.tip === 'cizelge') kap.append(...adimli(g, g.olaylar, 'ak-zaman-yol'));
  else if (g.tip === 'harita') kap.append(kutu('div', 'ak-gruplar', ...g.gruplar.map(x => kutu('section', '', el('h4', x.ad), ...x.ogeler.map(o => typeof o === 'string' || !o.ayrinti?.length
      ? el('p', typeof o === 'string' ? o : o.ad, 'ak-harita-metin')
      : kutu('details', '', el('summary', o.ad), ayrintiListe(o.ayrinti)))))));
  else if (g.tip === 'agac') {
    const ic = el('div', '', 'ak-agac-ic'); ic.setAttribute('aria-live', 'polite');
    const git = (k, yol, odak = false) => {
      const d = g.dugumler[k], iz = yol.length ? kutu('ol', 'ak-iz', ...yol.map(y => el('li', y.soru + ' → ' + y.cevap))) : null, geri = yol.length ? dugme('↺ Baştan', () => git(g.bas, [], true)) : null;
      if (d.soru) ic.replaceChildren(...[iz, el('p', d.soru, 'ak-agac-soru'), kutu('div', 'ak-dugmeler', ...d.secenek.map(([m, h]) => dugme(m, () => git(h, [...yol, { soru: d.soru, cevap: m }], true)))), geri].filter(Boolean));
      else ic.replaceChildren(...[iz, kutu('p', 'ak-agac-sonuc', el('strong', d.sonuc), d.m ? el('small', 'Dayanak: ' + (/^\d/.test(d.m) ? 'm.' : '') + d.m) : null), geri].filter(Boolean));
    if (odak) { const hedef = ic.querySelector('.ak-agac-soru, .ak-agac-sonuc'); hedef.tabIndex = -1; hedef.focus(); }
    };
    git(g.bas, []); kap.append(ic);
  }
  return kap;
}

// ---- Soru
export const etiketCipi = s => { const c = el('span', ETIKET[s.etiket], 'ak-etiket ak-etiket-' + s.etiket); return c; };
export function soruBasi(s, no = '') {
  return [kutu('p', 'ak-cipler', etiketCipi(s), el('span', TURLER[s.tur]), el('span', ZORLUK[s.zorluk])), kutu('h2', 'ak-kok', no ? el('span', no + ' ', 'ak-soru-no') : null, s.onculler ? '' : s.kok),
    ...s.onculler ? [kutu('ol', 'ak-onculler', ...s.onculler.map(x => el('li', x.replace(/^[IVX]+[.)]\s*/, '')))), el('p', s.kok, 'ak-kok-alt')] : []];
}
/** Şıklar. `sec` verilirse tıklanır; `sonuc` ise cevap sonrası renkleri ve işaretleri gösterir. */
export function siklar(s, { secili = null, sec = null, sonuc = false } = {}) {
  const ol = el('ol', '', 'ak-siklar');
  s.secenekler.forEach((x, i) => {
    const b = sec ? dugme('', () => sec(i)) : el('div'), isaret = sonuc ? (i === s.dogru ? '✓ Doğru cevap' : i === secili ? '✗ Senin cevabın' : '') : '';
    b.className = 'ak-sik' + (sonuc && i === s.dogru ? ' dogru' : sonuc && i === secili ? ' yanlis' : !sonuc && i === secili ? ' secili' : '');
    if (sec) b.setAttribute('aria-pressed', String(i === secili));
    b.append(el('span', HARF[i], 'ak-harf'), kutu('span', '', el('span', x), isaret ? el('small', isaret) : null)); ol.append(kutu('li', '', b));
  });
  return ol;
}
export function cozum(s, { secili = null, kayit = null, benzerAc = null, bildir = null } = {}) {
  const dogru = secili === s.dogru, k = el('section', '', 'ak-cozum');
  if (secili !== null) k.append(el('p', dogru ? 'Doğru.' : `Yanlış. Doğru cevap ${HARF[s.dogru]}.`, 'ak-sonuc ' + (dogru ? 'dogru' : 'yanlis')));
  if (secili !== null && !dogru && kayit?.h) k.append(el('p', 'Olası sebep: ' + SEBEP[kayit.h.z] + '. Bu bir tahmindir.', 'muted'));
  k.append(el('h3', `${HARF[s.dogru]} neden doğru?`), el('p', s.neden), el('h3', 'Diğer şıklar neden yanlış?'),
    kutu('ul', 'ak-yanlislar', ...s.yanlis.map((y, i) => i === s.dogru ? null : kutu('li', i === secili ? 'secilen' : '', el('b', HARF[i]), el('span', y)))),
    el('h3', 'Hukuki dayanak'), kutu('blockquote', '', el('p', '“' + s.dayanak.alinti + '”'), el('footer', dayanakAdi(s.dayanak))), maddeKutusu(s.dayanak.belge, s.dayanak.madde, s.dayanak.alinti),
    kutu('dl', 'ak-ipuclari', kutu('div', '', el('dt', 'Sınav ipucu'), el('dd', s.ipucu)), kutu('div', '', el('dt', 'Aklında kalsın'), el('dd', s.hafiza))),
    kutu('p', 'muted ak-gecerlilik', `Esas alınan mevzuat sürümü: ${tarihTr(s.gecerlilik)}. `, resmiBagMi(s.kaynak) ? disBag('Resmî kaynak', s.kaynak) : 'Doğrulama gerekli: Resmî kaynak bağlantısı bulunamadı.', ` · Soru no: ${s.id}`));
  if (benzerAc || bildir) k.append(kutu('div', 'ak-dugmeler', benzerAc ? dugme('Benzer soru', benzerAc) : null, bildir ? dugme('Hata bildir', () => bildir(k), 'ak-sade') : null));
  return k;
}
export const cubuk = (oran, ad) => { const c = kutu('div', 'ak-cubuk', el('span')); c.firstChild.style.width = Math.round(oran * 100) + '%'; c.setAttribute('role', 'img'); c.setAttribute('aria-label', ad + ': %' + Math.round(oran * 100)); return c; };
