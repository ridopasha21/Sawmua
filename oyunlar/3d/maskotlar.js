// sawmua maskotlarının üç boyutlu hâli. Çizimleri maskot.css’teki SVG’lerle aynı karakterlerdir; burada kodla, sıfırdan kurulur.
// Her maskot +z yönüne bakar, ayağı y=0’dadır ve yaklaşık 2 birim boyundadır.
import { CapsuleGeometry, CatmullRomCurve3, CylinderGeometry, ExtrudeGeometry, Group, Mesh, MeshStandardMaterial, RoundedBoxGeometry, Shape, SphereGeometry, TorusGeometry, TubeGeometry, Vector3 } from './three.js';

const R = { cizgi: 0x12383b, camgobegi: 0x2a8f86, koyu: 0x1f7f78, krem: 0xf6e9c9, altin: 0xe0a63c, pirinc: 0xf0c674, kahve: 0xe3ae6c, kulak: 0xa9713a, kirmizi: 0xb23b34, beyaz: 0xffffff };
const boya = (renk, ek = {}) => new MeshStandardMaterial({ color: renk, roughness: .55, ...ek });
const parca = (geo, mat, x = 0, y = 0, z = 0) => { const m = new Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = true; return m; };
const kutu = (g, y, d, r, mat, ...p) => parca(new RoundedBoxGeometry(g, y, d, 4, r), mat, ...p);
const top = (r, mat, ...p) => parca(new SphereGeometry(r, 28, 20), mat, ...p);
const sil = (r1, r2, y, mat, ...p) => parca(new CylinderGeometry(r1, r2, y, 28), mat, ...p);

/** Göz: beyazı, bebeği ve parıltısı. Kırpma için dikey ölçeklenir. */
function goz(x, y, z, r = .2) {
  const g = new Group(), ak = top(r, boya(R.beyaz, { roughness: .25 })), bebek = top(r * .56, boya(R.cizgi, { roughness: .2 }), 0, 0, r * .3), isik = top(r * .17, boya(R.beyaz, { emissive: 0xffffff, emissiveIntensity: .7 }), r * .18, r * .2, r * .56);
  ak.scale.z = .42; bebek.scale.z = .4; ak.castShadow = bebek.castShadow = isik.castShadow = false;
  const b = new Group(); b.add(bebek, isik); g.add(ak, b); g.position.set(x, y, z); g.userData.bebek = b; return g;
}
/** Ağız iki hâllidir: gülümseme çizgisi ve konuşurken açılan boşluk. */
function agiz(y, z, g = .17) {
  const k = new Group(), gulus = parca(new TorusGeometry(g, .026, 8, 20, Math.PI * .72), boya(R.cizgi)), acik = top(g * .62, boya(0x5a2320));
  gulus.rotation.z = Math.PI * 1.14; gulus.position.y = g * .55; acik.scale.set(1, .1, .3); acik.visible = false; gulus.castShadow = acik.castShadow = false;
  k.add(gulus, acik); k.position.set(0, y, z); k.userData = { gulus, acik }; return k;
}
/** Kol ve bacaklar omuzdan ya da kalçadan döner. */
function uzuv(boy, r, mat, uc) { const g = new Group(); g.add(parca(new CapsuleGeometry(r, boy - r, 6, 14), mat, 0, -boy / 2, 0)); if (uc) { uc.position.y = -boy; g.add(uc); } return g; }
function mercek() {
  const g = new Group(), cam = parca(new CylinderGeometry(.24, .24, .02, 28), new MeshStandardMaterial({ color: 0x9fdcd4, transparent: true, opacity: .42, roughness: .1 }));
  cam.rotation.x = Math.PI / 2; cam.castShadow = false;
  g.add(parca(new TorusGeometry(.25, .045, 10, 30), boya(R.koyu, { metalness: .3 })), cam, sil(.045, .055, .34, boya(R.altin), 0, -.44, 0)); g.position.set(0, .5, .02); return g;
}
/** Ortak iskelet: gövde esner, kollar ve bacaklar döner. */
function iskelet({ omuz, kalca, renk = R.cizgi, el = R.beyaz }) {
  const kok = new Group(), govde = new Group(), mat = boya(renk);
  const kol = yon => { const k = uzuv(.46, .06, mat, top(.105, boya(el))); k.position.set(yon * omuz[0], omuz[1], omuz[2] ?? 0); govde.add(k); return k; };
  const bacak = yon => { const ayak = kutu(.26, .15, .38, .07, mat, 0, 0, .06), b = uzuv(.36, .07, mat, ayak); b.position.set(yon * kalca[0], .43, 0); kok.add(b); return b; };
  const solKol = kol(-1), sagKol = kol(1), m = new Group(); m.add(mercek()); m.position.y = -.46; m.rotation.x = Math.PI; sagKol.add(m);
  kok.add(govde); kok.userData = { govde, solKol, sagKol, solBacak: bacak(-1), sagBacak: bacak(1), gozler: [], ek: [] }; return kok;
}
const yuz = (k, gozler, ag) => { k.userData.gozler = gozler; k.userData.agiz = ag; k.userData.govde.add(...gozler, ag); };

function konteyner() {
  const k = iskelet({ omuz: [.8, 1.12], kalca: [.36] }), g = k.userData.govde, yesil = boya(R.camgobegi), koyu = boya(R.koyu), altin = boya(R.pirinc, { metalness: .35, roughness: .35 });
  g.add(kutu(1.5, 1.42, 1.05, .07, yesil, 0, 1.15, 0), kutu(1.58, .16, 1.13, .05, koyu, 0, 1.84, 0), kutu(1.58, .14, 1.13, .05, koyu, 0, .47, 0));
  for (const x of [-.72, .72]) for (const z of [-.47, .5]) g.add(kutu(.14, 1.3, .14, .04, koyu, x, 1.15, z));
  for (let i = 0; i < 6; i++) for (const x of [-.75, .75]) g.add(kutu(.06, 1.14, .08, .02, koyu, x, 1.15, -.34 + i * .135));
  g.add(kutu(.03, 1.2, .03, .01, boya(R.cizgi), 0, 1.15, .53));
  for (const x of [-.56, .56]) g.add(sil(.028, .028, 1.2, altin, x, 1.15, .57), kutu(.17, .05, .05, .02, altin, x * .86, .74, .58));
  const muhur = new Group(); muhur.add(sil(.012, .012, .14, altin, 0, -.07, 0), top(.085, altin, 0, -.2, 0)); muhur.position.set(0, .82, .58); g.add(muhur); k.userData.ek.push(['sarkac', muhur]);
  yuz(k, [goz(-.27, 1.4, .54), goz(.27, 1.4, .54)], agiz(1.08, .56, .16)); return k;
}
function etiket() {
  const k = iskelet({ omuz: [.62, 1.12], kalca: [.27] }), g = k.userData.govde, s = new Shape();
  s.moveTo(-.5, 0); s.lineTo(.5, 0); s.quadraticCurveTo(.62, 0, .62, .12); s.lineTo(.62, 1.12); s.lineTo(.3, 1.52); s.lineTo(-.3, 1.52); s.lineTo(-.62, 1.12); s.lineTo(-.62, .12); s.quadraticCurveTo(-.62, 0, -.5, 0);
  const kart = parca(new ExtrudeGeometry(s, { depth: .2, bevelEnabled: true, bevelSize: .05, bevelThickness: .05, bevelSegments: 4 }), boya(R.krem), 0, .45, -.1); g.add(kart);
  g.add(parca(new TorusGeometry(.11, .04, 10, 24), boya(R.altin, { metalness: .4, roughness: .35 }), 0, 1.74, .15), sil(.09, .09, .02, boya(R.cizgi), 0, 1.74, .145)); g.children.at(-1).rotation.x = Math.PI / 2;
  const ip = new Group(); ip.add(parca(new TubeGeometry(new CatmullRomCurve3([[0, 0, .05], [-.16, .2, .02], [-.12, .48, 0], [.1, .5, 0], [.16, .22, -.02], [0, 0, -.12]].map(p => new Vector3(...p))), 40, .022, 8), boya(R.altin))); ip.position.set(0, 1.76, .1); g.add(ip); k.userData.ek.push(['sarkac', ip]);
  for (const [x, w] of [[-.4, .05], [-.32, .025], [-.24, .06], [-.15, .025], [-.07, .045], [.02, .025], [.1, .06], [.2, .025], [.28, .05], [.37, .03]]) g.add(kutu(w, .16, .02, .005, boya(R.cizgi), x, .62, .155));
  yuz(k, [goz(-.22, 1.34, .16), goz(.22, 1.34, .16)], agiz(.98, .165, .15)); return k;
}
function kase() {
  const k = iskelet({ omuz: [.42, .98], kalca: [.3] }), g = k.userData.govde, sari = boya(R.altin, { roughness: .32 });
  g.add(top(.56, boya(0xe9b765, { roughness: .3 }), 0, 1.62, 0), sil(.24, .42, .5, sari, 0, .98, 0), kutu(1.22, .26, .86, .09, boya(R.koyu), 0, .66, 0), kutu(1.08, .12, .74, .03, boya(R.kirmizi, { roughness: .8 }), 0, .48, 0));
  yuz(k, [goz(-.21, 1.68, .5, .17), goz(.21, 1.68, .5, .17)], agiz(1.36, .5, .13)); return k;
}
function kopek() {
  const k = iskelet({ omuz: [.44, .98], kalca: [.27], renk: 0xc98f52, el: R.krem }), g = k.userData.govde, post = boya(R.kahve, { roughness: .75 }), kulak = boya(R.kulak, { roughness: .8 }), krem = boya(R.krem, { roughness: .8 });
  const govde = top(.5, boya(0xd9a05c, { roughness: .75 }), 0, .78, 0); govde.scale.set(1, .92, .85); const gobek = top(.34, krem, 0, .74, .22); gobek.scale.z = .7;
  const kafa = top(.6, post, 0, 1.56, 0); kafa.scale.set(1, .95, .9); const burunluk = top(.31, krem, 0, 1.4, .44); burunluk.scale.set(1.1, .8, .75);
  const burun = top(.1, boya(R.cizgi, { roughness: .2 }), 0, 1.5, .68); burun.scale.set(1.2, .85, .8); g.add(govde, gobek, kafa, burunluk, burun);
  for (const y of [-1, 1]) { const o = new Group(), e = top(.26, kulak, y * .09, -.3, 0); e.scale.set(.6, 1.45, .8); o.add(e); o.position.set(y * .5, 1.86, .02); o.rotation.z = y * .3; g.add(o); k.userData.ek.push(['kulak', o]); }
  const kuyruk = new Group(), ku = parca(new CapsuleGeometry(.07, .4, 6, 12), kulak, 0, .24, 0); kuyruk.add(ku); kuyruk.position.set(0, .7, -.4); kuyruk.rotation.x = -.7; g.add(kuyruk); k.userData.ek.push(['kuyruk', kuyruk]);
  const tasma = parca(new TorusGeometry(.35, .06, 10, 30), boya(R.koyu), 0, 1.12, .02); tasma.rotation.x = Math.PI / 2 + .12; g.add(tasma, top(.09, boya(R.pirinc, { metalness: .4, roughness: .3 }), 0, 1.0, .4));
  yuz(k, [goz(-.22, 1.72, .47, .15), goz(.22, 1.72, .47, .15)], agiz(1.24, .63, .11)); return k;
}
export const MASKOTLAR = { konteyner, etiket, kase, kopek };
