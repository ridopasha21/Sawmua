// Ana sayfanın açılış sahnesi: çekici, gemi, uçak ve tren ışık taneciklerinden kurulur; sonunda tanecikler sayfanın kendisine dönüşür.
// Altın kutu dört taşıtta da aynı kutudur; taşıtlar dağılıp yeniden kurulurken o taşınır.
// Burada yalnız şekiller, gölgelendiriciler ve kamera hesabı durur; sayfaya dokunmaz (ekran: anasayfa-yolculuk.js).

export const GOVDE = 20000, KUTU = 3600, TANE = GOVDE + KUTU, YER = 14000, YILDIZ = 900;
export const TASITLAR = [
  { ad: 'Çekici', gen: 3.15, hiz: 3.4, orta: .95, kutu: [-.2, .6, 1.25] },
  { ad: 'Gemi', gen: 4.35, hiz: .55, orta: 1.05, kutu: [.42, 1.6, .37] },
  { ad: 'Uçak', gen: 4.2, hiz: 5, orta: 1.75, kutu: [.35, 1.72, .5] },
  { ad: 'Tren', gen: 3.9, hiz: 4.4, orta: .95, kutu: [-1.13, .52, 1.04] },
];

const rastgele = t => () => { t = t + 0x6D2B79F5 | 0; let r = Math.imul(t ^ t >>> 15, 1 | t); r = r + Math.imul(r ^ r >>> 7, 61 | r) ^ r; return ((r ^ r >>> 14) >>> 0) / 4294967296; };
const eksi = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const carp = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const birim = a => { const u = Math.hypot(...a) || 1; return [a[0] / u, a[1] / u, a[2] / u]; };
const ara = (a, b, k) => a + (b - a) * k;
const ara3 = (a, b, k) => [ara(a[0], b[0], k), ara(a[1], b[1], k), ara(a[2], b[2], k)];
const yumusak = (a, b, x) => { const k = Math.min(1, Math.max(0, (x - a) / (b - a))); return k * k * (3 - 2 * k); };

// Tanecik türleri: 0 gövde, 1 altın kutu, 2 ışık, 3 dönen teker (normal yerine tekerin merkezi yazılır).
const CIZGI = .11;   // bir birim çizgi, bu kadar yüzeye denk tanecik alır
function cizim(r) {
  const parca = [];
  const ekle = (agirlik, al) => { if (agirlik > 0) parca.push([agirlik, al]); };
  const c = {
    // İki nokta arasında çizgi; n verilmezse her yönden görünür.
    cizgi(a, b, n = [0, 0, 0], par = 1, tur = 0, kat = 1) {
      ekle(Math.hypot(...eksi(a, b)) * CIZGI * kat, () => [...ara3(a, b, r()), ...n, tur, par]);
    },
    yol(noktalar, ...d) { noktalar.slice(1).forEach((p, i) => c.cizgi(noktalar[i], p, ...d)); },
    // Dışbükey yüz: noktalar sırayla.
    yuz(p, disari, par = .5, tur = 0) {
      let n = birim(carp(eksi(p[1], p[0]), eksi(p[2], p[0])));
      if (n[0] * disari[0] + n[1] * disari[1] + n[2] * disari[2] < 0) n = n.map(v => -v);
      for (let i = 1; i < p.length - 1; i++) {
        const u = eksi(p[i], p[0]), v = eksi(p[i + 1], p[0]);
        ekle(Math.hypot(...carp(u, v)) / 2 * Math.max(par, .35), () => {
          let a = r(), b = r(); if (a + b > 1) { a = 1 - a; b = 1 - b; }
          return [p[0][0] + u[0] * a + v[0] * b, p[0][1] + u[1] * a + v[1] * b, p[0][2] + u[2] * a + v[2] * b, ...n, tur, par];
        });
      }
    },
    // Yandan görünüşü verilen dışbükey gövde.
    levha(kesit, z0, z1, { par = .5, kenar = 1, tur = 0 } = {}) {
      const ox = kesit.reduce((t, p) => t + p[0], 0) / kesit.length, oy = kesit.reduce((t, p) => t + p[1], 0) / kesit.length;
      for (const [z, y] of [[z0, -1], [z1, 1]]) c.yuz(kesit.map(p => [...p, z]), [0, 0, y], par, tur);
      kesit.forEach((p, i) => {
        const q = kesit[(i + 1) % kesit.length], d = [(p[0] + q[0]) / 2 - ox, (p[1] + q[1]) / 2 - oy, 0], n = birim(d);
        c.yuz([[...p, z0], [...q, z0], [...q, z1], [...p, z1]], d, par, tur);
        for (const [z, y] of [[z0, -1], [z1, 1]]) c.cizgi([...p, z], [...q, z], birim([n[0], n[1], y]), kenar, tur);
        c.cizgi([...p, z0], [...p, z1], birim([p[0] - ox, p[1] - oy, 0]), kenar, tur);
      });
    },
    kutu: (x0, x1, y0, y1, z0, z1, s) => c.levha([[x0, y0], [x1, y0], [x1, y1], [x0, y1]], z0, z1, s),
    // f(u, v) ile verilen eğri yüzey; alan yaklaşık verilir, normal sayısal bulunur.
    egri(alan, f, { par = .55, yon = 1, tur = 0 } = {}) {
      ekle(alan, () => {
        const u = r() * .998, v = r() * .998, p = f(u, v), n = birim(carp(eksi(f(u + .002, v), p), eksi(f(u, v + .002), p)));
        return [...p, n[0] * yon, n[1] * yon, n[2] * yon, tur, typeof par === 'function' ? par(p) : par];
      });
    },
    teker(x, y, z, cap, yon) {
      ekle(cap * 1.5, () => {
        const k = r(), a = k < .45 ? r() * 6.283 : Math.floor(r() * 6) * 1.0472, q = k < .3 ? 1 : k < .45 ? .58 : r() * .58;
        return [x + Math.cos(a) * cap * q, y + Math.sin(a) * cap * q, z + (r() - .5) * .03, x, y, yon, 3, k < .3 ? .95 : .7];
      });
    },
    tekerler(xler, y, z, cap) { for (const x of xler) { c.teker(x, y, z, cap, 1); c.teker(x, y, -z, cap, -1); } },
    isik(x, y, z, yay = .05, kat = 1) { ekle(.05 * kat, () => [x + (r() - .5) * yay, y + (r() - .5) * yay, z + (r() - .5) * yay, 0, 0, 0, 2, 1]); },
    // Far: öne doğru açılan ışık demeti.
    far(x, y, z) { ekle(.28, () => { const k = r() ** 1.5, a = r() * 6.283, q = Math.sqrt(r()) * (.04 + k * .42); return [x + k * 2.6, y - k * .28 + Math.sin(a) * q * .55, z + Math.cos(a) * q, 0, 0, 0, 2, .1 * (1 - k) ** 2]; }); },
    topla(adet) {
      const toplam = parca.reduce((t, p) => t + p[0], 0), cikis = [];
      parca.forEach(([w, al], i) => { for (let n = Math.floor(w / toplam * adet + r()); n > 0; n--) cikis.push(al()); });
      while (cikis.length < adet) cikis.push(cikis[Math.floor(r() * cikis.length)].slice());
      for (let i = cikis.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [cikis[i], cikis[j]] = [cikis[j], cikis[i]]; }
      cikis.length = adet;
      return cikis.sort((a, b) => b[0] - a[0]);   // önden arkaya: dönüşüm taşıtın burnundan başlar
    },
  };
  return c;
}

function cekici(c) {
  const g = .58, kabin = [[1.72, .5], [2.86, .4], [2.94, .98], [2.8, 1.62], [2.66, 1.86], [1.72, 1.92]];
  c.levha(kabin, -g, g, { par: .42 });
  c.levha([[1.74, 1.92], [2.6, 1.88], [1.95, 2.2], [1.74, 2.22]], -g + .06, g - .06, { par: .4 });   // rüzgârlık
  // ön cam, ızgara, tampon
  c.yol([[2.93, 1.06, -g + .05], [2.93, 1.06, g - .05], [2.8, 1.6, g - .07], [2.8, 1.6, -g + .07], [2.93, 1.06, -g + .05]], [1, 0, 0], 1, 0, 1.4);
  for (let i = 0; i < 5; i++) c.cizgi([2.9 + i * .009, .52 + i * .085, -g + .13], [2.9 + i * .009, .52 + i * .085, g - .13], [1, 0, 0], .85);
  c.kutu(2.72, 2.98, .24, .44, -g, g, { par: .5 });
  for (const y of [-1, 1]) {
    const z = y * (g + .005);
    c.yol([[2.05, 1.08, z], [2.72, 1.05, z], [2.64, 1.56, z], [2.05, 1.58, z], [2.05, 1.08, z]], [0, 0, y], 1);   // yan cam
    c.yol([[2.0, .55, z], [2.0, 1.75, z]], [0, 0, y], .6);
    c.cizgi([2.12, .92, z], [2.3, .92, z], [0, 0, y], 1);
    c.kutu(2.78, 2.86, 1.1, 1.48, y * .66 - .04, y * .66 + .04, { par: .7 });   // ayna
    c.isik(2.96, .56, y * .42, .1, 1.6); c.far(3, .54, y * .42);
    c.yol(Array.from({ length: 9 }, (_, i) => [2.32 + Math.cos(i * .3927) * .33, .27 + Math.sin(i * .3927) * .33, z]), [0, 0, y], .9);
  }
  for (let i = -2; i < 3; i++) c.isik(2.5, 1.97, i * .2, .03, .3);
  c.kutu(-1.86, 2.0, .42, .56, -.3, .3, { par: .35, kenar: .8 });   // şasi
  c.kutu(1.62, 2.02, .26, .5, -g + .02, g - .02, { par: .4 });     // depo
  c.kutu(-1.86, 1.4, .54, .6, -.6, .6, { par: .3, kenar: .8 });    // dorse tabanı
  c.tekerler([2.32, 1.28, -.62, -1.16, -1.7], .26, .5, .26);
  for (const z of [-.5, .5]) c.isik(-1.88, .5, z, .06, .5);
}

function gemi(c) {
  const kesit = (u, v) => {   // u kıçtan başa, v su kesiminden güverteye
    const bas = .68 + .16 * v, daral = u > bas ? 1 - ((u - bas) / (1 - bas)) ** 2 : 1, kic = ara(.8, 1, yumusak(0, .14, u));
    return [ara(-3.4, 2.98 + .6 * v, u), -.08 + v * (1 + .22 * yumusak(.8, 1, u)), .72 * daral * kic * (.8 + .2 * Math.sqrt(v))];
  };
  const boya = p => p[1] < .2 ? .75 : .42;
  c.egri(5.2, (u, v) => kesit(u, v), { par: boya, yon: 1 });
  c.egri(5.2, (u, v) => { const p = kesit(u, v); return [p[0], p[1], -p[2]]; }, { par: boya, yon: -1 });
  for (const y of [-1, 1]) for (const [v, par] of [[1, 1], [.28, .9], [.86, .5]])
    c.yol(Array.from({ length: 41 }, (_, i) => { const p = kesit(i / 40, v); return [p[0], p[1], p[2] * y + y * .004]; }), [0, .2, y], par, 0, 1.2);
  c.yuz([[-3.4, -.08, -.46], [-3.4, -.08, .46], [-3.4, .92, .56], [-3.4, .92, -.56]], [-1, 0, 0], .45);
  // güvertedeki kaplar: her sıra ayrı yükseklikte
  [[-1.86, 3], [-1.27, 4], [-.68, 3], [.02, 2], [.61, 2], [1.2, 4], [1.79, 3], [2.38, 2]].forEach(([x, kat], i) => {
    const b = .235, y0 = .96, y1 = y0 + kat * b + (kat === 2 && i < 6 ? .16 : 0), en = i > 6 ? .44 : .6, boy = .54;
    c.kutu(x, x + boy, y0, y1, -en, en, { par: .3 + (i * 7 % 3) * .09, kenar: .9 });
    for (let k = 1; k < kat; k++) for (const y of [-1, 1]) c.cizgi([x, y0 + k * b, y * en], [x + boy, y0 + k * b, y * en], [0, .1, y], .8);
    for (let s = 1; s < 5; s++) { const z = ara(-en, en, s / 5); c.cizgi([x + boy, y0, z], [x + boy, y1, z], [1, .1, 0], .6); c.cizgi([x, y1, z], [x + boy, y1, z], [0, 1, 0], .5); }
  });
  c.kutu(-2.92, -2.24, .95, 2.28, -.5, .5, { par: .5 });          // yaşam mahalli
  c.kutu(-2.7, -2.3, 2.28, 2.5, -.72, .72, { par: .55 });         // köprüüstü
  c.levha([[-3.3, .95], [-3.02, .95], [-3.06, 2.02], [-3.24, 2.02]], -.16, .16, { par: .55 });   // baca
  for (let k = 0; k < 4; k++) for (let i = -3; i < 4; i++) c.isik(-2.23, 1.22 + k * .26, i * .13, .025, .28);
  for (let i = -5; i < 6; i++) c.isik(-2.29, 2.4, i * .125, .03, .34);
  for (let k = 0; k < 4; k++) for (let i = 0; i < 4; i++) c.isik(-2.82 + i * .16, 1.22 + k * .26, .505, .025, .24);
  for (const z of [-.16, .16]) c.cizgi([-2.5, 2.5, z], [-2.5, 2.98, z * .35], undefined, .9); c.cizgi([-2.5, 2.74, -.11], [-2.5, 2.74, .11], undefined, .7); c.cizgi([-2.62, 2.98, -.2], [-2.38, 2.98, .2], undefined, 1, 0, 1.6); c.isik(-2.5, 3.04, 0, .04, .5);
  c.cizgi([3.1, 1.15, 0], [3.1, 1.72, 0], undefined, .9); c.isik(3.1, 1.74, 0, .04, .7);
}

function ucak(c) {
  const Y = 2, R = .5;
  const govde = (u, v) => {
    const x = ara(3.35, -3.35, u), burun = Math.sqrt(Math.max(0, 1 - (1 - Math.min(1, u / .13)) ** 2)), k = yumusak(.6, 1, u), q = R * burun * (1 - k * .88), a = v * 6.2832;
    return [x, Y - (1 - Math.min(1, u / .13)) * .1 + k * .3 + Math.sin(a) * q * 1.04, Math.cos(a) * q];
  };
  c.egri(10.5, govde, { yon: -1, par: p => Math.abs(p[0] - .35) < .72 ? .2 : .72 });   // kutunun önü ışık geçirir
  for (const v of [0, .5]) c.yol(Array.from({ length: 41 }, (_, i) => govde(.02 + i / 41 * .97, v)), [0, 0, v ? -1 : 1], .75);
  for (const u of [.13, .33, .545, .62]) c.yol(Array.from({ length: 25 }, (_, i) => govde(u, i / 24)), undefined, .22);
  for (let i = -3; i < 4; i++) c.isik(3.02, Y + .2, i * .07, .035, .35);   // kokpit
  for (const y of [-1, 1]) {
    const kanat = (kok, uc, alan) => {
      const p = [[kok[0], kok[2], kok[3]], [uc[0], uc[2], uc[3]], [uc[1], uc[2], uc[3]], [kok[1], kok[2], kok[3]]].map(q => [q[0], q[1], q[2] * y]);
      c.yuz(p, [0, 1, 0], .5); c.yuz(p.map(q => [q[0], q[1] - .05, q[2]]), [0, -1, 0], .36);
      c.yol([...p, p[0]], undefined, .85, 0, 1.3);
    };
    kanat([.95, -.75, Y - .22, .42], [-1.05, -1.5, Y + .18, 3.3]);
    kanat([-2.55, -3.12, Y + .32, .12], [-3.1, -3.42, Y + .44, 1.25]);
    c.yol([[-1.05, Y + .18, 3.3 * y], [-1.5, Y + .56, 3.42 * y], [-1.62, Y + .56, 3.42 * y], [-1.5, Y + .18, 3.3 * y]], undefined, .9);
    c.isik(-1.2, Y + .2, 3.32 * y, .05, .8);
    const motor = (u, v) => { const a = v * 6.2832, q = .23 * (1 - .32 * u * u); return [ara(.86, .02, u), Y - .46 + Math.sin(a) * q, 1.2 * y + Math.cos(a) * q]; };
    c.egri(1.15, motor, { yon: -1, par: .6 });
    for (const u of [0, .97]) c.yol(Array.from({ length: 21 }, (_, i) => motor(u, i / 20)), undefined, .9);
    for (let i = 0; i < 6; i++) c.cizgi([.84, Y - .46, 1.2 * y], [.84, Y - .46 + Math.sin(i * 1.047) * .2, 1.2 * y + Math.cos(i * 1.047) * .2], [1, 0, 0], .6);
    c.cizgi([.6, Y - .24, 1.2 * y], [-.1, Y - .16, 1.2 * y], undefined, .7);
  }
  c.levha([[-2.2, Y + .5], [-3.2, Y + .42], [-3.52, Y + 1.5], [-3.12, Y + 1.5]], -.025, .025, { par: .55, kenar: .8 });
  c.isik(-3.2, Y + 1.54, 0, .04, .6);
}

function tren(c) {
  const g = .52, loko = [[.5, .36], [3.18, .32], [3.4, .62], [3.3, 1.02], [2.9, 1.6], [.5, 1.6]];
  c.levha(loko, -g, g, { par: .42 });
  c.yol([[3.29, 1.06, -g + .07], [3.29, 1.06, g - .07], [2.96, 1.53, g - .1], [2.96, 1.53, -g + .1], [3.29, 1.06, -g + .07]], birim([1, .6, 0]), 1, 0, 1.4);
  for (const y of [-1, 1]) {
    const z = y * (g + .005);
    c.yol([[.5, .78, z], [3.36, .78, z]], [0, 0, y], 1, 0, 1.6); c.yol([[.5, .7, z], [3.37, .7, z]], [0, 0, y], .8);
    c.yol([[2.6, 1.05, z], [3.05, 1.05, z], [2.82, 1.42, z], [2.6, 1.42, z], [2.6, 1.05, z]], [0, 0, y], 1);
    for (let i = 0; i < 6; i++) c.yol([[.8 + i * .27, .96, z], [.98 + i * .27, .96, z], [.98 + i * .27, 1.36, z], [.8 + i * .27, 1.36, z], [.8 + i * .27, .96, z]], [0, 0, y], .55);
    c.isik(3.4, .62, y * .34, .09, 1.6); c.far(3.42, .62, y * .34);
  }
  c.isik(2.96, 1.6, 0, .07, 1);
  c.kutu(1.0, 2.3, 1.6, 1.7, -.3, .3, { par: .4, kenar: .7 });
  c.yol([[1.2, 1.7, -.2], [1.62, 2.02, -.2], [1.3, 2.34, -.2]], undefined, .9); c.yol([[1.2, 1.7, .2], [1.62, 2.02, .2], [1.3, 2.34, .2]], undefined, .9);
  c.cizgi([1.3, 2.35, -.34], [1.3, 2.35, .34], undefined, 1, 0, 1.5);
  c.cizgi([-7.5, 2.37, 0], [8, 2.37, 0], undefined, .42, 0, .9);   // havai hat
  const vagon = (x0, x1, par) => {
    c.kutu(x0, x1, .4, .52, -.5, .5, { par: .35 * par, kenar: par });
    c.cizgi([x1, .44, 0], [x1 + .2, .44, 0], undefined, .8 * par);
    c.tekerler([x0 + .3, x0 + .64, x1 - .64, x1 - .3], .17, .4, .17);
  };
  vagon(-2.62, .3, 1); vagon(-5.74, -2.82, .6);
  c.kutu(-5.58, -2.98, .52, 1.6, -.52, .52, { par: .24, kenar: .55 });
  for (let i = 1; i < 14; i++) for (const y of [-1, 1]) c.cizgi([-5.58 + i * .186, .52, y * .525], [-5.58 + i * .186, 1.6, y * .525], [0, 0, y], .28);
  c.tekerler([.86, 1.24, 2.46, 2.84], .2, .4, .2);
}

// Oluklu yük kutusu: her taşıtta aynı tanecikler, yalnız yeri ve ölçüsü değişir.
function altinKutu(r) {
  const c = cizim(r), L = 1.24, H = 1.05, W = .5;
  c.kutu(-L, L, 0, H, -W, W, { par: .55, kenar: 1.1, tur: 1 });
  c.kutu(-L, L, 0, H, -W, W, { par: .4, kenar: 1.1, tur: 1 });
  for (let i = 1; i < 17; i++) { const x = ara(-L, L, i / 17); for (const y of [-1, 1]) c.cizgi([x, .05, y * W], [x, H - .05, y * W], [0, 0, y], .62, 1); c.cizgi([x, H, -W], [x, H, W], [0, 1, 0], .4, 1); }
  for (const z of [-.3, -.12, .12, .3]) for (const y of [-1, 1]) c.cizgi([y * L, .05, z], [y * L, H - .05, z], [y, 0, 0], .9, 1);
  c.cizgi([L, .05, 0], [L, H - .05, 0], [1, 0, 0], 1, 1);
  return c.topla(KUTU);
}

const CIZIMLER = [cekici, gemi, ucak, tren];
let kutuTane;
/** i. taşıtın tanecikleri: Float32Array; tanecik başına x, y, z, tür + parlaklık, nx, ny, nz, 0. */
export function sekil(i) {
  const c = cizim(rastgele(11 + i)); CIZIMLER[i](c);
  kutuTane ??= altinKutu(rastgele(5));
  const d = new Float32Array(TANE * 8), [kx, ky, kk] = TASITLAR[i].kutu;
  c.topla(GOVDE).concat(kutuTane.map(p => [p[0] * kk + kx, p[1] * kk + ky, p[2] * kk, ...p.slice(3)])).forEach((p, j) => {
    d.set([p[0], p[1], p[2], p[6] + Math.min(.99, p[7] * .8), p[3], p[4], p[5], 0], j * 8);
  });
  return d;
}
/** Her taneciğin kendine özgü dört sayısı; sonuncusu taşıttaki sırası (0 ön, 1 arka), kutuda 2. */
export function tohumlar() {
  const r = rastgele(3), d = new Float32Array(TANE * 4);
  for (let i = 0; i < TANE; i++) d.set([r(), r(), r(), i < GOVDE ? i / GOVDE : 2], i * 4);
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
export const TASIT_VS = ORTAK + `layout(location=0)in vec4 aA;layout(location=1)in vec4 aAn;layout(location=2)in vec4 aB;layout(location=3)in vec4 aBn;layout(location=4)in vec4 aS;layout(location=5)in vec2 aP;layout(location=6)in vec3 aR;
uniform float uM,uDon,uAyna,uDolgu;uniform vec4 uSa,uSb;uniform vec3 uAy;uniform float uKa,uKb,uSon,uNokta;
out vec3 vR;out float vD,vK;
vec3 sallan(vec3 p,vec4 s){p.y+=s.x+p.x*s.y-p.z*s.z;p.z+=p.y*s.z;return p;}
void coz(vec4 a,vec4 an,out vec3 p,out vec3 n,out float t,out float b){
  t=floor(a.w);b=fract(a.w)/.8;p=a.xyz;n=an.xyz;
  if(t==3.){vec2 d=p.xy-an.xy;float c=cos(-uDon),s=sin(-uDon);p.xy=an.xy+mat2(c,s,-s,c)*d;n=vec3(0,0,an.z);}
}
void main(){
  vec3 pa,na,pb,nb;float ta,ba,tb,bb;coz(aA,aAn,pa,na,ta,ba);coz(aB,aBn,pb,nb,tb,bb);
  pa=sallan(pa,uSa);pb=sallan(pb,uSb);
  bool kutu=aS.w>1.5;float k,e;vec3 p;
  if(kutu){k=smoothstep(.3+aS.x*.05,.72+aS.x*aS.x*.16,uM);e=sin(3.14159*k);p=mix(pa,pb,k);p.y+=e*1.15;p+=e*(aS.xyz-.5)*.16*aS.x;}
  else{
    float g=aS.w*.42+aS.x*.16;k=smoothstep(g,g+.42,uM);e=sin(3.14159*k);p=mix(pa,pb,k);
    vec3 o=vec3(p.x,1.35,0);vec2 d=p.yz-o.yz;float a=6.28318*k*(aS.y<.5?1.:-1.)*step(.001,e),c=cos(a),s=sin(a);
    d=mat2(c,s,-s,c)*d;d*=1.+e*(.35+aS.z*1.1);p.yz=o.yz+d;
    p.x+=e*(aS.z-.35)*2.4;
    p+=e*.5*(vec3(gur(p.yz*1.3+uT*.4),gur(p.zx*1.3+7.),gur(p.xy*1.3+uT*.3))-.5);
  }
  vec3 n=mix(na,nb,k);float b=mix(ba,bb,k),t=k<.5?ta:tb;
  if(uAyna>0.){p.y=-p.y;n.y=-n.y;p.x+=sin(p.y*9.+uT*2.2)*.05;p.z+=sin(p.y*7.-uT*1.7)*.05;}
  vec3 bak=uKam-p;float uz=length(bak);bak/=uz;
  float dl=length(n),yuz=dl<.1?1.:dot(n/dl,bak);
  float on=dl<.1?1.:smoothstep(-.02,.28,yuz);on=mix(on,1.,e);
  float ay=dl<.1?.6:.35+.65*max(0.,dot(n/dl,uAy));ay=mix(ay,1.,e);
  float kenar=dl<.1?0.:pow(1.-abs(yuz),3.)*.6;
  vec3 nane=mix(vec3(.30,.78,.76),vec3(.90,1.,.97),clamp(b*.8+kenar,0.,1.));
  vec3 altin=mix(vec3(1.,.64,.24),vec3(1.,.86,.5),b),isik=vec3(1.,.87,.62);
  vec3 r=t==1.?altin:t==2.?isik:nane;
  r=mix(r,mix(vec3(.45,.95,.9),vec3(1.,.8,.45),step(.8,aS.y)),e*.6*(kutu?0.:1.));
  float par=b*on*(t==2.?1.3:ay+kenar)*(t==1.?2.1:1.15);
  par*=1.+.35*sin(uT*(1.+aS.z*3.)+aS.y*40.)*(t==1.?.3:.6);
  float say=kutu?mix(uKa,uKb,k):1.;par*=kutu?mix(1.,clamp(say,.45,1.),.7):1.;
  float boy=(.022+.02*aS.z*aS.z)*(t==2.?1.15:1.)*(kutu?mix(.62,1.,say):1.)*(1.+e*.35);
  vR=r*par*uPar*(uAyna>0.?uAyna*exp(p.y*.55):1.);
  gl_Position=uG*vec4(p,1.);float px=min(uOl*boy/gl_Position.w,uOl*.0052);
  vD=0.;vK=0.;
  if(uDolgu>0.){vD=on*(1.-e)*(t==2.?0.:t==1.?.3:.5);if(t==1.)vR*=2.4*(1.-.75*e);px=uOl*.13*(kutu?say:1.)/gl_Position.w;}
  float az=max(1.3,px);if(uDolgu<.5)vR*=min(1.,px*px/(az*az)*1.6);gl_PointSize=az;
  if(uSon>0.){   // her tanecik sayfadaki yerine (aP) ve rengine (aR) gider
    float g=(.5-aP.y*.5)*.24+aS.x*.2,f=smoothstep(g,g+.5,uSon),y=sin(3.14159*f),w=aS.y*6.28318+f*3.;
    vec2 q=mix(gl_Position.xy/gl_Position.w,aP,f)+y*vec2(cos(w),sin(w))*(.05+.26*aS.z*aS.z);
    float son=smoothstep(.55,1.,f);
    vR=mix(mix(vR,r*.85,min(1.,y*1.6)),aR,son);vK=son;az=mix(az,uNokta,f);gl_PointSize=az;gl_Position=vec4(q,0.,1.);
  }else if(on<.02)gl_Position=vec4(2,2,2,1);
}`;
export const YER_VS = ORTAK + `layout(location=0)in vec4 aY;uniform vec4 uW;uniform float uKay;uniform vec3 uAy;uniform float uSon;out vec3 vR;out float vD,vK;
void main(){vD=0.;vK=0.;
  if(aY.w<0.){float a=aY.x*6.28318,y=aY.y*aY.y*.75+.015;vec3 d=vec3(cos(a)*sqrt(1.-y*y),y,sin(a)*sqrt(1.-y*y));
    gl_Position=uG*vec4(uKam+d*60.,1.);float q=-1.-aY.w;gl_PointSize=max(1.4,uOl*(.09+.16*q*q*q)/gl_Position.w);
    vR=mix(vec3(.6,.85,.9),vec3(1.,.93,.8),aY.z)*(.45+.9*q*q)*(.7+.3*sin(uT*(1.+aY.z*2.)+aY.x*90.))*smoothstep(.0,.12,y)*(1.-smoothstep(.975,.99,dot(d,uAy)))*(1.-smoothstep(0.,.4,uSon));return;}
  float x0=aY.x,s=aY.z,q=aY.w,x=mod(x0-uKay+16.,32.)-16.,z=aY.y,x8=floor(x0/8.+.5)*8.;
  float xk=mod(x8-uKay+16.,32.)-16.;
  float uz=smoothstep(-3.6,-11.,z),tepe=uz*(gur(vec2(x0*.19,z*.35))*2.1+gur(vec2(x0*.7,z))*.35);
  float kose=smoothstep(16.,11.,abs(x));
  // yol: iki kenar çizgisi, kesik orta çizgi, aydınlatma direkleri
  vec3 p0=vec3(x,tepe-.01,z);float b0=.15+tepe*.24;
  if(s<.1){p0=vec3(x,0,s<.05?.98+q*.05:-2.92-q*.05);b0=.75;}
  else if(s<.17){p0=vec3(x,0,-.99+q*.07);b0=step(mod(x0,2.),1.05)*.95;}
  else if(s<.185){float h=q*3.2;p0=h<2.5?vec3(xk,h,-3.3):vec3(xk,2.5,-3.3+(h-2.5)*1.1);b0=h<2.5?.5:1.6;}
  else if(z>-2.9&&z<.98)b0=.13;
  // deniz: dalga, ay izi, dümen suyu
  float d1=sin(x0*1.1+z*.6+uT*1.1),d2=sin(x0*.5-z*1.4+uT*.8),d3=sin(x0*2.7+z*2.1-uT*1.7);
  vec3 p1=vec3(x,(d1*.55+d2*.6+d3*.22)*.085-.03,z);
  float ote=3.2-x,iz=ote>0.?exp(-abs(abs(z)-.66-ote*.17)*(7.-min(5.,ote*.5)))*exp(-ote*.12):0.;
  float kop=ote>0.&&x>-3.6?exp(-abs(abs(z)-.72)*9.)*.5:0.;
  if(x<-3.4)kop+=exp(-abs(z)*2.2)*exp((x+3.4)*.35)*.8;
  vec3 yo=normalize(p1-uKam);vec3 yn=normalize(vec3(-d1*.09-d3*.05,1.,-d2*.12-d3*.05));
  float pir=pow(max(0.,dot(reflect(yo,yn),uAy)),70.);
  float b1=.17+.42*smoothstep(.1,1.3,d1+d2*.8)+pir*2.6+(iz*.9+kop)*(.5+.5*q);
  if(abs(z)<.66&&x<3.&&x>-3.4)b1*=.15;
  // bulut denizi
  float bl=gur(vec2(x0*.33,z*.42))*.65+gur(vec2(x0*.9,z*1.1+3.))*.35;
  vec3 p2=vec3(x,-1.5+bl*1.9+q*.2,z);float b2=.16+1.5*smoothstep(.35,.85,bl)*(.4+.6*q);
  // ray: iki ray, traversler, direkler
  vec3 p3=vec3(x,tepe-.03,z);float b3=.15+tepe*.24;
  if(s<.09){p3=vec3(x,0,(s<.045?1.:-1.)*(.4+q*.025));b3=.95;}
  else if(s<.2){p3=vec3(mod(floor(x0*2.)*.5-uKay+16.,32.)-16.+(s-.145)*1.6,-.03,q*1.5-.75);b3=.4;}
  else if(s<.215){float h=q*3.3;p3=h<2.6?vec3(xk,h,-.95):vec3(xk,2.5,-.95+(h-2.6)*1.4);b3=.6;}
  else if(abs(z)<1.3)b3=.16;
  vec3 p=p0*uW.x+p1*uW.y+p2*uW.z+p3*uW.w;float b=b0*uW.x+b1*uW.y+b2*uW.z+b3*uW.w;
  float gec=1.-dot(uW,uW);p.y+=gec*(.35+.6*sin(x*1.4+q*6.+uT))*q;b+=gec*.12;
  gl_Position=uG*vec4(p,1.);
  float px=uOl*(.018+.02*q)/gl_Position.w,az=max(1.3,px);gl_PointSize=az;
  vec3 r=mix(vec3(.22,.62,.62),vec3(.78,.98,.95),clamp(b*.8,0.,1.));
  r=mix(r,vec3(1.,.84,.56),clamp(uW.x*step(.17,s)*step(s,.185)*step(1.,b0),0.,1.));
  r=mix(r,vec3(1.,.93,.78),clamp(uW.y*pir*2.,0.,.8));
  vR=r*b*1.7*(1.-smoothstep(0.,.4,uSon))*kose*uPar*min(1.,px*px/(az*az)*1.6)*smoothstep(7.,4.5,z)*mix(1.,.55,smoothstep(-4.,-16.,z));
}`;
export const TANE_FS = `#version 300 es
precision highp float;in vec3 vR;in float vD,vK;out vec4 o;
void main(){vec2 q=gl_PointCoord*2.-1.;float d=dot(q,q);if(d>1.)discard;float a=1.-d;float n=mix(a*a*1.5,smoothstep(1.,.45,d),vK);o=vD>0.?vec4(vec3(.012,.05,.058)*vD+vR*.055,vD)*a:vec4(vR*n,vK*n);}`;
export const GOK_VS = `#version 300 es
void main(){gl_Position=vec4(vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.),0.,1.);}`;
export const GOK_FS = ORTAK + `uniform vec2 uE;uniform vec3 uSag,uYuk,uIle,uAy;uniform float uR,uSon;uniform vec3 uZemin;uniform sampler2D uDoku;out vec4 o;
void main(){vec2 q=gl_FragCoord.xy/uE*2.-1.;vec3 d=normalize(uIle+uSag*q.x+uYuk*q.y);
  float y=d.y;vec3 ust=vec3(.018,.052,.066),ufuk=vec3(.05,.155,.165),alt=vec3(.014,.047,.055);
  vec3 r=y>0.?mix(ufuk,ust,pow(min(1.,y*2.6),.55)):mix(ufuk*.95,alt,smoothstep(0.,.22,-y));
  float c=dot(d,uAy),a=acos(clamp(c,-1.,1.));
  vec3 sade=r;
  r+=vec3(.40,.45,.38)*exp(-max(0.,a-uR)*17.)*.34*mix(.4,1.,smoothstep(-.05,.02,y))+vec3(.12,.3,.28)*exp(-a*3.2)*.35;
  vec3 s=normalize(cross(uAy,vec3(0,1,0))),u=cross(s,uAy);vec2 m=vec2(dot(d,s),dot(d,u))/uR;
  if(c>0.&&dot(m,m)<1.){vec3 ay=texture(uDoku,vec2(m.x*.5+.5,.5-m.y*.5)).rgb;float k=smoothstep(1.,.985,length(m));r=mix(r,sade*.9+ay*ay*vec3(1.02,1.,.95)*1.3,k);}
  r=mix(r,uZemin,smoothstep(.12,.7,uSon));
  r+=(ka(gl_FragCoord.xy+fract(uT))-.5)/255.;o=vec4(r,1.);}`;

const bas4 = (a, b) => { const o = new Float32Array(16); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) for (let k = 0; k < 4; k++) o[j * 4 + i] += a[k * 4 + i] * b[j * 4 + k]; return o; };
export const olcu = k => k * k * k * (k * (k * 6 - 15) + 10);

/** Bir karenin bütün sayıları. a, b: taşıt sırası; m: dönüşüm 0..1; en, boy: tuvalin piksel ölçüsü. */
export function kare({ t = 0, a = 0, b = 0, m = 0, kay = 0, en, boy, donus = 0, egim = 0, sag = 0, asagi = 0, yakin = 1, son = 0, zemin = [0, 0, 0], nokta = 2 }) {
  const oran = en / boy, dik = yumusak(1.25, .6, oran); asagi += dik * .2;
  const e = olcu(yumusak(.05, .95, m)), A = TASITLAR[a], B = TASITLAR[b];
  const yaw = ara(.62, .86, dik) + Math.sin(t * .13) * .16 + donus, pit = Math.min(1.2, Math.max(.035, ara(.13, .115, dik) + Math.sin(t * .17) * .025 + egim));
  const gen = ara(A.gen, B.gen, e) * ara(1.08, .88, dik), tan = .3, uzak = Math.max(gen / (tan * oran), ara(2.05, 2.1, dik) / tan) * yakin + Math.sin(m * Math.PI) * .9;
  const orta = [0, ara(A.orta, B.orta, e), 0];
  const geri = [Math.sin(yaw) * Math.cos(pit), Math.sin(pit), Math.cos(yaw) * Math.cos(pit)], kam = geri.map((v, i) => orta[i] + v * uzak);
  const sagY = birim(carp([0, 1, 0], geri)), yuk = carp(geri, sagY), yak = .5, uc = 90, f = 1 / tan;
  // sag, asagi: taşıt kadrajda sağa ve aşağı kayar (soldaki başlığa yer açılır)
  const P = [f / oran, 0, 0, 0, 0, f, 0, 0, -sag, asagi, -(uc + yak) / (uc - yak), -1, 0, 0, -2 * uc * yak / (uc - yak), 0];
  const V = [sagY[0], yuk[0], geri[0], 0, sagY[1], yuk[1], geri[1], 0, sagY[2], yuk[2], geri[2], 0, ...[sagY, yuk, geri].map(v => -(v[0] * kam[0] + v[1] * kam[1] + v[2] * kam[2])), 1];
  const ayA = -ara(.62, .86, dik) + ara(-.27, 0, dik), ayY = ara(.088, .13, dik);
  const salla = i => [[Math.sin(t * 11) * .004, Math.sin(t * 2.1) * .0015, 0, 0], [Math.sin(t * .9) * .035, Math.sin(t * .7) * .012, Math.sin(t * .55) * .03, 0], [Math.sin(t * .8) * .07, .05 + Math.sin(t * .5) * .012, Math.sin(t * .43) * .07, 0], [Math.sin(t * 9) * .003, 0, Math.sin(t * 3.1) * .004, 0]][i];
  const w = [0, 0, 0, 0]; w[a] += 1 - e; w[b] += e;
  return {
    uG: bas4(P, V), uKam: kam, uT: t, uM: m, uKay: kay, uDon: kay / .24, uW: w, uSa: salla(a), uSb: salla(b), uKa: A.kutu[2], uKb: B.kutu[2],
    uSon: son, uZemin: zemin, uNokta: nokta,
    uAy: birim([-Math.sin(-ayA) * Math.cos(ayY), Math.sin(ayY), -Math.cos(-ayA) * Math.cos(ayY)]),
    uOl: boy * f / 2, uE: [en, boy], uR: ara(.075, .06, dik), uPar: ara(1, 1.5, dik), uSag: sagY.map(v => v * tan * oran), uYuk: yuk.map(v => v * tan),
    uIle: geri.map((v, i) => -v - sagY[i] * sag * tan * oran + yuk[i] * asagi * tan),
    yansima: w[1] * .5 + w[0] * .16 + w[3] * .1,
  };
}
export const hiz = (a, b, m) => ara(TASITLAR[a].hiz, TASITLAR[b].hiz, olcu(m));

// Açılışın akışı (saniye): taneciklerden doğuş, taşıttan taşıta üç dönüşüm, sayfaya dönüş.
const DOGUM = 1.1, ILK = .6, DONUSUM = 1.7, BEKLE = .35;
export const SON = 1.9, SAYFA = DOGUM + ILK + 3 * DONUSUM + 3 * BEKLE;   // SAYFA: taneciklerin sayfaya döneceği an
/** t anında hangi taşıttan (a) hangisine (b), dönüşümün neresinde (m). */
export function an(t) {
  if (t < DOGUM) return { a: 0, b: 0, m: .5 + t / DOGUM / 2 };   // aynı taşıta dönüşüm: dağınıktan bütüne
  t -= DOGUM + ILK;
  if (t < 0) return { a: 0, b: 0, m: 0 };
  const i = Math.min(2, Math.floor(t / (DONUSUM + BEKLE))), m = (t - i * (DONUSUM + BEKLE)) / DONUSUM;
  return m >= 1 ? { a: i + 1, b: i + 1, m: 0 } : { a: i, b: i + 1, m };
}
