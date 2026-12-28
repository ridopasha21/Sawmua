// III sayılı liste için bağımsız hızlı ÖTV hesabı. Oranlar ve birimler GTİP kartındaki
// tarih doğrulanmış satırlardan gelir; gümrük kıymeti veya perakende fiyatı tahmin edilmez.
import { decimal, divideBy, fixed, mul } from './decimal.js';
import { exciseAmounts } from './excise.js';
import { maktuTabani, ucuncuListeMetni } from './ucuncu-liste.js';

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
