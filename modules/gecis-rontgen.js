// Araştırma bölümlerine geçiş: çekici tarama kapısından geçer; kapının geçtiği yerde gövde saydamlaşır, içindeki yük görünür.
// Çekici, yol, gök ve ay açılış sahnesinindir (yolculuk.js); burada kapı, yük ve röntgenin rengi eklenir.
import { AG_VS, BEYAZ, GOK_FS, GOK_VS, GRI, ISIK, KIRMIZI, KOYU, KUM, MAVI, METAL, PETROL, TANE_FS, TASITLAR, YER, YER_VS, YILDIZ, agFs, govde, kare, yerTanecikleri } from './yolculuk.js';
import { glAraci } from './gl-araci.js';

const DAIRE = Math.PI * 2, BAS = 2.5, HIZ = 3.9, CEKICI = TASITLAR[0];
/** Kapının s saniye sonraki yeri (çekici duruyor gibi görünür, kapı ve yol geriye kayar); 3,4 burnun önü, 2,1 konteynerin önü, -3,1 arkası. Sahne açıldığında kapı kabini geçmiştir. */
export const kapiYeri = s => 2.4 - s * HIZ;
// Konteynerin içi: koliler, variller, beyaz eşya, lastikler, bisiklet ve gizlenmiş bir paket (metre; kutunun ortasına göre)
function icerik(c) {
  const kut = c.kutu; c.kutu = (x0, x1, y0, y1, z0, z1, m, ...e) => { kut(x0, x1, y0, y1, z0, z1, m, ...e); if (m === KIRMIZI || x1 - x0 < .3) return; for (const z of [z0, z1]) c.yol([[x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z], [x0, y0, z]], undefined, m, .9); };
  const palet = (x, z) => { for (const q of [-.5, 0, .5]) c.kutu(x - .55, x + .55, .16, .30, z + q * .9 - .05, z + q * .9 + .05, KUM); c.kutu(x - .58, x + .58, .30, .34, z - .5, z + .5, KUM); };
  for (const z of [-.6, .6]) { palet(5.2, z); for (let k = 0; k < 4; k++) for (const [a, b] of [[-.27, -.24], [.27, -.24], [-.27, .24], [.27, .24]]) if ((k * 7 + a * 10 + z * 3 | 0) % 5) c.kutu(5.2 + a - .25, 5.2 + a + .25, .36 + k * .5, .82 + k * .5, z + b - .22, z + b + .22, KUM); }
  for (const x of [3.55, 2.85]) for (const z of [-.75, 0, .75]) for (const h of [.17, 1.15]) { c.ag([1, 16], (u, v) => [x + Math.cos(v * DAIRE) * .29, h + u * .88, z + Math.sin(v * DAIRE) * .29], GRI); for (const q of [0, .3, .6, .88]) c.yol(Array.from({ length: 17 }, (_, i) => [x + Math.cos(i / 16 * DAIRE) * .3, h + q, z + Math.sin(i / 16 * DAIRE) * .3]), undefined, GRI, 1.4); }
  for (const x of [1.55, .8]) for (const z of [-.7, .1, .8]) for (const h of [.17, 1.12]) { c.kutu(x - .3, x + .3, h, h + .86, z - .3, z + .3, MAVI); for (const r of [.23, .16]) c.yol(Array.from({ length: 17 }, (_, i) => [x + Math.cos(i / 16 * DAIRE) * r, h + .4 + Math.sin(i / 16 * DAIRE) * r, z + .31]), undefined, METAL, 1.6); c.kutu(x + .1, x + .24, h + .02, h + .14, z - .2, z + .1, METAL); }
  for (const x of [-.55, -1.3]) for (const z of [-.72, .72]) for (let k = 0; k < 8; k++) for (const r of [.34, .2]) c.ag([1, 18], (u, v) => [x + Math.cos(v * DAIRE) * r, .2 + k * .27 + u * .2, z + Math.sin(v * DAIRE) * r], GRI);
  for (const z of [-.45, .25]) { const w = (x, y, r) => { for (const k of [r, r * .92]) c.yol(Array.from({ length: 25 }, (_, i) => [x + Math.cos(i / 24 * DAIRE) * k, y + Math.sin(i / 24 * DAIRE) * k, z]), undefined, METAL, 3); for (let i = 0; i < 10; i++) c.cizgi([x, y, z], [x + Math.cos(i * .628) * r * .9, y + Math.sin(i * .628) * r * .9, z], undefined, METAL, .4); }; w(-2.75, .56, .36); w(-3.8, .56, .36); c.yol([[-3.8, .56, z], [-3.35, .5, z], [-2.95, 1.05, z], [-3.5, 1.08, z], [-3.8, .56, z]], undefined, METAL, 4); c.yol([[-3.35, .5, z], [-3.55, 1.25, z], [-3.68, 1.27, z]], undefined, METAL, 4); c.yol([[-2.75, .56, z], [-2.98, 1.3, z], [-2.8, 1.36, z]], undefined, METAL, 4); }
  for (const z of [-.6, .6]) { palet(-5.2, z); for (let k = 0; k < 3; k++) for (const a of [-.28, .28]) c.kutu(-5.2 + a - .26, -5.2 + a + .26, .36 + k * .62, .92 + k * .62, z - .46, z + .46, KUM); }
  for (const q of [0, .07]) c.kutu(-2.45 + q, -1.85 - q, 1.75 + q, 2.2 - q, -.3 + q, .3 - q, KIRMIZI);
  for (const [x, h, e] of [[-2.62, 1.6, 1], [-1.68, 1.6, -1], [-2.62, 2.35, 1], [-1.68, 2.35, -1]]) { const d = h < 2 ? 1 : -1; c.yol([[x + e * .2, h, 1.24], [x, h, 1.24], [x, h + d * .2, 1.24]], undefined, KIRMIZI, 1.6); }
}
// Tarama kapısı: yolun iki yanında ayaklar, üstte kiriş, iç yüzde ışık şeritleri (metre; x = 0 tarama düzlemi)
function kapi(c) {
  for (const z of [-2.75, 2.75]) { c.kutu(-.55, .55, 0, 5.0, z - .38, z + .38, BEYAZ); c.kutu(-.75, .75, 0, .35, z - .55, z + .55, KOYU); const s = -Math.sign(z); c.kutu(-.06, .06, .5, 4.9, z + s * .38 - .03, z + s * .38 + .03, ISIK); for (const h of [1.2, 2.5, 3.8]) c.kutu(-.56, .56, h, h + .05, z - .39, z + .39, PETROL); c.kutu(-.57, .57, 4.2, 4.7, z - .4, z + .4, PETROL); }
  c.kutu(-.55, .55, 4.95, 5.7, -3.13, 3.13, BEYAZ); c.kutu(-.57, .57, 5.05, 5.2, -3.15, 3.15, PETROL); c.kutu(-.06, .06, 4.9, 4.97, -2.3, 2.3, ISIK);
  for (const z of [-2.4, 2.4]) { c.kutu(-.2, .2, 5.7, 6.0, z - .12, z + .12, KIRMIZI); }
}

/** Gövdenin iki hâli tek gölgelendiricide. uKip: 0 dolu (kapının gerisi), 1 röntgen (kapıyı geçen kısım), 2 kapının kendisi. */
export const RONTGEN_FS = agFs({
  tanim: 'uniform float uTara,uKip;',
  bas: `if(uKip<.5&&vP.x>uTara||uKip>.5&&uKip<1.5&&vP.x<uTara)discard;`,
  renk: `
  if(uKip>.5&&uKip<1.5){   // yoğunluk kenarda artar, renk malzemeyi söyler
    float kenar=.10+pow(max(0.,1.-abs(dot(n,b))),1.7)*.95,yeni=exp(-(vP.x-uTara)*1.6);
    vec3 c=m<1.5?vec3(.10,.42,.62):m<2.5?vec3(.10,.34,.70):m<3.5?vec3(.05,.16,.22):m<4.5?vec3(.22,.55,.95):m<5.5?vec3(.16,.62,.66):m<6.5?vec3(1.,.52,.16):m<7.5?vec3(.30,.62,1.):m<8.5?vec3(1.,.62,.20):m<9.5?vec3(.30,.95,.50):m<10.5?vec3(1.,.9,.7):vec3(1.,.14,.10)*(1.1+.8*sin(uT*7.));
    float kat=m<3.5?.42:m<4.5?.55:m<5.5?.36:m>10.5?2.2:m<6.5?.4:.30;
    o=vec4(c*kenar*kat*(.9+.1*sin(gl_FragCoord.y*1.6))*(1.+yeni*.8)+vec3(.35,1.,.95)*exp(-(vP.x-uTara)*22.)*.5,0.);return;}`,
  son: 'if(uKip<.5)r+=vec3(.3,1.,.95)*exp(-(uTara-vP.x)*7.)*.55;',
});
const PARCA = [() => govde(0), () => govde(0, icerik, CEKICI.kutu), () => govde(0, kapi)], agi = [];
/** Sayfa boştayken çağrılır: her seferinde bir gövde kurar, hepsi kurulunca true döner. */
export const adim = () => { if (agi.length < PARCA.length) agi.push(PARCA[agi.length]()); return agi.length === PARCA.length; };
/** Çekici, yük ve kapının köşeleri; bir kez kurulur. */
export const aglar = () => { while (!adim()); return agi; };
/** s. saniyenin sayıları ve çizilecek parçalar: [ağ, ilk köşe, köşe sayısı, ek sayılar, kip]. */
export function an(s, en, boy) {
  const t = BAS + s, x = kapiYeri(s), k = { ...kare({ t, kay: t * HIZ, en, boy, nokta: 2 }), uTara: x }, [c, y, p] = aglar();
  return { k, l: [
    [0, 0, c.govde, k.agA, 0], [0, c.govde, c.kutu, k.agK, 0], [2, 0, p.govde, { ...k.agA, uTas: [x, 0, 0, CEKICI.olcek], uS: [0, 0, 0, 0] }, 2],
    [0, 0, c.govde, k.agA, 1], [0, c.govde, c.kutu, k.agK, 1], [1, 0, y.govde, k.agA, 1],
  ] };
}
/** Tuvali hazırlar; dönen işlev s. saniyeyi çizer. WebGL2 yoksa null. Sahne ayrı tuvalde çizilip kopyalanır: sayfa geçişi görünen tuvalin resmini çeker. */
export function rontgen(tuval, en, boy, kat, { ay } = {}) {
  const sahne = document.createElement('canvas'), gl = sahne.getContext('webgl2', { alpha: false, antialias: true, depth: true }); if (!gl) return null;
  const G = glAraci(gl), gok = G.program(GOK_VS, GOK_FS), yer = G.program(YER_VS, TANE_FS), dolu = G.program(AG_VS, RONTGEN_FS), bos = gl.createVertexArray(), yerDizi = gl.createVertexArray(), dizi = aglar().map(a => G.govde(a.ag));
  gl.bindVertexArray(yerDizi); G.bagla(0, G.tampon(yerTanecikleri())); const doku = G.doku(); if (ay) doku(ay);
  const c = tuval.getContext('2d', { alpha: false }); let olcek = kat, yavas = 0;
  const boyutla = () => { sahne.width = Math.round(en * olcek); sahne.height = Math.round(boy * olcek); }; tuval.width = en * kat; tuval.height = boy * kat; boyutla();
  const ciz = s => {
    const t0 = performance.now(), { k, l } = an(s, sahne.width, sahne.height), parca = (uAyna, ...kipler) => { for (const [i, bas, adet, ek, uKip] of l) if (kipler.includes(uKip)) { gl.bindVertexArray(dizi[i]); G.ver(dolu, { ...k, ...ek, uAyna, uKip }); gl.drawArrays(gl.TRIANGLES, bas, adet); } };
    gl.viewport(0, 0, sahne.width, sahne.height); gl.depthMask(true); gl.clear(gl.DEPTH_BUFFER_BIT); gl.disable(gl.BLEND); gl.disable(gl.DEPTH_TEST);
    gl.bindVertexArray(bos); G.ver(gok, k); gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.enable(gl.DEPTH_TEST); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.colorMask(false, false, false, false); parca(k.yansima, 0, 2); gl.colorMask(true, true, true, true); gl.depthFunc(gl.LEQUAL); parca(k.yansima, 0, 2); gl.depthFunc(gl.LESS);   // yansıma
    parca(0, 0, 2); gl.depthMask(false); parca(0, 1);
    gl.bindVertexArray(yerDizi); G.ver(yer, k); gl.drawArrays(gl.POINTS, 0, YER + YILDIZ);
    c.drawImage(sahne, 0, 0, tuval.width, tuval.height);
    const gecen = performance.now() - t0; if (gecen > 24 && s > 0 && olcek > .5 && (yavas += gecen) > 200) { olcek = Math.max(.5, olcek / 1.5); yavas = 0; boyutla(); }   // yetişemeyen cihazda çözünürlük düşer
  };
  ciz.birak = () => gl.getExtension('WEBGL_lose_context')?.loseContext();
  return ciz;
}
