import { dinle, dinleDugmesi, sesliKapat } from './sesli.js';

// Rehber sekmeleri açık listeyle seçilir. Formlar ve kişiye/işleme özgü sonuçlar
// bu listenin parçası değildir; metin bir ses sağlayıcısına ayrıca gönderilmez.
const KAPSAM = {
  'muayene-kontrol': ['.hero'],
  'muayene-rehber': ['#ogren', '#sss'],
  kiymet: ['#dersler', '#sss', '#mevzuat'],
  mense: ['#temel', '#belgeler', '#kumulasyon', '#ithalat', '#ihracat', '#sss', '#mevzuat'],
  kargo: ['#ithalat', '#ihracat', '#esya', '#muayene', '#sss', '#mevzuat'],
  yolcu: ['#terk', '#sss', '#mevzuat'],
  tasit: ['#piramit', '#kim', '#sss', '#metin'],
};
const ATLA = 'form, input, select, textarea, label, button, output, nav, script, style, figure, [data-sessiz], [contenteditable], [hidden], [aria-hidden="true"], [aria-live], [role="status"], [role="alert"], [id$="-sonuc"], [class~="sonuc"], details:not([open])';
const METIN = 'h1,h2,h3,h4,p,li,dt,dd,td,th,summary';

export function rehberMetni(kok) {
  const L = [];
  for (const el of kok.querySelectorAll(METIN)) {
    if (el.closest(ATLA) || el.querySelector(METIN)) continue;
    // Aynı satırda bağlantı veya düğme varsa yalnız açıklamayı al.
    const kopya = el.cloneNode(true);
    kopya.querySelectorAll(ATLA).forEach(n => n.remove());
    const metin = kopya.textContent.replace(/\s+/g, ' ').trim();
    if (metin) L.push({ el, metin });
  }
  return L;
}

if (typeof document !== 'undefined') {
  const sayfa = document.documentElement.dataset.sesliRehber;
  const egitim = { 'muayene-kontrol': 'muayene', 'muayene-rehber': 'muayene', kiymet: 'kiymet', mense: 'mense', kargo: 'kargo', yolcu: 'yolcu', tasit: 'tasit' }[sayfa];
  const baslik = document.querySelector('main h1');
  if (egitim && baslik) {
    const p = document.createElement('p');
    p.className = 'no-print';
    p.dataset.sessiz = '';
    const a = document.createElement('a');
    a.href = '../akademi/sesli-egitim/#giris-' + egitim;
    a.textContent = 'Akademi’de Erkek 1 ile konuya giriş';
    p.append(a);
    baslik.after(p);
  }
  let okunanBolum;
  const gozlem = new MutationObserver(() => {
    if (okunanBolum?.hidden || okunanBolum?.getAttribute('aria-hidden') === 'true') {
      sesliKapat();
      okunanBolum = undefined;
    }
  });
  for (const secici of KAPSAM[sayfa] ?? []) {
    const bolum = document.querySelector(secici);
    if (!bolum) continue;
    gozlem.observe(bolum, { attributes: true, attributeFilter: ['hidden', 'aria-hidden'] });
    const is = dinleDugmesi('Rehber metnini dinle', () => {
      const metin = rehberMetni(bolum);
      if (metin.length) { okunanBolum = bolum; dinle(metin); }
    });
    is.dataset.sessiz = '';
    bolum.prepend(is);
  }
}
