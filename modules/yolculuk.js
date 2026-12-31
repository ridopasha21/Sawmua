// scripts/acilis/modeller.mjs, govde() ile bu dört modeli alır. Altın kutu her taşıtta aynı ölçüdedir.
// Parçacık ve WebGL işlevleri önceki sürüme aittir. Yeni oynatıcı bu modülü tarayıcıya yüklemez.

export const GOVDE = 34000, KUTU = 7000, TANE = GOVDE + KUTU, YER = 14000, YILDIZ = 900;
// Taşıtlar metreyle çizilir. olcek: metreden sahneye. kutu: altın kutunun yeri (metre; x, taban, z). cer: kadraja giren kısım (metre; x, y, z uçları).
export const TASITLAR = [
  { ad: 'Çekici', olcek: .41, y: 0, hiz: 3.6, kutu: [-.95, 1.26, 0], cer: [-7.6, 8.4, 0, 4.2, -1.3, 1.3], bakis: [.74, 1.02], egim: .045 },
  { ad: 'Gemi', olcek: .075, y: 0, hiz: .55, kutu: [6.4, 12.7, 6.3], cer: [-49, 51, 0, 25, -8, 8], bakis: [.72, .95], egim: .075 },
  { ad: 'Uçak', olcek: .11, y: 2.05, hiz: 5, kutu: [13.6, -1.62, .9], cer: [-32, 32, -5, 10, -12, 19], bakis: [.62, .92], egim: .06 },
  { ad: 'Tren', olcek: .2, y: 0, hiz: 4.6, kutu: [-8.6, 1.2, 0], cer: [-15, 19.6, 0, 5.4, -1.5, 1.5], bakis: [.84, 1.08], egim: .05 },
];
/** Malzemeler; renkleri gölgelendiricideki listede aynı sırayla durur. */
export const BEYAZ = 0, PETROL = 1, KOYU = 2, CAM = 3, METAL = 4, ALTIN = 5, PAS = 6, MAVI = 7, KUM = 8, GRI = 9, ISIK = 10, KIRMIZI = 11, OLUK = 16;   // + OLUK: oluklu sac

const rastgele = t => () => { t = t + 0x6D2B79F5 | 0; let r = Math.imul(t ^ t >>> 15, 1 | t); r = r + Math.imul(r ^ r >>> 7, 61 | r) ^ r; return ((r ^ r >>> 14) >>> 0) / 4294967296; };
const eksi = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const carp = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const birim = a => { const u = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / u, a[1] / u, a[2] / u]; };
const ara = (a, b, k) => a + (b - a) * k;
const ara3 = (a, b, k) => [ara(a[0], b[0], k), ara(a[1], b[1], k), ara(a[2], b[2], k)];
const yumusak = (a, b, x) => { const k = Math.min(1, Math.max(0, (x - a) / (b - a))); return k * k * (3 - 2 * k); };
const deger = (f, ...a) => typeof f === 'function' ? f(...a) : f;
const DAIRE = Math.PI * 2;

// Yüzeyler üçgenlerle kurulur (dolu gövde); tozlar sonra bu üçgenlerin üstüne serpilir.
// Köşe: x, y, z, nx, ny, nz, malzeme, teker merkezi x ve y (teker değilse YOK). ek: yüzeyde olmayan ışıklar: x, y, z, malzeme, parlaklık.
const YOK = 1e4;
function cizim(cizgiEni) {
  const kose = [], ek = [];
  let merkez = null;
  const at = (p, n, m) => kose.push(p[0], p[1], p[2], n[0], n[1], n[2], m, merkez ? merkez[0] : YOK, merkez ? merkez[1] : YOK);
  const c = {
    kose, ek,
    // f(u, v) yüzeyi nu x nv gözle örülür; mat bir işlev olabilir (x, y, z), null dönen göz boş kalır.
    ag([nu, nv], f, mat, duz = false) {
      const p = [], n = [];
      for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) {
        const u = i / nu, v = j / nv, q = f(u, v); p.push(q);
        if (!duz) { const s = u > .5 ? -.002 : .002, t = v > .5 ? -.002 : .002, k = carp(eksi(f(u + s, v), q), eksi(f(u, v + t), q)); n.push(birim(s * t < 0 ? k.map(x => -x) : k)); }
      }
      for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) {
        const a = i * (nv + 1) + j, b = a + nv + 1, k = [a, b, b + 1, a + 1], o = [0, 1, 2].map(e => (p[a][e] + p[b][e] + p[b + 1][e] + p[a + 1][e]) / 4), m = deger(mat, ...o);
        if (m === null) continue;
        let g; if (duz) { g = birim(carp(eksi(p[b], p[a]), eksi(p[a + 1], p[a]))); if (!(g[0] || g[1] || g[2])) g = birim(carp(eksi(p[b + 1], p[a]), eksi(p[b], p[a]))); }
        for (const e of [0, 1, 2, 0, 2, 3]) at(p[k[e]], duz ? g : n[k[e]], m);
      }
    },
    egri(bol, f, mat = BEYAZ) { c.ag(bol, f, mat); },
    yuz(p, mat = BEYAZ, bol = [1, 1]) { c.ag(bol, (u, v) => ara3(ara3(p[0], p[1], u), ara3(p[3], p[2], u), v), mat, true); },
    // Çizgi: yüzeye yatık ince şerit; n verilmezse ince çubuk.
    cizgi(a, b, n, mat = BEYAZ, kat = 1) {
      const e = cizgiEni * kat / 2, y = eksi(b, a), serit = (g, o) => { const k = [[a, -1], [b, -1], [b, 1], [a, 1]].map(([p, s]) => [p[0] + g[0] * e * s + o[0], p[1] + g[1] * e * s + o[1], p[2] + g[2] * e * s + o[2]]); c.yuz(k, mat); };
      if (n) { n = birim(n); serit(birim(carp(n, y)), n.map(v => v * cizgiEni * .4)); return; }
      const g = birim(carp(y, Math.abs(y[1]) > Math.abs(y[0]) ? [1, 0, .3] : [0, 1, .2])); serit(g, [0, 0, 0]); serit(birim(carp(g, y)), [0, 0, 0]);
    },
    yol(noktalar, ...d) { for (let i = 1; i < noktalar.length; i++) c.cizgi(noktalar[i - 1], noktalar[i], ...d); },
    kutu(x0, x1, y0, y1, z0, z1, mat = BEYAZ, yuzler = 'xXyYzZ', bol) {
      const k = (x, y, z) => [x ? x1 : x0, y ? y1 : y0, z ? z1 : z0];
      const Y = { x: [[0, 0, 0], [0, 0, 1], [0, 1, 1], [0, 1, 0]], X: [[1, 0, 0], [1, 0, 1], [1, 1, 1], [1, 1, 0]], y: [[0, 0, 0], [1, 0, 0], [1, 0, 1], [0, 0, 1]], Y: [[0, 1, 0], [1, 1, 0], [1, 1, 1], [0, 1, 1]], z: [[0, 0, 0], [1, 0, 0], [1, 1, 0], [0, 1, 0]], Z: [[0, 0, 1], [1, 0, 1], [1, 1, 1], [0, 1, 1]] };
      for (const h of yuzler) c.yuz(Y[h].map(q => k(...q)), mat, bol);
    },
    // Yandan kesiti verilen gövde: en(x, y) yarı genişlik (köşeler yuvarlanır), alt(x) tekerlek boşluğu.
    govde(kesit, en, mat = BEYAZ, { alt = () => -1e3, sirt = mat, bol = [56, 18] } = {}) {
      const xs = kesit.map(p => p[0]), x0 = Math.min(...xs) + .001, x1 = Math.max(...xs) - .001;
      const uc = x => { let a = 1e3, b = -1e3; kesit.forEach((p, i) => { const q = kesit[(i + 1) % kesit.length]; if ((p[0] <= x) !== (q[0] <= x)) { const y = p[1] + (q[1] - p[1]) * (x - p[0]) / (q[0] - p[0]); a = Math.min(a, y); b = Math.max(b, y); } }); return [Math.min(b, Math.max(a, alt(x))), b]; };
      for (const y of [-1, 1]) c.ag(bol, (u, v) => { const x = ara(x0, x1, Math.min(1, Math.max(0, u))), [a, b] = uc(x), h = ara(a, b, v); return [x, h, en(x, h) * y]; }, mat);
      kesit.forEach((p, i) => {
        const q = kesit[(i + 1) % kesit.length], n = Math.max(1, Math.ceil(Math.hypot(q[0] - p[0], q[1] - p[1]) / 1.2));
        c.ag([n, 6], (u, v) => { const x = ara(p[0], q[0], u), h = ara(p[1], q[1], u); return [x, h, en(x, h) * (v * 2 - 1)]; }, (x, y, z) => y < alt(x) - .02 ? null : deger(sirt, x, y, z));
      });
      // Gövdeye oturan parça (cam, ızgara): yan yüzde çokgen ya da ön yüzde yükseklik aralığı
      return {
        yan(cokgen, m, dis = .012, yonler = [-1, 1], cevir = x => x) {
          const xs = cokgen.map(p => p[0]), a0 = Math.min(...xs) + .001, a1 = Math.max(...xs) - .001;
          const uc = x => { const y = []; cokgen.forEach((p, i) => { const q = cokgen[(i + 1) % cokgen.length]; if ((p[0] <= x) !== (q[0] <= x)) y.push(p[1] + (q[1] - p[1]) * (x - p[0]) / (q[0] - p[0])); }); return [Math.min(...y), Math.max(...y)]; };
          for (const y of yonler) c.ag([14, 6], (u, v) => { const x = ara(a0, a1, Math.min(1, Math.max(0, u))), [l, h] = uc(x), q = ara(l, h, v), X = cevir(x); return [X, q, (en(X, q) + dis) * y]; }, m);
        },
        on(y0, y1, z0, z1, m, dis = .012, arka = false) {
          const fx = h => { let b = arka ? 1e3 : -1e3; kesit.forEach((p, i) => { const q = kesit[(i + 1) % kesit.length]; if ((p[1] <= h) !== (q[1] <= h)) { const x = p[0] + (q[0] - p[0]) * (h - p[1]) / (q[1] - p[1]); b = arka ? Math.min(b, x) : Math.max(b, x); } }); return b + (arka ? -dis : dis); };
          c.ag([10, 4], (u, v) => { const h = ara(y0, y1, Math.min(1, Math.max(0, u))); return [fx(h), h, ara(z0, z1, v)]; }, m);
        },
      };
    },
    boru(x0, x1, y, z, r, mat, uclar = true) {
      c.ag([1, 18], (u, v) => [ara(x0, x1, u), y + Math.sin(v * DAIRE) * r, z + Math.cos(v * DAIRE) * r], mat);
      if (uclar) for (const x of [x0, x1]) c.ag([1, 18], (u, v) => [x, y + Math.sin(v * DAIRE) * r * u, z + Math.cos(v * DAIRE) * r * u], mat, true);
    },
    halka(x, y, z, r0, r1, mat, n = 24, x1 = x) { c.ag([1, n], (u, v) => [ara(x, x1, u), y + Math.sin(v * DAIRE) * ara(r0, r1, u), z + Math.cos(v * DAIRE) * ara(r0, r1, u)], mat); },
    // Teker: sırt, yanak, içeri çökük jant, delikler ve göbek; gölgelendirici merkezin çevresinde döndürür.
    teker(x, z, r, en, yon, jant = .6, delik = 10) {
      merkez = [x, r];
      const d = (a, q, zz) => [x + Math.cos(a) * q * r, r + Math.sin(a) * q * r, zz], dis = z + yon * en / 2, N = Math.max(32, delik * 4);
      c.ag([N, 1], (u, v) => d(u * DAIRE, 1, z + (v - .5) * en * .86), KOYU); c.ag([N, 1], (u, v) => d(u * DAIRE, ara(1, .93, v), ara(z + yon * en * .43, dis, v)), KOYU); c.ag([N, 1], (u, v) => d(u * DAIRE, ara(.93, jant, v), dis), KOYU);
      c.ag([N, 1], (u, v) => d(u * DAIRE, ara(jant, jant * .88, v), ara(dis, dis - yon * en * .24, v)), METAL);
      const i = dis - yon * en * .24;
      for (let k = 0; k < N; k++) { const a = k / N * DAIRE, b = (k + 1) / N * DAIRE; for (const [q0, q1, m] of [[jant * .88, jant * .8, METAL], [jant * .8, jant * .52, delik && k % 4 > 1 ? KOYU : METAL], [jant * .52, jant * .36, METAL]]) c.yuz([d(a, q0, i), d(b, q0, i), d(b, q1, i), d(a, q1, i)], m); }
      c.ag([N, 1], (u, v) => d(u * DAIRE, ara(jant * .36, jant * .28, v), ara(i, dis - yon * en * .02, v)), METAL); c.ag([N, 1], (u, v) => d(u * DAIRE, jant * .28 * (1 - v), dis - yon * en * .02), METAL, true);
      merkez = null;
    },
    lamba(x, y, z, yay, mat = ISIK, adet = 10) { for (let i = 0; i < adet; i++) ek.push([x + (i * .37 % 1 - .5) * yay * .3, y + (i * .618 % 1 - .5) * yay, z + (i * .755 % 1 - .5) * yay, mat, 1]); },
    far(x, y, z, boy, adet = 700) { for (let i = 0; i < adet; i++) { const u = (i + .5) / adet, k = u ** 1.6, a = i * 2.399963, q = Math.sqrt(i * .618 % 1) * (.12 + k * boy * .13); ek.push([x + k * boy, y * (1 - k * .75) + Math.sin(a) * q * .5, z + Math.cos(a) * q, ISIK, .05 * (1 - k) ** 2]); } },
  };
  return c;
}

const yay = (x, y, r, a0, a1, n = 14) => Array.from({ length: n + 1 }, (_, i) => { const a = ara(a0, a1, i / n) * Math.PI; return [x + Math.cos(a) * r, y + Math.sin(a) * r]; });
function cekici(c) {
  // Kabin: Avrupa tipi, yüksek tavanlı
  const kesit = [[5.9, .98], [7.6, .98], [7.62, .46], [8.2, .46], [8.32, .7], [8.32, 1.5], [8.26, 1.9], [7.88, 3.02], [7.7, 3.34], [7.3, 3.66], [6.6, 3.87], [5.9, 3.92]];
  const en = (x, y) => 1.24 - .3 * yumusak(7.7, 8.36, x) ** 2 - .2 * yumusak(3.0, 4.0, y) ** 1.5, cukur = x => Math.abs(x - 6.85) < .7 ? .52 + Math.sqrt(.49 - (x - 6.85) ** 2) : -9;
  const k = c.govde(kesit, en, BEYAZ, { alt: cukur, bol: [80, 24] });
  const cam = [[6.78, 2.02], [7.55, 1.98], [7.93, 1.9], [7.66, 2.84], [6.78, 2.92]];
  k.yan(cam, CAM); k.yan([[5.92, 1.0], [6.18, 1.0], [6.18, 1.34], [5.92, 1.34]], KOYU); k.yan([[7.62, .48], [8.2, .48], [8.29, .72], [7.62, .72]], KOYU);
  k.on(1.96, 3.0, -1.1, 1.1, CAM); k.on(.98, 1.74, -.86, .86, KOYU); k.on(.48, .74, -.94, .94, KOYU);
  for (let i = 0; i < 6; i++) k.on(1.04 + i * .118, 1.09 + i * .118, -.82, .82, METAL, .03);   // ızgara
  k.on(1.82, 1.86, -.5, .5, METAL, .03);
  c.yuz([[7.86, 3.06, -1.06], [7.86, 3.06, 1.06], [8.18, 2.98, 1.0], [8.18, 2.98, -1.0]], KOYU);   // güneşlik
  for (const z of [-.55, .48]) {
    c.cizgi([8.27, 1.93, z - .27], [8.24, 2.11, z + .02], undefined, KOYU, .72);
    c.cizgi([8.25, 2.08, z - .44], [8.224, 2.15, z + .43], undefined, KOYU, .98);
  }   // silecek
  for (const y of [-1, 1]) {
    const z = y * 1.245, dis = [0, 0, y];
    k.yan([[6.745, 1.98], [7.55, 1.933], [7.969, 1.85], [7.68, 2.88], [6.745, 2.96]], KOYU, .009, [y]);
    c.cizgi([6.74, 2.94, z], [7.67, 2.89, z], dis, METAL, .79);
    c.cizgi([6.83, 2, z], [6.83, 2.88, z], dis, GRI, .48);
    c.kutu(6.09, 6.52, 1.32, 1.45, z - .025, z + .025, GRI);
    c.kutu(6.13, 6.45, 1.35, 1.42, z - .035, z + .035, KUM);
    for (let i = 0; i < 2; i++) {
      c.kutu(7.67, 8.19, .55 + .29*i, .604 + .29*i, 1.192*y - .036, 1.192*y + .036, METAL);
      c.kutu(7.79, 8.08, .564 + .29*i, .59 + .29*i, 1.196*y - .039, 1.196*y + .039, KOYU);
    }
    for (const x of [6.72, 7.92]) c.kutu(x, x + .14, 1.22, 1.28, z - .02, z + .02, KUM);
    c.yol([[6.66, 1.24, z], [6.66, 3.02, y * 1.235], [7.62, 2.98, y * 1.21]], dis, KOYU, .7); c.yol([[8.05, 1.85, y * 1.14], [8.06, 1.2, y * 1.14], [7.7, 1.02, y * 1.24]], dis, KOYU, .7);   // kapı
    c.kutu(6.74, 7.0, 1.72, 1.77, z - .01, z + .045 * y, KOYU);
    for (const [x0, h] of [[7.63, .5], [7.63, .84]]) c.kutu(6.05, 6.2, h, h + .06, z - .3, z, METAL);
    c.kutu(7.96, 8.12, 1.98, 2.5, y * 1.52 - .11, y * 1.52 + .11, BEYAZ); c.kutu(7.96, 8.12, 2.54, 2.82, y * 1.52 - .11, y * 1.52 + .11, BEYAZ); c.kutu(7.93, 7.96, 2.0, 2.8, y * 1.52 - .1, y * 1.52 + .1, CAM);   // ayna
    c.cizgi([7.85, 2.85, y * 1.18], [8.02, 2.84, y * 1.48], undefined, KOYU, 1.6); c.cizgi([7.95, 1.98, y * 1.16], [8.02, 2.02, y * 1.48], undefined, KOYU, 1.6);
    k.on(.8, 1.12, y * .9 - .2, y * .9 + .06, ISIK, .02); k.on(1.14, 1.17, y * .9 - .2, y * .9 + .06, ISIK, .02); c.lamba(8.36, .95, y * .84, .22, ISIK, 26); c.far(8.4, .95, y * .84, 6);
    k.on(.54, .64, y * .84 - .1, y * .84 + .1, ISIK, .02);
    // Ön çamurluğun dudağı ve teker yuvasının iç duvarı
    c.ag([32, 2], (u, v) => [6.85 + Math.cos(u * Math.PI) * (.59 + .14 * v), .52 + Math.sin(u * Math.PI) * (.59 + .14 * v), y * 1.252], GRI);
    c.ag([32, 2], (u, v) => [6.85 + Math.cos(u * Math.PI) * .74 * v, .52 + Math.sin(u * Math.PI) * .74 * v, y * .74], KOYU);
    c.ag([18, 3], (u, v) => [6.85 + Math.cos(u * Math.PI) * .7, .52 + Math.sin(u * Math.PI) * .7, y * ara(.7, 1.22, v)], KOYU);
    c.boru(4.0, 5.75, .74, y * .9, .34, METAL); for (const x of [4.4, 5.35]) c.yol(Array.from({ length: 19 }, (_, i) => [x, .74 + Math.sin(i * .349) * .35, y * .9 + Math.cos(i * .349) * .35]), undefined, KOYU, 1.6);   // depo
    c.ag([18, 3], (u, v) => [3.15 + Math.cos(u * Math.PI) * .64, .52 + Math.sin(u * Math.PI) * .64, y * ara(.6, 1.24, v)], KOYU);   // çamurluk
    c.yuz([[5.3, 1.3, y * 1.19], [5.92, 1.3, y * 1.235], [5.92, 3.7, y * 1.1], [5.42, 3.5, y * 1.08]], BEYAZ, [3, 6]);   // yan rüzgârlık
    c.kutu(3.9, 5.9, .98, 1.02, y * 1.2 - .1, y * 1.2, METAL);
  }
  for (let i = -2; i < 3; i++) c.lamba(7.55, 3.6, i * .42, .05, ISIK, 5);
  c.kutu(2.2, 7.6, .72, .98, -.45, .45, KOYU); c.kutu(2.7, 3.6, .98, 1.12, -.5, .5, METAL);   // şasi, beşinci teker
  c.teker(6.85, 1.05, .52, .34, 1); c.teker(6.85, -1.05, .52, .34, -1);
  for (const y of [-1, 1]) { c.teker(3.15, y * .94, .52, .58, y); for (const x of [-4.35, -5.66, -6.97]) c.teker(x, y * 1.02, .5, .4, y); }
  // Konteyner dorsesi
  for (const z of [-.42, .42]) { c.kutu(-7.2, 5.0, .9, 1.24, z - .02, z + .02, KOYU); for (const h of [.9, 1.22]) c.kutu(-7.2, 5.0, h, h + .03, z - .09, z + .09, KOYU); }
  for (let i = 0; i < 9; i++) c.kutu(-6.95 + i * 1.46, -6.83 + i * 1.46, 1.08, 1.24, -1.2, 1.2, KOYU);
  for (const y of [-1, 1]) {
    for (const h of [.56, .92]) c.kutu(-3.1, 1.0, h - .06, h + .06, y * 1.2 - .015, y * 1.2 + .015, METAL);
    for (const x of [-2.9, -1, .85]) c.kutu(x - .04, x + .04, .55, 1.1, y * 1.16 - .03, y * 1.16 + .03, KOYU);
    c.kutu(1.75, 1.93, .22, 1.1, y * .8 - .08, y * .8 + .08, METAL); c.kutu(1.6, 2.08, .14, .22, y * .8 - .2, y * .8 + .2, METAL);   // destek ayağı
    for (const x of [-4.35, -5.66, -6.97]) c.ag([12, 1], (u, v) => [x + Math.cos((.12 + u * .76) * Math.PI) * .6, .5 + Math.sin((.12 + u * .76) * Math.PI) * .6, y * ara(.82, 1.23, v)], KOYU);
    c.yuz([[-7.24, .8, y * .72], [-7.24, .8, y * 1.18], [-7.24, 1.0, y * 1.18], [-7.24, 1.0, y * .72]], KIRMIZI);
    for (const x of [-6.2, -3.4, -.4, 2.6, 4.7]) { c.kutu(x - .05, x + .05, 1.1, 1.15, y * 1.21 - .02, y * 1.21 + .02, ISIK); c.lamba(x, 1.12, y * 1.24, .05, ISIK, 3); }
  }
  c.kutu(-7.22, -7.1, .5, .64, -1.2, 1.2, METAL);
}

function gemi(c, r) {
  const guverte = x => 5.4 + 2.6 * yumusak(37, 40, x) + .9 * yumusak(40, 50, x) ** 2;
  const kesit = (u, v) => {   // u kıçtan başa, v sudan küpeşteye
    const bas = ara(.66, .86, v), daral = u > bas ? 1 - Math.min(1, (u - bas) / (1 - bas)) ** 1.9 : 1, kic = ara(.72, 1, yumusak(0, .13, u)) * ara(1, ara(.86, 1, v), 1 - yumusak(0, .2, u));
    const x = ara(-49.5 - 1.2 * v, 45 + 5.5 * Math.max(0, v) ** .8, u);
    return [x, v * guverte(x), 8.5 * Math.max(0, daral) * kic * (.9 + .1 * v)];
  };
  const sinir = [0, .14, .165, .2, .32, .45, .6, .75, .88, 1], v2 = v => { const i = Math.min(8, Math.floor(v * 9)); return ara(sinir[i], sinir[i + 1], v * 9 - i); };
  for (const y of [-1, 1]) c.ag([110, 9], (u, v) => { const p = kesit(Math.min(1, Math.max(0, u)), v2(Math.min(1, Math.max(0, v)))); return [p[0], p[1], p[2] * y]; }, (x, h) => { const v = h / guverte(x); return v < .14 ? PAS : v < .165 ? BEYAZ : PETROL; });
  for (const y of [-1, 1]) {
    c.yol(Array.from({ length: 81 }, (_, i) => { const p = kesit(i / 80, 1); return [p[0], p[1] + .05, p[2] * y]; }), [0, .4, y], BEYAZ, 1.6);
    for (const v of [.55, .8]) c.yol(Array.from({ length: 81 }, (_, i) => { const p = kesit(i / 80, v); return [p[0], p[1], p[2] * y + y * .03]; }), [0, .1, y], GRI, .5);
    for (let i = 1; i < 17; i++) c.yol([.24, .5, .75, .98].map(v => { const p = kesit(i / 17, v); return [p[0], p[1], (p[2] + .03) * y]; }), [0, 0, y], GRI, .35);   // sac ekleri
    c.yuz([[44.2, 5.6, y * 2.9], [45.6, 5.6, y * 2.2], [45.6, 6.9, y * 2.75], [44.2, 6.9, y * 3.4]], KOYU);   // çapa yuvası
  }
  c.ag([1, 8], (u, v) => { const p = kesit(0, v); return [p[0], p[1], p[2] * (u * 2 - 1)]; }, PETROL);
  c.ag([60, 2], (u, v) => { const p = kesit(u, .97); return [p[0], p[1], p[2] * (v * 2 - 1)]; }, GRI);
  // Kaplar: beş ambar, altı sıra; oluk gölgelendiricide işlenir
  const renk = [PETROL, PAS, MAVI, KUM, BEYAZ, GRI, PETROL, MAVI, PAS].map(m => m + OLUK), en = 2.52, boy = 12.19, kat = 2.62;
  [[-26.2, [3, 4, 4, 4, 4, 3]], [-13.2, [4, 4, 3, 4, 4, 4]], [.3, [2, 3, 3, 3, 2, 2]], [13.3, [3, 3, 4, 3, 3, 3]], [26.3, [2, 3, 3, 3, 2, 2]]].forEach(([x, dizi]) => {
    c.kutu(x - .3, x + boy + .3, 5.4, 7.35, -7.7, 7.7, GRI);
    dizi.forEach((adet, s) => {
      const z = (s - 2.5) * en;
      for (let k = 0; k < adet; k++) {
        const m = renk[Math.floor(r() * renk.length)], y = 7.4 + k * kat, a = [x, x + boy, y + .04, y + kat - .04, z - en / 2 + .05, z + en / 2 - .05];
        c.kutu(...a, m, 'xXYzZ');
        for (const h of [a[2], a[3]]) for (const d of [a[4], a[5]]) c.cizgi([x, h, d], [x + boy, h, d], [0, h === a[3] ? 1 : -.2, d > z ? 1 : -1], m - OLUK, .9);
        for (const xx of [x, x + boy]) for (const d of [a[4], a[5]]) c.cizgi([xx, a[2], d], [xx, a[3], d], [xx > x ? 1 : -1, 0, d > z ? 1 : -1], m - OLUK, .9);
        for (const d of [-.75, -.28, .28, .75]) c.cizgi([x + boy + .03, y + .15, z + d], [x + boy + .03, y + kat - .2, z + d], [1, 0, 0], METAL, .4);
      }
    });
  });
  for (const x of [-13.6, -.35, 12.85, 25.9, 38.8]) { for (const y of [-1, 1]) c.kutu(x - .22, x + .22, 5.4, 13.2, y * 7.9 - .22, y * 7.9 + .22, GRI); c.kutu(x - .22, x + .22, 7.3, 7.5, -7.9, 7.9, GRI); }   // geçit

  for (let s of [-1,1]){
    for (let x=-46; x<37; x+=2.6){
      c.cizgi([x,5.49,8.3*s],[x,6.44,8.3*s],undefined,GRI,.42);
      for (let h of [6,6.37])c.cizgi([x,h,8.3*s],[x+2.6,h,8.3*s],undefined,GRI,.5);
    }
    for (let x of [-26.75,-13.6,-.36,12.84,25.9,38.8]){
      c.kutu(x-.18,x+.18,7.6,7.81,s*8.29-.12,s*8.29+.12,ISIK);
      c.cizgi([x,5.7,s*8.39],[x,9.25,s*8.39],undefined,GRI,1.2);
    }
  }
  // Yaşam mahalli: her kat ayrı, pencereler
  for (let k = 0; k < 5; k++) {
    const y = 5.4 + k * 2.75, g = k < 2 ? 7.9 : 7.1, x1 = -29.6 - (k > 3 ? .5 : 0);
    c.kutu(-39, x1, y, y + 2.62, -g, g, BEYAZ); c.kutu(-39.6, x1 + .7, y + 2.6, y + 2.75, -g - .8, g + .8, GRI);
    for (const h of [3.35, 3.8]) { for (const y1 of [-1, 1]) c.cizgi([-39.6, y + h, y1 * (g + .8)], [x1 + .7, y + h, y1 * (g + .8)], undefined, BEYAZ, .45); c.cizgi([x1 + .7, y + h, -g - .8], [x1 + .7, y + h, g + .8], undefined, BEYAZ, .45); }
    for (let i = 0; i < 9; i++) c.cizgi([-39 + i * 1.25, y + 2.75, g + .8], [-39 + i * 1.25, y + 3.8, g + .8], undefined, BEYAZ, .4);
    for (let i = -5; i < 6; i++) c.yuz([[x1 + .05, y + 1.05, i * 1.25 - .3], [x1 + .05, y + 1.05, i * 1.25 + .3], [x1 + .05, y + 1.85, i * 1.25 + .3], [x1 + .05, y + 1.85, i * 1.25 - .3]], r() < .45 ? ISIK : CAM);
    for (let i = 0; i < 7; i++) for (const y1 of [-1, 1]) c.yuz([[-38.2 + i * 1.25, y + 1.05, y1 * (g + .05)], [-37.6 + i * 1.25, y + 1.05, y1 * (g + .05)], [-37.6 + i * 1.25, y + 1.85, y1 * (g + .05)], [-38.2 + i * 1.25, y + 1.85, y1 * (g + .05)]], r() < .4 ? ISIK : CAM);
  }
  c.kutu(-37.5, -30.6, 19.15, 21.9, -9.3, 9.3, BEYAZ); c.kutu(-37.55, -30.54, 20.15, 21.35, -9.35, 9.35, CAM, 'xXzZ');   // köprüüstü
  for (let i = -8; i < 9; i++) c.cizgi([-30.5, 20.1, i * 1.12], [-30.5, 21.4, i * 1.12], [1, 0, 0], BEYAZ, .7);
  c.kutu(-38, -30, 21.9, 22.12, -9.6, 9.6, GRI); c.kutu(-36.2, -34.6, 22.1, 25.4, -.9, .9, BEYAZ);
  c.cizgi([-35.4, 25.4, 0], [-35.4, 27.16, 0], undefined, BEYAZ, 2); c.kutu(-35.7, -35.1, 26.2, 26.5, -1.9, 1.9, BEYAZ); c.cizgi([-35.4, 26.93, -1.2], [-35.4, 26.93, 1.2], undefined, BEYAZ, 1.4);   // radar
  c.lamba(-35.4, 27.16, 0, .4, ISIK, 12); c.lamba(-31, 20.6, 9.5, .4, KIRMIZI, 12); c.lamba(-34, 22.8, 6, .3, ISIK, 6); c.lamba(-34, 22.8, -6, .3, ISIK, 6);
  const baca = c.govde([[-46.2, 5.4], [-41.4, 5.4], [-41.9, 19.6], [-45.8, 18.9]], () => 2.1, BEYAZ, { bol: [8, 8] }); baca.yan([[-45.9, 13.4], [-41.7, 13.6], [-41.8, 16.8], [-45.85, 16.6]], PETROL, .04); baca.on(13.6, 16.8, -2.1, 2.1, PETROL, .04);
  for (const z of [-.8, .8]) c.kutu(-44.6, -43.7, 19, 21, z - .4, z + .4, KOYU);
  for (const y of [-1, 1]) { c.ag([14, 14], (u, v) => { const a = v * DAIRE, q = 1.3 * Math.sqrt(Math.max(0, 1 - (2 * u - 1) ** 4)); return [-46 + u * 7, 9.4 + Math.sin(a) * q, y * 9.0 + Math.cos(a) * q]; }, PAS); for (const x of [-45, -40.2]) c.yol([[x, 5.6, y * 8.2], [x, 11.6, y * 8.2], [x, 11.8, y * 9.2], [x, 10.6, y * 9.2]], undefined, BEYAZ, 2); }   // filika
  // Baş taraf: direk, parmaklık, ırgat
  c.cizgi([43.5, 8.6, 0], [43.5, 15.5, 0], undefined, BEYAZ, 3); c.cizgi([43.5, 13.6, -1], [43.5, 13.6, 1], undefined, BEYAZ, 1.5); c.lamba(43.5, 15.5, 0, .4, ISIK, 12);
  for (const s of [-1, 1]) {
    c.kutu(-26.7,37.28,7.23,7.46,s*7.88-.1,s*7.88+.1,BEYAZ);
    c.kutu(-26.7,37.28,7.11,7.23,s*7.88-.1,s*7.88+.1,KUM);
    for (const x of [-45,-40.1]){
        c.kutu(x-.12,x+.12,5.39,11.41,7.57*s-.12,7.57*s+.12,BEYAZ);
        c.kutu(x-.13,x+.13,11.41,11.64,7.57*s-1.69,7.57*s+1.69,GRI);
        c.kutu(x-.09,x+.09,10.42,11.5,9*s-.09,9*s+.09,BEYAZ);
    }
  }
  for (const h of [.6, 1.2]) for (const y of [-1, 1]) c.yol(Array.from({ length: 16 }, (_, i) => { const p = kesit(.9 + i * .0066, 1); return [p[0], p[1] + h, p[2] * y]; }), undefined, BEYAZ, .5);
  for (const z of [-2, 2]) { c.kutu(40.5, 42, 8.1, 8.5, z - 1, z + 1, KOYU); c.boru(40.8, 41.8, 9, z, .5, METAL); }
}

function ucak(c) {
  const R = 3.1, yari = x => x > 21 ? R * Math.sqrt(Math.max(0, 1 - ((x - 21) / 11) ** 2.15)) : x > -10 ? R : R * (1 - .93 * ((-10 - x) / 22) ** 1.55), eksen = x => x > 21 ? -.75 * ((x - 21) / 11) ** 2 : x > -10 ? 0 : 2.1 * ((-10 - x) / 22) ** 1.4;
  const nokta = (x, a, dis = 0) => { const q = yari(x) + dis; return [x, eksen(x) + Math.sin(a) * q * 1.03, Math.cos(a) * q]; };
  // Yük içeride. Uçuşta kapak gövdeyle aynı eğride ve kilitli.
  const KX = [7.1, 20.1], ka = .6;
  c.ag([48, 48], (u, v) => nokta(ara(32, KX[1], 1 - (1 - Math.min(1, Math.max(0, u))) ** 1.6 * 1), v * DAIRE), BEYAZ);
  c.ag([14, 40], (u, v) => nokta(ara(KX[1], KX[0], u), ara(ka, DAIRE - ka, v)), BEYAZ);
  c.ag([48, 48], (u, v) => nokta(ara(KX[0], -32, u), v * DAIRE), (x, y) => x < -23.5 + (y - 1) * .8 ? PETROL : BEYAZ);
  c.ag([14, 16], (u, v) => nokta(ara(KX[0], KX[1], u), ara(-ka, ka, v)), BEYAZ);
  for (const x of KX) c.yol(Array.from({ length: 17 }, (_, i) => nokta(x, ara(-ka, ka, i / 16), .01)), undefined, GRI, .4);
  for (const a of [-ka, ka]) c.cizgi(nokta(KX[0], a, .028), nokta(KX[1], a, .028), [0, Math.sin(a), Math.cos(a)], GRI, .52);
  for (const x of [24.5, 3, -9, -17]) c.yol(Array.from({ length: 41 }, (_, i) => nokta(x, i / 40 * DAIRE, .01)), undefined, GRI, .5);
  for (const y of [-1, 1]) {
    const yan = (x, h) => [x, h + eksen(x), y * Math.sqrt(Math.max(0, yari(x) ** 2 - (h / 1.03) ** 2))];
    for (const [x0, x1] of [[26.3, 20.4], [6.8, -23]]) c.ag([24, 1], (u, v) => { const p = yan(ara(x0, x1, u), .05 + v * .3); return [p[0], p[1], p[2] + y * .02]; }, PETROL);   // kuşak
    // Kokpit camları burun kesitini izler. Ön camlar ortada ince bir dikmeyle buluşur.
    // Verilen yükseklikte burun ucunu bul, oradan arkaya doğru yatay açıyla ilerle.
    const cam = (aci, h, pay) => {
      let sol = 21, sag = 32;
      for (let i = 0; i < 22; i++) {
        const x = (sol + sag) / 2;
        if (eksen(x) + 1.03 * yari(x) < h) sag = x; else sol = x;
      }
      const x = 21 + (sol - 21) * Math.cos(aci);
      const z = Math.sqrt(Math.max(0, yari(x) ** 2 - ((h - eksen(x)) / 1.03) ** 2));
      return [x + pay * Math.cos(aci), h + pay * .45, y * (z + pay * Math.sin(aci))];
    };
    // Alt ve üst kenardaki açı, ardından iki köşenin yerden yüksekliği.
    const dikme = [[0, 0, .17, 1.47], [.54, .53, .36, 1.61], [.81, .76, .58, 1.6], [1.03, .97, .72, 1.53]];
    for (let i = 0; i < 3; i++) {
      const kesit = (u, v, pay) => {
        const [a, b, alt, ust] = dikme[i].map((x, k) => ara(x, dikme[i + 1][k], u));
        return cam(ara(a, b, v), ara(alt, ust, v), pay);
      };
      c.ag([16, 6], (u, v) => kesit(u, v, .018), BEYAZ);
      const kenar = i === 0 ? .029 : .05;
      c.ag([16, 6], (u, v) => kesit(ara(kenar, 1 - kenar, u), ara(.054, .946, v), .032), CAM);
    }
    c.yol([[24.6, -1.6], [24.6, .9], [23.4, .9], [23.4, -1.6]].map(([x, h]) => { const p = yan(x, h); return [p[0], p[1], p[2] + y * .02]; }), [0, 0, y], GRI, .6);
    // Kanat: kök, kırılma ve uç; profil kalınlığıyla
    const kanat = (kok, uc, kal) => s => (u, v) => { u = Math.min(1, Math.max(0, u)); const w = u * u * (3 - 2 * u) * .5 + u * .5, h = ara(kok[0], uc[0], v), o = ara(kok[1], uc[1], v), t = Math.sqrt(w) * (1 - w) * 1.6 * ara(kal[0], kal[1], v); return [h - (h - o) * w, ara(kok[2], uc[2], v) + s * t, y * ara(kok[3], uc[3], v)]; };
    for (const [kok, uc, kal, i] of [[[7.6, -6.8, -1.5, 2.3], [1.2, -7.2, -.75, 10.5], [1.5, .9], 0], [[1.2, -7.2, -.75, 10.5], [-12.2, -14.8, 1.3, 30], [.9, .25], 1], [[-24, -30.4, 1.9, .6], [-30.4, -32.6, 2.8, 10.8], [.5, .15], 2]]) {
      const f = kanat(kok, uc, kal); c.ag([14, 8], f(1), (x, h, z) => BEYAZ); c.ag([14, 8], f(-1), GRI);
      c.yol([0, .25, .5, .75, 1].map(v => f(1)(0, v)), undefined, METAL, 2.2);
      for (const u of [.68]) c.yol([.05, .35, .65, .95].map(v => { const p = f(1)(u, v); return [p[0], p[1] + .03, p[2]]; }), [0, 1, 0], GRI, .8);
      if (i < 2) for (const v of i ? [.2, .5, .8] : [.55]) { const p = f(-1)(.72, v); c.ag([8, 8], (a, b) => [p[0] + 1.4 - a * 3.6, p[1] - .15 + Math.sin(b * DAIRE) * .3 * Math.sin(a * Math.PI) ** .6, p[2] + Math.cos(b * DAIRE) * .26 * Math.sin(a * Math.PI) ** .6], BEYAZ); }   // flap rayı
    }
    c.ag([6, 6], (u, v) => [ara(-12.2, -14.6, v) - ara(2.6, 1.1, v) * u, 1.3 + v * 2.6, y * (30 + v * .7)], PETROL); c.lamba(-12.6, 1.4, y * 30.2, .3, y > 0 ? ISIK : KIRMIZI, 10);
    // Motor
    const mr = u => 1.95 * (u < .12 ? ara(.88, 1, Math.sqrt(Math.max(0, u) / .12)) : 1 - .34 * ((u - .12) / .88) ** 1.7), mx = 9.4, my = -3.15, mz = 10.3 * y, D = (x, q, a) => [x, my + Math.sin(a) * q, mz + Math.cos(a) * q];
    c.ag([26, 32], (u, v) => D(mx - u * 6.6, mr(u), v * DAIRE), x => x > mx - .55 ? METAL : x < mx - 5.7 ? METAL : BEYAZ);
    c.halka(mx, my, mz, mr(0), 1.62, METAL, 32, mx - .25); c.halka(mx - .25, my, mz, 1.62, 1.66, GRI, 32, mx - 1.5); c.halka(mx - 1.6, my, mz, 1.66, .3, KOYU, 32);
    for (let i = 0; i < 22; i++) { const a = i / 22 * DAIRE; c.yuz([D(mx - 1.4, .45, a), D(mx - 1.4, 1.6, a + .1), D(mx - 1.55, 1.6, a + .27), D(mx - 1.55, .45, a + .22)], METAL); }
    c.ag([6, 20], (u, v) => D(mx - .6 - u * .85, .52 * Math.sqrt(Math.min(1, Math.max(0, u))), v * DAIRE), KOYU);
    c.halka(mx - 6.6, my, mz, mr(1), 1.0, KOYU, 24); c.halka(mx - 6.4, my, mz, 1.0, .3, METAL, 24, mx - 8.6);
    { const p = [[mx - 2.2, my + 1.85], [mx - 7.6, my + 1.35], [mx - 9.5, -1.2], [mx - 5.2, -.8]]; for (const s of [-.22, .22]) c.yuz(p.map(q => [q[0], q[1], mz + s]), BEYAZ); p.forEach((q, i) => { const w = p[(i + 1) % 4]; c.yuz([[q[0], q[1], mz - .22], [w[0], w[1], mz - .22], [w[0], w[1], mz + .22], [q[0], q[1], mz + .22]], BEYAZ); }); }   // pilon
  }
  c.govde([[-20.5, 2.9], [-24.2, 5.2], [-29.6, 13.2], [-32.6, 13.2], [-30.9, 3.6]], (x, y) => .3 * (1 - .5 * yumusak(4, 13, y)), PETROL, { bol: [16, 12] }).yan([[-30.2, 11.7], [-28.65, 11.7], [-29.55, 13.05], [-32.4, 13.05], [-32.2, 11.7]], BEYAZ, .03);
  c.cizgi([-30.2, 4.4, .24], [-31.7, 12.8, .2], [0, 0, 1], GRI, .8);
  c.lamba(-31.5, 13.5, 0, .3, KIRMIZI, 10); c.lamba(0, 3.35, 0, .3, KIRMIZI, 8);
}

function tren(c) {
  const X = 9.6, on = [[9.4, .98], [9.64, 1.3], [9.62, 1.8], [9.34, 2.2], [8.78, 3.3], [8.52, 3.6], [8.05, 3.8]];
  const kesit = [...on, ...on.map(p => [-p[0], p[1]]).reverse()].map(p => [p[0] + X, p[1]]);
  const en = (x, y) => 1.5 - .36 * yumusak(8.2, 9.7, Math.abs(x - X)) ** 2 - .22 * yumusak(3.2, 3.95, y) ** 1.4;
  const k = c.govde(kesit, en, PETROL, { sirt: (x, y) => y > 3.7 ? GRI : PETROL, bol: [90, 16] }), cam = [[7.4, 2.32], [8.6, 2.32], [8.28, 3.05], [7.4, 3.05]];
  for (const s of [-1, 1]) {
    const cevir = x => X + s * x;
    k.yan(cam, CAM, .015, [-1, 1], cevir); k.on(2.26, 3.28, -1.08, 1.08, CAM, .015, s < 0); k.on(2.0, 2.18, -1.2, 1.2, BEYAZ, .012, s < 0); k.on(1.0, 1.28, -1.2, 1.2, KOYU, .012, s < 0);
    k.yan([[.05, 2.0], [9.3, 2.0], [9.25, 2.18], [.05, 2.18]], BEYAZ, .012, [-1, 1], cevir); k.yan([[.05, 1.0], [9.38, 1.0], [9.55, 1.24], [.05, 1.24]], KOYU, .012, [-1, 1], cevir); k.yan([[.02, 2.42], [5.7, 2.42], [5.7, 3.36], [.02, 3.36]], GRI, .01, [-1, 1], cevir);
    for (const y of [-1, 1]) { k.on(1.46, 1.72, y * .92 - .22, y * .92 + .16, ISIK, .03, s < 0); k.on(1.36, 1.78, y * .92 - .3, y * .92 + .24, KOYU, .018, s < 0); }
    c.cizgi([X + s * 9.34, 2.28, 0], [X + s * 8.82, 3.26, 0], [s, .4, 0], KOYU, 1.6);
  }
  for (const y of [-1, 1]) {
    const z = y * 1.5, dis = [0, 0, y];
    for (let i = -5; i < 5; i++) { c.cizgi([X + i * 1.14, 2.42, z], [X + i * 1.14, 3.36, z], dis, PETROL, 2.6); for (let j = 0; j < 9; j++) c.cizgi([X + i * 1.14 + .06, 2.5 + j * .1, z], [X + i * 1.14 + 1.08, 2.5 + j * .1, z], dis, j % 2 ? KOYU : METAL, .7); }   // panjur
    for (const s of [-1, 1]) { c.yol([[X + s * 6.2, 1.1, z], [X + s * 6.2, 3.4, y * 1.49], [X + s * 7.05, 3.4, y * 1.49], [X + s * 7.05, 1.1, z]], dis, KOYU, .6); for (const x of [6.12, 7.13]) c.cizgi([X + s * x, 1.2, y * 1.56], [X + s * x, 2.7, y * 1.56], undefined, METAL, .8); for (const h of [.35, .65]) c.kutu(X + s * 6.62 - .3, X + s * 6.62 + .3, h, h + .04, y * 1.3 - .1, y * 1.3 + .1, METAL); }
    c.lamba(X + 9.72, 1.6, y * .9, .22, ISIK, 26); c.far(X + 9.8, 1.6, y * .9, 9);
    c.boru(X + 9.5, X + 10.05, 1.05, y * .87, .11, KOYU); c.boru(X + 10.05, X + 10.13, 1.05, y * .87, .24, METAL);   // tampon
    for (const m of [-6.3, 6.3]) {
      c.kutu(X + m - 2.2, X + m + 2.2, .66, .96, y * 1.1 - .08, y * 1.1 + .08, KOYU);
      for (const b of [-1.3, 1.3]) { c.teker(X + m + b, y * .78, .62, .15, y, .84, 0); c.kutu(X + m + b - .2, X + m + b + .2, .44, .8, y * 1.17 - .08, y * 1.17 + .08, METAL); for (const d of [-.36, .36]) c.boru(X + m + b + d - .07, X + m + b + d + .07, .8, y * 1.15, .11, METAL); }
      c.kutu(X + m - .45, X + m + .45, .5, 1.0, y * 1.2 - .06, y * 1.2 + .06, GRI); for (let i = -1; i < 2; i++) c.cizgi([X + m + i * .25, .52, y * 1.28], [X + m + i * .25, .98, y * 1.28], undefined, METAL, 2.4);
    }
    c.kutu(X - 3.4, X + 3.4, .42, 1.0, y * 1.3 - .12, y * 1.3 + .12, GRI); for (const x of [-2.2, 0, 2.2]) c.cizgi([X + x, .44, y * 1.43], [X + x, .98, y * 1.43], dis, KOYU, .7);
  }
  c.lamba(X + 8.72, 3.48, 0, .16, ISIK, 14);
  c.govde([[X + 8.9, .22], [X + 9.8, .22], [X + 9.55, 1.0], [X + 8.9, 1.0]], () => 1.25, KOYU, { bol: [4, 3] }); c.kutu(X + 9.6, X + 10, .9, 1.15, -.12, .12, METAL);
  // Çatı donanımı ve akım toplayıcı
  c.kutu(X - 5.5, X - 1, 3.8, 4.05, -.75, .75, GRI); c.kutu(X + .5, X + 3, 3.8, 4.1, -.6, .6, GRI); for (let i = 0; i < 8; i++) c.cizgi([X - 5.2 + i * .55, 4.06, -.7], [X - 5.2 + i * .55, 4.06, .7], [0, 1, 0], KOYU, 1.6);
  for (const x of [-.4, 3.6, 6.9]) for (const z of [-.5, .5]) for (let j = 0; j < 4; j++) c.boru(X + x - .1, X + x + .1, 3.86 + j * .07, z, .09, PAS);

  for (const x of [5.8,7.8,11.8,13.8]){
    c.kutu(x-.96, x+.96,3.77,4.02,-1.19,1.19, PETROL);
    for (let j=-7;j<=7;j++)c.cizgi([x+1.75*j/15,4.04,-1.14],[x+1.75*j/15,4.04,1.14],[0,1,0],KOYU,1.9);
  }
  for (const x of [8.6,10.1])c.kutu(x,x+.32,3.9,4.29,-.42,.42, METAL);
  for (const s of [-1,1]){
    const z=1.52*s;
    for (const x of [3.65,15.56]){
      c.kutu(x-.07,x+.07,1.0,3.41,z-.04,z+.04,GRI);
      for (let i=0;i<3;i++) c.kutu(x-.065,x+.065,1.1+i*.44,1.21+i*.44,z-.06,z+.06,METAL);
    }
    for (let x of [1.18,17.9]){
      c.kutu(x-.135,x+.135,1.42,1.52,1.44*s-.03,1.44*s+.03,KIRMIZI);
    }
    for (let x of [2.1,4.65,7.1,11.9,14.5,17.2]){
      c.kutu(x-.22,x+.22,1.03,1.1,z-.035,z+.035,KUM);
    }

    c.cizgi([18.991,2.26,.793*s],[18.932,2.38,.498*s],[1,.54,0],KOYU,1.24);
    c.cizgi([18.926,2.38,.139*s],[18.936,2.357,.972*s],[1,.54,0],KOYU,1.18);
    c.cizgi([18.971,2.26,1.082*s],[18.42,3.28,1.082*s],[1,.54,0],KOYU,2.5);
    c.cizgi([18.425,3.28,.01*s],[18.425,3.28,1.073*s],[1,.54,0],KOYU,2.65);

    for (const x of [1.99,4.59,14.6,17.2]){
      for (let j=0;j<6;j++)for(const d of [-.38,.38]){
        const y=.451+j*.079
        c.boru(x+d-.104,x+d+.104,y,1.209*s,.035,j%2==0?KOYU:METAL);
      }
    }
    c.kutu(15.98,16.23,2.475,2.522,1.54*s-.042,1.54*s+.042,METAL);
    c.kutu(15.34,15.59,2.475,2.522,1.54*s-.042,1.54*s+.042,KOYU);
    c.kutu(15.39,15.535,2.472,2.534,1.56*s-.042,1.56*s+.042,METAL);
    for (const x of [16.95,17.08]){
        c.cizgi([x,2.39,1.558*s],[x,3.09,1.558*s],[0,0,s],KOYU,.66);
    }
    c.kutu(19.21,19.262,1.338,1.85,.86*s-.285,.86*s+.285,KOYU);
    c.boru(19.24,19.28,1.59,.897*s,.231,METAL);
    c.boru(19.279,19.293,1.59,.897*s,.18,ISIK);
    c.boru(19.69,19.742,1.05,.87*s,.193,KOYU);
    c.boru(19.736,19.748,1.05,.87*s,.153,GRI);
    c.kutu(19.236,19.29,1.27,1.48,-.234,.234,KOYU);
    c.yol([[19.31,1.21,.28*s],[19.474,.82,.28*s],[19.65,.64,.55*s],[19.34,.86,.77*s]],undefined,KOYU,2.2);
    for (let i=0;i<3;i++) c.kutu(19.37,19.42,.33+.12*i,.38+.12*i,-1.09,1.09,GRI);
    for (const x of [3.02,15.96])for(let i=-7;i<=7;i++) c.kutu(x+.25*i-.091,x+.25*i+.091,.72,.83,1.22*s-.08,1.22*s+.08,GRI);
    for (const x of [6.5,12.6])c.kutu(x-.2,x+.2,.72,.98,1.5*s-.05,1.5*s+.05,KOYU);
  }
  // Vagonlar
  [ALTIN, MAVI, PAS, PETROL].forEach((m, i) => {
    const x = -8.6 - i * 15.4;
    for (const y of [-1, 1]) { c.kutu(x - 6.9, x + 6.9, .86, 1.18, y * 1.28 - .05, y * 1.28 + .05, KOYU); for (const b of [-4.9, 4.9]) { c.kutu(x + b - 1.35, x + b + 1.35, .52, .74, y * 1.03 - .06, y * 1.03 + .06, KOYU); for (const d of [-.9, .9]) { c.teker(x + b + d, y * .78, .46, .13, y, .82, 0); c.kutu(x + b + d - .14, x + b + d + .14, .34, .62, y * 1.08 - .06, y * 1.08 + .06, METAL); } } }
    for (let j = 0; j < 9; j++) c.kutu(x - 6.8 + j * 1.68, x - 6.62 + j * 1.68, .95, 1.17, -1.25, 1.25, KOYU); c.kutu(x - 6.9, x + 6.9, .8, 1.1, -.3, .3, KOYU);
    c.boru(x + 6.9, x + 8.5, 1.0, 0, .1, KOYU); for (const y of [-1, 1]) for (const s of [-1, 1]) c.boru(x + s * 7.15 - .3, x + s * 7.15 + .3, 1.02, y * .87, .16, METAL);
    if (i) { c.kutu(x - 6.1, x + 6.1, 1.2, 4.1, -1.22, 1.22, m + OLUK); for (const h of [1.2, 4.1]) for (const y of [-1, 1]) c.cizgi([x - 6.1, h, y * 1.22], [x + 6.1, h, y * 1.22], [0, h > 2 ? 1 : -.2, y], m, 2); for (const s of [-1, 1]) for (const y of [-1, 1]) c.cizgi([x + s * 6.1, 1.2, y * 1.22], [x + s * 6.1, 4.1, y * 1.22], [s, 0, y], m, 2); }
  });
}

// 40 ayaklık yük kutusu (metre): oluklu yüzler, köşe dikmeleri, kapı kilitleri. Her taşıtta aynıdır, yalnız yeri ve ölçüsü değişir.
export const KUTU_BOY = 12.19, KUTU_YUK = 2.9, KUTU_EN = 2.44;
function altinKutu(c) {
  const L = KUTU_BOY / 2, H = KUTU_YUK, W = KUTU_EN / 2;
  c.kutu(-L, L, 0, H, -W, W, ALTIN + OLUK);
  for (const y of [-1, 1]) {
    for (const h of [0, H]) { c.kutu(-L, L, h ? H - .12 : 0, h ? H + .01 : .16, y * W - .03, y * W + .03, ALTIN); for (const x of [-L, L]) c.kutu(x - .1, x + .1, h ? H - .17 : -.02, h ? H + .03 : .15, y * W - .1, y * W + .1, METAL); }
    for (const x of [-L, L]) c.kutu(x - .07, x + .07, 0, H, y * W - .06, y * W + .06, ALTIN);
  }
  for (const s of [-1, 1]) {
    for (const h of [.08, H - .08]) c.kutu(s * L - .04, s * L + .04, h - .08, h + .08, -W, W, ALTIN);
    for (const z of [-.86, -.32, .32, .86]) { c.cizgi([s * (L + .06), .1, z], [s * (L + .06), H - .1, z], undefined, METAL, 1.6); c.kutu(s * (L + .05) - .03, s * (L + .05) + .03, 1.1, 1.18, z - .02, z + .3, METAL); }
    c.cizgi([s * (L + .03), .1, 0], [s * (L + .03), H - .1, 0], [s, 0, 0], KOYU, .8);
  }
}

const CIZIMLER = [cekici, gemi, ucak, tren], CIZGI = [.035, .14, .09, .04];
const alan = (k, i) => { const a = [k[i + 9] - k[i], k[i + 10] - k[i + 1], k[i + 11] - k[i + 2]], b = [k[i + 18] - k[i], k[i + 19] - k[i + 1], k[i + 20] - k[i + 2]]; return Math.hypot(...carp(a, b)) / 2; };
/** Üçgenlerin üstüne alanına göre toz serper: [x, y, z, nx, ny, nz, malzeme, parlaklık, tür, merkez x, merkez y]. */
function serp(k, adet, r) {
  const n = k.length / 27, birikim = new Float64Array(n + 1), cikis = [];
  for (let i = 0; i < n; i++) birikim[i + 1] = birikim[i] + Math.min(alan(k, i * 27), 4) ** .8 + 1e-5;   // ince parçalar da toz alsın
  for (let i = 0, j = 0; j < adet; j++) {
    const h = (j + r()) / adet * birikim[n]; while (i < n - 1 && birikim[i + 1] < h) i++;
    let u = r(), v = r(); if (u + v > 1) { u = 1 - u; v = 1 - v; }
    const o = i * 27, p = []; for (let e = 0; e < 9; e++) p.push(e > 5 ? k[o + e] : k[o + e] + (k[o + 9 + e] - k[o + e]) * u + (k[o + 18 + e] - k[o + e]) * v);
    const teker = p[7] !== YOK; cikis.push([p[0], p[1], p[2], p[3], p[4], p[5], p[6] % OLUK, .35 + r() * .6, teker ? 3 : 0, p[7], p[8]]);
  }
  return cikis;
}
let altin, altinToz;
// Köşeleri çizim tamponuna dizer: [köşeler, kaydırma (metre)] listesi, taşıtın ölçüsüyle
function paketle(l, { olcek: s, y: ty }) {
  const say = l.map(([k]) => k.length / 9), ag = new ArrayBuffer(say.reduce((a, b) => a + b, 0) * 24), F = new Float32Array(ag), B = new Int8Array(ag); let bas = 0;
  for (const [k, [x, y, z]] of l) for (let j = 0; j < k.length / 9; j++, bas++) { const o = j * 9, f = bas * 6, m = k[o + 7]; F[f] = (k[o] + x) * s; F[f + 1] = (k[o + 1] + y) * s + ty; F[f + 2] = (k[o + 2] + z) * s; F[f + 3] = m === YOK ? YOK : m * s; F[f + 4] = k[o + 8] * s + ty; for (let e = 0; e < 3; e++) B[f * 4 + 20 + e] = Math.round(k[o + 3 + e] * 127); B[f * 4 + 23] = k[o + 6]; }
  return { ag, govde: say[0], kutu: say[1] ?? 0 };
}
/** Yalnız dolu gövde, tozsuz: i. taşıt ve kutusu ya da verilen çizim (aynı araçlarla, i. taşıtın ölçüsüyle, yer kadar kaydırılmış). */
export function govde(i, ciz, yer = [0, 0, 0]) {
  const c = cizim(ciz ? .03 : CIZGI[i]); if (ciz) { ciz(c); return paketle([[c.kose, yer]], TASITLAR[i]); }
  const k = cizim(.03); altinKutu(k); CIZIMLER[i](c, rastgele(11 + i)); return paketle([[c.kose, [0, 0, 0]], [k.kose, TASITLAR[i].kutu]], TASITLAR[i]);
}
/**
 * i. taşıt. d: tozlar (Float32Array; x, y, z, tür + parlaklık, nx, ny, nz, malzeme); ag: dolu yüzeyin köşeleri (ArrayBuffer, köşe başına 24 bayt:
 * x, y, z, merkez x, merkez y Float32, sonra normal ve malzeme Int8); govde ve kutu: köşe sayıları.
 */
export function sekil(i) {
  const T = TASITLAR[i], s = T.olcek, c = cizim(CIZGI[i]), r = rastgele(11 + i); CIZIMLER[i](c, r);
  if (!altin) { const k = cizim(.03); altinKutu(k); altin = k.kose; altinToz = serp(altin, KUTU, rastgele(5)); }
  const tane = serp(c.kose, GOVDE - c.ek.length, r).concat(c.ek.map(([x, y, z, m, p]) => [x, y, z, 0, 0, 0, m, p, 1])).sort((a, b) => b[0] - a[0]);   // önden arkaya: dönüşüm burundan başlar
  const d = new Float32Array(TANE * 8);
  const yaz = (j, p, [x, y, z]) => {
    const n = j * 8, t = p[8] === 3;
    d[n] = (p[0] + x) * s; d[n + 1] = (p[1] + y) * s + T.y; d[n + 2] = (p[2] + z) * s; d[n + 3] = p[8] + Math.min(.99, p[7] * .9);
    d[n + 4] = t ? p[9] * s : p[3]; d[n + 5] = t ? p[10] * s + T.y : p[4]; d[n + 6] = p[5]; d[n + 7] = p[6];
  };
  tane.forEach((p, j) => yaz(j, p, [0, 0, 0])); altinToz.forEach((p, j) => yaz(GOVDE + j, p, T.kutu));
  return { d, ...paketle([[c.kose, [0, 0, 0]], [altin, T.kutu]], T) };
}
/** Her taneciğin kendine özgü dört sayısı; sonuncusu taşıttaki sırası (0 ön, 1 arka), kutuda 2. */
export function tohumlar() {
  const r = rastgele(3), d = new Float32Array(TANE * 4);
  for (let i = 0; i < TANE; i++) { d[i * 4] = r(); d[i * 4 + 1] = r(); d[i * 4 + 2] = r(); d[i * 4 + 3] = i < GOVDE ? i / GOVDE : 2; }
  return d;
}
export function yerTanecikleri() {
  const r = rastgele(7), d = new Float32Array((YER + YILDIZ) * 4);
  for (let i = 0; i < YER; i++) d.set([r() * 32 - 16, 7 - 23 * r() ** 1.25, r(), r()], i * 4);
  for (let i = 0; i < YILDIZ; i++) d.set([r(), r(), r(), -1 - r()], (YER + i) * 4);
  return d;
}

const ORTAK = `#version 300 es
precision highp float;
uniform mat4 uG;uniform vec3 uKam;uniform float uT,uOl,uPar;
float ka(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.545);}
float gur(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(ka(i),ka(i+vec2(1,0)),f.x),mix(ka(i+vec2(0,1)),ka(i+1.),f.x),f.y);}
`;
const RENKLER = `const vec3 RENK[12]=vec3[12](vec3(.76,.81,.81),vec3(.05,.27,.29),vec3(.030,.036,.040),vec3(.012,.03,.038),vec3(.42,.46,.48),vec3(.90,.52,.12),vec3(.46,.12,.07),vec3(.07,.19,.40),vec3(.56,.45,.27),vec3(.17,.215,.225),vec3(1.,.86,.62),vec3(1.,.16,.09));
vec3 sallan(vec3 p,vec4 s,float o){p.y-=o;p.y+=s.x+p.x*s.y-p.z*s.z;p.z+=p.y*s.z;p.y+=o;return p;}
`;
// Dolu gövde. uGec: x çözülme (0 yok, 1 dağılıyor, 2 kuruluyor, 3 yük kutusu: önce dağılır, sonra kurulur), y dönüşümün yeri; uUc: taşıtın ön ve arka ucu; uTas: kutunun yeri ve ölçüsü.
export const AG_VS = ORTAK + RENKLER + `layout(location=0)in vec3 aK;layout(location=1)in vec2 aM;layout(location=2)in vec4 aN;
uniform float uDon,uAyna;uniform vec4 uS,uTas0,uTas;uniform float uCap;out vec3 vP,vN,vO;flat out float vM;
void main(){vec3 p=aK,n=aN.xyz/127.;
  if(aM.x<9e3){float q=-uDon/max(aM.y,.02),c=cos(q),s=sin(q);mat2 d=mat2(c,s,-s,c);p.xy=aM+d*(p.xy-aM);n.xy=d*n.xy;}
  vO=(p-uTas0.xyz)/uTas0.w;vM=aN.w;
  p=(p-uTas0.xyz)/uTas0.w*uTas.w+uTas.xyz;p=sallan(p,uS,uCap);
  if(uAyna>0.){p.y=-p.y;n.y=-n.y;p.x+=sin(p.y*11.+uT*2.2)*.02;p.z+=sin(p.y*8.-uT*1.7)*.02;}
  vP=p;vN=n;gl_Position=uG*vec4(p,1.);}`;
/** Gövdenin gölgelendiricisi. Ekler (GLSL): tanim yeni sayılar, bas ilk iş, renk malzeme seçilince, son renk bitince. */
export const agFs = ({ tanim = '', bas = '', renk = '', son = '' } = {}) => ORTAK + RENKLER + tanim + `in vec3 vP,vN,vO;flat in float vM;uniform float uAyna,uSon;uniform vec4 uTas0;uniform vec2 uGec,uUc;uniform float uUc3;uniform vec3 uAy,uLamba;out vec4 o;
vec3 gok(vec3 d){float y=d.y;vec3 r=y>0.?mix(vec3(.10,.27,.28),vec3(.02,.06,.075),pow(min(1.,y*1.6),.5)):mix(vec3(.05,.13,.14),vec3(.008,.022,.026),min(1.,-y*4.));
  float c=max(0.,dot(d,uAy));return r+vec3(1.,.96,.84)*(pow(c,420.)*3.+pow(c,14.)*.16)+vec3(.5,.62,.66)*pow(max(0.,dot(d,uLamba)),7.)*.5;}
void main(){${bas}
  vec3 ol=vO*uTas0.w;float sira=clamp((uUc.x-vP.x)/(uUc.x-uUc.y),0.,1.),kum=ka(floor(ol.xy*70.)+floor(ol.z*70.)*7.3)*.5+gur(ol.xy*4.+ol.z*3.)*.5,esik=1.,kor=0.;
  if(uGec.x==1.)esik=sira*.34+kum*.16+.01-uGec.y;else if(uGec.x==2.)esik=uGec.y-(sira*.34+kum*.16+.44);
  else if(uGec.x==3.)esik=max(kum*.20+.12-uGec.y,uGec.y-kum*.20-.68);
  if(uSon>0.)esik=min(esik,.02+sira*.10+kum*.22-uSon);
  if(esik<0.)discard;kor=exp(-esik*46.);
  vec3 b=normalize(uKam-vP),n=dot(vN,vN)>.01?normalize(vN):normalize(cross(dFdx(vP),dFdy(vP)));if(dot(n,b)<0.)n=-n;   // yönü yazılmamış yüzey kendi eğiminden bulunur
  float m=floor(vM+.5),oluk=step(15.5,m);m-=oluk*16.;vec3 alb=RENK[int(m)];float golge=1.;
  if(oluk>0.&&abs(n.y)<.9){bool uc=abs(n.x)>.6;float q=(uc?vO.z:vO.x)/.28,w=fwidth(q),k=fract(q),e=smoothstep(.26,.32,k)-smoothstep(.46,.52,k)-smoothstep(.76,.82,k)+smoothstep(.96,1.,k),z=1.-smoothstep(.25,.8,w);
    n=normalize(n+(uc?vec3(0,0,1):vec3(1,0,0))*e*.75*z);golge=1.-.22*z*step(.5,k)*step(k,.78);}${renk}
  float ince=gur(vO.xy*2.1+vO.z*1.7)*.6+gur(vO.xz*7.+vO.y*5.)*.4;alb*=m<1.5?.95+.08*ince:.84+.28*ince;
  float ana=max(0.,dot(n,uLamba)),ust=.5+.5*n.y,arka=max(0.,dot(n,uAy)),yuz=max(0.,dot(n,b)),fr=pow(max(0.,1.-yuz),5.);
  bool cam=m==3.,metal=m==4.,koyu=m==2.;
  vec3 r=alb*(ana*vec3(.98,1.,1.02)*.86+mix(vec3(.02,.05,.055),vec3(.17,.29,.30),ust)+arka*vec3(.55,.52,.44));
  vec3 y=gok(reflect(-b,n));float yans=cam?.35+.65*fr:metal?.42+.4*fr:koyu?.03+.12*fr:.05+.5*fr;
  r=mix(r,metal?r*.5+y*alb*2.2:r+y,yans);
  r+=vec3(.85,.97,1.)*pow(max(0.,dot(n,normalize(uLamba+b))),cam?160.:metal?46.:koyu?12.:70.)*(cam?.8:metal?.5:koyu?.05:.30);
  r+=arka*fr*vec3(1.,.95,.8)*.7;r*=golge*(.72+.28*smoothstep(-.1,1.5,vP.y-uUc3));
  if(m>9.5)r=RENK[int(m)]*(m>10.5?1.:1.15);${son}
  r*=exp(-max(0.,-vP.x-3.4)*.16);
  r+=mix(vec3(.45,1.,.95),vec3(1.,.8,.45),step(4.5,m)*step(m,5.5))*kor*step(.5,uGec.x+uSon*9.)*.75;
  if(uAyna>0.){o=vec4(r*uAyna*exp(vP.y*1.9)*(1.-smoothstep(0.,.3,uSon)),0.);return;}
  o=vec4(r,1.);}`;
export const AG_FS = agFs();
export const TASIT_VS = ORTAK + RENKLER + `layout(location=0)in vec4 aA;layout(location=1)in vec4 aAn;layout(location=2)in vec4 aB;layout(location=3)in vec4 aBn;layout(location=4)in vec4 aS;layout(location=5)in vec2 aP;layout(location=6)in vec3 aR;
uniform float uM,uDon,uKa,uKb,uSon,uNokta;uniform vec4 uSa,uSb,uCap2;uniform vec3 uAy,uLamba;
out vec3 vR;out float vK;
void coz(vec4 a,vec4 an,out vec3 p,out vec3 n,out float t,out float b){
  t=floor(a.w);b=fract(a.w)/.9;p=a.xyz;n=an.xyz;
  if(t==3.){vec2 d=p.xy-an.xy;float q=-uDon/max(an.y,.02),c=cos(q),s=sin(q);p.xy=an.xy+mat2(c,s,-s,c)*d;n=vec3(0,0,sign(p.z));}
}
void main(){
  vec3 pa,na,pb,nb;float ta,ba,tb,bb;coz(aA,aAn,pa,na,ta,ba);coz(aB,aBn,pb,nb,tb,bb);
  pa=sallan(pa,uSa,uCap2.x);pb=sallan(pb,uSb,uCap2.y);
  bool kutu=aS.w>1.5;float k,e;vec3 p;
  if(kutu){   // yük kutusu altın bir küme olarak taşınır: gövdeyle birlikte çözülür, birlikte toplanır
    float g=aS.x*.10;k=uCap2.z;e=smoothstep(.10+g,.30+g,uM)*(1.-smoothstep(.60+g,.80+g,uM));p=mix(pa,pb,k);p.y+=uCap2.w;
    vec2 q=p.xz*.9+vec2(uT*.25,aS.y*1.7);float yel=gur(q),dal=gur(q*2.1+5.);
    p+=e*vec3(-.12-.7*aS.z*aS.z-yel*.35,(yel-.35)*.8+aS.y*.12,(dal-.5)*.9);
  }
  else{      // gövde burundan arkaya doğru çözülür, rüzgârla sürüklenir, yeni yerine oturur
    float g=aS.w*.34+aS.x*.14;k=clamp((uM-g)/.52,0.,1.);k=k*k*k*(k*(k*6.-15.)+10.);e=sin(3.14159*k);e*=e*(2.-e);
    p=mix(pa,pb,k);
    vec2 q=p.xz*.55+vec2(uT*.22,aS.y*1.3);float yel=gur(q),dal=gur(q*2.3+9.);
    p.x-=e*(.35+1.5*aS.z*aS.z+yel*.7);p.y+=e*(.15+yel*.95+aS.y*.25);p.z+=e*((dal-.5)*1.9+(aS.x-.5)*.5);
  }
  vec3 n=mix(na,nb,k);float b=mix(ba,bb,k),t=k<.5?ta:tb,mat=k<.5?aAn.w:aBn.w,say=mix(uKa,uKb,k);
  float f=0.;if(uSon>0.){float g=(.5-aP.y*.5)*.20+aS.x*.22;f=clamp((uSon-g)/.58,0.,1.);f=f*f*f*(f*(f*6.-15.)+10.);}
  float dag=max(e,smoothstep(0.,.3,f));
  vec3 bak=uKam-p;float uz=length(bak);bak/=uz;
  float dl=length(n);n=dl<.1?bak:n/dl;float yuz=dot(n,bak);
  vec3 alb=RENK[int(mat+.5)];bool yanar=mat>9.5;
  float on=max(dl<.1?1.:smoothstep(-.05,.2,yuz),dag);
  float isik=max(0.,dot(n,uLamba))+.35*max(0.,dot(n,uAy))+.12;
  vec3 r=yanar?alb:mix(vec3(.75,.97,.95),alb*1.5+.05,.6);
  vec3 ucus=kutu?vec3(1.,.76,.38):mix(vec3(.42,.90,.87),vec3(.95,.93,.80),step(.72,aS.y));
  r=mix(r,ucus,dag*.8);
  float guc=(t==1.?b:yanar?.8:.02+step(.88,aS.z)*.34*isik*(mat>2.5&&mat<3.5?.2:1.)*(.5+.5*sin(uT*1.7+aS.y*90.)))*on;guc=mix(guc,.40+.4*aS.z,dag)*exp(-max(0.,-p.x-3.2)*.22);
  guc*=1.+.4*sin(uT*(1.+aS.z*3.)+aS.y*40.)*(t==1.?.25:.8);
  float boy=mix(.006+.007*aS.z*aS.z,.010+.012*aS.z*aS.z,yanar?1.:dag)*(yanar?1.7:1.)*(1.+dag*.75);
  if(kutu)boy*=mix(.45,1.,clamp(say/.4,0.,1.));if(yanar&&t==1.&&b<.2)boy*=2.4;
  p+=bak*.02*(1.-dag);gl_Position=uG*vec4(p,1.);
  float px=min(uOl*boy/gl_Position.w,uOl*.0045),az=max(1.2,px);
  vR=r*guc*uPar*min(1.,px*px/(az*az)*1.7);gl_PointSize=az;vK=0.;
  if(uSon>0.){   // her tanecik sayfadaki yerine (aP) ve rengine (aR) süzülür
    float y=sin(3.14159*f),w=aS.y*6.28318+f*2.2;
    vec2 q=mix(gl_Position.xy/gl_Position.w,aP,f)+y*vec2(cos(w),sin(w)*.7+.25)*(.03+.17*aS.z*aS.z);
    float son=smoothstep(.62,1.,f);vR=mix(vR,aR,son);vK=son;gl_PointSize=mix(az,uNokta,f);
    gl_Position=vec4(q,mix(gl_Position.z/gl_Position.w,-.9,smoothstep(0.,.25,f)),1.);
  }else if(on<.02)gl_Position=vec4(2,2,2,1);
}`;
export const YER_VS = ORTAK + `layout(location=0)in vec4 aY;uniform vec4 uW;uniform float uKay;uniform vec3 uAy;uniform float uSon;out vec3 vR;out float vK;
void main(){vK=0.;float sol=1.-smoothstep(0.,.5,uSon);
  if(aY.w<0.){float a=aY.x*6.28318,y=aY.y*aY.y*.75+.015;vec3 d=vec3(cos(a)*sqrt(1.-y*y),y,sin(a)*sqrt(1.-y*y));
    gl_Position=uG*vec4(uKam+d*60.,1.);float q=-1.-aY.w;gl_PointSize=max(1.4,uOl*(.09+.16*q*q*q)/gl_Position.w);
    vR=mix(vec3(.6,.85,.9),vec3(1.,.93,.8),aY.z)*(.45+.9*q*q)*(.7+.3*sin(uT*(1.+aY.z*2.)+aY.x*90.))*smoothstep(.0,.12,y)*(1.-smoothstep(.975,.99,dot(d,uAy)))*sol;return;}
  float x0=aY.x,s=aY.z,q=aY.w,x=mod(x0-uKay+16.,32.)-16.,z=aY.y,x8=floor(x0/8.+.5)*8.;
  float xk=mod(x8-uKay+16.,32.)-16.;
  float uz=smoothstep(-3.6,-11.,z),tepe=uz*(gur(vec2(x0*.19,z*.35))*2.1+gur(vec2(x0*.7,z))*.35);
  float kose=smoothstep(16.,11.,abs(x));
  // yol: iki kenar çizgisi, kesik orta çizgi, aydınlatma direkleri
  vec3 p0=vec3(x,tepe-.01,z);float b0=.15+tepe*.24;
  if(s<.1){p0=vec3(x,0,s<.05?.80+q*.05:-2.36-q*.05);b0=.75;}
  else if(s<.17){p0=vec3(x,0,-.79+q*.06);b0=step(mod(x0,2.),1.05)*.95;}
  else if(s<.185){float h=q*3.9;p0=h<3.2?vec3(xk,h,-2.9):vec3(xk,3.2,-2.9+(h-3.2)*1.1);b0=h<3.2?.5:1.6;}
  else if(z>-2.36&&z<.8)b0=.12;
  // deniz: dalga, ay izi, dümen suyu
  float d1=sin(x0*1.1+z*.6+uT*1.1),d2=sin(x0*.5-z*1.4+uT*.8),d3=sin(x0*2.7+z*2.1-uT*1.7);
  vec3 p1=vec3(x,(d1*.55+d2*.6+d3*.22)*.055-.03,z);
  float ote=3.5-x,iz=ote>0.?exp(-abs(abs(z)-.62-ote*.17)*(7.-min(5.,ote*.5)))*exp(-ote*.12):0.;
  float kop=ote>0.&&x>-3.8?exp(-abs(abs(z)-.68)*11.)*.6:0.;
  if(x<-3.7)kop+=exp(-abs(z)*2.2)*exp((x+3.7)*.35)*.8;
  vec3 yo=normalize(p1-uKam);vec3 yn=normalize(vec3(-d1*.09-d3*.05,1.,-d2*.12-d3*.05));
  float pir=pow(max(0.,dot(reflect(yo,yn),uAy)),70.);
  float b1=.17+.42*smoothstep(.1,1.3,d1+d2*.8)+pir*2.6+(iz*.9+kop)*(.5+.5*q);
  if(abs(z)<.62&&x<3.4&&x>-3.7)b1*=.1;
  // bulut denizi
  float bl=gur(vec2(x0*.33,z*.42))*.65+gur(vec2(x0*.9,z*1.1+3.))*.35;
  vec3 p2=vec3(x,-1.3+bl*1.9+q*.2,z);float b2=.16+1.5*smoothstep(.35,.85,bl)*(.4+.6*q);
  // ray: iki ray, traversler, direkler
  vec3 p3=vec3(x,tepe-.03,z);float b3=.15+tepe*.24;
  if(s<.1){p3=vec3(x,.01,(s<.05?1.:-1.)*(.148+q*.014));b3=.95;}
  else if(s<.26){p3=vec3(mod(floor(x0*5.)*.2-uKay+16.,32.)-16.+(s-.18)*.7,-.015,q*.54-.27);b3=.34;}
  else if(s<.275){float h=q*1.9;p3=h<1.42?vec3(xk,h,-.72):vec3(xk,1.3,-.72+(h-1.42)*1.5);b3=.5;}
  else if(abs(z)<.75)b3=.15;
  vec3 p=p0*uW.x+p1*uW.y+p2*uW.z+p3*uW.w;float b=b0*uW.x+b1*uW.y+b2*uW.z+b3*uW.w;
  float gec=1.-dot(uW,uW);p.y+=gec*(.12+.22*sin(x*1.4+q*6.+uT))*q;
  gl_Position=uG*vec4(p,1.);
  float px=min(uOl*(.013+.015*q)/gl_Position.w,uOl*.004),az=max(1.2,px);gl_PointSize=az;
  vec3 r=mix(vec3(.22,.62,.62),vec3(.78,.98,.95),clamp(b*.8,0.,1.));
  r=mix(r,vec3(1.,.84,.56),clamp(uW.x*step(.17,s)*step(s,.185)*step(1.,b0),0.,1.));
  r=mix(r,vec3(1.,.93,.78),clamp(uW.y*pir*2.,0.,.8));
  vR=r*b*1.7*sol*kose*uPar*min(1.,px*px/(az*az)*1.6)*smoothstep(7.,4.5,z)*mix(1.,.55,smoothstep(-4.,-16.,z));
}`;
export const TANE_FS = `#version 300 es
precision highp float;in vec3 vR;in float vK;out vec4 o;
void main(){vec2 q=gl_PointCoord*2.-1.;float d=dot(q,q);if(d>1.)discard;float a=1.-d,n=mix(a*a*1.5,smoothstep(1.,.45,d),vK);o=vec4(vR*n,vK*n);}`;
export const GOK_VS = `#version 300 es
void main(){gl_Position=vec4(vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.),0.,1.);}`;
export const GOK_FS = ORTAK + `uniform vec2 uE;uniform vec3 uSag,uYuk,uIle,uAyE;uniform float uR,uSon;uniform vec3 uZemin;uniform sampler2D uDoku;out vec4 o;
void main(){vec2 q=gl_FragCoord.xy/uE*2.-1.;vec3 d=normalize(uIle+uSag*q.x+uYuk*q.y);
  float y=d.y;vec3 ust=vec3(.018,.052,.066),ufuk=vec3(.05,.155,.165),alt=vec3(.014,.047,.055);
  vec3 r=y>0.?mix(ufuk,ust,pow(min(1.,y*2.6),.55)):mix(ufuk*.95,alt,smoothstep(0.,.22,-y));
  // Ay ekranda ölçülür: perspektif kenardaki küreyi uzatır, göz ise ayı hep yuvarlak görür
  vec2 m=(q-uAyE.xy)*vec2(uE.x/uE.y,1.)/uAyE.z;float l=length(m),a=l*uR;
  vec3 isi=vec3(.40,.45,.38)*exp(-max(0.,a-uR)*17.)*.34*mix(.4,1.,smoothstep(-.05,.02,y))+vec3(.12,.3,.28)*exp(-a*3.2)*.35;
  float k=1.-smoothstep(1.-2.5/(uAyE.z*uE.y*.5),1.,l);
  if(k>0.){vec3 ay=texture(uDoku,vec2(m.x*.5+.5,.5-m.y*.5)*.994+.003).rgb;r=mix(r+isi,r+isi*mix(.12,.62,smoothstep(.5,1.,l))+ay*ay*vec3(1.02,1.,.95)*1.3,k);}else r+=isi;
  r=mix(r,uZemin,smoothstep(.12,.7,uSon));
  r+=(ka(gl_FragCoord.xy+fract(uT))-.5)/255.;o=vec4(r,1.);}`;

const bas4 = (a, b) => { const o = new Float32Array(16); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) for (let k = 0; k < 4; k++) o[j * 4 + i] += a[k * 4 + i] * b[j * 4 + k]; return o; };
export const olcu = k => k * k * k * (k * (k * 6 - 15) + 10);

const ic = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
// Taşıtın bütün köşeleri kadraja girecek uzaklık ve kaydırma; perspektif burada hesaba katılır.
function kadraj(T, dik, yaw, pit, tx, ty) {
  const [x0, x1, y0, y1, z0, z1] = T.cer.map(v => v * T.olcek), orta = [(x0 + x1) / 2, (y0 + y1) / 2 + T.y, (z0 + z1) / 2];
  const geri = [Math.sin(yaw) * Math.cos(pit), Math.sin(pit), Math.cos(yaw) * Math.cos(pit)], sag = birim(carp([0, 1, 0], geri)), yuk = carp(geri, sag);
  const kose = []; for (const x of [x0, x1]) for (const y of [y0, y1]) for (const z of [z0, z1]) { const p = eksi([x, y + T.y, z], orta); kose.push([ic(p, sag), ic(p, yuk), ic(p, geri)]); }
  let d = 9, sx = 0;
  for (let i = 0; i < 12; i++) {
    const u = kose.map(p => p[0] / (d - p[2]) / tx), mn = Math.min(...u), mx = Math.max(...u), h = Math.max(...kose.map(p => Math.abs(p[1]) / (d - p[2]) / ty));
    sx = -(mn + mx) / 2; d = Math.max(d * Math.max((mx - mn) / 2 / ara(.8, .9, dik), h / ara(.62, .5, dik)), Math.max(...kose.map(p => p[2])) + .8);
  }
  return { d, sx, orta };
}

/** Bir karenin bütün sayıları. a, b: taşıt sırası; m: dönüşüm 0..1; en, boy: tuvalin piksel ölçüsü. */
export function kare({ t = 0, a = 0, b = 0, m = 0, kay = 0, en, boy, donus = 0, egim = 0, son = 0, zemin = [0, 0, 0], nokta = 2 }) {
  const oran = en / boy, dik = yumusak(1.25, .6, oran), e = olcu(yumusak(.05, .95, m)), A = TASITLAR[a], B = TASITLAR[b];
  const yaw = ara(ara(...A.bakis, dik), ara(...B.bakis, dik), e) + Math.sin(t * .16 - .6) * .11 + donus, pit = Math.max(.02, ara(A.egim, B.egim, e) + Math.sin(t * .19) * .012 + egim);
  const tan = ara(.36, .5, dik), ka = kadraj(A, dik, yaw, pit, tan * oran, tan), kb = kadraj(B, dik, yaw, pit, tan * oran, tan);
  const uzak = ara(ka.d, kb.d, e) * (1 + Math.sin(m * Math.PI) * .10), sag = ara(ka.sx, kb.sx, e), asagi = ara(-.12, -.22, dik), orta = ara3(ka.orta, kb.orta, e);
  const geri = [Math.sin(yaw) * Math.cos(pit), Math.sin(pit), Math.cos(yaw) * Math.cos(pit)], kam = geri.map((v, i) => orta[i] + v * uzak);
  const sagY = birim(carp([0, 1, 0], geri)), yuk = carp(geri, sagY), yak = .3, uc = 90, f = 1 / tan;
  const P = [f / oran, 0, 0, 0, 0, f, 0, 0, -sag, -asagi, -(uc + yak) / (uc - yak), -1, 0, 0, -2 * uc * yak / (uc - yak), 0];
  const V = [sagY[0], yuk[0], geri[0], 0, sagY[1], yuk[1], geri[1], 0, sagY[2], yuk[2], geri[2], 0, ...[sagY, yuk, geri].map(v => -ic(v, kam)), 1];
  const ayA = ara(ara(...A.bakis, dik), ara(...B.bakis, dik), e) - ara(-.30, -.02, dik), ayY = ara(.235, .33, dik);
  const salla = i => [[Math.sin(t * 11) * .002, Math.sin(t * 2.1) * .0008, 0, 0], [Math.sin(t * .9) * .02, Math.sin(t * .7) * .009, Math.sin(t * .55) * .02, 0], [Math.sin(t * .8) * .06, .035 + Math.sin(t * .5) * .01, Math.sin(t * .43) * .05, 0], [Math.sin(t * 9) * .0015, 0, Math.sin(t * 3.1) * .003, 0]][i];
  // Kutu: yay çizerek öbür taşıta geçer, bu sırada ölçüsü de değişir
  const kk = olcu(yumusak(.16, .84, m)), yer = T => [T.kutu[0] * T.olcek, T.kutu[1] * T.olcek + T.y, T.kutu[2] * T.olcek, T.olcek], ta = yer(A), tb = yer(B), kalk = a === b ? 0 : Math.sin(kk * Math.PI) * .9;
  const uclar = T => [T.cer[1] * T.olcek, T.cer[0] * T.olcek], sa = salla(a), sb = salla(b);
  const w = [0, 0, 0, 0]; w[a] += 1 - e; w[b] += e;
  const G = bas4(P, V), ay = [-Math.sin(ayA) * Math.cos(ayY), Math.sin(ayY), -Math.cos(ayA) * Math.cos(ayY)], ayR = ara(.075, .078, dik), iz = r => G[r] * ay[0] + G[4 + r] * ay[1] + G[8 + r] * ay[2];
  return {
    uG: G, uKam: kam, uT: t, uM: m, uKay: kay, uDon: kay, uW: w, uSa: sa, uSb: sb, uCap2: [A.y, B.y, kk, kalk], uKa: A.olcek, uKb: B.olcek,
    uSon: son, uZemin: zemin, uNokta: nokta, uLamba: birim(geri.map((v, i) => v * .55 - sagY[i] * .55 + (i === 1 ? .75 : 0))),
    uAy: ay, uAyE: [iz(0) / iz(3), iz(1) / iz(3), ayR / tan],
    uOl: boy * f / 2, uE: [en, boy], uR: ayR, uPar: ara(1, 1.2, dik), uSag: sagY.map(v => v * tan * oran), uYuk: yuk.map(v => v * tan),
    uIle: geri.map((v, i) => -v - sagY[i] * sag * tan * oran - yuk[i] * asagi * tan),
    // dolu gövdeler: A, B ve kutu için ayrı sayılar
    agA: { uS: sa, uCap: A.y, uTas0: [0, A.y, 0, A.olcek], uTas: [0, A.y, 0, A.olcek], uUc: uclar(A), uGec: a === b ? [0, 0] : [1, m] },
    agB: { uS: sb, uCap: B.y, uTas0: [0, B.y, 0, B.olcek], uTas: [0, B.y, 0, B.olcek], uUc: uclar(B), uGec: m ? [2, m] : [0, 0] },
    agK: { uS: sa.map((v, i) => ara(v, sb[i], kk)), uCap: ara(A.y, B.y, kk), uTas0: ta, uTas: [0, 1, 2, 3].map(i => ara(ta[i], tb[i], kk) + (i === 1 ? kalk : 0)), uUc: [9, -9], uGec: m ? [3, m] : [0, 0] },
    uUc3: ara(A.y + A.cer[2] * A.olcek, B.y + B.cer[2] * B.olcek, m),
    yansima: w[1] * .5 + w[0] * .22 + w[3] * .06,
  };
}
export const hiz = (a, b, m) => ara(TASITLAR[a].hiz, TASITLAR[b].hiz, olcu(m));

// Açılışın akışı (saniye): taneciklerden doğuş, taşıttan taşıta üç dönüşüm, sayfaya dönüş.
const DOGUM = 1.5, ILK = 1, DONUSUM = 2.5, BEKLE = .7;
export const SON = 2.4, DOKUN = 1.8, SAYFA = DOGUM + ILK + 3 * DONUSUM + 3 * BEKLE;   // SAYFA: taneciklerin sayfaya döneceği an
/** t anında hangi taşıttan (a) hangisine (b), dönüşümün neresinde (m). */
export function an(t) {
  if (t < DOGUM) return { a: 0, b: 0, m: .5 + t / DOGUM / 2 };   // aynı taşıta dönüşüm: dağınıktan bütüne
  t -= DOGUM + ILK;
  if (t < 0) return { a: 0, b: 0, m: 0 };
  const i = Math.min(2, Math.floor(t / (DONUSUM + BEKLE))), m = (t - i * (DONUSUM + BEKLE)) / DONUSUM;
  return m >= 1 ? { a: i + 1, b: i + 1, m: 0 } : { a: i, b: i + 1, m };
}
