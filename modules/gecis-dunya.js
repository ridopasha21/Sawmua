// Bölüm geçişindeki dünya: karalar ışık noktası, Türkiye ve ticaret yolları altın, uçaklar yolların üstünde, arkada ay.
// Düz tuvale çizilir (sahnenin motorunu beklemez); görünüm değişmeyen ay ve küre zemini bir kez, noktalar her karede çizilir.
import { KARA, TURKIYE } from './gecis-dunya-noktalari.js';

const RAD = Math.PI / 180, R = 2, EV = [32, 39], NOKTA = 30000, YURT = 4200, TOZ = 520;
export const LIMAN = [[4.5, 51.9], [121.5, 31.2], [-74, 40.7], [103.8, 1.3], [55.3, 25.2], [-46.3, -24], [18.4, -33.9], [37.6, 55.7], [39.7, -4], [139.8, 35.6], [-0.1, 51.5], [72.8, 19], [-3.7, 40.4], [77, 43], [3.4, 6.4]];
/** Sahnenin tamamlandığı an (sn): dünya dönüp durulmuş, uçaklar inmiş ya da uzaklaşmış, altın Türkiye ortada. Sayfa bu durgunlukta değişir. */
export const SON = 6.4;
// liman, yolun neresinden neresine (0 Türkiye, 1 liman), kalkış ve varış anı (sn). Hiçbiri ötekinin üstünden geçmez.
export const UCUS = [[2, .56, .02, 1.7, 5.4], [6, .02, .47, 2.0, 6.0], [4, .98, .04, 2.6, 5.8], [1, .02, .44, 2.7, 6.3], [14, .98, .03, 2.9, 6.1]];
/** gecis-ucak-ust.webp'in yarım kenarı, uçağın kendi metresiyle. */
export const UCAK_YARI = 34;
const UCAK_BOY = .0027, TOZ_RENK = Array.from({ length: 16 }, (_, i) => `rgba(255,${168 + i * 3},${52 + i * 5},${(i + .8) / 16.8})`);

const ara = (a, b, k) => a + (b - a) * k, sik = k => Math.min(1, Math.max(0, k)), yumusak = (a, b, x) => { const k = sik((x - a) / (b - a)); return k * k * (3 - 2 * k); }, agir = (a, b, x) => { const k = sik((x - a) / (b - a)); return k * k * k * (k * (k * 6 - 15) + 10); };
const ic = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], carp = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], birim = a => { const u = Math.hypot(...a) || 1; return a.map(v => v / u); };
const kure = (boylam, enlem) => { const a = boylam * RAD, b = enlem * RAD; return [Math.cos(b) * Math.sin(a), Math.sin(b), Math.cos(b) * Math.cos(a)]; };
const rastgele = t => () => { t = t + 0x6D2B79F5 | 0; let r = Math.imul(t ^ t >>> 15, 1 | t); r = r + Math.imul(r ^ r >>> 7, 61 | r) ^ r; return ((r ^ r >>> 14) >>> 0) / 4294967296; };
const renk = (r, g, b, k = 1) => `rgb(${[r, g, b].map(v => Math.round(255 * sik(v * k))).join()})`;
/** Türkiye'den limana giden yayın s (0..1) noktası. */
function yol(liman, s) { const a = kure(...EV), b = kure(...LIMAN[liman]), w = Math.acos(ic(a, b)), h = R * (1 + Math.sin(s * Math.PI) * (.05 + w * .17)) / Math.sin(w), p = Math.sin((1 - s) * w) * h, q = Math.sin(s * w) * h; return a.map((v, i) => v * p + b[i] * q); }

const SEVIYE = 9, RENK = [[.42, .86, .82], [1, .90, .66], [1, .70, .28]];   // kara, kent ışığı, Türkiye
let N = 0, yer, sans, tur, zemin, yollar, toz;
/** Noktaları ve küre zeminini bir kez kurar; sayfa boştayken çağrılır. */
export function hazirla() {
  if (yer) return;
  const r = rastgele(3), bit = (d, n) => d.charCodeAt(n >> 3) >> (n & 7) & 1, k = atob(KARA), t = atob(TURKIYE), l = [], ekle = (p, c, a, b) => l.push([p, c, a, b]);
  const turk = (bo, en) => { const x = Math.floor((bo - 25.5) * 20), y = Math.floor((42.5 - en) * 20); return x >= 0 && y >= 0 && x < 390 && y < 140 && bit(t, y * 390 + x); };
  while (l.length < NOKTA) { const z = r() * 1.86 - .86, bo = r() * 360 - 180, en = Math.asin(z) / RAD; if (bit(k, ((90 - en) * 2 | 0) * 720 + ((bo + 180) * 2 | 0)) && !turk(bo, en)) ekle(kure(bo, en).map(v => v * R), r() < .07 ? 1 : 0, r(), r()); }
  for (let i = 0; i < YURT;) { const bo = 25.5 + r() * 19.5, en = 35.5 + r() * 7; if (turk(bo, en)) { ekle(kure(bo, en).map(v => v * R * 1.002), 2, r(), r()); i++; } }
  yollar = LIMAN.map((_, j) => Array.from({ length: 49 }, (_, i) => yol(j, i / 48)));
  // Altın tozu: her uçuşun yoluna serpilir; uçak geçince yanar, sonra dağılarak söner
  toz = UCUS.map(([j, a, b]) => Array.from({ length: TOZ }, () => { const e = ara(a, b, r()), u = [r(), r(), r()].map(v => (v + r() + r() - 1.5) * .11); return { e, p: yol(j, e), u, f: r() * 6.3, b: .5 + r() ** 5 * 1.5 }; }));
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
/** Tuvali hazırlar; dönen işlev geçişin başından o kadar saniye sonrasını çizer. ay ve ucak: yüklenmiş resimler; bas: sahnenin başlayacağı an (0 baştan). */
export function dunya(tuval, en, boy, kat = 1, { ay, ucak, bas: ilkAn = 0 } = {}) {
  hazirla(); tuval.width = en * kat; tuval.height = boy * kat;
  const c = tuval.getContext('2d'), gok = document.createElement('canvas'), dik = yumusak(1.25, .6, en / boy), tan = ara(.36, .5, dik), Y = tuval.height / 2, X = tuval.width / 2, F = Y / tan;
  gok.width = tuval.width; gok.height = tuval.height; gokCiz(gok.getContext('2d'), gok.width, gok.height, dik, tan, ay);
  const ex = new Float32Array(N), ey = new Float32Array(N), eb = new Float32Array(N), sonraki = new Int32Array(N), bas = new Int32Array(RENK.length * SEVIYE);
  let adim = 1, yavas = 0;   // zayıf cihazda karaların yarısı çizilir
  return gecen => {
    const t0 = performance.now(), s = ilkAn + gecen, gel = yumusak(0, .9, gecen), boylam = ara(-64, 35, 1 - (1 - sik(s / SON)) ** 2.2), yak = agir(.6, SON, s), enlem = ara(18, 38.6, agir(0, SON * .85, s)), uzak = ara(ara(7.6, 10.8, dik), ara(4.4, 5.6, dik), yak);   // dünya dönerek gelir, yavaşlarken Türkiye'ye yaklaşılır
    const geri = kure(boylam, enlem), sag = birim(carp([0, 1, 0], geri)), yuk = carp(geri, sag), lamba = birim(geri.map((v, i) => v * .5 - sag[i] * .7 + yuk[i] * .55)), [gx, gy, gz] = geri, [sx, sy, sz] = sag, [ux, uy, uz] = yuk, [lx, ly, lz] = lamba, ufuk = R * R / uzak;
    // Ekrandaki yer; öbür yüzde kalan nokta null
    const izdus = (p, ek = 0) => { const d = ic(p, geri), z = uzak - d, a = ic(p, sag), b = ic(p, yuk); if (!ek && d < ufuk && Math.hypot(a, b) / z < R / Math.sqrt(uzak * uzak - R * R)) return null; return [X + a / z * F, Y - b / z * F, z]; };
    c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'source-over'; c.drawImage(gok, 0, 0);
    const kenar = R / Math.sqrt(uzak * uzak - R * R) * F, z2 = kenar * 1.7; c.globalAlpha = gel; c.imageSmoothingQuality = 'high'; c.drawImage(zemin, X - z2, Y - z2, z2 * 2, z2 * 2); c.globalAlpha = 1;
    c.globalCompositeOperation = 'lighter'; c.strokeStyle = renk(.3, .9, .85, .05 * gel); c.lineWidth = kat * .8; c.beginPath();
    for (let i = -5; i < 18; i++) { let kalem = false; for (let j = 0; j <= 48; j++) { const p = (i < 6 ? kure(j * 7.5, i * 15) : kure((i - 6) * 30 + (j > 24 ? 15 : 0), (j > 24 ? 36 - j : j - 12) * 7.5)).map(v => v * R), q = ic(p, geri) > ufuk && izdus(p); if (q) kalem ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1]); kalem = !!q; } }
    c.stroke(); bas.fill(-1);
    const yurt = .82 + .26 * yumusak(3, SON, s);   // uçaklar geldikçe Türkiye hafifçe parlar
    for (let i = 0; i < N; i++) {
      const T = tur[i]; if (T < 2 && adim > 1 && i & 1) continue;
      const a = sans[i * 2], b = sans[i * 2 + 1], x = yer[i * 3], y = yer[i * 3 + 1], z = yer[i * 3 + 2], d = x * gx + y * gy + z * gz, yuz = (d * uzak / R - R) / Math.sqrt(uzak * uzak - 2 * uzak * d + R * R); if (yuz < 0) continue;
      const w = uzak - d, u = x * sx + y * sy + z * sz, v = x * ux + y * uy + z * uz;
      let g = [.55 - .17 * yak, 1 - .3 * yak, yurt][T] * (.55 + .45 * (Math.max(0, (x * lx + y * ly + z * lz) / R) + .12)) * (.86 + .14 * Math.sin(s * (.8 + a * 1.4) + b * 50)) * Math.min(1, yuz * 7.2 + .05) * gel * (T === 2 ? .22 + .78 * yumusak(0, .5, s - .7 - b * 1.5) + 1.1 * Math.exp(-(((s - 1.1 - b * 1.5) / .16) ** 2)) : 1), boyu = (T === 2 ? .0078 : .0115) * .7 * F / w * (T < 2 ? adim ** .5 : 1);
      if (boyu < .9) { g *= boyu * boyu / .81; boyu = .9; }
      eb[i] = boyu; ex[i] = X + u / w * F - boyu / 2; ey[i] = Y - v / w * F - boyu / 2;
      const k = T * SEVIYE + Math.min(SEVIYE - 1, g * SEVIYE | 0); sonraki[i] = bas[k]; bas[k] = i;
    }
    for (let k = 0; k < bas.length; k++) { if (bas[k] < 0) continue; c.fillStyle = renk(...RENK[k / SEVIYE | 0], (k % SEVIYE + .5) / SEVIYE * 1.25); for (let i = bas[k]; i >= 0; i = sonraki[i]) c.fillRect(ex[i], ey[i], eb[i], eb[i]); }
    // Türkiye'nin çevresine yayılan sıcak ışık
    { const p = izdus(kure(35, 39).map(v => v * R)), a = p && yumusak(1, 3, s) * (.8 + .2 * Math.sin(s * 1.6)) * .30; if (a) { const q = F / p[2] * .75, g = c.createRadialGradient(0, 0, 0, 0, 0, q); for (const [i, k] of [[0, 1], [.35, .5], [.7, .12], [1, 0]]) g.addColorStop(i, `rgba(255,170,60,${k * a})`); c.save(); c.translate(p[0], p[1]); c.scale(1, .62); c.fillStyle = g; c.fillRect(-q, -q, q * 2, q * 2); c.restore(); } }
    // Yollar: önce Türkiye'den dışarı uzayan çok soluk çizgiler
    c.lineCap = 'butt'; c.lineJoin = 'round'; c.lineWidth = kat * .8;
    for (const [n, y] of yollar.entries()) {
      const acil = yumusak(1.4 + n * .06, 3.2 + n * .06, s), q = y.slice(0, 1 + Math.round(48 * acil)).map(p => izdus(p)), son = q.findLast(Boolean); if (!acil || !q[0] || son === q[0]) continue;
      const g = c.createLinearGradient(q[0][0], q[0][1], son[0], son[1]); for (const [i, k] of [[0, .34], [.4, .2], [1, 0]]) g.addColorStop(i, `rgba(255,190,92,${k})`);
      c.strokeStyle = g; c.beginPath(); let kalem = false; for (const p of q) { if (p) kalem ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]); kalem = !!p; } c.stroke();
    }
    for (const [n, [l, ilk, son, ta, tb]] of UCUS.entries()) {
      const x = sik((s - ta) / (tb - ta)); if (!x) continue;
      const q = ara(ilk, son, x * x * (3 - 2 * x)), yon = Math.sign(son - ilk), gor = yumusak(0, .12, x) * yumusak(1, .86, x) * yumusak(.05, .15, q * (l === 4 ? .6 : 1)), sonra = Math.max(0, s - tb), yanik = Math.exp(-sonra * .5);
      // Sihirli yol: uçağın ardında önce sıcak bir ışık, sonra dağılan altın tozu
      for (const [en, k] of [[6, .07], [3, .14], [1.2, .75]]) { let once = null; c.lineWidth = kat * en; for (let i = 0; i <= 26; i++) { const e = q - yon * (1 - i / 26) * .26, p = e * yon >= ilk * yon && izdus(yol(l, e)); if (p && once) { c.strokeStyle = `rgba(255,184,84,${(i / 26) ** 2 * k * gor})`; c.beginPath(); c.moveTo(once[0], once[1]); c.lineTo(p[0], p[1]); c.stroke(); } once = p; } }
      for (const z of toz[n]) {
        const ard = (q - z.e) * yon; if (ard < 0) continue;
        const dag = .12 + Math.min(1, ard * 1.5 + sonra * .1), p = izdus(z.p.map((v, i) => v + z.u[i] * dag)); if (!p) continue;
        const par = (.30 + .9 * Math.exp(-ard * 7)) * yanik * z.b * (.45 + .55 * Math.sin(s * 3.2 + z.f) ** 2) * yumusak(0, .012, ard); if (par < .03) continue;
        const b = Math.max(1, F / p[2] * .0075 * (.6 + z.b * .5)); c.fillStyle = TOZ_RENK[Math.min(15, par * 16 | 0)]; c.fillRect(p[0] - b / 2, p[1] - b / 2, b, b);
        if (z.b > 1.45 && par > .5) { c.fillRect(p[0] - b * 1.6, p[1] - b * .14, b * 3.2, b * .28); c.fillRect(p[0] - b * .14, p[1] - b * 1.6, b * .28, b * 3.2); }   // pırıltı
      }
      if (gor < .01 || !(ucak?.naturalWidth || ucak?.width)) continue;
      const m = UCAK_BOY * UCAK_YARI, p = yol(l, q), ust = birim(p), ileri0 = birim(yol(l, sik(q + yon * .01)).map((v, e) => v - p[e])), yan = birim(carp(ileri0, ust)), ileri = carp(ust, yan), o = p.map((v, e) => v + ust[e] * .02), O = izdus(o); if (!O) continue;
      const A = izdus(o.map((v, e) => v + ileri[e] * m), 1), B = izdus(o.map((v, e) => v + yan[e] * m), 1);
      c.save(); c.globalCompositeOperation = 'source-over'; c.globalAlpha = gor * .92; c.setTransform(A[0] - O[0], A[1] - O[1], B[0] - O[0], B[1] - O[1], O[0], O[1]); c.imageSmoothingQuality = 'high'; c.drawImage(ucak, -1, -1, 2, 2); c.restore();
    }
    if (performance.now() - t0 > 14 && ++yavas > 3) adim = 2;
  };
}
