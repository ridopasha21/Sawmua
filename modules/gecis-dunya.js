// Bölüm geçişindeki dünya: karalar ışık noktası, Türkiye ve ticaret yolları altın, uçaklar yolların üstünde, arkada ay.
// Düz tuvale çizilir (sahnenin motorunu beklemez); görünüm değişmeyen ay ve küre zemini bir kez, noktalar her karede çizilir.
import { KARA, TURKIYE } from './gecis-dunya-noktalari.js';

const RAD = Math.PI / 180, R = 2, EV = [32, 39], NOKTA = 30000, YURT = 3400, YOLDA = 460;
export const LIMAN = [[4.5, 51.9], [121.5, 31.2], [-74, 40.7], [103.8, 1.3], [55.3, 25.2], [-46.3, -24], [18.4, -33.9], [37.6, 55.7], [39.7, -4], [139.8, 35.6], [-0.1, 51.5], [72.8, 19], [-3.7, 40.4], [77, 43], [3.4, 6.4]];
// liman, geçiş başındaki yeri (0 Türkiye, 1 liman; eksiyse sırası gelince kalkar), hız (saniyede; artı: Türkiye'den gidiş, eksi: Türkiye'ye geliş)
export const UCUS = [[1, .04, .115], [6, .045, .11], [2, .40, -.10], [3, .43, -.115], [5, .36, -.09], [13, -.25, .16], [8, -.27, .16]];
/** Kameranın başladığı an (sn; bütün yolculuk 0-9,6): dünya dönmüş, altın Türkiye'ye yaklaşılıyor. */
export const BAS = 6.9;
/** gecis-ucak-ust.webp'in yarım kenarı, uçağın kendi metresiyle. */
export const UCAK_YARI = 34;

const ara = (a, b, k) => a + (b - a) * k, sik = k => Math.min(1, Math.max(0, k)), yumusak = (a, b, x) => { const k = sik((x - a) / (b - a)); return k * k * (3 - 2 * k); }, agir = (a, b, x) => { const k = sik((x - a) / (b - a)); return k * k * k * (k * (k * 6 - 15) + 10); };
const ic = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], carp = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], birim = a => { const u = Math.hypot(...a) || 1; return a.map(v => v / u); };
const kure = (boylam, enlem) => { const a = boylam * RAD, b = enlem * RAD; return [Math.cos(b) * Math.sin(a), Math.sin(b), Math.cos(b) * Math.cos(a)]; };
const rastgele = t => () => { t = t + 0x6D2B79F5 | 0; let r = Math.imul(t ^ t >>> 15, 1 | t); r = r + Math.imul(r ^ r >>> 7, 61 | r) ^ r; return ((r ^ r >>> 14) >>> 0) / 4294967296; };
const renk = (r, g, b, k = 1) => `rgb(${[r, g, b].map(v => Math.round(255 * sik(v * k))).join()})`;
/** Türkiye'den limana giden yayın s (0..1) noktası. */
function yol(liman, s) { const a = kure(...EV), b = kure(...LIMAN[liman]), w = Math.acos(ic(a, b)), h = R * (1 + Math.sin(s * Math.PI) * (.05 + w * .17)) / Math.sin(w), p = Math.sin((1 - s) * w) * h, q = Math.sin(s * w) * h; return a.map((v, i) => v * p + b[i] * q); }

const SEVIYE = 7, RENK = [[.42, .86, .82], [1, .90, .66], [1, .70, .28], [1, .74, .32]];   // kara, kent ışığı, Türkiye, yol
let N = 0, yer, sans, tur, zemin;
/** Noktaları ve küre zeminini bir kez kurar; sayfa boştayken çağrılır. */
export function hazirla() {
  if (yer) return;
  const r = rastgele(3), bit = (d, n) => d.charCodeAt(n >> 3) >> (n & 7) & 1, k = atob(KARA), t = atob(TURKIYE), l = [], ekle = (p, c, a, b) => l.push([p, c, a, b]);
  const turk = (bo, en) => { const x = Math.floor((bo - 25.5) * 20), y = Math.floor((42.5 - en) * 20); return x >= 0 && y >= 0 && x < 390 && y < 140 && bit(t, y * 390 + x); };
  while (l.length < NOKTA) { const z = r() * 1.86 - .86, bo = r() * 360 - 180, en = Math.asin(z) / RAD; if (bit(k, ((90 - en) * 2 | 0) * 720 + ((bo + 180) * 2 | 0)) && !turk(bo, en)) ekle(kure(bo, en).map(v => v * R), r() < .07 ? 1 : 0, r(), r()); }
  for (let i = 0; i < YURT;) { const bo = 25.5 + r() * 19.5, en = 35.5 + r() * 7; if (turk(bo, en)) { ekle(kure(bo, en).map(v => v * R * 1.002), 2, r(), r()); i++; } }
  LIMAN.forEach((_, j) => { for (let i = 0; i < YOLDA; i++) { const s = r() ** .9; ekle(yol(j, s).map(v => v + (r() - .5) * .008), 3, s, j * .37 % 1); } });
  N = l.length; yer = new Float32Array(N * 3); sans = new Float32Array(N * 2); tur = new Uint8Array(N);
  l.forEach(([p, c, a, b], i) => { yer.set(p, i * 3); tur[i] = c; sans[i * 2] = a; sans[i * 2 + 1] = b; });
  // Küre ve çevresindeki parıltı: ışık kameraya bağlı olduğundan dönünce değişmez
  const E = 480, g = new ImageData(E, E), D = g.data, G = 9, sinir = R / Math.sqrt(G * G - R * R), [lx, ly, lz] = birim([-.7, .55, .5]);
  for (let y = 0, o = 0; y < E; y++) for (let x = 0; x < E; x++, o += 4) {
    const a = (x + .5) / E * 3.4 - 1.7, b = 1.7 - (y + .5) / E * 3.4, m = Math.sqrt(a * a + b * b); if (m > 1.7) continue;
    const u = a * sinir, v = b * sinir, k = 1 / Math.sqrt(u * u + v * v + 1), dis = G * G * k * k - G * G + R * R, dolu = sik((1 - m) * E / 3.4 + .5); let r0 = 0, g0 = 0, b0 = 0, al = 0;
    if (dolu < 1) { const h = Math.sqrt(Math.max(0, G * G - G * G * k * k)) - R, p = Math.exp(-h * 11) * .55, q = Math.exp(-h * 3) * .35 * sik((1.68 - m) * 3); r0 = .16 * p + .08 * q; g0 = .62 * p + .30 * q; b0 = .60 * p + .32 * q; al = Math.max(g0, b0); }
    if (dolu > 0) {
      const s = G * k - Math.sqrt(Math.max(0, dis)), nx = u * k * s / R, ny = v * k * s / R, nz = (G - k * s) / R, is = Math.max(0, nx * lx + ny * ly + nz * lz), yuz = Math.max(0, nz * k - nx * u * k - ny * v * k), ke = (1 - yuz) ** 3.2 * (.35 + is), pr = is ** 40 * .22, z = .35 + 1.3 * is;
      r0 += (.010 * z + .10 * ke + .5 * pr - r0) * dolu; g0 += (.040 * z + .36 * ke + .8 * pr - g0) * dolu; b0 += (.050 * z + .36 * ke + .8 * pr - b0) * dolu; al += (1 - al) * dolu;
    }
    if (al < .004) continue; const f = 255 / al; D[o] = r0 * f; D[o + 1] = g0 * f; D[o + 2] = b0 * f; D[o + 3] = 255 * al;
  }
  zemin = document.createElement('canvas'); zemin.width = zemin.height = E; zemin.getContext('2d').putImageData(g, 0, 0);
}
// Gök, ay ve ayın parıltısı; geçiş boyunca aynı kalır
function gokCiz(c, en, boy, dik, tan, ay) {
  const Y = boy / 2, d = c.createRadialGradient(en / 2, Y, 0, en / 2, Y, Y * 1.6), mx = en / 2 + ara(-.52, -.17, dik) / tan * Y, my = Y - ara(.24, .40, dik) / tan * Y, ra = ara(.055, .06, dik), mr = ra / tan * Y;
  for (let i = 0; i <= 12; i++) { const p = Math.exp(-i / 12 * 1.6 * .9); d.addColorStop(i / 12, renk(.010 + .02 * p, .030 + .07 * p, .038 + .075 * p)); }
  c.fillStyle = d; c.fillRect(0, 0, en, boy);
  c.globalCompositeOperation = 'lighter'; const uz = 1.1 / tan * Y, p = c.createRadialGradient(mx, my, 0, mx, my, uz);
  for (let i = 0; i <= 24; i++) { const s = (i / 24) ** 2, a = s * 1.1, q = Math.exp(-Math.max(0, a - ra) * 17) * .34, w = (Math.exp(-a * 3.2) - Math.exp(-3.52)) * .35; p.addColorStop(s, renk(.40 * q + .12 * w, .45 * q + .3 * w, .38 * q + .28 * w)); }
  c.fillStyle = p; c.fillRect(0, 0, en, boy); c.globalCompositeOperation = 'source-over';
  if (!ay?.naturalWidth && !ay?.width) return;
  const E = 300, t = document.createElement('canvas'); t.width = t.height = E; const q = t.getContext('2d', { willReadFrequently: true }); q.drawImage(ay, 0, 0, E, E);
  try {   // resmin noktaları okunamazsa ay olduğu gibi çizilir
    const v = q.getImageData(0, 0, E, E), D = v.data;
    for (let i = 0; i < E * E; i++) { const m = Math.hypot((i % E + .5) / E * 2 - 1, ((i / E | 0) + .5) / E * 2 - 1); for (let e = 0; e < 3; e++) { const s = D[i * 4 + e] / 255; D[i * 4 + e] = 255 * sik([.06, .11, .11][e] + s * s * [1.33, 1.3, 1.23][e]); } D[i * 4 + 3] = 255 * sik((1 - m) * E / 3); }
    q.putImageData(v, 0, 0);
  } catch {}
  c.imageSmoothingQuality = 'high'; c.drawImage(t, mx - mr, my - mr, mr * 2, mr * 2);
}
/** Tuvali hazırlar; dönen işlev geçişin başından s saniye sonrasını çizer. ay ve ucak: yüklenmiş resimler. */
export function dunya(tuval, en, boy, kat = 1, { ay, ucak } = {}) {
  hazirla(); tuval.width = en * kat; tuval.height = boy * kat;
  const c = tuval.getContext('2d'), gok = document.createElement('canvas'), dik = yumusak(1.25, .6, en / boy), tan = ara(.36, .5, dik), Y = tuval.height / 2, X = tuval.width / 2, F = Y / tan;
  gok.width = tuval.width; gok.height = tuval.height; gokCiz(gok.getContext('2d'), gok.width, gok.height, dik, tan, ay);
  const ex = new Float32Array(N), ey = new Float32Array(N), eb = new Float32Array(N), sonraki = new Int32Array(N), bas = new Int32Array(RENK.length * SEVIYE);
  let adim = 1, yavas = 0;   // zayıf cihazda karaların yarısı çizilir
  return s => {
    const t0 = performance.now(), t = BAS + s, gel = 1 - (1 - sik(s / .7)) ** 3, boylam = ara(-62 + t * 15, 33, agir(1.5, 7.5, t)), enlem = ara(18, 36, agir(2, 8, t)), uzak = ara(ara(7.4, 10.6, dik), ara(4.6, 6.2, dik), agir(5.4, 9.6, t));
    const geri = kure(boylam, enlem), sag = birim(carp([0, 1, 0], geri)), yuk = carp(geri, sag), lamba = birim(geri.map((v, i) => v * .5 - sag[i] * .7 + yuk[i] * .55)), [gx, gy, gz] = geri, [sx, sy, sz] = sag, [ux, uy, uz] = yuk, [lx, ly, lz] = lamba, ufuk = R * R / uzak;
    // Ekrandaki yer; öbür yüzde kalan nokta null
    const izdus = (p, ek = 0) => { const d = ic(p, geri), z = uzak - d, a = ic(p, sag), b = ic(p, yuk); if (!ek && d < ufuk && Math.hypot(a, b) / z < R / Math.sqrt(uzak * uzak - R * R)) return null; return [X + a / z * F, Y - b / z * F, z]; };
    c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'source-over'; c.drawImage(gok, 0, 0);
    const kenar = R / Math.sqrt(uzak * uzak - R * R) * F, z2 = kenar * 1.7; c.globalAlpha = gel; c.imageSmoothingQuality = 'high'; c.drawImage(zemin, X - z2, Y - z2, z2 * 2, z2 * 2); c.globalAlpha = 1;
    c.globalCompositeOperation = 'lighter'; c.strokeStyle = renk(.3, .9, .85, .055 * gel); c.lineWidth = kat * .8; c.beginPath();
    for (let i = -5; i < 18; i++) { let kalem = false; for (let j = 0; j <= 48; j++) { const p = (i < 6 ? kure(j * 7.5, i * 15) : kure((i - 6) * 30 + (j > 24 ? 15 : 0), (j > 24 ? 36 - j : j - 12) * 7.5)).map(v => v * R), q = ic(p, geri) > ufuk && izdus(p); if (q) kalem ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1]); kalem = !!q; } }
    c.stroke(); bas.fill(-1);
    const sac = (1 - gel) * .9, gk = Math.min(1, gel * 1.2);
    for (let i = 0; i < N; i++) {
      const T = tur[i]; if (T < 2 && adim > 1 && i & 1) continue;
      const a = sans[i * 2], b = sans[i * 2 + 1], ac = 1 + sac * a * a; let x = yer[i * 3], y = yer[i * 3 + 1], z = yer[i * 3 + 2], g; const d = x * gx + y * gy + z * gz;
      const u = x * sx + y * sy + z * sz, v = x * ux + y * uy + z * uz, w = uzak - d * ac;
      if (T === 3) {
        if (d < ufuk && u * u + v * v < kenar * kenar / F / F * w * w) continue;
        const q = (t * .17 + b * 3) % 1, h = .16 + 1.6 * (Math.exp(-Math.abs(a - q) * 26) + .55 * Math.exp(-Math.abs(a - (q + .5) % 1) * 30)); g = h * 1.1; eb[i] = (.011 + .010 * Math.min(1, h)) * F / w;
      } else {
        const yuz = (d * uzak / R - R) / Math.sqrt(uzak * uzak - 2 * uzak * d + R * R); if (yuz < 0) continue;
        g = [.62, 1.1, .95][T] * (.55 + .45 * (Math.max(0, (x * lx + y * ly + z * lz) / R) + .12)) * (.8 + .2 * Math.sin(t * (1 + a * 2) + b * 50)) * Math.min(1, yuz * 7.2 + .05); eb[i] = (T === 2 ? .0085 : .0135) * F / w * (T < 2 ? adim ** .5 : 1);
      }
      g *= gk * .96; let boyu = eb[i] * .7; if (boyu < .9) { g *= boyu * boyu / .81; boyu = .9; }
      eb[i] = boyu; ex[i] = X + u * ac / w * F - boyu / 2; ey[i] = Y - v * ac / w * F - boyu / 2;
      const k = T * SEVIYE + Math.min(SEVIYE - 1, g * SEVIYE | 0); sonraki[i] = bas[k]; bas[k] = i;
    }
    for (let k = 0; k < bas.length; k++) { if (bas[k] < 0) continue; c.fillStyle = renk(...RENK[k / SEVIYE | 0], (k % SEVIYE + .5) / SEVIYE * 1.25); for (let i = bas[k]; i >= 0; i = sonraki[i]) c.fillRect(ex[i], ey[i], eb[i], eb[i]); }
    c.globalCompositeOperation = 'source-over';
    if (ucak?.naturalWidth || ucak?.width) for (const [l, ilk, hiz] of UCUS) {
      const q = sik(ilk + s * hiz), yon = Math.sign(hiz), m = .0062 * Math.min(1, Math.min(q, 1 - q) * 9) * gel * UCAK_YARI; if (m < .01) continue;
      const p = yol(l, q), ust = birim(p), ileri0 = birim(yol(l, sik(q + yon * .01)).map((v, e) => v - p[e])), yan = birim(carp(ileri0, ust)), ileri = carp(ust, yan), o = p.map((v, e) => v + ust[e] * .03), O = izdus(o); if (!O) continue;
      const A = izdus(o.map((v, e) => v + ileri[e] * m), 1), B = izdus(o.map((v, e) => v + yan[e] * m), 1);
      c.setTransform(A[0] - O[0], A[1] - O[1], B[0] - O[0], B[1] - O[1], O[0], O[1]); c.imageSmoothingQuality = 'high'; c.drawImage(ucak, -1, -1, 2, 2);
    }
    if (performance.now() - t0 > 14 && ++yavas > 3) adim = 2;
  };
}
