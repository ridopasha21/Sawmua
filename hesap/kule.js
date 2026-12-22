// Vergi kulesi: matrahın katman katman nasıl büyüdüğünü gösteren izometrik SVG. Kütüphane yok.
// Yükseklikler gerçek tutarlarla orantılıdır; rakamlar her zaman metin olarak ayrıca yazılır.
import { asTl } from '../kemt/model.js?v=kdv-matrah-onayi';

export const RENK = { cif: 'var(--k-cif)', gv: 'var(--k-gv)', igv: 'var(--k-igv)', otvTotal: 'var(--k-otv)', kdv: 'var(--k-kdv)', diger: 'var(--k-diger)' };
const NS = 'http://www.w3.org/2000/svg';
const s = (tag, o = {}) => { const n = document.createElementNS(NS, tag); for (const [k, v] of Object.entries(o)) n.setAttribute(k, v); return n; };

/** Sonuçtan katmanlar: CIF, GV, İGV, diğer (EMY, TRT, kültür…), ÖTV, KDV. Matrah zinciri sırasıyla. */
export function katmanlar(sonuc) {
  const t = key => sonuc.satirlar.find(x => x.key === key)?.tutar ?? 0n;
  const kiymet = sonuc.cif ?? (sonuc.kiymet.tl ? BigInt(sonuc.kiymet.tl.replace('.', '')) : 0n);
  return [['cif', sonuc.cif === null ? 'Kıymet' : 'CIF', kiymet], ['gv', 'GV', t('gv')], ['igv', 'İGV', t('igv')],
    ['diger', 'Diğer', t('emy') + t('trt') + t('culture') + t('otherTax')], ['otvTotal', 'ÖTV', t('otvTotal')], ['kdv', 'KDV', t('kdv')]]
    .map(([key, ad, tutar]) => ({ key, ad, tutar })).filter(k => k.tutar > 0n);
}
export const pay = (n, t) => t > 0n ? Number(n * 10000n / t) / 100 : 0;

export function kuleCiz(kap, liste, { genislik = 132, yukseklik = 176, etiket = false } = {}) {
  const toplam = liste.reduce((a, k) => a + k.tutar, 0n);
  const w = 40, d = 20, bosluk = 3, tavan = yukseklik - 2 * d - 22;
  const net = tavan - bosluk * Math.max(0, liste.length - 1);
  const svg = s('svg', { viewBox: `0 0 ${genislik} ${yukseklik}`, class: 'kule-svg', 'aria-hidden': 'true', focusable: 'false' });
  const cx = etiket ? 58 : genislik / 2;
  let y = yukseklik - d - 10;
  svg.append(s('ellipse', { cx, cy: y + 5, rx: w + 13, ry: d + 7, class: 'kule-taban' }), s('path', { d: `M${cx - w - 7} ${y} L${cx} ${y - d - 4} L${cx + w + 7} ${y} L${cx} ${y + d + 4}Z`, class: 'kule-plaka' }));
  if (!liste.length) { kap.replaceChildren(svg); return; }
  // En ince katman da görülsün diye en az 3 birim; kalan yükseklik paylara göre dağıtılır.
  const ham = liste.map(k => Math.max(3, net * pay(k.tutar, toplam) / 100)), olcek = net / ham.reduce((a, b) => a + b, 0);
  liste.forEach((k, i) => {
    const h = ham[i] * olcek, g = s('g', { class: 'katman', style: `--i:${i};--renk:${RENK[k.key]}` });
    g.append(s('path', { d: `M${cx - w} ${y} L${cx} ${y + d} V${y + d - h} L${cx - w} ${y - h}Z`, class: 'yuz sol' }),
      s('path', { d: `M${cx + w} ${y} L${cx} ${y + d} V${y + d - h} L${cx + w} ${y - h}Z`, class: 'yuz sag' }),
      s('path', { d: `M${cx - w} ${y - h} L${cx} ${y - h - d} L${cx + w} ${y - h} L${cx} ${y - h + d}Z`, class: 'yuz ust' }));
    const t = s('title'); t.textContent = `${k.ad}: ${asTl(k.tutar)} TL (%${pay(k.tutar, toplam).toLocaleString('tr-TR')})`; g.append(t);
    svg.append(g); y -= h + bosluk;
  });
  kap.replaceChildren(svg);
}
