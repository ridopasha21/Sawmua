#!/usr/bin/env python3
"""Ses ve metin uyumu: her kaydı faster-whisper ile yazıya döker, metinle karşılaştırır, uyuşmayanları listeler.

Kullanım: python3 scripts/ingilizce-ses-denetle.py [--yalniz a1-1,a1-2] [--klasor data/ingilizce/ses]
Gerekenler: pip install faster-whisper, ffmpeg. Tek sözcükte tanıma eş sesli yazabilir (two/to); liste insan gözüyle okunur.
"""
import argparse, json, pathlib, re, subprocess, sys
import numpy as np
from faster_whisper import WhisperModel
a = argparse.ArgumentParser(); a.add_argument('--yalniz', default=''); a.add_argument('--klasor', default='data/ingilizce/ses'); a.add_argument('--model', default='small.en'); a = a.parse_args()
K = pathlib.Path(a.klasor); dizin = json.loads((K / 'dizin.json').read_text()); w = WhisperModel(a.model, device='cpu', compute_type='int8'); hepsi = farkli = 0
SAYI = {s: str(i) for i, s in enumerate('zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen twenty'.split())} | {'thirty': '30', 'forty': '40', 'fifty': '50', 'sixty': '60', 'eighty': '80', 'ninety': '90'}
def sade(s):
    s = s.lower().replace('’', "'").replace("o'clock", 'oclock').replace(':', ' ').replace('-', ' ')
    return ' '.join(SAYI.get(x, x) for x in re.sub(r"[^a-z0-9' ]", ' ', s).split())
def coz(p): return ' '.join(s.text for s in w.transcribe(p, language='en', beam_size=3, condition_on_previous_text=False)[0]).strip()
for ad, u in dizin.items():
    if a.yalniz and ad not in a.yalniz.split(','): continue
    x = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', str(K / f'{ad}.mp3'), '-f', 'f32le', '-ar', '16000', '-ac', '1', '-'], capture_output=True, check=True).stdout, dtype=np.float32)
    # Önce bütün dosya bir kerede çözülür, sözcükler zamanına göre satırlara dağıtılır; tutmayan satır bir de tek başına dinlenir.
    L = sorted(u['L'].items(), key=lambda y: y[1][0]); son = [b + s + .225 for _, (b, s) in L]; duyulan = [''] * len(L)
    for s in w.transcribe(x, language='en', beam_size=2, condition_on_previous_text=False, word_timestamps=True)[0]:
        for k in s.words: duyulan[min(int(np.searchsorted(son, (k.start + k.end) / 2)), len(L) - 1)] += k.word
    for (anahtar, (bas, sure)), d in zip(L, duyulan):
        kim, metin = anahtar.split('|', 1); hepsi += 1
        if sade(d) == sade(metin): continue
        d = coz(np.concatenate([np.zeros(4800, np.float32), x[int(bas * 16000):int((bas + sure) * 16000)], np.zeros(8000, np.float32)]))
        if sade(d) != sade(metin): farkli += 1; print(f'{ad} {kim} | {metin} | {d}', flush=True)
print(f'{hepsi} kayıt, {farkli} farklı', file=sys.stderr)
