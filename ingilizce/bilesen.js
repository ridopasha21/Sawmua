// İngilizce bölümünün ortak parçaları: öğe kurucu, ses düğmeleri ve tek tek ilerleyen alıştırma.
import { cevapla, farkBul, karistir, sade, sonucIsle } from '../modules/ingilizce.js';
import { KISILER } from '../modules/ingilizce-ses.js';

export const el = (tag, metin = '', sinif = '') => Object.assign(document.createElement(tag), { textContent: metin, className: sinif });
export const kutu = (tag, sinif, ...c) => { const e = el(tag, '', sinif); e.append(...c.flat().filter(x => x !== null && x !== undefined && x !== false && x !== '')); return e; };
export const dugme = (metin, is, sinif = '') => { const b = el('button', metin, sinif); b.type = 'button'; b.onclick = is; return b; };
export const bag = (metin, href, sinif = '') => Object.assign(el('a', metin, sinif), { href });
/** İngilizce metin: ekran okuyucu doğru dille okusun diye işaretlenir. */
export const en = (metin, tag = 'span', sinif = '') => { const e = el(tag, metin, sinif); e.lang = 'en'; return e; };
const TR = /[çğışöüÇĞİÖŞÜ]|\b(ne|hangi|hangisi|kim|kaç|nereli|nerede|nereye|demek|var|yok|ve|ile)\b/i;
export const metinDil = (metin, tag = 'span', sinif = '') => TR.test(metin) ? el(tag, metin, sinif) : en(metin, tag, sinif);
export const cubuk = (oran, ad) => { const c = kutu('div', 'in-cubuk', el('span')); c.firstChild.style.width = Math.round(oran * 100) + '%'; c.setAttribute('role', 'img'); c.setAttribute('aria-label', `${ad}: yüzde ${Math.round(oran * 100)}`); return c; };
export const tarihTr = g => g.split('-').reverse().join('.');

const IKON = { ses: 'M4 9v6h4l5 4V5L8 9zM15.5 8.5a5 5 0 0 1 0 7l1.4 1.4a7 7 0 0 0 0-9.8z', dur: 'M7 5h4v14H7zM13 5h4v14h-4z', mik: 'M12 3a3 3 0 0 0-3 3v5a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3zM6 11a6 6 0 0 0 5 5.9V21h2v-4.1A6 6 0 0 0 18 11h-2a4 4 0 0 1-8 0z', bitir: 'M6 6h12v12H6z' };
export function ikon(ad) { const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'), p = document.createElementNS(s.namespaceURI, 'path'); s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('aria-hidden', 'true'); p.setAttribute('d', IKON[ad]); s.append(p); return s; }

const SES_YOK = 'Bu satırın kaydı açılamadı ve cihazında İngilizce ses yok. Bağlantını kontrol et ya da cihaz ayarlarından İngilizce konuşma sesini indir.';
export function sesUyar(C, e) { C.bildir(e?.name === 'NotAllowedError' ? 'Tarayıcı sesi başlatmadı. Düğmeye bir kez daha dokun.' : SES_YOK); }
/** Dinle düğmesi. `yazi` verilmezse yalnız simge görünür; adı ekran okuyucuya söylenir. */
export function sesDugmesi(C, id, kim, metin, { yazi = '', ad = '', hiz = null, ek = [] } = {}) {
  const b = dugme('', async () => {
    if (b.classList.contains('caliyor')) return C.calar.dur();
    b.classList.add('caliyor'); b.replaceChildren(ikon('dur'), yazi, ...ek);
    try { await C.calar.cal(id, kim, metin, hiz ?? C.d.tercih.hiz); } catch (e) { sesUyar(C, e); }
    b.classList.remove('caliyor'); b.replaceChildren(ikon('ses'), yazi, ...ek);
  }, 'in-ses' + (yazi || ek.length ? '' : ' in-tek'));
  b.append(ikon('ses'), yazi, ...ek); b.setAttribute('aria-label', ad || (yazi ? `${yazi}, ${KISILER[kim][0]}` : `Dinle: ${metin}`)); b.title = KISILER[kim][0]; return b;
}

const DURUM = { ayni: '', eksik: 'eksik', fazla: 'fazla' };
export const farkGoster = F => kutu('p', 'in-fark', ...F.flatMap(x => { const s = en(x.s, x.d === 'ayni' ? 'span' : x.d === 'eksik' ? 'ins' : 'del'); if (DURUM[x.d]) s.title = DURUM[x.d]; return [s, ' ']; }));

/** Alıştırmaları tek tek gösterir; bitince `bitti(ortalama)` çağrılır. `kaydet: false` seviye testindeki gibi sonucu beceriye işlemez. */
export function calistir(C, unite, L, bitti, { kaydet = true, cevapGoster = true, bilmiyorum = false, sonuc = null } = {}) {
  const kap = kutu('section', 'panel in-alistirma'), puan = []; let i = 0;
  const goster = () => {
    const x = L[i], ust = kutu('p', 'in-sira', `${i + 1} / ${L.length}`), alan = el('div'), geri = kutu('div', 'in-geri'); geri.setAttribute('role', 'status'); let deneme = 0;
    const ileri = (p, cevap, { not = '', ek = null } = {}) => {
      puan.push(p); if (kaydet) { sonucIsle(C.d, x.beceri, p, { kimlik: x.kimlik, cevap, gun: C.gun() }); C.kaydet(); } sonuc?.(x, p);
      if (!cevapGoster) { i++; return i < L.length ? goster() : bitti(puan.reduce((a, b) => a + b, 0) / puan.length); }
      const s = dugme(i + 1 < L.length ? 'Sıradaki' : 'Bitir', () => { C.calar.dur(); i++; i < L.length ? goster() : bitti(puan.reduce((a, b) => a + b, 0) / puan.length); }, 'primary');
      geri.replaceChildren(el('p', p >= 1 ? 'Doğru.' : p > 0 ? 'İkinci denemede doğru.' : 'Doğru değil.', 'in-sonuc ' + (p > 0 ? 'dogru' : 'yanlis')), ...[ek, p <= 0 && x.tur !== 'sec' && !x.ses ? kutu('p', '', 'Doğrusu: ', en(x.d[0], 'strong')) : null, not ? el('p', not) : null, x.a ? el('p', x.a) : null, x.tur !== 'sec' && x.ceviri && x.d.length > 1 ? kutu('p', 'muted', 'Kabul edilen başka söyleyişler: ', en(x.d.slice(p <= 0 ? 1 : 0, 4).join(' / '))) : null, kutu('div', 'in-dugmeler', s)].filter(Boolean)); s.focus({ preventScroll: true }); s.scrollIntoView?.({ block: 'nearest' });
    };
    kap.replaceChildren(ust, x.m ? en(x.m, 'blockquote', 'in-metin') : '', kutu('div', 'in-soru', x.tur === 'sirala' || x.ingilizce || x.ceviri ? el('h3', x.ceviri && x.beceri !== 'kelime' ? 'İngilizcesini yaz: ' + x.s : x.ceviri ? `“${x.s}” İngilizcede ne?` : x.s) : metinDil(x.s.replaceAll('___', '_____'), 'h3'), x.ses ? sesDugmesi(C, unite.id, x.ses[0], x.ses[1], { yazi: 'Dinle' }) : null), alan, geri);
    if (x.tur === 'sec') {
      const ol = kutu('div', 'in-siklar'), D = x.c[0]; ol.setAttribute('role', 'group'); ol.setAttribute('aria-label', 'Seçenekler');
      const bas = (b, c) => { if (ol.dataset.bitti) return; ol.dataset.bitti = '1'; for (const y of ol.children) { y.disabled = cevapGoster; if (cevapGoster && y.dataset.c === D) y.classList.add('dogru'); } if (c !== D && cevapGoster) b.classList.add('yanlis'); ileri(c === D ? 1 : 0, c); };
      for (const c of karistir(x.c, x.kimlik ?? x.s + x.m)) { const b = dugme('', () => bas(b, c)); b.append(metinDil(c)); b.dataset.c = c; ol.append(b); }
      if (bilmiyorum) ol.append(Object.assign(dugme('Bilmiyorum', () => bas(ol.lastChild, ''), 'in-sade')));
      alan.append(ol);
    } else if (x.tur === 'sirala') {
      const S = x.d[0].split(' '), havuz = kutu('div', 'in-havuz'), cumle = kutu('div', 'in-cumle'); cumle.lang = havuz.lang = 'en'; cumle.setAttribute('aria-label', 'Kurduğun cümle'); havuz.setAttribute('aria-label', 'Sözcükler');
      let kar = karistir(S, x.kimlik); if (kar.join(' ') === x.d[0]) kar = [...kar.slice(1), kar[0]];
      for (const w of kar) { const b = dugme(w, () => { (b.parentNode === havuz ? cumle : havuz).append(b); kontrol.disabled = !!havuz.children.length; }); havuz.append(b); }
      const kontrol = dugme('Kontrol et', () => {
        const y = [...cumle.children].map(b => b.textContent).join(' '), ok = sade(y) === sade(x.d[0]); if (!ok && !deneme++) { geri.replaceChildren(el('p', 'Sıra henüz doğru değil. Bir sözcüğe dokunup geri alabilirsin; bir deneme hakkın daha var.')); return; }
        [...cumle.children].forEach(b => { b.disabled = true; }); kontrol.remove(); ileri(ok ? deneme ? .5 : 1 : 0, y);
      }, 'primary'); kontrol.disabled = true; alan.append(cumle, havuz, kutu('div', 'in-dugmeler', kontrol));
    } else {
      const uzun = x.tur === 'dikte' || (x.ceviri && x.d[0].length > 24), g = Object.assign(el(uzun ? 'textarea' : 'input'), { rows: 2, autocomplete: 'off', spellcheck: false }); g.lang = 'en'; g.setAttribute('autocapitalize', uzun ? 'sentences' : 'none'); g.setAttribute('aria-label', 'Cevabın');
      const kontrol = dugme('Kontrol et', () => {
        const r = cevapla(g.value, x.d, { harf: x.harf }); if (!g.value.trim()) { g.focus(); return; }
        if (!r.dogru && !deneme++) { const tek = !/\s/.test(x.d[0]); geri.replaceChildren(el('p', r.not || 'Henüz doğru değil. Bir kez daha dene.'), tek ? kutu('p', 'muted', `İpucu: ${x.d[0].length} harfli, `, en(x.d[0][0]), ' ile başlıyor.') : kutu('div', '', el('p', 'Tutan sözcükler düz, eksikler boşluk olarak görünür:', 'muted'), en(farkBul(x.d[0], g.value).filter(y => y.d !== 'fazla').map(y => y.d === 'ayni' ? y.s : '____').join(' '), 'p'))); g.focus(); return; }
        g.disabled = true; kontrol.remove(); ileri(r.dogru ? deneme > 1 || (deneme && r.dogru) ? .5 : 1 : 0, g.value, { not: r.not, ek: x.tur === 'dikte' && !r.dogru ? farkGoster(farkBul(x.d[0], g.value)) : null });
      }, 'primary'); g.onkeydown = e => { if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); kontrol.click(); } };
      alan.append(g, kutu('div', 'in-dugmeler', kontrol)); if (i) g.focus({ preventScroll: true });
    }
    kap.scrollIntoView?.({ block: 'nearest' });
  };
  goster(); return kap;
}
