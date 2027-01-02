#!/usr/bin/env python3
"""Mevzuat belgelerine yürürlük durumu yazar: dizin.json'da “yururluk” (durumlar ve dayanağı) ve belge başına “v”, gerekirse “vt” (tarih).

  python3 scripts/mevzuat_yururluk.py      data/mevzuat/ üstünde çalışır

mevzuat-kur.py sonunda kendiliğinden çalışır. Durum resmî kaynağın gösterdiği kadardır; kaynak yoksa “doğrulanmadı” yazılır.
"""
import datetime as dt
import json
import os
import re
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import mevzuat_rg as rg_teblig  # noqa: E402
import mevzuat_secim as secim  # noqa: E402
import mevzuat_sozlesme as sozlesme  # noqa: E402

KLASOR = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'data')
# kod → [renk grubu, görünen ad, dayanak]; {k}: kontrol günü; {e}: belgenin kendi eklenme günü (“ed”, sayfada yazılır)
DURUM = {
    'mbs': ['var', 'Yürürlükte', 'mevzuat.gov.tr bu belgeyi yürürlükteki mevzuat arasında gösteriyor ({k}). Kaldırıldığına dair bir hüküm bulunmadı.'],
    'mbs2': ['var', 'Yürürlükte görünüyor', 'mevzuat.gov.tr’de duruyor ve kaldırıldığına dair bir hüküm bulunmadı ({k}). Eski tebliğ ve kararlarda uygulama bitmiş olabilir.'],
    'kontenjan': ['var', 'Yürürlükte', 'Bakanlığın açılan tarım kontenjanları sayfasında yer alıyor.'],
    'onlem': ['var', 'Yürürlükte', 'Bakanlığın yürürlükteki önlemler listesinde yer alıyor.'],
    'gozetim': ['var', 'Yürürlükte', 'mevzuat.gov.tr’deki yürürlükteki gözetim tebliğleri arasında.'],
    'sta': ['var', 'Yürürlükte', 'Bakanlığın yürürlükte bulunan anlaşmalar sayfasında yer alıyor ({k}).'],
    'gnl': ['var', 'Yürürlükte görünüyor', 'Bakanlığın listesinde ve sonraki genelgelerde kaldırıldığına dair not bulunmadı ({k}).'],
    'soz': ['var', 'Yürürlükte görünüyor', 'Resmî kaynaklarda sona erdiğine dair kayıt bulunmadı; güncel taraf durumu ayrıca kontrol edilmedi.'],
    'kalkti': ['yok', 'Yürürlükten kaldırılmış', 'Resmî listedeki nottan ya da kaldıran belgenin metninden.'],
    'cikti': ['yok', 'Güncel listeden çıkmış', 'Belge resmî sitenin güncel listesinde artık yok. Kaldırılmış ya da yenilenmiş olabilir; burada son görülen hâli duruyor.'],
    'donem': ['yok', 'Dönemi geçmiş', 'Adında ya da metninde yazan yıl, dönem ya da son gün geçti.'],
    'yenilendi': ['yok', 'Yenisi yayımlanmış', 'Her yıl baştan yayımlanan bu belgenin daha yenisi var; eski yılın işlemi için kullanılır.'],
    'listedeyok': ['yok', 'Yürürlükteki listede yok', 'Bakanlığın yürürlükteki önlemler listesinde bu belge yok. Önlem bitmiş, yenilenmiş ya da belge yalnız soruşturmayla ilgili olabilir.'],
    'ileri': ['ileri', 'Henüz yürürlükte değil', 'Metnine göre yürürlük tarihi gelmedi.'],
    'degisiklik': ['ara', 'Değişiklik metni', 'Başka bir belgeyi değiştirir ya da kaldırır. Güncel hüküm için değiştirdiği belgeye bak.'],
    'onay': ['ara', 'Onay belgesi', 'Anlaşmayı onaylar ya da uygun bulur. Anlaşmanın yürürlüğe girdiği tarih ayrıca ilan edilir; burada doğrulanmadı.'],
    'belirsiz': ['ara', 'Doğrulanmadı', 'Resmî kaynakta duruyor ama hâlâ uygulandığı doğrulanamadı; dönemi bitmiş olabilir.'],
    'mbsek': ['var', 'Yürürlükte', 'mevzuat.gov.tr’den {e} günü eklendi. Kaldırıldığına dair bir hüküm bulunmadı.'],
    'rg': ['var', 'Yürürlükte', 'Resmî Gazete’de yayımlandığı günkü metin ({e} günü eklendi). Sonraki değişiklikler işlenmez; ekler Resmî Gazete’dedir.'],
}
YAZI = {'yazi-' + y['sayi'].split('-')[-1]: y for y in json.load(open(os.path.join(KLASOR, '../scripts/veri/mevzuat/ggm-yazilar.json')))['yazilar']}   # metninde son gün yazan ya da sürdüğü doğrulanamayan yazılar
CETVEL = re.compile(r'istatistik pozisyonlarına bölünmüş türk gümrük tarife cetveli$')
RG_TEBLIG = {rg_teblig.kimlik(x['u']): x['y'] for x in rg_teblig.liste()}   # belge → yürürlük maddesinde okunan gün
STA_SAYFASI = {'sta-' + x[0]: x[5] for x in sozlesme.ULKE if x[5]}   # anlaşma → Bakanlığın sayfasındaki adı
# Sitedeki hesapların ve listelerin güncel dayanağı olan kararlar
TEMEL = {'20.5.3350', '20.5.3351', '20.5.200915481'}
ONLEM, GOZETIM, KOTA = 'Damping, sübvansiyon ve korunma', 'Gözetim', 'Kota ve tarife kontenjanı'
MBS = re.compile(r'\d+\.\d+\.\d+$')
YURURLUGE = re.compile(r'(\d{1,2})[/.](\d{1,2})[/.](20\d\d)\s+tarihinde(?:n itibaren)?\s+yürürlüğe\s+gir', re.I)


def _f(s):
    return s.replace('İ', 'i').replace('I', 'ı').lower()


def onlem_kayitlari(tpsa):
    """Yürürlükteki listede geçen belgeler: (damping mi, numara). İki dizinin tebliğ numaraları ayrı yürür."""
    return {(True, x['teblig']) for x in tpsa['damping']} | {(False, t['no']) for x in tpsa['korunma'] for t in x['tebligler'] if 'Soruşturma' not in t['tur']}


def belirle(b, konu, maddeler, onlem, liste_tarihi, gozetim, kontenjan, bugun, sta=()):
    ad = _f(b['a'])
    if b.get('y') or re.search(r'^mülga\b', ad):
        return 'kalkti', None
    if b.get('z'):
        return 'cikti', b['z']
    if b['t'] == 'sozlesme':
        if b['i'].startswith('rg-'):
            return 'onay', None
        if b['i'].startswith('sta-') or b['i'].startswith('soz-'):
            return ('sta' if STA_SAYFASI.get(b['i']) in sta else 'soz'), None
    y = YAZI.get(b['i'], {})
    if y.get('bitis', '9') < bugun:
        return 'donem', None
    if y.get('durum'):
        return y['durum'], None
    if b['t'] in ('genelge', 'yazi'):
        return ('degisiklik' if re.search(r'yürürlükten kald|değişiklik|\btadil|ilave genelge', ad) else 'gnl'), None
    if b['i'].startswith('rgt-'):   # Resmî Gazete'den alınan asıl metin: yürürlük maddesi okunup rg-teblig.json'a yazılan gün, yalnız kendi yılında
        bas = RG_TEBLIG.get(b['i'], '')
        return ('ileri', bas) if bas > bugun else ('rg' if bas[:4] == bugun[:4] else 'belirsiz', None)
    if not MBS.match(b['i']) and b['t'] != 'cbgenelge':
        return 'belirsiz', None
    metin = '\n'.join((x.get('b') or '') + ' ' + (x.get('t') or '') for x in maddeler)
    if re.match(r'.{0,400}\(Mülga:\s*RG', metin, re.S) and len(re.findall(r'\(Mülga', metin)) >= max(2, len([x for x in maddeler if x.get('n')])):
        return 'kalkti', None
    gun = [dt.date(int(y), int(a), int(g)).isoformat() for g, a, y in YURURLUGE.findall(metin) if 0 < int(a) < 13 and 0 < int(g) < 29]
    if gun and min(gun) > bugun and (b.get('g') or '') > f'{int(bugun[:4]) - 1}':
        return 'ileri', min(gun)
    if re.search(r'değişiklik yap|değiştirilme|yürürlükten kald|ilave yapılma|\bek karar$|ek madde eklen', ad):
        return 'degisiklik', None
    yil = [int(x) for x in re.findall(r'\b(20\d\d)\s*(?:yılı|yılında|mali yılı|takvim yılı)', ad)]
    if yil and max(yil) < int(bugun[:4]):
        return 'donem', None
    son = re.search(r'1/\d+/20\d\d tarihinden 31/12/(20\d\d) tarihine kadar geçerli olmak üzere', metin)   # yıllık ceza tutarları
    if son and b['t'] == 'teblig' and son[1] < bugun[:4]:
        return 'donem', None
    if konu == ONLEM and b['t'] in ('teblig', 'karar') and re.search(r'ithalatta|geçici önlem|korunma önlemi|dampin', ad) and not re.search(r'usul|esas', ad):
        if ('haksız rekabet' in ad, b.get('n')) in onlem:
            return 'onlem', None
        return ('belirsiz' if (b.get('g') or '') > liste_tarihi else 'listedeyok'), None
    if konu == GOZETIM and b['t'] == 'teblig':
        return ('gozetim' if b.get('n') in gozetim else 'belirsiz'), None
    bas = secim.YILLIK_KOTA.get(b['i'], '')   # kota: yalnız yürürlük maddesi okunmuş belge, yalnız kendi yılında yürürlükte sayılır
    kota = bas <= bugun and bas[:4] == bugun[:4]
    if konu == KOTA and b['t'] in ('teblig', 'karar') and not kota:
        return ('kontenjan' if b['t'] == 'karar' and b.get('s') in kontenjan else 'belirsiz'), None
    guncel = kota or re.search(r'\b' + bugun[:4] + r'/\d', ad)   # yıllık tebliğin bu yılki hâli
    return ('mbs' if guncel or b['t'] not in ('teblig', 'karar') or b['i'] in TEMEL else 'mbs2'), None


def kaldiranlar(bugun):
    """Kaldıran maddesi resmî metinden tek tek okunan belgeler (data/mevzuat-kaldiran.json, elle işlenir). Günü gelmeyen kayıt uygulanmaz."""
    return {i: x for i, x in json.load(open(KLASOR + '/mevzuat-kaldiran.json')).items() if x['t'] <= bugun}


def calistir(klasor=None, bugun=None):
    klasor = klasor or KLASOR + '/mevzuat'
    oku = lambda y: json.load(open(y))  # noqa: E731
    d = oku(klasor + '/dizin.json')
    bugun = bugun or d['kontrol']
    tpsa, goz = oku(KLASOR + '/gumruk/tpsa.json'), oku(KLASOR + '/gumruk/gozetim.json')
    onlem, gozetim = onlem_kayitlari(tpsa), set(goz['tebligler'])
    kontenjan = {x['rg'][1] for x in oku(KLASOR + '/gumruk/kontenjan.json')['kararlar'] if len(x.get('rg') or ()) > 1}
    kod, elle = list(DURUM), kaldiranlar(bugun)
    for b in d['belgeler']:
        m = oku(f"{klasor}/metin/{b['i']}.json") if b.get('x') and MBS.match(b['i']) else []
        v, t = belirle(b, d['konular'][b['k']], m, onlem, tpsa['meta']['damping']['listeTarihi'], gozetim, kontenjan, bugun, set(d.get('sta') or ()))
        b.pop('kl', None)
        if b['i'] in elle:   # kaynağı ve geçiş hükmü sayfada gösterilir
            b['kl'], d2 = 1, elle[b['i']].get('d', 'kalkti')
            if v != 'cikti' or d2 != 'belirsiz':   # kaldıran hüküm listeden çıkmanın önüne geçer; hükmü bulunamayan belgede “listeden çıktı” kalır
                v, t = d2, None
        if v == 'mbs' and b.get('ed'):   # son tam kontrolden sonra yayımlanıp ayrıca eklenen belge
            v = 'mbsek'
        b['v'] = kod.index(v)
        b.pop('vt', None)
        if t:
            b['vt'] = t
    k = '.'.join(reversed(d['kontrol'].split('-')))
    # Türk Gümrük Tarife Cetveli her yıl bütünüyle yeniden yayımlanır; yürürlükte olan en yenisidir.
    cetvel = sorted((b for b in d['belgeler'] if b['t'] == 'karar' and CETVEL.match(_f(b['a'])) and not b.get('z') and kod[b['v']] != 'ileri'), key=lambda b: b.get('g') or '')
    for b in cetvel[:-1]:
        b['v'] = kod.index('yenilendi')
    d['yururluk'] = [{'kod': c, 'grup': g, 'ad': a, 'dayanak': n.replace('{k}', k)} for c, (g, a, n) in DURUM.items()]
    with open(klasor + '/dizin.json', 'w') as f:
        json.dump(d, f, ensure_ascii=False, separators=(',', ':'))
    return d


if __name__ == '__main__':
    import collections
    d = calistir()
    print(collections.Counter(d['yururluk'][b['v']]['kod'] for b in d['belgeler']))
