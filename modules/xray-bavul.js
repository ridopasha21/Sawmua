// Bavul Röntgeni: bagaj kurma, yerleştirme, görülebilirlik denetimi ve dokunulan yeri bulma (DOM’suz).
import { MODEL } from '../data/xray/modeller.js';
import { ESYA, SENARYO } from '../data/xray/esyalar.js';
import { MIKTAR, muafiyetKur, muafiyetliMi } from './xray-muafiyet.js';
import { algila, donusum, izdusur, KOYU, Kurucu, yay, yuvarlak } from './xray-motor.js';

export const OLCEK = 20, GEN = 1240, DER = 880, YAN = 580; // piksel/cm; üstten görüntü 62 × 44 cm, önden görüntü 62 × 29 cm
const H = 4, PI2 = Math.PI * 2; // görülebilirlik denetimi 4 piksellik (2 mm) hücrelerle yapılır
export const SEVIYE = Object.freeze({
  kolay: { ad: 'Kolay', alt: 'X-ray’e alışıyorum', en: 1, sayi: [3, 5], bavul: 3, gorunur: .85, ortme: .1, hedef: 0, alan: .55, egim: .12, giysi: [2, 3], ipucu: 3, sure: 60 },
  orta: { ad: 'Orta', alt: 'Muayene memuru', en: 2, sayi: [6, 10], bavul: 2, gorunur: .7, ortme: .5, hedef: .22, alan: .95, egim: .3, giysi: [3, 5], ipucu: 2, sure: 150 },
  zor: { ad: 'Zor', alt: 'X-ray uzmanı', en: 3, sayi: [10, 15], bavul: 1, gorunur: .55, ortme: .72, hedef: .4, alan: 1.35, egim: .5, giysi: [5, 7], ipucu: 0, sure: 300 },
});
export const tohumla = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const karistir = (d, r) => { d = [...d]; for (let i = d.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [d[i], d[j]] = [d[j], d[i]]; } return d; };
export const esya = Object.freeze(Object.fromEntries(ESYA.map(e => [e.id, e])));

/** Hangi eşyalar: senaryonun eşyası daha sık, orta ve zorda benzerler birlikte gelir. Son oynananlar geri plana düşer. */
export function esyaSec(seviye, senaryo, r = Math.random, son = []) {
  const S = SEVIYE[seviye], agir = new Set(senaryo.agir.split(' ')), eski = new Set(son), sira = ESYA.filter(e => e.seviye <= S.en).map(e => ({ e, p: r() ** (1 / ((agir.has(e.id) ? 3.2 : 1) * (muafiyetliMi(e.id) ? 1.7 : 1) * (eski.has(e.id) ? .35 : 1))) })).sort((a, b) => b.p - a.p).map(x => x.e), out = [];
  while (sira.length) { const e = sira.shift(); out.push(e.id); if (seviye !== 'kolay' && r() < .45) { const b = karistir(e.benzer, r).find(i => sira.some(x => x.id === i)); if (b) { sira.splice(sira.findIndex(x => x.id === b), 1); out.push(b); } } }
  return out;
}

// ——— Bagajın kendisi
const cizgi = (p, a, b, mal, w = .16, adim = .3) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.round(L / adim); for (let i = 0; i <= n; i++) p.kutu(adim * .6, w * 2, w, a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n, a[2], mal); };
const cevre = (p, w, d, z, koseR, mal, r, k = 1) => p.tel(yuvarlak(w, d, koseR, 5).map(([x, y]) => [x, y, z]), r, mal, { kapali: true, n: 6, k });
const disler = (p, w, d, z, koseR, mal) => { const c = yuvarlak(w, d, koseR, 8); c.forEach((a, i) => cizgi(p, [...a, z], [...c[(i + 1) % c.length], z], mal, .13, .32)); };
const kabuk = (p, w, d, h, t, mal, e = .22, k = 1) => p.yumru(w / 2, d / 2, h / 2, 0, 0, 0, mal, { e, e2: .3, k, n: 56, m: 18 }).yumru(w / 2 - t, d / 2 - t, h / 2 - t, 0, 0, 0, mal, { e, e2: .3, k: -k, n: 56, m: 18 });
const tekerlek = (p, x, y, z) => p.sil(2.2, 1.1, x, y - .9, z, 'kaucuk', { eks: 'y', k: 1.1 }).sil(2.2, 1.1, x, y + .9, z, 'kaucuk', { eks: 'y', k: 1.1 }).sil(.35, 3.6, x, y, z, 'celik', { eks: 'y' }).boru(.85, .3, .8, x, y - .9, z, 'celik', { eks: 'y', k: .7 }).boru(.85, .3, .8, x, y + .9, z, 'celik', { eks: 'y', k: .7 }).kutu(3, 4.4, 1.6, x + 1.6, y, z, 'sertplastik', { r: .5, k: .8 });
const kulp = (p, x, w, z) => p.tel([[x, -w / 2, z], [x + 1.6, -w / 2 + .5, z], [x + 2.2, 0, z], [x + 1.6, w / 2 - .5, z], [x, w / 2, z]], .5, 'sertplastik', { n: 8 }).kutu(1, 1.4, .5, x, -w / 2, z, 'celik', { k: .3 }).kutu(1, 1.4, .5, x, w / 2, z, 'celik', { k: .3 });
const BAGAJ = {
  sert(p) {
    const w = p.a(51, 54), d = p.a(35, 38), h = p.a(21, 24); kabuk(p, w, d, h, .28, 'sertplastik'); const n = p.sec(5, 6, 7); for (let i = 0; i < n; i++) { const y = (i - (n - 1) / 2) * d * .8 / (n - 1); for (const s of [-1, 1]) p.kutu(w * .84, .5, .16, 0, y, s * (h / 2 - .2), 'sertplastik', { r: .2 }); }
    disler(p, w + .1, d + .1, 0, 5, p.sec('cinko', 'sertplastik')); cevre(p, w - .5, d - .5, .4, 5, 'kumas', .5, 2); for (const y of [-5.4, 5.4]) p.kutu(w * .94, 1.5, .8, 0, y, -h / 2 + 1.2, 'aluminyum').kutu(w * .94, 1.2, .5, 0, y, -h / 2 + 1.2, 'aluminyum', { k: -1 }).kutu(w * .9, .9, .1, -1, y, -h / 2 + 1.2, 'celik', { k: .7 });
    p.kutu(1.8, 12.4, 1.5, w / 2 + .2, 0, -h / 2 + 1.3, 'sertplastik', { r: .6 }); for (const y of [-1, 1]) for (const z of [-1, 1]) tekerlek(p, -w / 2 - .3, y * (d / 2 - 5), z * (h / 2 - 4)); kulp(p, w / 2 - .2, 12, 3); p.kutu(3, 4.6, 1, w * .3, d / 2, 0, 'cinko', { r: .4, k: .35 }); for (let i = 0; i < 3; i++) p.sil(.45, .5, w * .3 - 1 + i, d / 2, .5, 'celik', { eks: 'y', n: 10 });
    for (const x of [-1, 1]) for (const y of [-1, 1]) p.sil(.32, .3, x * w * .36, y * d * .4, -h / 2 + .4, 'celik', { n: 8 }); return [w, d, h];
  },
  kumas(p) {
    const w = p.a(50, 54), d = p.a(34, 37), h = p.a(21, 25); kabuk(p, w, d, h, .45, 'kumas', .16, 2.6); cevre(p, w - .6, d - .6, h / 2 - 1, 3, 'celik', .11); cevre(p, w - .6, d - .6, -h / 2 + 1, 3, 'celik', .11); disler(p, w - .2, d - .2, h * .18, 3, p.sec('pirinc', 'cinko')); p.kutu(w * .7, d * .5, .3, 2, d * .1, h / 2, 'kumas', { r: 1, k: 1.5 }); cizgi(p, [-w * .33, d * .36, h / 2], [w * .37, d * .36, h / 2], 'cinko');
    for (const y of [-6, 6]) p.boru(.75, .12, w * .92, 0, y, -h / 2 + 1.4, 'aluminyum', { eks: 'x', k: 1.6 }); p.kutu(1.6, 13.4, 1.4, w / 2, 0, -h / 2 + 1.4, 'sertplastik', { r: .5 }); for (const y of [-1, 1]) tekerlek(p, -w / 2 + 1, y * (d / 2 - 4), -h / 2 + 2); kulp(p, w / 2 - .4, 12, 4); p.kutu(w * .8, 2.6, .2, 0, -d * .2, h / 2 - 1, 'kumas', { k: 4 }); return [w, d, h];
  },
  sirt(p) {
    const w = p.a(47, 50), d = p.a(32, 35), h = p.a(18, 21); p.yumru(w / 2, d / 2, h / 2, 0, 0, 0, 'kumas', { e: .5, e2: .5, k: 1.8, n: 56 }).yumru(w / 2 - .5, d / 2 - .5, h / 2 - .5, 0, 0, 0, 'kumas', { e: .5, e2: .5, k: -1.8, n: 56 }); p.kutu(w * .7, d * .7, .9, 0, 0, -h / 2 + 1.2, 'sunger', { r: 4, k: 3 });
    const yay = (rx, ry, z, mal, x = 2) => { const c = Array.from({ length: 28 }, (_, i) => { const t = -Math.PI * .62 + i / 27 * Math.PI * 1.24; return [x + Math.cos(t) * rx, Math.sin(t) * ry, z]; }); for (let i = 0; i < 27; i++) cizgi(p, c[i], c[i + 1], mal, .14, .32); p.kutu(1.6, .7, .3, ...c[p.sec(5, 13, 20)], 'cinko', { r: .2 }); }; const m = p.sec('pirinc', 'sertplastik', 'cinko'); yay(w * .43, d * .44, 2, m); yay(w * .3, d * .36, h / 2 - 1, m, -2);
    for (const s of [-1, 1]) { const c = [[w * .36, s * 4, -h / 2], [w * .1, s * 9, -h / 2 - .5], [-w * .22, s * 11, -h / 2 - .4], [-w * .42, s * 12, -h / 2 + 1]]; for (let i = 0; i < 3; i++) p.yer({ x: (c[i][0] + c[i + 1][0]) / 2, y: (c[i][1] + c[i + 1][1]) / 2, z: c[i][2], rz: Math.atan2(c[i + 1][1] - c[i][1], c[i + 1][0] - c[i][0]) }, q => q.kutu(Math.hypot(c[i + 1][0] - c[i][0], c[i + 1][1] - c[i][1]) + 2, i < 2 ? 5 : 2.4, .9, 0, 0, 0, 'sunger', { r: 1, k: 3 })); p.kutu(3.4, 3, .7, -w * .3, s * 11.4, -h / 2, 'sertplastik', { r: .3 }).kutu(1.8, 2, .8, -w * .3, s * 11.4, -h / 2, 'sertplastik', { k: -1 }); }
    p.tel([[w * .46, -3, 0], [w * .52, -2, 0], [w * .53, 2, 0], [w * .46, 3, 0]], .6, 'kumas', { k: 3 }); return [w - 4, d - 3, h];
  },
  spor(p) {
    const w = p.a(51, 55), d = p.a(29, 32), h = p.a(23, 25); p.yumru(w / 2, d / 2, h / 2, 0, 0, 0, 'kumas', { e: .3, e2: .75, k: 2, n: 56 }).yumru(w / 2 - .4, d / 2 - .4, h / 2 - .4, 0, 0, 0, 'kumas', { e: .3, e2: .75, k: -2, n: 56 }); cizgi(p, [-w * .42, 0, h / 2], [w * .42, 0, h / 2], p.sec('pirinc', 'cinko')); p.kutu(1.7, .8, .4, w * p.a(-.35, .35), 0, h / 2 + .2, 'cinko', { r: .2 });
    for (const s of [-1, 1]) p.tel([[-w * .2, s * d * .48, 0], [-w * .19, s * d * .2, h / 2], [-w * .12, s * 3, h / 2 + 1], [w * .12, s * 3, h / 2 + 1], [w * .19, s * d * .2, h / 2], [w * .2, s * d * .48, 0]], .5, 'kumas', { k: 4 }); for (const s of [-1, 1]) p.halka(1.6, .2, s * w * .47, 0, 3, 'celik', { eks: 'z', ry: 1.3 }).kutu(2.6, 2, .5, s * w * .44, 0, 3, 'kumas', { k: 4 }); for (const s of [-1, 1]) cizgi(p, [s * w * .39, -d * .3, 0], [s * w * .39, d * .3, 0], 'cinko'); p.kutu(w * .8, d * .6, .3, 0, 0, -h / 2 + 1, 'sertplastik', { r: 2, k: .7 }); return [w - 1, d - 1, h];
  },
  evrak(p) {
    const w = p.a(46, 49), d = p.a(33, 35), h = p.a(16, 18); kabuk(p, w, d, h, .35, 'deri', .14); cevre(p, w, d, .5, 1.5, 'aluminyum', .3); cevre(p, w, d, -.5, 1.5, 'aluminyum', .3); for (const x of [-1, 1]) { p.kutu(4.6, 1.6, 1.4, x * w * .3, -d / 2 - .1, 0, 'cinko', { r: .3, k: .5 }); for (let i = 0; i < 3; i++) p.sil(.42, .7, x * w * .3 - 1 + i, -d / 2 - .4, 0, 'pirinc', { eks: 'y', n: 10 }); p.kutu(4, 1, .4, x * w * .3, d / 2, 0, 'celik', { k: .5 }).sil(.2, 4, x * w * .3, d / 2 + .2, 0, 'celik', { eks: 'x' }); }
    p.tel([[-6, -d / 2, 0], [-5.6, -d / 2 - 2, 0], [0, -d / 2 - 2.6, 0], [5.6, -d / 2 - 2, 0], [6, -d / 2, 0]], .6, 'deri', { n: 8 }).kutu(1.2, 1, 1, -6, -d / 2 - .2, 0, 'cinko', { k: .6 }).kutu(1.2, 1, 1, 6, -d / 2 - .2, 0, 'cinko', { k: .6 }); p.kutu(w * .85, 11, .15, 0, d * .28, h / 2 - .8, 'deri', { r: .5 }).kutu(6, .8, .4, -w * .28, d * .1, h / 2 - .8, 'cinko', { k: .3 }); return [w, d, h];
  },
};
/** Katlanmış giysi: kenarı düzensiz, üstünde kat ve kırışık izleri olan ince kumaş yığını. */
function giysi(p, w, d, t) {
  const X = 44, Y = 34, n = [], u = [], kir = Array.from({ length: 14 }, () => [p.a(-1, 1), p.a(-1, 1), p.a(0, Math.PI), p.a(.05, .14), p.a(.15, .6), p.a(1.5, 5), p.a(0, 6)]), kat = Array.from({ length: p.sec(1, 2, 3) }, () => [p.a(-.6, .6), p.a(-.25, .25), p.sans(.5), p.a(.35, .8)]), f = [p.a(0, 6), p.a(0, 6), p.a(0, 6)];
  const kal = (a, b) => { let h = .75; for (const [x, e, dik, g] of kat) if ((dik ? a - x - b * e : b - x - a * e) > 0) h += g; for (const [x, y, q, g, s, sik, faz] of kir) { const m = (a - x) * Math.cos(q) + (b - y) * Math.sin(q), l = -(a - x) * Math.sin(q) + (b - y) * Math.cos(q); h += s * Math.exp(-(((m + Math.sin(l * sik + faz) * .08) / g) ** 2)) * Math.exp(-l * l * 1.4); } const y = Math.min(1, (1.02 - Math.max(Math.abs(a), Math.abs(b))) * 7); return h * t * (.12 + .88 * y * y * (3 - 2 * y)); };
  for (const ust of [1, 0]) for (let j = 0; j <= Y; j++) for (let i = 0; i <= X; i++) { const a = i / X * 2 - 1, b = j / Y * 2 - 1, k = 1 - .09 * a * a * b * b + .035 * Math.sin(b * 5 + f[0]) + .03 * Math.sin(a * 7 + f[1]) + .012 * Math.sin((a + b) * 15 + f[2]); n.push(a * w / 2 * k, b * d / 2 * k, ust ? kal(a, b) : 0); }
  const N = (X + 1) * (Y + 1), q = (a, b, c, e) => u.push(a, b, c, a, c, e), id = (i, j) => j * (X + 1) + i; for (let j = 0; j < Y; j++) for (let i = 0; i < X; i++) { q(id(i, j), id(i + 1, j), id(i + 1, j + 1), id(i, j + 1)); q(N + id(i, j), N + id(i, j + 1), N + id(i + 1, j + 1), N + id(i + 1, j)); }
  for (let i = 0; i < X; i++) { q(id(i, 0), N + id(i, 0), N + id(i + 1, 0), id(i + 1, 0)); q(id(i + 1, Y), N + id(i + 1, Y), N + id(i, Y), id(i, Y)); } for (let j = 0; j < Y; j++) { q(id(0, j + 1), N + id(0, j + 1), N + id(0, j), id(0, j)); q(id(X, j), N + id(X, j), N + id(X, j + 1), id(X, j + 1)); }
  return p.ekle(n, u, 'kumas', p.a(.8, 1.5));
}

// ——— Yerleştirme
const isik = a => Math.exp(-1.15 * a);
/** Kırpılmış haritanın kaba hücreleri: ortalama koyuluk ve doldurulmuş dış hat */
function kaba(z) {
  const w = Math.ceil(z.w / H) + 1, h = Math.ceil(z.h / H) + 1, a = new Float32Array(w * h); for (let y = 0; y < z.h; y++) for (let x = 0; x < z.w; x++) { const i = y * z.w + x; if (z.H[i]) a[(y / H | 0) * w + (x / H | 0)] += KOYU(z.L[i], z.H[i]); }
  let alan = 0; for (let i = 0; i < a.length; i++) { a[i] /= H * H; if (a[i] > .015) alan++; }
  // Dolu hücreler ve seçilebildikleri en yüksek arka plan koyuluğu (sinir) bir kez hesaplanır; yerleştirme denemeleri bunları kullanır.
  const dolu = new Int32Array(alan), sinir = new Float64Array(alan); for (let i = 0, n = 0; i < a.length; i++) if (a[i] > .015) { const f = 1 - isik(a[i]); dolu[n] = i; sinir[n++] = Math.log(f / Math.min(.05, f * .55)) / 1.15; }
  return { a, w, h, alan, dolu, sinir };
}
function dolgu({ a, w, h }) { // dışarıdan ulaşılamayan hücreler eşyanın içidir (bilezik, gözlük, kablo halkası)
  const dis = new Uint8Array(w * h), y = [0]; dis[0] = 1; for (let i = 0; i < w * h; i++) { const x = i % w, s = i / w | 0; if ((x === 0 || s === 0 || x === w - 1 || s === h - 1) && a[i] <= .015 && !dis[i]) { dis[i] = 1; y.push(i); } }
  while (y.length) { const i = y.pop(), x = i % w; for (const j of [x && i - 1, x < w - 1 && i + 1, i - w, i + w]) if (j > 0 && j < w * h && !dis[j] && a[j] <= .015) { dis[j] = 1; y.push(j); } } return dis.map(v => 1 - v);
}
const KW = Math.ceil(GEN / H), KH = Math.ceil(DER / H);
/** Eşyanın üstüne ve altına gelenlere rağmen ne kadarı seçiliyor (0–1) ve ne kadarı başka eşyayla örtüşüyor */
function olc(k, ox, oy, toplam, sayi, kendisi) {
  let gor = 0, ort = 0; const { a, w, dolu, sinir } = k, pay = kendisi ? 1 : 0; for (let n = 0; n < dolu.length; n++) { const i = dolu[n], y = i / w | 0, X = ox + i - y * w, Y = oy + y; if (X < 0 || Y < 0 || X >= KW || Y >= KH) continue; const j = Y * KW + X; if ((kendisi ? toplam[j] - a[i] : toplam[j]) < sinir[n]) gor++; if (sayi[j] > pay) ort++; } return { gorunur: gor / k.alan, ortme: ort / k.alan };
}
const say = (k, ox, oy, toplam, sayi, s) => { for (let y = 0; y < k.h; y++) for (let x = 0, i = y * k.w; x < k.w; x++, i++) { const a = k.a[i]; if (!a) continue; const j = (oy + y) * KW + ox + x; if (ox + x < 0 || ox + x >= KW || j < 0 || j >= toplam.length) continue; toplam[j] += a * s; if (a > .015) sayi[j] += s; } };
const kat = (z, L, Y, w, h, ox, oy) => { for (let y = Math.max(0, -oy); y < z.h && y + oy < h; y++) for (let x = Math.max(0, -ox), i = y * z.w + x, j = (y + oy) * w + x + ox; x < z.w && x + ox < w; x++, i++, j++) { L[j] += z.L[i]; Y[j] += z.H[i]; } };
const maske = z => { const m = new Uint8Array(z.w * z.h); for (let i = 0; i < m.length; i++) if (KOYU(z.L[i], z.H[i]) > .015) m[i] = 1; return { x: z.x, y: z.y, w: z.w, h: z.h, m }; };

// İri eşya boş bavula sığar; küçükler sonra çevresine ve üstüne gelir.
const IRI = new Set('laptop tablet mont kot drone lokma matkap fon kulaklik tansiyon ayakkabi topuklu piston semsiye sigara devrekarti'.split(' '));
/** İlk n eşyanın yarısından çoğunda miktar sorulabilir ki bavul karışık olsun; aynı Ek-9 satırı bir kez sayılır. */
const karisikOlsun = (d, n) => { d = [...d]; const satir = x => MIKTAR[x] && (MIKTAR[x].ek9 ?? (esya[x].ek9 === 'kucuk-ev' ? x : esya[x].ek9)), var_ = () => new Set(d.slice(0, n).map(satir).filter(Boolean)); for (let i = n - 1; i >= 0 && var_().size < Math.max(2, n * .55); i--) { const s = var_(), j = d.findIndex((x, y) => y >= n && satir(x) && !s.has(satir(x))); if (j < 0) break; if (!MIKTAR[d[i]]) [d[i], d[j]] = [d[j], d[i]]; } return d; };
const buyukOnce = (d, n) => { const bas = d.slice(0, n); return [...bas.filter(i => IRI.has(i)), ...bas.filter(i => !IRI.has(i)), ...d.slice(n)]; };

/** Bir bavul kurar. Parça parça çalışır ki tarama animasyonu takılmasın; ilerleme 0–1 arası bildirilir.
 *  Sonuç: iki açının ham görüntüsü ve her eşyanın iki açıdaki gerçek izdüşüm alanı. Önden görüntü aynı üç boyutlu yerleşimden ayrıca hesaplanır. */
export async function bavulKur(seviye, { r = Math.random, son = [], bekle = null } = {}) {
  const S = SEVIYE[seviye], senaryo = SENARYO[Math.floor(r() * SENARYO.length)], ara = async p => { if (bekle) await bekle(p); };
  const tur = senaryo.bavul[Math.floor(r() * senaryo.bavul.length)], bp = new Kurucu(r), [bw, bd, bh] = BAGAJ[tur](bp), hedef = S.sayi[0] + Math.floor(r() * (S.sayi[1] - S.sayi[0] + 1));
  const n = S.giysi[0] + Math.floor(r() * (S.giysi[1] - S.giysi[0] + 1)); for (let i = 0; i < n; i++) { const w = bp.a(18, 32), d = bp.a(14, 25); bp.yer({ x: bp.a(-.5, .5) * Math.max(0, bw - w - 3), y: bp.a(-.5, .5) * Math.max(0, bd - d - 3), z: -bh / 2 + 1.5 + i / n * (bh - 6), rz: bp.a(-.35, .35) + (bp.sans(.3) ? Math.PI / 2 * (w < bd - 4 ? 1 : 0) : 0) }, q => giysi(q, w, d, q.a(.9, 1.9))); }
  await ara(.05); const ust = [new Float32Array(GEN * DER), new Float32Array(GEN * DER)], yan = [new Float32Array(GEN * YAN), new Float32Array(GEN * YAN)], toplam = new Float32Array(KW * KH), sayi = new Int16Array(KW * KH);
  const bz = izdusur(bp.kati, donusum(), 'ust', OLCEK); kat(bz, ...ust, GEN, DER, bz.x + GEN / 2, bz.y + DER / 2); for (let y = 0; y < DER; y++) for (let x = 0; x < GEN; x++) { const i = y * GEN + x; toplam[(y / H | 0) * KW + (x / H | 0)] += KOYU(ust[0][i], ust[1][i]) / (H * H); }
  const by = izdusur(bp.kati, donusum(), 'yan', OLCEK); kat(by, ...yan, GEN, YAN, by.x + GEN / 2, by.y + YAN / 2); await ara(.14);
  const yuk = new Float32Array(64 * 46), konan = [], aday = buyukOnce(karisikOlsun(esyaSec(seviye, senaryo, r, son), hedef), hedef); let alan = 0, buyuk = 0, deneme = 0; const icAlan = (bw - 3) * (bd - 3);
  for (const id of aday) {
    if (konan.length >= hedef || (deneme++ > hedef * 4 && konan.length >= S.sayi[0])) break; const p = new Kurucu(r); MODEL[id](p); let lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9]; for (const s of p.kati) for (let i = 0; i < s.v.length; i++) { const e = i % 3; if (s.v[i] < lo[e]) lo[e] = s.v[i]; if (s.v[i] > hi[e]) hi[e] = s.v[i]; }
    const boy = Math.max(hi[0] - lo[0], hi[1] - lo[1]), ayak = (hi[0] - lo[0]) * (hi[1] - lo[1]); if (ayak > 380 && buyuk >= 2) continue; if (konan.length && alan + ayak * .7 > icAlan * S.alan) continue;
    const e = Math.min(S.egim, Math.asin(Math.min(1, 6 / boy))), don = { rx: p.a(-e, e) + (p.sans(.4) && !esya[id].acik ? Math.PI : 0), ry: p.a(-e, e), rz: boy > bd - 5 ? (p.sans(.5) ? Math.PI : 0) + p.a(-.18, .18) : p.a(0, PI2) };
    const m = donusum(don), z = izdusur(p.kati, m, 'ust', OLCEK), k = kaba(z); let zlo = 1e9, zhi = -1e9; for (const s of p.kati) if (s.l > 0) for (let i = 0; i < s.v.length; i += 3) { const q = m[8] * s.v[i] + m[9] * s.v[i + 1] + m[10] * s.v[i + 2]; if (q < zlo) zlo = q; if (q > zhi) zhi = q; }
    const sx = (bw - 2.2) * OLCEK - z.w, sy = (bd - 2.2) * OLCEK - z.h; if (sx < 0 || sy < 0 || zhi - zlo > bh) continue; const secim = [], enOrt = esya[id].acik ? Math.min(.25, S.ortme) : S.ortme;
    for (let t = 0; t < 70; t++) {
      const px = Math.round((GEN / 2 - z.w / 2 + (r() - .5) * sx) / H) * H, py = Math.round((DER / 2 - z.h / 2 + (r() - .5) * sy) / H) * H, o = olc(k, px / H, py / H, toplam, sayi, false); if (o.gorunur < S.gorunur || o.ortme > enOrt) continue;
      let taban = 0; const x0 = Math.floor(px / OLCEK), x1 = Math.ceil((px + z.w) / OLCEK), y0 = Math.floor(py / OLCEK), y1 = Math.ceil((py + z.h) / OLCEK); for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) taban = Math.max(taban, yuk[y * 64 + x] ?? 0); if (taban + zhi - zlo > bh - .5) continue;
      secim.push({ px, py, taban, x0, x1, y0, y1, puan: Math.abs(o.ortme - S.hedef * (r() + .5)) + r() * .12 });
    }
    secim.sort((a, b) => a.puan - b.puan); const uygun = secim.slice(0, 12).find(c => { say(k, c.px / H, c.py / H, toplam, sayi, 1); const iyi = konan.every(q => { if (q.kx + q.k.w < c.px / H || q.ky + q.k.h < c.py / H || q.kx > c.px / H + k.w || q.ky > c.py / H + k.h) return true; const o = olc(q.k, q.kx, q.ky, toplam, sayi, true); return o.gorunur >= S.gorunur && o.ortme <= (esya[q.id].acik ? .3 : S.ortme + .06); }); if (!iyi) say(k, c.px / H, c.py / H, toplam, sayi, -1); return iyi; }); if (!uygun) continue;
    const c = uygun, zemin = c.taban + (bh - (c.taban + zhi - zlo)) * (konan.length ? .12 : .2) * r(), cz = -bh / 2 + zemin - zlo; for (let y = c.y0; y < c.y1; y++) for (let x = c.x0; x < c.x1; x++) if (y * 64 + x < yuk.length) yuk[y * 64 + x] = zemin + (zhi - zlo) * .85;
    kat(z, ...ust, GEN, DER, c.px, c.py); const u = maske(z); u.x = c.px; u.y = c.py; const zy = izdusur(p.kati, m, 'yan', OLCEK), dx = c.px - z.x, dz = Math.round(YAN / 2 - cz * OLCEK); kat(zy, ...yan, GEN, YAN, zy.x + dx, zy.y + dz); const v = maske(zy); v.x = zy.x + dx; v.y = zy.y + dz;
    konan.push({ id, k, kx: c.px / H, ky: c.py / H, ust: u, yan: v, ic: dolgu(k), icYan: dolgu(kaba(zy)) }); alan += ayak * .7; if (ayak > 380) buyuk++; await ara(.14 + .7 * konan.length / hedef);
  }
  const muafiyet = konan.length < S.sayi[0] ? null : muafiyetKur(konan.map(q => q.id), seviye, r);
  if (!muafiyet) return bavulKur(seviye, { r, son, bekle }); // nadiren sığmaz ya da karışık olmaz; baştan kurulur
  for (const q of konan) Object.assign(q, olc(q.k, q.kx, q.ky, toplam, sayi, true));
  const U = algila(...ust, GEN, DER, r); await ara(.93); const Y = algila(...yan, GEN, YAN, r); await ara(1);
  return { seviye, senaryo, tur, muafiyet, acilar: { ust: { ...U, w: GEN, h: DER }, yan: { ...Y, w: GEN, h: YAN } }, esyalar: konan.map((q, no) => ({ no, id: q.id, gorunur: q.gorunur, ortme: q.ortme, ust: { ...q.ust, ic: q.ic, alan: q.k.alan }, yan: { ...q.yan, ic: q.icYan, alan: q.k.alan } })) };
}

/** Dokunulan noktadaki eşyalar; en olası olan başta. x, y görüntü pikseli, pay parmak payı (görüntü pikseli). Küçük eşya büyüğün üstünde öne geçer. */
export function dokunulan(bavul, aci, x, y, pay = 6) {
  const out = []; for (const e of bavul.esyalar) {
    const m = e[aci], ux = Math.round(x) - m.x, uy = Math.round(y) - m.y; let yakin = 1e9; const P = Math.ceil(pay); if (ux < -P || uy < -P || ux > m.w + P || uy > m.h + P) continue;
    for (let j = Math.max(0, uy - P); j <= Math.min(m.h - 1, uy + P); j++) for (let i = Math.max(0, ux - P); i <= Math.min(m.w - 1, ux + P); i++) if (m.m[j * m.w + i]) { const d = Math.hypot(i - ux, j - uy); if (d < yakin) yakin = d; }
    const icte = ux >= 0 && uy >= 0 && ux < m.w && uy < m.h && m.ic[(uy / H | 0) * (Math.ceil(m.w / H) + 1) + (ux / H | 0)]; if (yakin <= pay || icte) out.push({ e, tam: yakin <= pay, p: m.alan * (yakin < 1.5 ? 1 : yakin <= pay ? 3 : 10) });
  } return out.sort((a, b) => a.p - b.p).map(({ e, tam }) => ({ no: e.no, id: e.id, tam }));
}
/** Eşyanın dış hattı: maske yumuşatılıp eşik çizgisi hücre hücre izlenir. Sonuç: görüntü pikselinde kısa çizgiler. */
export function hat(m, adim = 2) {
  const P = 5, w = Math.ceil(m.w / adim) + P * 2, h = Math.ceil(m.h / adim) + P * 2, d = new Float32Array(w * h), E = .22, c = []; for (let y = 0; y < m.h; y++) for (let x = 0; x < m.w; x++) if (m.m[y * m.w + x]) d[((y / adim | 0) + P) * w + (x / adim | 0) + P] = 1;
  for (let i = 0; i < 4; i++) yay(d, w, h, 1.3);
  for (let y = 0; y < h - 1; y++) for (let x = 0; x < w - 1; x++) {
    const k = [d[y * w + x], d[y * w + x + 1], d[(y + 1) * w + x + 1], d[(y + 1) * w + x]], n = []; for (let i = 0; i < 4; i++) { const a = k[i], b = k[(i + 1) % 4]; if ((a > E) !== (b > E)) { const t = (E - a) / (b - a); n.push([[x + t, y], [x + 1, y + t], [x + 1 - t, y + 1], [x, y + 1 - t]][i]); } }
    for (let i = 0; i + 1 < n.length; i += 2) c.push([n[i][0], n[i][1], n[i + 1][0], n[i + 1][1]].map((v, j) => (v - P + .5) * adim + (j % 2 ? m.y : m.x)));
  } return c;
}
