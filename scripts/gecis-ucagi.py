#!/usr/bin/env python3
"""Bölüm geçişindeki uçağı (modules/gecis-ucagi.webp) açılış sahnesinin kendi uçağından üretir: şekil ve ışık modules/yolculuk.js'ten gelir.
Kullanım: python3 scripts/gecis-ucagi.py    Gerekenler: node, pip install moderngl pillow numpy, EGL (Linux: libegl1 libgles2)"""
import json, pathlib, subprocess, tempfile
import moderngl, numpy as np
from PIL import Image

KOK, EN, BOY, CIKTI = pathlib.Path(__file__).resolve().parent.parent, 2200, 1100, 1100
JS = """import { writeFileSync as yaz } from 'node:fs';
const [, , kok, yer, en, boy] = process.argv, Y = await import('file://' + kok + '/modules/yolculuk.js'), s = Y.sekil(2);
const { agA, agK, ...k } = Y.kare({ t: 3.75, kay: 5, a: 2, b: 2, en: +en, boy: +boy, donus: -.3, egim: .1 });
yaz(yer + '/ag', Buffer.from(s.ag)); yaz(yer + '/k', JSON.stringify({ vs: Y.AG_VS, fs: Y.AG_FS, k, parca: [[agA, 0, s.govde], [agK, s.govde, s.kutu]] }, (_, v) => v instanceof Float32Array ? [...v] : v));"""
with tempfile.TemporaryDirectory() as yer:
    subprocess.run(['node', '--input-type=module', '-', str(KOK), yer, str(EN), str(BOY)], input=JS, text=True, check=True)
    J, ag = json.loads(pathlib.Path(yer, 'k').read_text()), pathlib.Path(yer, 'ag').read_bytes()
c = moderngl.create_context(standalone=True, backend='egl')
p = c.program(vertex_shader=J['vs'], fragment_shader=J['fs'])
v = c.vertex_array(p, [(c.buffer(ag), '3f 2f 4i1', 'aK', 'aM', 'aN')])
cok = c.framebuffer([c.renderbuffer((EN, BOY), 4, samples=4)], c.depth_renderbuffer((EN, BOY), samples=4)); tek = c.framebuffer([c.renderbuffer((EN, BOY), 4)])
cok.use(); cok.clear(0, 0, 0, 0, depth=1.); c.enable(moderngl.DEPTH_TEST)
for ek, bas, adet in J['parca']:
    for ad, d in {**J['k'], **ek, 'uAyna': 0.}.items():
        if ad in p: p[ad].value = tuple(d) if isinstance(d, list) else d
    v.render(moderngl.TRIANGLES, adet, first=bas)
c.copy_framebuffer(tek, cok)
q = np.frombuffer(tek.read(components=4), 'u1').reshape(BOY, EN, 4)[::-1].astype('f4') / 255

ys, xs = np.nonzero(q[..., 3] > .5); x0, x1, y0, y1 = xs.min(), xs.max(), ys.min(), ys.max()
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
rgb = o[..., :3] + toz * (1 - o[..., 3:]); A = np.clip(np.maximum(o[..., 3], rgb.max(-1)), 0, 1)
im = Image.fromarray((np.dstack([np.clip(rgb / np.maximum(A[..., None], 1e-4), 0, 1), A]) * 255 + .5).astype('u1'), 'RGBA')
im.resize((CIKTI, round(CIKTI * H / W)), Image.LANCZOS).save(KOK / 'modules/gecis-ucagi.webp', quality=82, method=6, alpha_quality=70)
