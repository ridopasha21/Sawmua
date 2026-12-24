#!/usr/bin/env python3
"""Mevzuat sayfasını resmî sitelerden günceller: yeni ve değişen belgeler, metinler, bağlar, rejim ve yürürlük durumu.

  python3 scripts/mevzuat-guncelle.py [--tam] [--zorla] [--kabul] [--onbellek <klasör>]

- Önce bakar: Resmî Gazete'de ilgili başlık ya da Bakanlık listelerinde yeni belge yoksa ve son güncelleme 7 günden yeniyse durur.
- Künyeler ve listeler bütünüyle, metinlerden yeni ya da değişebilecek olanlar indirilir. 7 günde bir bütün metinler yenilenir (--tam).
- Veri önce geçici klasörde kurulur ve öncekiyle karşılaştırılır. İndirme eksikse ya da belgeler beklenmedik biçimde azaldıysa
  data/mevzuat/ olduğu gibi kalır.
--zorla: bulgu olmasa da günceller.  --kabul: büyük değişikliği kabul eder (yalnız farkın nedeni resmî kaynakta görüldükten sonra).

Çıkış kodu: 0 güncellendi, 3 yeni bir şey yok, 2 kaynağa ulaşılamadı, 4 denetimden geçmedi (veri değişmedi).
Son satır “ÖZET {json}”: eklenen, çıkan, metni ve durumu değişen belgeler.
"""
import argparse
import datetime as dt
import importlib.util
import json
import os
import shutil
import subprocess
import sys
import tempfile

BURASI = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, BURASI)
import mevzuat_iliski as iliski  # noqa: E402
import mevzuat_secim as secim  # noqa: E402
import mevzuat_sozlesme as sozlesme  # noqa: E402
import mevzuat_yururluk as yururluk  # noqa: E402

VERI = os.path.abspath(os.path.join(BURASI, '..', 'data', 'mevzuat'))
TAM_GUN = 7
TEMEL = ('1.5.4458', '7.5.13472', '20.5.200915481', '1.5.5607', '1.5.3065', '1.5.4760')
KISA_OMURLU = ('9', '20')   # tebliğ ve karar: eskisi seyrek değişir, haftalık tam indirmede yenilenir


def yukle(ad, dosya):
    s = importlib.util.spec_from_file_location(ad, os.path.join(BURASI, dosya))
    m = importlib.util.module_from_spec(s)
    sys.modules[ad] = m   # kurulumun alt süreçleri işlevleri modül adıyla bulur
    s.loader.exec_module(m)
    return m


def gun_farki(a, b):
    return (dt.date.fromisoformat(b) - dt.date.fromisoformat(a)).days


def rg_basliklari(k):
    """(ilgili başlıklar, okunamayan günler)"""
    ilgili, hata = [], []
    for s in open(k + '/rg.jsonl'):
        t, sayilar = json.loads(s)
        for _, sayi, liste in sayilar:
            if sayi == 'HATA':
                hata.append(t)
            ilgili += [(t, ad) for _, _, ad in liste if secim.konu(ad) or sozlesme.sozlesme_basligi(iliski.kucuk(ad))]
    return ilgili, hata


def indirilecekler(eski, kunye, bugun, tam):
    """Metni yeniden alınacak mevzuat.gov.tr belgeleri."""
    if tam:
        return set(kunye)
    var = {b['i']: b for b in eski['belgeler']}
    sinir = (dt.date.fromisoformat(bugun) - dt.timedelta(400)).isoformat()
    return {i for i in kunye if i not in var or i.split('.')[0] not in KISA_OMURLU or i in TEMEL or (var[i].get('g') or '') >= sinir}


def denetle(eski, yeni, eski_iliski, yeni_iliski, metin_boyu):
    """Eksik indirme ya da bozulan sayfa düzeni belirtileri. metin_boyu(klasör sırası 0/1, kimlik) → harf sayısı"""
    sorun = []
    E, Y = {b['i']: b for b in eski['belgeler']}, {b['i']: b for b in yeni['belgeler']}
    cikan = [i for i, b in Y.items() if b.get('z') and not E.get(i, {}).get('z')]
    kayip = [i for i in E if i not in Y]
    if len(cikan) > 60:
        sorun.append(f'{len(cikan)} belge resmî listelerden birden çıktı: {cikan[:5]}')
    if len(kayip) > 20:
        sorun.append(f'{len(kayip)} belge veriden düştü: {kayip[:5]}')
    if len(Y) - len(E) > 400:
        sorun.append(f'{len(Y) - len(E)} belge birden eklendi')
    if yeni_iliski < eski_iliski * .98:
        sorun.append(f'bağ sayısı {eski_iliski} iken {yeni_iliski} oldu')
    metinsiz = [i for i, b in E.items() if b.get('x') and i in Y and not Y[i].get('x') and not Y[i].get('o')]
    if metinsiz:
        sorun.append(f'{len(metinsiz)} belgenin metni kayboldu: {metinsiz[:5]}')
    kisalan = [i for i, b in E.items() if b.get('x') and i in Y and Y[i].get('x') and metin_boyu(1, i) < metin_boyu(0, i) * (.9 if i in TEMEL else .4)]
    if any(i in TEMEL for i in kisalan) or len(kisalan) > 5:
        sorun.append(f'{len(kisalan)} belgenin metni beklenmedik ölçüde kısaldı: {kisalan[:5]}')
    sorun += [f'temel belge eksik: {i}' for i in TEMEL if not Y.get(i, {}).get('x') or Y[i].get('z')]
    if eski.get('sta') and len(yeni.get('sta') or ()) < len(eski['sta']) - 2:
        sorun.append('yürürlükteki STA listesi kısaldı')
    return sorun


def ozet(eski, yeni, oku_metin):
    E, Y = {b['i']: b for b in eski['belgeler']}, {b['i']: b for b in yeni['belgeler']}
    ad = lambda i: f"{Y[i]['a']} [{i}]"  # noqa: E731
    kod = lambda d, b: d['yururluk'][b['v']]['kod']  # noqa: E731
    return {
        'kontrol': yeni['kontrol'], 'belge': len(Y),
        'eklenen': [ad(i) for i in Y if i not in E],
        'cikan': [ad(i) for i in Y if i in E and Y[i].get('z') and not E[i].get('z')],
        'hizmete_ozel': [ad(i) for i in Y if Y[i].get('o') and not E.get(i, {}).get('o')],
        'dusen': [i for i in E if i not in Y],
        'metni_degisen': [ad(i) for i in Y if i in E and Y[i].get('x') and E[i].get('x') and oku_metin(0, i) != oku_metin(1, i)],
        'durumu_degisen': [f'{ad(i)}: {kod(eski, E[i])} → {kod(yeni, Y[i])}' for i in Y if i in E and kod(eski, E[i]) != kod(yeni, Y[i])],
        'taninmayan_sta': sorted(set(yeni.get('sta') or ()) - set(yururluk.STA_SAYFASI.values())),
    }


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('--tam', action='store_true')
    ap.add_argument('--zorla', action='store_true')
    ap.add_argument('--kabul', action='store_true')
    ap.add_argument('--onbellek')
    a = ap.parse_args()
    if not shutil.which('pdftotext'):
        print('pdftotext yok: apt-get install -y poppler-utils tesseract-ocr tesseract-ocr-tur')
        return 2
    if not shutil.which('tesseract'):
        print('tesseract yok: taranmış yeni PDF’ler metinsiz kalır.')
    indir, kur = yukle('indir', 'mevzuat-indir.py'), yukle('kur', 'mevzuat-kur.py')
    bugun = dt.datetime.now(dt.timezone(dt.timedelta(hours=3))).date().isoformat()
    eski = json.load(open(VERI + '/dizin.json'))
    k = os.path.abspath(a.onbellek) if a.onbellek else tempfile.mkdtemp(prefix='mevzuat-')
    os.makedirs(k, exist_ok=True)
    tam = a.tam or gun_farki(eski.get('tam') or '2000-01-01', bugun) >= TAM_GUN

    # 1. Yeni bir şey var mı? Resmî Gazete son taramadan üç gün geriden okunur: site belgeyi geç ekleyebilir.
    indir.rg(k, (dt.date.fromisoformat(eski['rg'][1]) - dt.timedelta(3)).isoformat())
    ilgili, okunamayan = rg_basliklari(k)
    if okunamayan:
        print('Resmî Gazete okunamadı:', okunamayan)
        return 2
    metinli = {b['u'] for b in eski['belgeler'] if b.get('x') and b.get('u')}
    indir.genelge(k, metinli)
    bilinen = {indir.dosya_adi(u) for b in eski['belgeler'] for u in [b.get('u'), *b.get('e', [])] if u} | {n + '.pdf' for n in eski.get('digerpdf') or ()}
    yeni_pdf = [n for n in os.listdir(k + '/pdf') if n not in bilinen]
    print(f'Resmî Gazete’de ilgili başlık: {len(ilgili)} | Bakanlık listelerinde yeni belge: {len(yeni_pdf)}')
    gelen = [b['i'] for b in eski['belgeler'] if eski['kontrol'] < b.get('vt', '') <= bugun and not b.get('z')]   # yürürlük günü gelenler
    if not (ilgili or yeni_pdf or gelen or tam or a.zorla):
        print('Yeni bir şey yok.')
        return 3

    # 2. İndir
    indir.kunye(k)
    secilen = secim.secim(json.load(open(k + '/kunye.json')))
    iste = indirilecekler(eski, secilen, bugun, tam)
    indir.metin(k, iste)
    eksik = [i for i in iste if i[0].isdigit() and not os.path.exists(f'{k}/metin/{i}.html')]
    agir = [u for u, kod in indir.HATALAR if u.startswith('künye') or ('/data/' not in u and kod != 404)]
    if agir or len(eksik) > 10:
        print('Kaynağa ulaşılamadı; veri değiştirilmedi.', agir[:5], 'inmeyen metin:', len(eksik))
        return 2
    if shutil.which('tesseract'):
        indir.ocr(k)

    # 3. Geçici klasörde kur, karşılaştır, sonra yerine koy
    gecici = tempfile.mkdtemp(prefix='mevzuat-veri-') + '/mevzuat'
    shutil.copytree(VERI, gecici)
    kur.CIKTI = gecici
    kur.main(k, bugun, bugun if tam else None)
    yeni = json.load(open(gecici + '/dizin.json'))
    klasor = (VERI, gecici)
    oku_metin = lambda n, i: open(f'{klasor[n]}/metin/{i}.json').read()  # noqa: E731
    say = lambda y: len(json.load(open(y + '/iliski.json')))  # noqa: E731
    sorun = denetle(eski, yeni, say(VERI), say(gecici), lambda n, i: len(oku_metin(n, i)))
    o = ozet(eski, yeni, oku_metin)
    if sorun:
        print('DENETİM:', *sorun, sep='\n- ')
        if not a.kabul:
            print('Veri değiştirilmedi. İncelenecek yeni veri:', gecici)
            return 4
    if not (tam or a.zorla or any(v for x, v in o.items() if x not in ('kontrol', 'belge')) or say(VERI) != say(gecici)):
        print('Bakıldı; sitedeki belgelerde değişiklik yok.')
        return 3
    shutil.rmtree(VERI)
    shutil.copytree(gecici, VERI)
    # Maddesi değişen oyun soruları yeniden yazılana kadar sorulmaz.
    if shutil.which('node'):
        subprocess.run(['node', os.path.join(BURASI, 'mevzuat-soru-denetle.mjs'), '--askiya'])
        # Akademi 657 metnini ayrı tutar; siteye ulaşılamazsa eski metin kalır.
        subprocess.run([sys.executable, os.path.join(BURASI, 'akademi-metin.py')])
        subprocess.run(['node', os.path.join(BURASI, 'akademi-denetle.mjs'), '--askiya'])
        sys.stdout.flush()
    print('ÖZET', json.dumps(o, ensure_ascii=False))
    return 0


if __name__ == '__main__':
    sys.exit(main())
