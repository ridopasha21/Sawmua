#!/usr/bin/env python3
"""Bölüm geçişindeki uçağın üstten resmini (modules/gecis-ucak-ust.webp) açılış sahnesinin kendi uçağından üretir; şekil ve ışık modules/yolculuk.js'ten gelir.
Kullanım: python3 scripts/gecis-resimleri.py    Gerekenler: node, pip install moderngl pillow numpy, EGL (Linux: libegl1 libgles2)"""
import json, pathlib, subprocess, tempfile
import moderngl
from PIL import Image

KOK, EN, YARI = pathlib.Path(__file__).resolve().parent.parent, 1100, 34   # YARI: resmin yarım kenarı, uçağın metresiyle (gecis-dunya.js: UCAK_YARI)
JS = """import { writeFileSync as yaz } from 'node:fs';
const [, , kok, yer, en] = process.argv, Y = await import('file://' + kok + '/modules/yolculuk.js'), s = Y.govde(2), { agA, agK, ...u } = Y.kare({ t: 3.75, kay: 5, a: 2, b: 2, en: +en, boy: +en });
yaz(yer + '/ag', Buffer.from(s.ag)); yaz(yer + '/k', JSON.stringify({ vs: Y.AG_VS, fs: Y.AG_FS, u, olcek: Y.TASITLAR[2].olcek, parca: [[agA, 0, s.govde], [agK, s.govde, s.kutu]] }, (_, v) => v instanceof Float32Array ? [...v] : v));"""
with tempfile.TemporaryDirectory() as yer:
    subprocess.run(['node', '--input-type=module', '-', str(KOK), yer, str(EN)], input=JS, text=True, check=True)
    J, ag = json.loads(pathlib.Path(yer, 'k').read_text()), pathlib.Path(yer, 'ag').read_bytes()
k = YARI * J['olcek']
ust = {'uG': [1 / k, 0, 0, 0, 0, 0, -.1, 0, 0, -1 / k, 0, 0, 0, 0, 0, 1], 'uKam': [0, 60, 0], 'uLamba': [-.30, .88, -.36], 'uAy': [0, -1, 0], 'uUc3': -9, 'uS': [0, 0, 0, 0], 'uAyna': 0.}   # dik bakış, burnu sağda
c = moderngl.create_context(standalone=True, backend='egl'); p = c.program(vertex_shader=J['vs'], fragment_shader=J['fs'])
cok = c.framebuffer([c.renderbuffer((EN, EN), 4, samples=4)], c.depth_renderbuffer((EN, EN), samples=4)); tek = c.framebuffer([c.renderbuffer((EN, EN), 4)])
cok.use(); cok.clear(0, 0, 0, 0, depth=1.); c.enable(moderngl.DEPTH_TEST)
dizi = c.vertex_array(p, [(c.buffer(ag), '3f 2f 4i1', *[a if a in p else None for a in ('aK', 'aM', 'aN')])])
for ek, bas, adet in J['parca']:
    for n, d in {**J['u'], **ek, **ust}.items():
        if n in p: p[n].value = tuple(d) if isinstance(d, list) else d
    dizi.render(moderngl.TRIANGLES, adet, first=bas)
c.copy_framebuffer(tek, cok)
Image.frombytes('RGBA', (EN, EN), tek.read(components=4)).transpose(Image.FLIP_TOP_BOTTOM).resize((300, 300), Image.LANCZOS).save(KOK / 'modules/gecis-ucak-ust.webp', quality=84, method=6, alpha_quality=70)
