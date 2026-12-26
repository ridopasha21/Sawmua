#!/usr/bin/env python3
"""Bölüm geçişindeki dünyanın kara noktalarını (modules/gecis-dunya-noktalari.js) üretir.
Kaynak: Natural Earth (kamu malı), npm world-atlas paketindeki countries-50m.json.
Kullanım: python3 scripts/gecis-dunyasi.py <countries-50m.json>    Gereken: pip install pillow"""
import base64, json, math, pathlib, sys
from PIL import Image, ImageDraw

N, TN = 14000, 420   # küredeki aday nokta ve Türkiye'deki nokta sayısı
t = json.load(open(sys.argv[1])); (sx, sy), (ox, oy) = t['transform']['scale'], t['transform']['translate']
yaylar = []
for a in t['arcs']:
    x = y = 0; o = []
    for dx, dy in a: x += dx; y += dy; o.append((x * sx + ox, y * sy + oy))
    yaylar.append(o)


def maske(ulkeler, en, boy, bo0, en0, kat):   # boylam ve enlem penceresi, derece başına kat piksel
    im = Image.new('1', (en, boy)); d = ImageDraw.Draw(im)
    for g in ulkeler:
        for cok in (g['arcs'] if g['type'] == 'MultiPolygon' else [g['arcs']] if g['type'] == 'Polygon' else []):
            for n, halka in enumerate(cok):
                p = [q for i in halka for q in (yaylar[i] if i >= 0 else yaylar[~i][::-1])]
                if len(p) > 2: d.polygon([((x - bo0) * kat, (en0 - y) * kat) for x, y in p], fill=0 if n else 1)
    return im.load()


U = t['objects']['countries']['geometries']; TR = [g for g in U if g.get('id') == '792']
kara, tr = maske(U, 1440, 720, -180, 90, 4), maske(TR, 1560, 560, 25.5, 42.5, 80)
bit = bytearray(N // 8 + 1); ALTIN = math.pi * (3 - math.sqrt(5))
for i in range(N):   # altın açı dizilimi; sayfa aynı diziyi kurar, burada yalnız "kara mı" biti saklanır
    e, b = math.degrees(math.asin(1 - 2 * (i + .5) / N)), (math.degrees(i * ALTIN) + 180) % 360 - 180
    if e > -60 and kara[int((b + 180) * 4) % 1440, min(719, int((90 - e) * 4))]: bit[i >> 3] |= 1 << (i & 7)
nokta, k = bytearray(), 0
while len(nokta) < TN * 2:
    k += 1; x, y = (k * .7548776662) % 1, (k * .5698402910) % 1
    if tr[int(x * 1559), int(y * 559)]: nokta += bytes((int(x * 255), int(y * 255)))
kok = pathlib.Path(__file__).resolve().parent.parent
(kok / 'modules/gecis-dunya-noktalari.js').write_text(f"// scripts/gecis-dunyasi.py üretir. Kara: Natural Earth (kamu malı).\nexport const N = {N};\nexport const KARA = '{base64.b64encode(bytes(bit)).decode()}';\n// Türkiye: 25,5–45 doğu, 35,5–42,5 kuzey penceresinde 0–255 arası x, y çiftleri\nexport const TURKIYE = '{base64.b64encode(bytes(nokta)).decode()}';\n", encoding='utf8')
