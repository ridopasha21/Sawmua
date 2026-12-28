import { ULKELER } from '../modules/mense.js';
import { ULKE_KODLARI } from '../data/mense/ulke-kodlari.js';

const norm = s => s.toLocaleLowerCase('tr').normalize('NFD').replace(/\p{M}/gu, '').replace(/ı/g, 'i').replace(/[^a-z0-9]+/g, ' ').trim();
const uyum = new Map(ULKE_KODLARI.map(([ad, kod, diger]) => [ad, { kod, diger }]));
const diger = { ad: '', kod: '', etiket: 'Diğer Ülkeler', arama: 'diger ulkeler' };
const liste = [diger, ...ULKELER.map(({ ad }) => {
  const { kod, diger: resmiAd } = uyum.get(ad) ?? {};
  const etiket = kod ? kod + ' · ' + ad : ad;
  return { ad, kod, etiket, arama: norm([etiket, resmiAd, ad === 'ABD' ? 'Amerika Birleşik Devletleri' : ''].filter(Boolean).join(' ')) };
})];

export const menseEtiketi = ad => liste.find(u => u.ad === ad)?.etiket ?? diger.etiket;
export function menseAra(q) {
  const a = norm(q), sayi = /^\d+$/.test(a);
  if (!a) return liste;
  if (sayi) {
    const tam = liste.filter(u => u.kod === a || u.kod === a.padStart(3, '0'));
    return [...tam, ...liste.filter(u => u.kod?.startsWith(a) && !tam.includes(u))];
  }
  return liste.filter(u => a.split(' ').every(p => u.arama.includes(p)));
}

export function menseSecimKur(sec, ara, durum) {
  let sonuc;
  const ciz = () => {
    const secili = sec.value;
    sonuc = menseAra(ara.value);
    // Aranan ülke seçilene kadar yürürlükteki seçim ve oranlar korunur.
    const mevcut = liste.find(u => u.ad === secili);
    const secenekler = !sonuc.includes(mevcut) && mevcut ? [mevcut, ...sonuc] : sonuc;
    sec.replaceChildren(...secenekler.map(u => new Option(u.etiket, u.ad)));
    sec.value = secili;
    durum.textContent = ara.value.trim() ? (sonuc.length ? sonuc.length + ' eşleşme' : 'Ülke bulunamadı') : '';
  };
  ara.addEventListener('input', ciz);
  ara.addEventListener('keydown', e => {
    if (e.key === 'Escape') { ara.value = ''; ciz(); }
    if (e.key !== 'Enter' || e.isComposing) return;
    e.preventDefault();
    const q = norm(ara.value);
    const u = sonuc.find(x => x.kod && /^\d+$/.test(q) && x.kod === q.padStart(3, '0')) ?? (sonuc.length === 1 ? sonuc[0] : null);
    if (!u) { if (sonuc.length && q) sec.focus(); return; }
    sec.value = u.ad;
    sec.dispatchEvent(new Event('change', { bubbles: true }));
  });
  sec.addEventListener('change', () => { ara.value = ''; ciz(); });
  ciz();
}
