#!/usr/bin/env python3
"""Bölüm geçişindeki dünyanın kara noktalarını (modules/gecis-dunya-noktalari.js) üretir.
Kaynak: Natural Earth (kamu malı), npm world-atlas paketindeki countries-50m.json.
Kullanım: python3 scripts/gecis-dunyasi.py <countries-50m.json>    Gereken: pip install pillow"""
import base64, json, pathlib, sys
from PIL import Image, ImageDraw

t = json.load(open(sys.argv[1])); (sx, sy), (ox, oy) = t['transform']['scale'], t['transform']['translate']
yaylar = []
for a in t['arcs']:
    x = y = 0; o = []
    for dx, dy in a: x += dx; y += dy; o.append((x * sx + ox, y * sy + oy))
    yaylar.append(o)


def maske(ulkeler, en, boy, bo0, en0, kat):   # boylam ve enlem penceresi, derece başına kat piksel
    S = 4; im = Image.new('1', (en * S, boy * S)); d = ImageDraw.Draw(im)
    for g in ulkeler:
        for cok in (g['arcs'] if g['type'] == 'MultiPolygon' else [g['arcs']] if g['type'] == 'Polygon' else []):
            for n, halka in enumerate(cok):
                p, tur = [], 0
                for x, y in (q for i in halka for q in (yaylar[i] if i >= 0 else yaylar[~i][::-1])):   # 180. boylamı geçen kıyı kopmasın
                    if p and abs(x + tur - p[-1][0]) > 180: tur += 360 if x + tur < p[-1][0] else -360
                    p.append((x + tur, y))
                for k in (-360, 0, 360):
                    if len(p) > 2: d.polygon([((x + k - bo0) * kat * S, (en0 - y) * kat * S) for x, y in p], fill=0 if n else 1)
    return im.convert('L').resize((en, boy), Image.BOX).point(lambda v: v > 120).load()


U = [g for g in t['objects']['countries']['geometries'] if g.get('id') != '010']   # Antarktika geçişte görünmez
TR = [g for g in U if g.get('id') == '792']


def bitler(im, en, boy):   # satır satır; her baytın ilk biti en soldaki piksel
    o = bytearray((en * boy + 7) // 8)
    for n in range(en * boy):
        if im[n % en, n // en]: o[n >> 3] |= 1 << (n & 7)
    return base64.b64encode(bytes(o)).decode()


kok = pathlib.Path(__file__).resolve().parent.parent
(kok / 'modules/gecis-dunya-noktalari.js').write_text(f"""// scripts/gecis-dunyasi.py üretir. Kaynak: Natural Earth (kamu malı).
// Kara: 720 x 360, derece başına 2 piksel, sol üst köşe 180 batı 90 kuzey
export const KARA = '{bitler(maske(U, 720, 360, -180, 90, 2), 720, 360)}';
// Türkiye: 390 x 140, derece başına 20 piksel, sol üst köşe 25,5 doğu 42,5 kuzey
export const TURKIYE = '{bitler(maske(TR, 390, 140, 25.5, 42.5, 20), 390, 140)}';
""", encoding='utf8')
