#!/usr/bin/env python3
"""Ana sayfadaki yolculuk sahnesinin ayını (ay.webp) üretir. Fotoğraf kullanılmaz: krater, deniz ve ışık burada hesaplanır.
Denizlerin ve büyük kraterlerin yaklaşık enlem ve boylamı gerçek aydandır. Kullanım: python3 scripts/ay-dokusu.py [çıktı]  (numpy, pillow)"""
import sys
import numpy as np
from PIL import Image

N = int(sys.argv[2]) if len(sys.argv) > 2 else 1400   # çalışma ölçüsü; çıktı 512'ye küçülür
R = round(N * .4886)
rg = np.random.default_rng(1969)
y, x = np.mgrid[0:N, 0:N].astype(np.float32)
x = (x + .5 - N / 2) / R; y = (N / 2 - y - .5) / R
r2 = x * x + y * y; ic = r2 < 1
z = np.sqrt(np.clip(1 - r2, 0, None))
P = np.stack([x, y, z], -1)

def yon(enlem, boylam):
    a, b = np.radians(enlem), np.radians(boylam)
    return np.array([np.cos(a) * np.sin(b), np.sin(a), np.cos(a) * np.cos(b)], np.float32)

def gurultu(p, tohum):      # üç boyutlu değer gürültüsü
    t = np.random.default_rng(tohum).random((64, 64, 64), np.float32)
    i = np.floor(p).astype(int); f = p - i; f = f * f * (3 - 2 * f); s = 0
    for a in (0, 1):
        for b in (0, 1):
            for c in (0, 1):
                k = (f[..., 0] if a else 1 - f[..., 0]) * (f[..., 1] if b else 1 - f[..., 1]) * (f[..., 2] if c else 1 - f[..., 2])
                s = s + k * t[(i[..., 0] + a) & 63, (i[..., 1] + b) & 63, (i[..., 2] + c) & 63]
    return s

def bulut(olcek, kat, tohum, azal=.5):
    s, g, w = 0, 1, 0
    for k in range(kat):
        s = s + g * gurultu(P * olcek * 2 ** k + 40, tohum + k); w += g; g *= azal
    return s / w

kay = lambda a, b, v: (lambda k: k * k * (3 - 2 * k))(np.clip((v - a) / (b - a), 0, 1))

# Denizler: enlem, boylam, yarıçap (derece), koyuluk
deniz = [(33, -17, 18, 1), (45, -30, 8, .8), (28, 17.5, 11, 1), (8.5, 31, 13, 1), (17, 59, 8, 1), (-8, 51, 11, .85), (-15, 35, 7, .85),
         (18, -57, 17, .85), (4, -52, 17, .85), (-10, -43, 13, .8), (-21, -17, 12, .85), (-24, -39, 6.5, .95), (-10, -23, 7.5, .8),
         (13, 4, 5, .75), (56, -5, 6, .65), (56, 20, 6, .6), (54, -45, 6, .6), (-1, 5, 4, .55), (12, -28, 11, .7), (44, -4, 6, .5), (-3, 88, 7, .6), (13, 87, 6, .6)]
kivrim = (bulut(3.2, 5, 10) - .5) * 30 + (bulut(17, 5, 30, .65) - .5) * 20
M = np.zeros_like(x)
for e, b, c, k in deniz:
    a = np.degrees(np.arccos(np.clip(P @ yon(e, b), -1, 1)))
    M = np.maximum(M, k * (1 - kay(c * .62, c * 1.22, a + kivrim)))
M = kay(.12, .95, M) * (.55 + .8 * bulut(7, 6, 50, .62))

# Yükseklik: pürüz ve kraterler; sönüm: denizlerde krater seyrektir
H = (bulut(9, 6, 70, .58) - .5) * .02 * (1 - .75 * np.clip(M, 0, 1)); isik = np.zeros_like(x)
def krater(c, q, derin=1., parlak=0.):
    """c: merkez (birim vektör), q: yarıçap (radyan)"""
    if c[2] < -.05: return
    px, py, u = (c[0] * R + N / 2), (N / 2 - c[1] * R), int(q * R * 2.6) + 3
    s = np.s_[max(0, int(py) - u):min(N, int(py) + u), max(0, int(px) - u):min(N, int(px) + u)]
    d = np.linalg.norm(P[s] - c, axis=-1) / q
    d = d * (1 + (gurultu(P[s] * (3.2 / q) + 9, 5) - .5) * .16)
    taban = np.maximum(d, .42) if q > .02 else d
    canak = np.where(d < 1, (taban ** 2 - 1) * .9 + .28, .28 * np.exp(-(d - 1) * 3.4))
    if q > .025: canak = canak + .3 * np.exp(-(d / .13) ** 2)   # orta tepe
    H[s] += canak * q * .16 * derin * ic[s]
    if parlak: isik[s] += parlak * np.exp(-np.maximum(0, d - .8) * 2.2) * ic[s]

for i in range(9000):
    v = rg.normal(size=3); v /= np.linalg.norm(v); v = v.astype(np.float32)
    if v[2] < 0: v = -v
    q = .0042 * (1 - rg.random()) ** (-1 / 1.9)
    if q > .062: continue
    m = M[min(N - 1, max(0, int(N / 2 - v[1] * R))), min(N - 1, max(0, int(v[0] * R + N / 2)))]
    if m > .35 and rg.random() < .8: continue
    krater(v, q, rg.uniform(.35, 1), .11 if rg.random() < .06 else 0)

# Işınlı genç kraterler: enlem, boylam, yarıçap (derece), ışın boyu (derece), güç
for e, b, c, boy, guc in [(-43, -11, 1.6, 62, 1.), (9.6, -20, 1.7, 20, .75), (8, -38, 1., 13, .6), (23.7, -47.5, .9, 11, .8), (-9, 61, 2.1, 14, .4), (16, 47, .8, 10, .6), (-32, 39, 1.1, 14, .4), (62, 40, 1.1, 14, .4)]:
    k = yon(e, b); krater(k, np.radians(c), 1.1, .5 * guc)
    a = np.degrees(np.arccos(np.clip(P @ k, -1, 1)))
    s = np.cross([0, 1, 0], k); s /= np.linalg.norm(s); u = np.cross(k, s)
    aci = np.arctan2(P @ u, P @ s); isin = np.zeros_like(x)
    for _ in range(26):
        t, en, uz = rg.uniform(-np.pi, np.pi), rg.uniform(.018, .06), boy * rg.uniform(.35, 1)
        f = np.abs((aci - t + np.pi) % (2 * np.pi) - np.pi)
        isin = np.maximum(isin, np.exp(-(f / en) ** 2) * (1 - kay(uz * .35, uz, a)) * rg.uniform(.4, 1))
    isin = isin * (.35 + .9 * bulut(26, 3, int(100 + e))) + np.exp(-(a / (c * 2.6)) ** 2) * .8
    isik += guc * .34 * isin * (a > c * .9)

gy, gx = np.gradient(H * R)
n = P.copy(); n[..., 0] -= gx * .62; n[..., 1] += gy * .62
n /= np.linalg.norm(n, axis=-1, keepdims=True)
gunes = np.array([-.36, .24, .90]); gunes /= np.linalg.norm(gunes)
duz, egik = np.clip(P @ gunes, 0, 1), np.clip(n @ gunes, 0, 1)
golge = duz ** .42 * np.clip(egik / np.maximum(duz, .06), .25, 1.9) ** 1.05   # dolunaya yakın ışık: kenarda kararma az
ton = .74 + (bulut(5, 6, 200, .6) - .5) * .30 + (bulut(60, 3, 230) - .5) * .12
ton = ton * (1 - .5 * np.clip(M, 0, 1)) + isik * .8
L = np.clip(ton * golge * 1.28, 0, 1.15)
L = L / (1 + .12 * L)
renk = np.stack([L * (1.0 - .02 * M), L * (.975 - .005 * M), L * (.90 + .05 * M)], -1)
renk[~ic] = renk[np.sqrt(r2) < 1].mean(0) * .6
g = Image.fromarray((np.clip(renk, 0, 1) * 255).astype(np.uint8)).crop((N // 2 - R, N // 2 - R, N // 2 + R, N // 2 + R))
g.resize((512, 512), Image.LANCZOS).save(sys.argv[1] if len(sys.argv) > 1 else 'ay.webp', quality=78, method=6)
