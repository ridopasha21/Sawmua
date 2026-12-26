// Bölüm geçişindeki dünya: karalar ışık noktası, Türkiye ve ticaret yolları altın. Düz tuvale çizilir; kısa sürdüğü için sahnenin motorunu beklemez.
import { N, KARA, TURKIYE } from './gecis-dunya-noktalari.js';

const RAD = Math.PI / 180, ALTIN = Math.PI * (3 - Math.sqrt(5)), EV = [32, 39];
const LIMAN = [[4.5, 51.9], [121.5, 31.2], [-74, 40.7], [103.8, 1.3], [55.3, 25.2], [-46.3, -24], [18.4, -33.9], [37.6, 55.7], [39.7, -4], [72.8, 19], [-3.7, 40.4], [77, 43], [3.4, 6.4]];
const kure = (boylam, enlem) => { const a = boylam * RAD, b = enlem * RAD; return [Math.cos(b) * Math.sin(a), Math.sin(b), Math.cos(b) * Math.cos(a)]; };
const yumusak = k => 1 - (1 - k) ** 3;
let kara, turkiye, yollar;
function hazirla() {
  if (kara) return;
  const k = atob(KARA), t = atob(TURKIYE); kara = []; turkiye = [];
  for (let i = 0; i < N; i++) if (k.charCodeAt(i >> 3) >> (i & 7) & 1) { const y = 1 - 2 * (i + .5) / N, r = Math.sqrt(1 - y * y), a = i * ALTIN; kara.push([Math.sin(a) * r, y, Math.cos(a) * r]); }
  for (let i = 0; i < t.length; i += 2) turkiye.push(kure(25.5 + t.charCodeAt(i) / 255 * 19.5, 42.5 - t.charCodeAt(i + 1) / 255 * 7));
  const a = kure(...EV);
  yollar = LIMAN.map(l => { const b = kure(...l), w = Math.acos(a[0] * b[0] + a[1] * b[1] + a[2] * b[2]); return Array.from({ length: 33 }, (_, i) => { const s = i / 32, h = (1 + Math.sin(s * Math.PI) * (.05 + w * .17)) / Math.sin(w), p = Math.sin((1 - s) * w) * h, q = Math.sin(s * w) * h; return [a[0] * p + b[0] * q, a[1] * p + b[1] * q, a[2] * p + b[2] * q]; }); });
}
/** Tuvali hazırlar; dönen işlev geçişin k (0..1) anını çizer, 1'den sonra küre ağırca dönmeyi sürdürür. */
export function dunya(tuval, en, boy, kat = 1) {
  hazirla(); tuval.width = en * kat; tuval.height = boy * kat;
  const c = tuval.getContext('2d'), mx = en / 2, my = boy * .42, R0 = Math.min(en * .37, boy * .33);
  return k => {
    const g = yumusak(Math.min(1, k)), R = R0 * (.72 + .28 * g + Math.max(0, k - 1) * .02), a = (-52 + 86 * g + Math.max(0, k - 1) * 5) * RAD, b = 24 * RAD, sa = Math.sin(a), ca = Math.cos(a), sb = Math.sin(b), cb = Math.cos(b);
    const don = ([x, y, z]) => { const u = x * ca - z * sa, w = x * sa + z * ca; return [mx + u * R, my - (y * cb - w * sb) * R, y * sb + w * cb, u, y * cb - w * sb]; };
    c.setTransform(kat, 0, 0, kat, 0, 0); c.clearRect(0, 0, en, boy); c.globalAlpha = Math.min(1, k * 4);
    let d = c.createRadialGradient(mx, my, R * .96, mx, my, R * 1.5); d.addColorStop(0, '#3fd6cc80'); d.addColorStop(.12, '#2fa8a440'); d.addColorStop(1, '#2fa8a400'); c.fillStyle = d; c.fillRect(0, 0, en, boy);
    d = c.createRadialGradient(mx - R * .35, my - R * .4, R * .1, mx, my, R); d.addColorStop(0, '#0d3238'); d.addColorStop(.75, '#061a1f'); d.addColorStop(.95, '#0c3a40'); d.addColorStop(1, '#2b9a97'); c.fillStyle = d; c.beginPath(); c.arc(mx, my, R, 0, 7); c.fill();
    const n = Math.max(1.1, R / 150), ciz = (l, renk, boy) => { for (const kademe of [0, 1]) { c.fillStyle = renk[kademe]; for (const p of l) { const q = don(p); if (q[2] > .02 && (q[2] > .45) === !!kademe) c.fillRect(q[0], q[1], boy, boy); } } };
    ciz(kara, ['#3f8f8c', '#8fe6df'], n); ciz(turkiye, ['#b98234', '#ffc65c'], n * .95);
    const bas = Math.min(1, g * 1.15); c.lineCap = 'round'; c.globalCompositeOperation = 'lighter';
    yollar.forEach((y, j) => { const p = y.map(don), son = Math.floor(32 * bas), k2 = (k * .8 + j * .37) % 1 * 32;
      for (let i = 0; i < son; i++) { const q = p[i], w = p[i + 1]; if (q[2] < 0 && q[3] * q[3] + q[4] * q[4] < 1) continue; const parlak = Math.max(i > son - 7 && bas < 1 ? 1 : 0, 1 - Math.abs(i - k2) / 4); c.strokeStyle = `rgba(255,190,84,${.30 + .7 * Math.max(0, parlak)})`; c.lineWidth = n * (.8 + Math.max(0, parlak)); c.beginPath(); c.moveTo(q[0], q[1]); c.lineTo(w[0], w[1]); c.stroke(); } });
    c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1;
  };
}
