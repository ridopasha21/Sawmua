#!/usr/bin/env python3
"""Bölüm geçişlerinin resimlerini açılış sahnesinin kendi taşıtlarından üretir; şekil ve ışık modules/yolculuk.js'ten gelir.
  modules/gecis-ucak.webp       uçak ve arkasındaki tanecik izi
  modules/gecis-tir.webp        çekici
  modules/gecis-rontgen.webp    aynı çekicinin röntgeni: gövde mavi, kutu camgöbeği, organik yük turuncu, dolu yük yeşil, saklı paket kırmızı
Kullanım: python3 scripts/gecis-resimleri.py    Gerekenler: node, pip install moderngl pillow numpy, EGL (Linux: libegl1 libgles2)"""
import json, pathlib, subprocess, tempfile
import moderngl, numpy as np
from PIL import Image

KOK, EN, BOY = pathlib.Path(__file__).resolve().parent.parent, 2200, 1100
# Konteynerin içi, sahnenin kendi çizim araçlarıyla (metre; kutunun tabanının ortasına göre)
YUK = """
function yuk(c) {
  const kut = c.kutu, kutu = (x0, x1, y0, y1, z0, z1, m) => { kut(x0, x1, y0, y1, z0, z1, m); for (const z of [z0, z1]) c.yol([[x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z], [x0, y0, z]], undefined, m, .9); };
  const cember = (x, y, z, r, m, k) => c.yol(Array.from({ length: 21 }, (_, i) => [x + Math.cos(i / 20 * DAIRE) * r, y + Math.sin(i / 20 * DAIRE) * r, z]), undefined, m, k);
  const palet = (x, z) => { for (const q of [-.45, 0, .45]) kut(x - .55, x + .55, .16, .30, z + q - .05, z + q + .05, KUM); kut(x - .58, x + .58, .30, .34, z - .5, z + .5, KUM); };
  for (const z of [-.6, .6]) { palet(5.2, z); for (let k = 0; k < 4; k++) for (const a of [-.27, .27]) for (const b of [-.24, .24]) if (k < 3 || a < 0) kutu(5.2 + a - .25, 5.2 + a + .25, .36 + k * .5, .82 + k * .5, z + b - .22, z + b + .22, KUM); }
  for (const x of [3.55, 2.85]) for (const z of [-.75, 0, .75]) for (const h of [.17, 1.15]) { c.ag([1, 16], (u, v) => [x + Math.cos(v * DAIRE) * .29, h + u * .88, z + Math.sin(v * DAIRE) * .29], GRI); for (const q of [0, .3, .6, .88]) c.yol(Array.from({ length: 17 }, (_, i) => [x + Math.cos(i / 16 * DAIRE) * .3, h + q, z + Math.sin(i / 16 * DAIRE) * .3]), undefined, GRI, 1.4); }
  for (const x of [1.55, .8]) for (const z of [-.7, .1, .8]) for (const h of [.17, 1.12]) { kutu(x - .3, x + .3, h, h + .86, z - .3, z + .3, MAVI); for (const r of [.23, .16]) cember(x, h + .4, z + .31, r, METAL, 1.6); }
  for (const x of [-.55, -1.3]) for (const z of [-.72, .72]) for (let k = 0; k < 8; k++) for (const r of [.34, .2]) c.ag([1, 18], (u, v) => [x + Math.cos(v * DAIRE) * r, .2 + k * .27 + u * .2, z + Math.sin(v * DAIRE) * r], GRI);
  for (const z of [-.45, .25]) { for (const x of [-2.75, -3.8]) { for (const r of [.36, .33]) cember(x, .56, z, r, METAL, 3); for (let i = 0; i < 10; i++) c.cizgi([x, .56, z], [x + Math.cos(i * .628) * .32, .56 + Math.sin(i * .628) * .32, z], undefined, METAL, .4); } for (const p of [[[-3.8, .56], [-3.35, .5], [-2.95, 1.05], [-3.5, 1.08], [-3.8, .56]], [[-3.35, .5], [-3.55, 1.25], [-3.68, 1.27]], [[-2.75, .56], [-2.98, 1.3], [-2.8, 1.36]]]) c.yol(p.map(q => [...q, z]), undefined, METAL, 4); }
  for (const z of [-.6, .6]) { palet(-5.2, z); for (let k = 0; k < 3; k++) for (const a of [-.28, .28]) kutu(-5.2 + a - .26, -5.2 + a + .26, .36 + k * .62, .92 + k * .62, z - .46, z + .46, KUM); }
  for (const q of [0, .07]) kut(-2.45 + q, -1.85 - q, 1.75 + q, 2.2 - q, -.3 + q, .3 - q, KIRMIZI);
}
export function yukAgi() { const T = TASITLAR[0], c = cizim(.03); yuk(c); const n = c.kose.length / 9, ag = new ArrayBuffer(n * 24), F = new Float32Array(ag), B = new Int8Array(ag); for (let j = 0; j < n; j++) { const o = j * 9; F.set([0, 1, 2].map(e => (c.kose[o + e] + T.kutu[e]) * T.olcek).concat(YOK, 0), j * 6); for (let e = 0; e < 3; e++) B[j * 24 + 20 + e] = Math.round(c.kose[o + 3 + e] * 127); B[j * 24 + 23] = c.kose[o + 6]; } return { ag, n }; }
"""
RONTGEN = """#version 300 es
precision highp float;in vec3 vP,vN,vO;flat in float vM;uniform vec3 uKam;uniform float uKat;out vec4 o;
const vec3 R[12]=vec3[12](vec3(.10,.42,.62),vec3(.10,.42,.62),vec3(.10,.34,.70),vec3(.05,.16,.22),vec3(.22,.55,.95),vec3(.16,.62,.66),vec3(1.,.52,.16),vec3(.30,.62,1.),vec3(1.,.62,.20),vec3(.30,.95,.50),vec3(1.,.9,.7),vec3(1.,.14,.10));
void main(){float m=mod(floor(vM+.5),16.),y=abs(dot(normalize(vN),normalize(uKam-vP)));o=vec4(R[int(m)]*(.10+pow(1.-y,1.7)*.95)*(m<3.5?.42:m<4.5?.55:m<5.5?.36:m<6.5?.4:m<10.5?.30:2.4)*uKat,0.);}"""
JS = """import { writeFileSync as yaz, readFileSync } from 'node:fs';
const [, , kok, yer, en, boy] = process.argv; yaz(yer + '/y.mjs', readFileSync(kok + '/modules/yolculuk.js', 'utf8') + process.env.YUK); const Y = await import('file://' + yer + '/y.mjs'), k = {};
for (const [ad, i, d] of [['ucak', 2, { t: 3.75, donus: -.3, egim: .1 }], ['tir', 0, { t: 3.75, donus: -.34, egim: .02 }]]) { const s = Y.sekil(i), { agA, agK, ...u } = Y.kare({ kay: 5, a: i, b: i, en: +en, boy: +boy, ...d }); yaz(yer + '/' + ad, Buffer.from(s.ag)); k[ad] = { u, parca: [[agA, 0, s.govde], [agK, s.govde, s.kutu]] }; }
const q = Y.yukAgi(); yaz(yer + '/yuk', Buffer.from(q.ag)); yaz(yer + '/k', JSON.stringify({ vs: Y.AG_VS, fs: Y.AG_FS, k, yuk: q.n }, (_, v) => v instanceof Float32Array ? [...v] : v));"""
with tempfile.TemporaryDirectory() as yer:
    import os
    subprocess.run(['node', '--input-type=module', '-', str(KOK), yer, str(EN), str(BOY)], input=JS, text=True, check=True, env={**os.environ, 'YUK': YUK})
    J, ag = json.loads(pathlib.Path(yer, 'k').read_text()), {a: pathlib.Path(yer, a).read_bytes() for a in ('ucak', 'tir', 'yuk')}
c = moderngl.create_context(standalone=True, backend='egl')
c.gc_mode = 'auto'


def ciz(fs, parcalar, isin=False):
    p = c.program(vertex_shader=J['vs'], fragment_shader=fs)
    cok = c.framebuffer([c.renderbuffer((EN, BOY), 4, samples=4)], c.depth_renderbuffer((EN, BOY), samples=4)); tek = c.framebuffer([c.renderbuffer((EN, BOY), 4)])
    cok.use(); cok.clear(0, 0, 0, 0, depth=1.)
    if isin: c.disable(moderngl.DEPTH_TEST); c.enable(moderngl.BLEND); c.blend_func = (moderngl.ONE, moderngl.ONE)
    else: c.enable(moderngl.DEPTH_TEST); c.disable(moderngl.BLEND)
    for ad, u, ek, bas, adet in parcalar:
        for n, d in {**u, **ek, 'uAyna': 0., 'uKat': 1.}.items():
            if n in p: p[n].value = tuple(d) if isinstance(d, list) else d
        c.vertex_array(p, [(c.buffer(ag[ad]), '3f 2f 4i1', *[a if a in p else None for a in ('aK', 'aM', 'aN')])]).render(moderngl.TRIANGLES, adet, first=bas)
    c.copy_framebuffer(tek, cok)
    return np.frombuffer(tek.read(components=4), 'u1').reshape(BOY, EN, 4)[::-1].astype('f4') / 255


def yaz(o, ad, en, kalite):
    A = np.clip(np.maximum(o[..., 3], o[..., :3].max(-1)), 0, 1)
    im = Image.fromarray((np.dstack([np.clip(o[..., :3] / np.maximum(A[..., None], 1e-4), 0, 1), A]) * 255 + .5).astype('u1'), 'RGBA')
    im.resize((en, round(en * o.shape[0] / o.shape[1])), Image.LANCZOS).save(KOK / 'modules' / ad, quality=kalite, method=6, alpha_quality=70)


def sinir(q): ys, xs = np.nonzero(q[..., 3] > .5); return xs.min(), xs.max(), ys.min(), ys.max()


par = lambda ad: [(ad, J['k'][ad]['u'], *p) for p in J['k'][ad]['parca']]
# çekici ve röntgeni aynı çerçevede
q = ciz(J['fs'], par('tir')); x0, x1, y0, y1 = sinir(q); kes = np.s_[max(0, y0 - 20):y1 + 20, max(0, x0 - 20):x1 + 20]
yaz(q[kes], 'gecis-tir.webp', 900, 78)
yaz(ciz(RONTGEN, par('tir') + [('yuk', J['k']['tir']['u'], J['k']['tir']['parca'][0][0], 0, J['yuk'])], True)[kes], 'gecis-rontgen.webp', 900, 72)
# uçak ve izi
q = ciz(J['fs'], par('ucak')); x0, x1, y0, y1 = sinir(q)
g = x1 - x0; pay, iz, ust = int(g * .02), int(g * .62), int(g * .03); W, H = g + iz + 2 * pay, y1 - y0 + 2 * ust   # iz: arkadaki tanecikler
o = np.zeros((H, W, 4), 'f4'); k = q[y0 - ust:y0 - ust + H, x0 - pay:x1 + pay]; o[:k.shape[0], iz:iz + k.shape[1]] = k
r = np.random.default_rng(7); n = 5200; u = r.random(n) ** 1.5; say = r.normal(0, 1, n)
X, Y = (1 - u) * (iz + g * .42), H * (.60 + .06 * np.sin(u * 5)) + say * H * (.035 + .13 * u)
P, B = (1 - u) ** 1.2 * (.35 + .65 * r.random(n)), .8 + 1.9 * r.random(n) ** 3
R = np.where(r.random((n, 1)) < .26, [[1., .78, .40]], [[.55, .95, .92]])
toz = np.zeros((H, W, 3), 'f4'); yy, xx = np.mgrid[-5:6, -5:6]
for x, y, s, b, renk in zip(X, Y, P, B, R):
    i, j = int(x), int(y)
    if 5 <= i < W - 6 and 5 <= j < H - 6: toz[j - 5:j + 6, i - 5:i + 6] += (np.exp(-((xx - x + i) ** 2 + (yy - y + j) ** 2) / (b * b)) * s)[..., None] * renk
o[..., :3] += toz * (1 - o[..., 3:])
yaz(o, 'gecis-ucak.webp', 760, 80)
