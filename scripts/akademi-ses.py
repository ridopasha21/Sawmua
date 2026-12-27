#!/usr/bin/env python3
"""Akademi derslerini Supertonic 3 sesiyle MP3'e okur ve data/akademi/ses/dizin.json'u günceller.

Kullanım: python3 scripts/akademi-ses.py <metin.json> <model klasörü> [--ses 6] [--cikti data/akademi/ses]
Metin: node scripts/akademi-ses-metin.mjs. Model depoya konmaz. Gerekenler: sherpa-onnx, numpy, ffmpeg.
Metni değişmeyen ders yeniden üretilmez; metni değişen dersin eski kaydı sayfada çalınmaz.
"""
import argparse, hashlib, json, pathlib, subprocess, time
import numpy as np, sherpa_onnx as s

a = argparse.ArgumentParser(); a.add_argument('metin'); a.add_argument('model'); a.add_argument('--ses', type=int, default=6); a.add_argument('--cikti', default='data/akademi/ses'); a.add_argument('--bit', default='32k')
a = a.parse_args(); m = pathlib.Path(a.model); cikti = pathlib.Path(a.cikti); cikti.mkdir(parents=True, exist_ok=True)
tts = s.OfflineTts(s.OfflineTtsConfig(model=s.OfflineTtsModelConfig(num_threads=4, supertonic=s.OfflineTtsSupertonicModelConfig(
    duration_predictor=str(m / 'duration_predictor.int8.onnx'), text_encoder=str(m / 'text_encoder.int8.onnx'), vector_estimator=str(m / 'vector_estimator.int8.onnx'),
    vocoder=str(m / 'vocoder.int8.onnx'), tts_json=str(m / 'tts.json'), unicode_indexer=str(m / 'unicode_indexer.bin'), voice_style=str(m / 'voice.bin')))))
g = s.GenerationConfig(); g.sid = a.ses; g.num_steps = 12; g.speed = 1.0; g.extra['lang'] = 'tr'
yol = cikti / 'dizin.json'; dizin = json.loads(yol.read_text()) if yol.exists() else {}
for ad, paragraflar in json.loads(pathlib.Path(a.metin).read_text()).items():
    iz = hashlib.sha1(json.dumps([a.ses, a.bit, paragraflar], ensure_ascii=False).encode()).hexdigest()[:10]
    if dizin.get(ad, {}).get('iz') == iz and (cikti / f'{ad}.mp3').exists(): continue
    t = time.time(); L = []; n = 0; parcalar = []; hz = 0
    def ekle(x):
        global n; L.append(x); n += len(x)
    for p in paragraflar:
        if hz and p['baslik']: ekle(np.zeros(int(hz * .45), dtype=np.float32))
        parcalar.append([p['iz'], round(n / hz, 2) if hz else 0])
        for soz in p['soz']:
            r = tts.generate(soz, g); hz = r.sample_rate; x = np.array(r.samples, dtype=np.float32)
            hizi = len(soz) / (len(x) / hz)
            if len(soz) > 40 and not 8 < hizi < 24: print('  şüpheli süre:', ad, round(hizi, 1), soz[:70])
            ekle(x); ekle(np.zeros(int(hz * .18), dtype=np.float32))
        ekle(np.zeros(int(hz * (.35 if p['baslik'] else .3)), dtype=np.float32))
    x = np.concatenate(L)
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(hz), '-ac', '1', '-i', '-', '-ar', '24000', '-b:a', a.bit, str(cikti / f'{ad}.mp3')], input=x.tobytes(), check=True)
    dizin[ad] = {'iz': iz, 'parcalar': parcalar}
    yol.write_text(json.dumps(dict(sorted(dizin.items())), ensure_ascii=False, separators=(',', ':')) + '\n')
    print(ad, round(n / hz), 'sn', (cikti / f'{ad}.mp3').stat().st_size // 1024, 'KB', 'oran', round((time.time() - t) / (n / hz), 2), flush=True)
