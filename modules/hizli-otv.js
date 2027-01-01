// III sayılı liste için bağımsız hızlı ÖTV hesabı. Oranlar ve birimler GTİP kartındaki
// tarih doğrulanmış satırlardan gelir; gümrük kıymeti veya perakende fiyatı tahmin edilmez.
import { decimal, divideBy, fixed, mul } from './decimal.js';
import { exciseAmounts } from './excise.js';
import { maktuTabani, tekSecim, ucuncuListeMetni, YALNIZ_BU_ESYA } from './ucuncu-liste.js';
import { eskiKod, neZaman, ozelListeHesapla, sonucAdi, sorular, tarifeMetni, trSayi } from './otv-ozel-listeler.js';

const pozitif = (v, ad, integer = false) => decimal(v, ad, { positive: true, integer });
export function hizliOtvHesapla(r, { matrah, miktar, litre, derece } = {}) {
  if (!r || !['A', 'B'].includes(r.cetvel) || !['adet','gram','litre','litre-derece','saf-litre'].includes(r.birim))
    throw new Error('Doğrulanmış ÖTV satırı yok.');
  const pct = decimal(r.oran, 'Nispi oran');
  const base = pct[0] ? pozitif(matrah, r.cetvel === 'B' ? 'Toplam perakende satış fiyatı' : 'ÖTV hariç ithalat KDV matrahı') : decimal('0');
  let units;
  if (r.birim === 'adet' || r.birim === 'gram') units = pozitif(miktar, 'Toplam miktar', r.birim === 'adet');
  else {
    units = pozitif(litre, 'Toplam hacim (litre)');
    if (r.birim !== 'litre') {
      const abv = pozitif(derece, 'Alkol derecesi');
      if (abv[0] > 100n * abv[1]) throw new Error('Alkol derecesi %100’ü aşamaz.');
      units = mul(units, abv);
      if (r.birim === 'saf-litre') units = divideBy(units, 100);
    }
  }
  let packages = decimal('0');
  if (r.maktu && decimal(r.maktu, 'Maktu vergi')[0]) {
    const taban = maktuTabani(r);
    if (!taban || r.maktuBirim !== r.birim) throw new Error('Maktu vergi birimi doğrulanamadı.');
    packages = divideBy(units, taban);
  }
  return exciseAmounts({ base, percent: r.oran, units, minimum: r.asgari, packages, specific: r.maktu ?? '0' });
}
const el = (tag, metin = '', cls = '') => {
  const n = document.createElement(tag);
  if (metin) n.textContent = metin;
  if (cls) n.className = cls;
  return n;
};
const tl = a => fixed(a).replace('.', ',') + ' TL';
export function hizliOtvPanel(satirlar, ithalNotu = '') {
  if (!satirlar?.length) return null;
  const panel = el('details', '', 'hizli-otv');
  panel.append(el('summary', 'Hızlı ÖTV hesapla'));
  const body = el('div', '', 'hizli-otv-govde');
  if (ithalNotu) body.append(el('p', ithalNotu, 'hizli-otv-ithal'));
  const sec = el('select');
  let secim;
  if (satirlar.length > 1) {
    sec.append(Object.assign(el('option', 'Eşyanın türünü seçin'), { value: '' }));
    satirlar.forEach((r, i) => sec.append(Object.assign(el('option', r.ad), { value: String(i) })));
    secim = el('label', 'Eşya türü'); secim.append(sec); body.append(secim);
  }
  if (tekSecim(satirlar)) body.append(el('p', satirlar[0].ad + '. ' + YALNIZ_BU_ESYA, 'hizli-otv-ithal'));
  const alan = el('div'); body.append(alan); panel.append(body);
  const ciz = () => {
    alan.replaceChildren();
    const r = satirlar[secim ? (sec.value === '' ? -1 : Number(sec.value)) : 0];
    if (!r) return;
    const form = el('form', '', 'hizli-otv-form');
    const tarif = el('p', ucuncuListeMetni(r), 'hizli-otv-oran');
    const alanlar = el('div', '', 'hizli-otv-alanlar');
    const inputs = {};
    function girdi(key, label, placeholder) {
      const l = el('label', label);
      const inp = el('input'); inp.type = 'text'; inp.inputMode = 'decimal'; inp.placeholder = placeholder; inp.required = true;
      l.append(inp); alanlar.append(l); inputs[key] = inp;
    }
    if (Number(r.oran) > 0) girdi('matrah', r.cetvel === 'B' ? 'Toplam perakende satış fiyatı (TL)' : 'ÖTV hariç ithalat KDV matrahı (TL)', 'Örn. 1000');
    if (r.birim === 'adet' || r.birim === 'gram') girdi('miktar', 'Toplam miktar (' + r.birim + ')', r.birim === 'adet' ? 'Örn. 200' : 'Örn. 50');
    else {
      girdi('litre', 'Toplam hacim (L)', 'Örn. 0,5');
      if (r.birim !== 'litre') girdi('derece', 'Alkol derecesi (%)', 'Örn. 5');
    }
    const sonuc = el('div', '', 'hizli-otv-sonuc'); sonuc.setAttribute('aria-live', 'polite');
    const dug = el('button', 'Hesapla'); dug.type = 'submit';
    form.append(tarif, alanlar, dug, sonuc);
    form.addEventListener('input', () => sonuc.replaceChildren());
    form.addEventListener('submit', e => {
      e.preventDefault(); sonuc.replaceChildren();
      try {
        const hesap = hizliOtvHesapla(r, Object.fromEntries(Object.entries(inputs).map(([k, v]) => [k, v.value])));
        const dl = el('dl', '', 'hizli-otv-tutarlar');
        for (const [ad, val] of [['Nispi ÖTV', hesap.nispi], ['Asgari maktu ÖTV', hesap.asgari], ...(r.maktu ? [['Maktu ÖTV', hesap.maktu]] : []), ['Hesaplanan ÖTV', hesap.total]]) {
          dl.append(el('dt', ad), el('dd', tl(val)));
        }
        sonuc.append(dl, el('p', 'Nispi ile asgari maktudan yüksek olan alınır' + (r.maktu ? '; maktu tutar buna eklenir.' : '.'), 'muted'));
      } catch (err) { sonuc.append(el('p', err.message, 'hizli-otv-hata')); }
    });
    alan.append(form, el('p', 'Yalnız ÖTV hesaplanır. Girilen matrah ve miktarın doğruluğu kullanıcıya aittir.', 'muted'));
    const kaynak = el('a', r.dayanak); kaynak.href = r.kaynak; kaynak.target = '_blank'; kaynak.rel = 'noopener';
    const note = el('p', '', 'muted'); note.append(kaynak, ' · ' + [r.baslangic, r.bitis].map(t => t.split('-').reverse().join('.')).join(' – ')); alan.append(note);
  };
  sec.addEventListener('change', ciz); ciz();
  return panel;
}

/** Akaryakıt, taşıt ve cep telefonu: önceki cevaba göre yeni alan açılan hesap. */
export function ozelListePanel(h) {
  if (!h || h.yok) return null;
  const panel = el('details', '', 'hizli-otv');
  panel.append(el('summary', 'Hızlı ÖTV hesapla'));
  const body = el('div', '', 'hizli-otv-govde'), form = el('form', '', 'hizli-otv-form'), alanlar = el('div', '', 'hizli-otv-alanlar');
  const sonuc = el('div', '', 'hizli-otv-sonuc'); sonuc.setAttribute('aria-live', 'polite');
  const dug = el('button', 'Hesapla'); dug.type = 'submit';
  const cevap = {}, kutular = new Map();
  const gecerli = () => { const k = new Set(sorular(h, cevap).map(s => s.key)); return Object.fromEntries(Object.entries(cevap).filter(([a]) => k.has(a))); };
  // Görünen alanlar yerinde kalır (odak kaybolmasın); yalnız eklenen ve kalkan alanlar değişir.
  const ciz = () => {
    const liste = sorular(h, cevap), anahtar = new Set(liste.map(s => s.key));
    for (const [k, l] of kutular) if (!anahtar.has(k)) { l.remove(); kutular.delete(k); delete cevap[k]; }
    liste.forEach((s, i) => {
      let l = kutular.get(s.key);
      if (!l) {
        l = el('label', s.ad);
        const g = el(s.secenekler ? 'select' : 'input');
        if (s.secenekler) { l.className = 'hizli-otv-genis'; g.append(Object.assign(el('option', 'Seçin'), { value: '' }), ...s.secenekler.map(([v, ad]) => Object.assign(el('option', ad), { value: v }))); }
        else { g.type = 'text'; g.inputMode = 'decimal'; g.placeholder = s.ornek; }
        g.required = true;
        g.addEventListener('input', () => { cevap[s.key] = g.value; if (s.secenekler) ciz(); });
        l.append(g); kutular.set(s.key, l);
      }
      if (alanlar.children[i] !== l) alanlar.insertBefore(l, alanlar.children[i] ?? null);
    });
  };
  ciz();
  const sifir = h.tur === 'akaryakit' && h.satirlar.every(r => r.tutar === '0');
  form.append(el('p', tarifeMetni(h) + (eskiKod(h) ? ' · kod eşleşmesi doğrulanmadı' : ''), 'hizli-otv-oran'), ...(sifir ? [] : [alanlar, dug, sonuc]));
  form.addEventListener('input', () => sonuc.replaceChildren());
  form.addEventListener('submit', e => {
    e.preventDefault(); sonuc.replaceChildren();
    try {
      const r = ozelListeHesapla(h, gecerli());
      if (r.uygulanmaz) { sonuc.append(el('p', r.uygulanmaz)); return; }
      const dl = el('dl', '', 'hizli-otv-tutarlar');
      for (const [ad, t] of [...r.kalemler, [sonucAdi(h), r.toplam]]) dl.append(el('dt', ad), el('dd', trSayi(fixed(t)) + ' TL'));
      sonuc.append(el('p', 'Uygulanan satır: ' + r.satir), dl);
      if (r.kalemler.length) sonuc.append(el('p', 'İki tutardan yüksek olan alınır.', 'muted'));
    } catch (err) { sonuc.append(el('p', err.message, 'hizli-otv-hata')); }
  });
  const kaynak = el('a', h.dayanak); kaynak.href = h.kaynak; kaynak.target = '_blank'; kaynak.rel = 'noopener';
  const not = el('p', '', 'muted'); not.append(kaynak, ' · ' + [h.baslangic, h.bitis].map(t => t.split('-').reverse().join('.')).join(' – '));
  body.append(form, el('p', neZaman(h)));
  if (h.tur !== 'akaryakit') body.append(el('p', 'ÖTV matrahı: ÖTV hariç KDV matrahı (Kanun m.11/3). ' + (h.tur === 'tasit' ? 'İthal taşıtta ithalatta hesaplanan KDV matrahından düşük olamaz (m.12/1).' : '') + '', 'muted'));
  if (eskiKod(h)) body.append(el('p', eskiKod(h), 'muted'));
  body.append(not); panel.append(body);
  return panel;
}
