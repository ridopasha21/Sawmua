#!/usr/bin/env python3
"""Geçici İthal Edilen Kara Taşıtlarına İlişkin Gümrük Genel Tebliği (Seri No: 1) tam metni → data/tasit/teblig-metin.js

Kaynak: Mevzuat Bilgi Sistemi konsolide metni (MevzuatNo 14931), scripts/veri/tasit/teblig-14931.html.
Resmî metindir (FSEK m.31); kelimesi kelimesine alınır, yalnız satır kırılmaları birleştirilir.
Yeniden indirmek: curl -A '<tarayıcı UA>' 'https://www.mevzuat.gov.tr/anasayfa/MevzuatFihristDetayIframe?MevzuatNo=14931&MevzuatTur=9&MevzuatTertip=5'
Kullanım: python3 scripts/tasit-teblig-metin.py --kontrol 2026-12-21
"""
import argparse, html, json, re
from pathlib import Path

KOK = Path(__file__).resolve().parent.parent
KAYNAK = KOK / 'scripts/veri/tasit/teblig-14931.html'
URL = 'https://www.mevzuat.gov.tr/mevzuat?MevzuatNo=14931&MevzuatTur=9&MevzuatTertip=5'

def satirlar():
    t = KAYNAK.read_text(encoding='utf-8', errors='ignore')
    t = re.sub(r'<(script|style)[^>]*>.*?</\1>', '', t, flags=re.S)
    # Paragraflar <p> ile ayrılır; paragraf içindeki satır kırılmaları boşluktur.
    t = re.sub(r'[\r\n]+', ' ', t)
    t = re.sub(r'</p>|</tr>|</h\d>|<br\s*/?>', '\n', t, flags=re.I)
    t = html.unescape(re.sub(r'<[^>]+>', ' ', t))
    return [re.sub(r'\s+', ' ', s).strip() for s in t.split('\n') if s.strip()]

def bas_ad(s):
    k = s.split()[0]
    return k[0] + k[1:].replace('I', 'ı').replace('İ', 'i').lower() + ' ' + ' '.join(s.split()[1:]).replace('KISIM', 'Kısım').replace('BÖLÜM', 'Bölüm')

MADDE = re.compile(r'^(GEÇİCİ MADDE|MADDE) \d+\s*[–-]')
SIRA = r'(?:BİRİNCİ|İKİNCİ|ÜÇÜNCÜ|DÖRDÜNCÜ|BEŞİNCİ|ALTINCI|YEDİNCİ|SEKİZİNCİ|DOKUZUNCU|ONUNCU)'

def main():
    ap = argparse.ArgumentParser(); ap.add_argument('--kontrol', required=True); a = ap.parse_args()
    L = satirlar()
    bas = next(i for i, s in enumerate(L) if s.startswith('MADDE 1 '))
    # Başlangıçtan geriye: kısım ve bölüm başlıkları
    i = max(j for j in range(bas) if re.fullmatch(SIRA + r' KISIM', L[j]))
    kisim = bolum = None; baslik = None; maddeler = []; ekler = []
    son = next(j for j in range(bas, len(L)) if L[j].startswith('____'))
    while i < son:
        s = L[i]
        if re.fullmatch(SIRA + r' (?:KISIM|BÖLÜM)', s):
            # Başlık birden çok satıra bölünebilir: sonraki bölüm başlığına ya da madde başlığına (ardından MADDE gelen satır) kadar
            j = i + 1; parca = []
            while j < son and not re.fullmatch(SIRA + r' (?:KISIM|BÖLÜM)', L[j]) and not MADDE.match(L[j + 1]) and not MADDE.match(L[j]):
                parca.append(L[j]); j += 1
            if s.endswith('KISIM'): kisim = bas_ad(s) + ': ' + ' '.join(parca); bolum = None
            else: bolum = bas_ad(s) + ': ' + ' '.join(parca)
            i = j; continue
        m = re.match(r'^(GEÇİCİ MADDE|MADDE) (\d+)\s*[–-]\s*(.*)$', s)
        if m:
            no = ('Geçici ' if m.group(1).startswith('GEÇİCİ') else '') + m.group(2)
            maddeler.append({'no': no, 'baslik': baslik, 'kisim': kisim, 'bolum': bolum, 'metin': [m.group(3)] if m.group(3) else []})
            baslik = None; i += 1; continue
        # Madde başlığı: kısa, nokta ile bitmeyen ve hemen ardından MADDE gelen satır
        if i + 1 < son and MADDE.match(L[i + 1]) and not s.startswith('(') and not s.endswith(('.', ';', ':')):
            baslik = s; i += 1; continue
        if maddeler:
            maddeler[-1]['metin'].append(s)
        i += 1
    for m in maddeler:
        # Değişiklik notunu sonraki fıkradan ayırma: “(Değişik:RG-…)” satırları fıkranın başına eklenir.
        out = []
        for p in m['metin']:
            if out and re.fullmatch(r'\((?:Değişik|Ek|Mülga)[^)]*\)', out[-1]):
                out[-1] = out[-1] + ' ' + p
            else:
                out.append(p)
        m['metin'] = out
    # Ekler: “EK: n” ya da “EK-n” satırından sonraki ilk başlık satırları
    # Ekler: “EK: n” satırından (önünde değişiklik notu olabilir) sonraki EK'e kadar; İngilizce örnek (ANNEX) aynı ekin içinde kalır.
    bas_ek = [(j, re.search(r'EK:\s*(\d+)$', L[j])) for j in range(son, len(L))]
    bas_ek = [(j, e.group(1), L[j][:e.start()].strip()) for j, e in bas_ek if e]
    for k, (j, no, notu) in enumerate(bas_ek):
        bit = bas_ek[k + 1][0] if k + 1 < len(bas_ek) else len(L)
        ekler.append({'no': no, 'ad': L[j + 1][:200], 'not': notu or None, 'metin': L[j + 1:bit]})
    nolar = [m['no'] for m in maddeler if not m['no'].startswith('Geçici')]
    beklenen = [str(n) for n in range(1, int(nolar[-1]) + 1)]
    if nolar != beklenen:
        raise SystemExit('Madde sırası bozuk: ' + ', '.join(sorted(set(beklenen) - set(nolar))))
    if any(not m['metin'] for m in maddeler):
        raise SystemExit('Boş madde: ' + ', '.join(m['no'] for m in maddeler if not m['metin']))
    degisiklik = sorted(set(re.findall(r'RG-(\d{1,2}/\d{1,2}/\d{4})', ' '.join(L))), key=lambda d: d.split('/')[::-1])
    veri = {'ad': 'Geçici İthal Edilen Kara Taşıtlarına İlişkin Gümrük Genel Tebliği (Seri No: 1)', 'url': URL,
            'rg': '22/4/2011 · 27913', 'sonDegisiklik': '14/8/2026 · 33340', 'kontrol': a.kontrol, 'maddeler': maddeler, 'ekler': ekler}
    js = ('// Üretildi: scripts/tasit-teblig-metin.py. Resmî metin (FSEK m.31), Mevzuat Bilgi Sistemi konsolide metni. Elle düzenlemeyin.\n'
          'export const TEBLIG_METNI = ' + json.dumps(veri, ensure_ascii=False, indent=1) + ';\n')
    (KOK / 'data/tasit/teblig-metin.js').write_text(js, encoding='utf-8')
    print(len(maddeler), 'madde,', len(ekler), 'ek,', round(len(js) / 1024), 'KB')

if __name__ == '__main__':
    main()
