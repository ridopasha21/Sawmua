#!/usr/bin/env python3
"""İngilizce ünite seslerini Kokoro-82M (Apache 2.0) ile üretir: ünite başına bir MP3 ve data/ingilizce/ses/dizin.json.

Kullanım: node scripts/ingilizce-ses-metin.mjs > /tmp/ses.json
          python3 scripts/ingilizce-ses.py /tmp/ses.json <model klasörü> [--yalniz a1-1,a1-2]
Model klasörü: kokoro.onnx ve voices.bin (github.com/thewh1teagle/kokoro-onnx, model-files-v1.0). Model depoya konmaz.
Gerekenler: pip install kokoro-onnx, ffmpeg. Metni değişmeyen ünite yeniden üretilmez. Denetim: scripts/ingilizce-ses-denetle.py
"""
import argparse, hashlib, json, pathlib, re, subprocess
import numpy as np
from kokoro_onnx import Kokoro

SES = {'gbk': ('bf_emma', 'en-gb'), 'gbe': ('bm_george', 'en-gb'), 'gbk2': ('bf_isabella', 'en-gb'), 'usk': ('af_heart', 'en-us'), 'use': ('am_michael', 'en-us'), 'usk2': ('af_bella', 'en-us'), 'use2': ('am_fenrir', 'en-us')}
HARF = dict(A='ˈeɪ', B='bˈiː', C='sˈiː', D='dˈiː', E='ˈiː', F='ˈɛf', G='dʒˈiː', H='ˈeɪtʃ', I='ˈaɪ', J='dʒˈeɪ', K='kˈeɪ', L='ˈɛl', M='ˈɛm', N='ˈɛn', O='ˈəʊ', P='pˈiː', Q='kjˈuː', R='ˈɑː', S='ˈɛs', T='tˈiː', U='jˈuː', V='vˈiː', W='dˈʌbəljˌuː', X='ˈɛks', Y='wˈaɪ', Z='zˈɛd')
HARF_US = {**HARF, 'O': 'ˈoʊ', 'R': 'ˈɑːɹ', 'Z': 'zˈiː'}
# Okunuş düzeltmeleri: ORTAK her cümlede, GB yalnız İngiliz seslerinde, TEK yalnız tek başına söylenen sözcükte kullanılır.
ORTAK = {'Türkiye': 'tˈɜːkijə', 'Selin': 'sɛlˈiːn', 'Elif': 'ɛlˈiːf', 'husband': 'hˈʌzbənd'}
GB = {'one': 'wˈʌn', 'One': 'wˈʌn', 'past': 'pˈɑːst', 'class': 'klˈɑːs', 'after': 'ˈɑːftə', 'After': 'ˈɑːftə', 'afternoon': 'ˌɑːftənˈuːn', 'passport': 'pˈɑːspɔːt', 'trousers': 'tɹˈaʊzəz', 'excuse': 'ɪkskjˈuːz', 'Excuse': 'ɪkskjˈuːz'}
TEK = {'live': 'lˈɪv', **{f'{x}teen': y + 'tˈiːn' for x, y in dict(thir='θˌɜː', four='fˌɔː', fif='fˌɪf', six='sˌɪks', seven='sˌɛvən', eigh='ˌeɪ', nine='nˌaɪn').items()}}
a = argparse.ArgumentParser(); a.add_argument('metin'); a.add_argument('model'); a.add_argument('--yalniz', default=''); a.add_argument('--cikti', default='data/ingilizce/ses'); a.add_argument('--bit', default='32k'); a = a.parse_args()
m = pathlib.Path(a.model); k = Kokoro(str(m / 'kokoro.onnx'), str(m / 'voices.bin')); cikti = pathlib.Path(a.cikti); cikti.mkdir(parents=True, exist_ok=True)
yol = cikti / 'dizin.json'; dizin = json.loads(yol.read_text()) if yol.exists() else {}; yalniz = set(filter(None, a.yalniz.split(',')))

def sesler(metin, dil):
    """Metni ses simgelerine çevirir; tek harfler harf adıyla, Türkçe adlar listedeki okunuşla girer."""
    H = HARF if dil == 'en-gb' else HARF_US; t = metin.replace('’', "'").replace(' … ', ', ').replace('…', '')
    if re.fullmatch(r'[A-Z]', t): return H[t]
    if t in TEK: return TEK[t]
    AD = {**ORTAK, **(GB if dil == 'en-gb' else {})}
    parca = re.split(r'(\b[A-Z](?=[,.])|\b(?:' + '|'.join(AD) + r')\b)', t); cik = []
    for p in parca:
        if not p: continue
        if p in AD: cik.append(AD[p])
        elif re.fullmatch(r'[A-Z]', p): cik.append(H[p])
        elif re.fullmatch(r"[\s,.?!']+", p): cik.append(p)
        else: cik.append((' ' if p[0] == ' ' else '') + k.tokenizer.phonemize(p.strip(), dil) + (' ' if p[-1] == ' ' else ''))
    return ''.join(cik).strip()

def kirp(x, hz):
    d = np.flatnonzero(np.abs(x) > .01)
    return x[max(0, d[0] - int(hz * .04)):d[-1] + int(hz * .09)] if len(d) else x

for ad, u in json.loads(pathlib.Path(a.metin).read_text()).items():
    if yalniz and ad not in yalniz: continue
    iz = hashlib.sha1(json.dumps([a.bit, u, SES, ORTAK, GB, TEK], ensure_ascii=False).encode()).hexdigest()[:10]
    if dizin.get(ad, {}).get('iz') == iz and (cikti / f'{ad}.mp3').exists(): continue
    L = []; n = 0; yer = {}; hz = 24000; bos = np.zeros(int(hz * .45), dtype=np.float32)
    def ekle(x):
        global n; L.append(x); n += len(x)
    ekle(bos)
    for kim, metin in u['L']:
        ses, dil = SES[kim]; tek = ' ' not in metin
        x, hz = k.create(sesler(metin, dil), voice=ses, speed=u['hiz'] * (.9 if tek else 1), lang=dil, is_phonemes=True)
        x = kirp(np.asarray(x, dtype=np.float32), hz); x = x * min(4., .8 / max(1e-4, float(np.abs(x).max())))
        yer[f'{kim}|{metin}'] = [round(n / hz, 2), round(len(x) / hz, 2)]; ekle(x); ekle(bos)
    x = np.concatenate(L)
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(hz), '-ac', '1', '-i', '-', '-ar', '24000', '-b:a', a.bit, '-write_xing', '0', str(cikti / f'{ad}.mp3')], input=x.tobytes(), check=True)
    dizin[ad] = {'iz': iz, 'b': (cikti / f'{ad}.mp3').stat().st_size, 'L': yer}
    yol.write_text(json.dumps(dict(sorted(dizin.items())), ensure_ascii=False, separators=(',', ':')) + '\n')
    print(ad, len(yer), 'satır', round(n / hz), 'sn', dizin[ad]['b'] // 1024, 'KB', flush=True)
