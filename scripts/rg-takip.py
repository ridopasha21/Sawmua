#!/usr/bin/env python3
"""Resmî Gazete günlük fihristinden sawmua'yı ilgilendiren başlıkları bulur.

Kullanım: python3 scripts/rg-takip.py [--gun 2026-12-19] [--geri 1] [--json]
- Asıl sayı ve mükerrerler (M1–M9) okunur: https://www.resmigazete.gov.tr/eskiler/YYYY/MM/YYYYMMDD[Mn].htm
- Sunucudan yalnız tarayıcı User-Agent'ıyla açılır (CLAUDE.md, ağ notu).
- Eşleşme yalnız başlıkta aranır; sonuç bir ipucudur, kararın kendisi okunmadan veri değiştirilmez.
- Fihriste ulaşılamazsa “İlgili başlık yok” denmez: hata akışına “ULAŞILAMADI” yazılır ve çıkış kodu 2 olur.
  Fihrist henüz yayımlanmamışsa (404) hata akışında ayrıca belirtilir.
Çıktı: her ilgili başlık için tarih, sayı (asıl/mükerrer), konu, başlık, bağlantı ve etkilenen depo dosyaları.
"""
import argparse, datetime as dt, html, json, re, sys, urllib.error, urllib.request

UA = 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36'
TABAN = 'https://www.resmigazete.gov.tr/eskiler/'

# konu: (başlıkta aranan ifadeler, etkilenen dosyalar ve betikler)
KONULAR = {
    'Tarife cetveli': (['Gümrük Tarife Cetveli', 'İstatistik Pozisyonlarına Bölünmüş'], 'data/tgtc, data/tarife/agac, scripts/import-tgtc.py, import-tarife-agac.py'),
    'İthalat rejimi ve GV': (['İthalat Rejimi Kararı', 'İthalat Rejimi Kararına'], 'data/gumruk-YYYY.js, data/gumruk/ulkeler.json, scripts/import-gv-igv.py, import-gv-ulkeler.py'),
    'İlave gümrük vergisi': (['İlave Gümrük Vergisi'], 'data/gumruk/igv-ulkeler.json, scripts/import-igv-ulkeler.py'),
    'ÖTV': (['Özel Tüketim Vergisi'], 'data/rates.js, data/ucuncu-liste.js, modules/special.js'),
    'KDV': (['Katma Değer Vergisi'], 'data/rates.js'),
    'Gümrük mevzuatı': (['Gümrük Kanunu', 'Gümrük Yönetmeliği', 'Gümrük Genel Tebliği', 'Yolcu Beraberi'], 'data/mevzuat.js, scripts/import-mevzuat.py'),
    'Hızlı kargo ve posta': (['Hızlı Kargo', 'Bazı Maddelerinin Uygulanması Hakkında Karar'], 'data/kargo/, modules/kargo.js, data/yolcu/, scripts/mevzuat-metin.py --ek'),
    'İhtisas gümrüğü': (['İhtisas Gümrük', 'Gümrük İdarelerinin Belirlenmesi'], 'data/gumruk/ihtisas.json, scripts/import-ihtisas.py'),
    'Ürün güvenliği ve denetimi': (['Ürün Güvenliği ve Denetimi', 'İthalat Denetimi Tebliği', 'Ticari Kalite Denetimi'], 'data/gumruk/urun-guvenligi.json, scripts/import-urun-guvenligi.py'),
    'Gözetim': (['Gözetim Uygulanmasına', 'Gözetim Uygulamasına', 'İthalatta Gözetim'], 'data/gumruk/gozetim.json, scripts/import-gozetim.py'),
    'Damping ve korunma': (['Haksız Rekabet', 'Damping', 'Korunma Önlem', 'Telafi Edici'], 'data/gumruk/tpsa.json, scripts/import-tpsa.py'),
    'Tarife kontenjanı': (['Tarife Kontenjan', 'İthalatta Kota', 'Kontenjanı İdaresi'], 'data/gumruk/kontenjan*.json, data/sanayi-kontenjan.js, scripts/import-kontenjan.py'),
    'Tütün Fonu': (['Tütün Fonu'], 'modules/vergi-onlem.js (TUTUN_FONU)'),
    'İzne tabi eşya': (['İthaline İlişkin Tebliğ', 'İthalatı Hakkında Tebliğ', 'İthalatta Alınacak İzin', 'Kimyasal Silahlar', 'Çift Kullanımlı'], 'data/gumruk/ithalat-izin.json, scripts/import-ithalat-izin.py; ihracatı: data/kimyasal-silah-2017-7.js'),
    'Kullanılmış eşya': (['Kullanılmış', 'Yenileştirilmiş'], 'data/gumruk/kullanilmis.json, scripts/kullanilmis-ocr/'),
    'Yıllık harç ve ceza tutarları': (['Yeniden Değerleme', 'Harçlar Kanunu', 'Vergi Usul Kanunu Genel Tebliği'], 'data/yolcu/esya.js (telefon harcı), modules/tasit.js (CEZA_TABANI)'),
    'Gecikme zammı': (['Gecikme Zammı', 'Tahsilat Genel Tebliği', 'Tahsilat İşlemleri'], 'data/gecikme-zammi.js'),
    'KKDF ve kültür kesintisi': (['Kaynak Kullanımını Destekleme', 'Fikir ve Sanat Eserlerinin Çoğaltılmasına'], 'data/kkdf-vadeli.js, modules/kultur-kesintisi.js'),
    'TRT bandrolü': (['Bandrol'], 'modules/special.js (TRT bandrol)'),
    'Serbest ticaret ve menşe': (['Serbest Ticaret Anlaşması', 'Tercihler Sistemi', 'Menşe Kuralları', 'Tercihli Ticaret'], 'data/gumruk/ulkeler.json, modules/mense.js'),
    'Ek mali yükümlülük': (['Ek Mali Yükümlülük'], 'data/gumruk-YYYY.js (EMY)'),
    'İhracat yasağı, izni ve kaydı': (['İhracı Yasak', 'İhracı Kayda', 'Kayda Bağlı Mallar', 'İhracına İlişkin Tebliğ', 'Çiçek Soğan', 'Nesli Tehlike', 'CITES', 'Haiz Eşyanın İhracatı', 'Zararlı Kimyasal'], 'data/ihracat-kontrol.js, data/cites-2011-1.js, data/zararli-kimyasal.js'),
    # En sonda: yukarıdaki konulara girmeyen yıllık ithalat tebliğleri de kaçmasın.
    'Diğer ithalat tebliği': (['(İthalat:', 'Askıya Alma Sistemi'], 'başlığa göre: data/gumruk/ithalat-izin.json, data/gumruk/kosullu.json'),
}


class Ulasilamadi(Exception):
    pass


def al(url):
    """Sayfa metni; yayımlanmamışsa (404) None. Başka her hata Ulasilamadi: sessizce “kayıt yok” sayılmaz."""
    istek = urllib.request.Request(url, headers={'User-Agent': UA})
    try:
        with urllib.request.urlopen(istek, timeout=30) as r:
            ham = r.read()
    except urllib.error.HTTPError as e:
        if e.code == 404:
            return None
        raise Ulasilamadi(f'{url}: HTTP {e.code}') from e
    except Exception as e:
        raise Ulasilamadi(f'{url}: {getattr(e, "reason", e)}') from e
    for kod in ('utf-8', 'windows-1254'):
        try:
            return ham.decode(kod)
        except UnicodeDecodeError:
            pass
    return ham.decode('latin-1')


def basliklar(sayfa, url):
    out = []
    for m in re.finditer(r'<a[^>]+href="([^"]+)"[^>]*>(.*?)</a>', sayfa, re.S | re.I):
        metin = re.sub(r'\s+', ' ', html.unescape(re.sub(r'<[^>]+>', ' ', m.group(2)))).strip(' –-')
        if len(metin) < 15:
            continue
        out.append((metin, urllib.request.urljoin(url, m.group(1).replace(' ', '%20'))))
    return out


def gun_tara(gun):
    """(bulgular, sorunlar, asıl sayı okundu mu)"""
    bulgu, sorun, okundu = [], [], False
    for ek in [''] + ['M%d' % i for i in range(1, 10)]:
        url = TABAN + gun.strftime('%Y/%m/%Y%m%d') + ek + '.htm'
        try:
            sayfa = al(url)
        except Ulasilamadi as e:
            sorun.append(str(e))
            if not ek:
                break  # Site kapalıysa mükerrerler de okunamaz.
            continue
        if not sayfa:
            if ek:
                break
            continue
        if 'Resm' not in sayfa:
            # Site, olmayan sayı için 200 koduyla başka bir sayfa da verebilir; mükerrerde bu “yok” demektir.
            if ek:
                break
            sorun.append(f'{url}: beklenen fihrist sayfası gelmedi')
            continue
        if not ek:
            okundu = True
        for metin, link in basliklar(sayfa, url):
            for konu, (ifadeler, dosyalar) in KONULAR.items():
                if any(i.lower() in metin.lower() for i in ifadeler):
                    bulgu.append({'tarih': gun.isoformat(), 'sayi': 'asıl' if not ek else ek[1:] + '. mükerrer', 'konu': konu,
                                  'baslik': metin, 'url': link, 'dosyalar': dosyalar, 'fihrist': url})
                    break
    return bulgu, sorun, okundu


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--gun', default=dt.datetime.now(dt.timezone(dt.timedelta(hours=3))).date().isoformat())
    ap.add_argument('--geri', type=int, default=1, help='bugünden geriye kaç gün daha (varsayılan 1: dün ve bugün)')
    ap.add_argument('--json', action='store_true')
    a = ap.parse_args()
    son = dt.date.fromisoformat(a.gun)
    hepsi, sorunlar, yayimsiz = [], [], []
    for i in range(a.geri, -1, -1):
        gun = son - dt.timedelta(days=i)
        bulgu, sorun, okundu = gun_tara(gun)
        hepsi += bulgu
        sorunlar += sorun
        if not okundu and not sorun:
            yayimsiz.append(gun.isoformat())
    if a.json:
        json.dump(hepsi, sys.stdout, ensure_ascii=False, indent=1)
        print()
    else:
        for b in hepsi:
            print(f"{b['tarih']} ({b['sayi']}) [{b['konu']}] {b['baslik']}\n  {b['url']}\n  → {b['dosyalar']}")
        if not hepsi and not sorunlar:
            print('İlgili başlık yok.' if not yayimsiz else 'Okunan sayılarda ilgili başlık yok.')
    for g in yayimsiz:
        print(f'YAYIMLANMAMIŞ: {g} tarihli asıl sayı bulunamadı; sonra yeniden bak.', file=sys.stderr)
    for s in sorunlar:
        print('ULAŞILAMADI: ' + s, file=sys.stderr)
    if sorunlar:
        print('Resmî Gazete taraması eksik; “ilgili başlık yok” sonucu çıkarılamaz.', file=sys.stderr)
        return 2
    return 0


if __name__ == '__main__':
    try:
        sys.exit(main())
    except BrokenPipeError:
        pass
