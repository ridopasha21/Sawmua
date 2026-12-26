// Site aramasının ekranı: yazdıkça sonuç listesi, oklarla gezinme, Enter ile ilk sonuç. Arama işini modules/site-arama.js yapar.
import { hizliAra, siteAra, tarayiciKaynagi } from './site-arama.js';

const KOK = new URL('../', import.meta.url), kaynak = tarayiciKaynagi(KOK);
const yap = (ad, ozellik, ...cocuk) => { const o = Object.assign(document.createElement(ad), ozellik); o.append(...cocuk); return o; };

/** form: içinde type=search alanı olan arama formu. secildi: bir sonuç açılınca çağrılır (pencereyi kapatmak için). */
export function aramaKur(form, { secildi } = {}) {
  const alan = form.querySelector('input[type=search]'), liste = yap('ul', { className: 'ara-liste', hidden: true }), durum = yap('p', { className: 'ara-durum', hidden: true });
  liste.id = alan.id + '-liste'; liste.setAttribute('aria-label', 'Arama sonuçları'); durum.setAttribute('role', 'status');
  form.append(durum, liste);
  let sira = 0, bekleyen = null, son = '', kapandi = false;
  const baglar = () => [...liste.querySelectorAll('a')];

  function goster({ q, sonuc, bulundu }, bitti) {
    const odak = baglar().find(a => a === document.activeElement)?.getAttribute('href');
    liste.replaceChildren(...sonuc.map(x => yap('li', {}, yap('a', { href: new URL(x.yol, KOK).href }, yap('strong', { textContent: x.ad }), yap('small', { textContent: x.yer })))));
    if (odak) baglar().find(a => a.getAttribute('href') === odak)?.focus();
    liste.hidden = !sonuc.length;
    liste.classList.toggle('bulunamadi', bitti && !bulundu);
    durum.textContent = !q || !bitti ? '' : bulundu ? `${sonuc.length} sonuç` : `“${q}” sitede bulunamadı. Eşya adıysa Araştırma’da aranabilir; yakın bölümler aşağıda.`;
    durum.hidden = !durum.textContent; durum.classList.toggle('yalniz-ses', bulundu);
  }
  function ara(hemen = false) {
    const q = alan.value.trim();
    if (q === son && !hemen) return bekleyen; son = q;
    const no = ++sira;
    if (q.length < 2) { goster({ q: '', sonuc: [], bulundu: true }, true); return bekleyen = null; }
    const ilk = hizliAra(q);
    if (ilk.kesin) goster(ilk, false);   // kesin karşılık yoksa liste bir an yanlış sıralı görünmesin
    // Kesin karşılık yokken tarife ve mevzuat dizini inebilir; yazma durana dek beklenir.
    return bekleyen = new Promise(r => setTimeout(r, ilk.kesin || hemen ? 0 : 250)).then(async () => { if (no !== sira) return; const r = await siteAra(q, kaynak); if (no === sira) goster(r, true); });
  }
  function kapat() { sira++; liste.hidden = true; durum.hidden = true; son = ''; }

  alan.addEventListener('input', () => ara());
  alan.addEventListener('focus', () => { if (!kapandi && liste.hidden && alan.value.trim()) ara(); });
  form.addEventListener('submit', async e => {
    e.preventDefault();
    const q = alan.value.trim(); if (q.length < 2) return alan.focus();
    if (!hizliAra(q).kesin || !baglar().length) await ara(true);
    if (alan.value.trim() === q) baglar()[0]?.click();
  });
  form.addEventListener('keydown', e => {
    if (e.key === 'Escape' && !liste.hidden && !form.closest('dialog')) { e.preventDefault(); kapat(); kapandi = true; alan.focus(); kapandi = false; return; }
    const yon = { ArrowDown: 1, ArrowUp: -1 }[e.key]; if (!yon || liste.hidden) return;
    const l = baglar(), i = l.indexOf(document.activeElement); e.preventDefault();
    if (i < 0) { if (yon > 0) l[0]?.focus(); } else (l[i + yon] ?? (yon < 0 ? alan : l[i])).focus();
  });
  liste.addEventListener('click', e => {
    const a = e.target.closest('a'); if (!a || e.metaKey || e.ctrlKey || e.shiftKey) return;
    const ayni = a.href === location.href;
    kapat(); secildi?.();
    if (ayni) { e.preventDefault(); dispatchEvent(new CustomEvent('yer-ac', { detail: new URL(a.href).hash })); }
  });
  document.addEventListener('pointerdown', e => { if (!form.closest('dialog') && !form.contains(e.target)) kapat(); });
  if (alan.value.trim()) ara();
}

let pencere;
/** Ana sayfa dışındaki sayfalarda “Ara” düğmesinin açtığı pencere. */
export function pencereAc() {
  if (!pencere) {
    const alan = yap('input', { type: 'search', id: 'site-ara', name: 'q', maxLength: 100, autocomplete: 'off', placeholder: 'tev, telefon getirmek, 8517.13…' });
    alan.setAttribute('enterkeyhint', 'go'); alan.setAttribute('autocapitalize', 'none'); alan.setAttribute('spellcheck', 'false');
    const etiket = yap('label', { textContent: 'Ne arıyorsun?', htmlFor: 'site-ara' });
    const form = yap('form', { className: 'site-arama', noValidate: true }, yap('div', { className: 'ara-satir' }, alan, yap('button', { textContent: 'Aç', className: 'ara-tus' })));
    form.setAttribute('role', 'search');
    const kapat = yap('button', { type: 'button', className: 'ara-kapat', textContent: 'Kapat', onclick: () => pencere.close() });
    pencere = yap('dialog', { className: 'ara-pencere no-print' }, yap('div', { className: 'ara-ust' }, etiket, kapat), form);
    pencere.setAttribute('aria-label', 'Sitede ara');
    pencere.addEventListener('click', e => { if (e.target === pencere) pencere.close(); });
    document.body.append(pencere);
    aramaKur(form, { secildi: () => pencere.close() });
  }
  if (!pencere.open) pencere.showModal();
  const alan = pencere.querySelector('input'); alan.focus(); alan.select();
}
