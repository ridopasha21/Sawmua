#!/usr/bin/env python3
"""Akademi'nin dayandığı ama Mevzuat kitaplığında bulunmayan kanun metinlerini resmî siteden yeniler.

  python3 scripts/akademi-metin.py            indirir; metin değiştiyse yazar (çıkış 0: yazıldı, 3: değişiklik yok, 2: siteye ulaşılamadı)
  python3 scripts/akademi-metin.py --dosya X  indirilmiş HTML'den kurar

Metin değiştirilmez; yalnız sayfa düzeni ve bir önceki maddenin sonuna yapışan madde başlığı ayrılır.
Ardından `node scripts/akademi-denetle.mjs --askiya` çalıştırılır: maddesi değişen soru ve kart yeniden doğrulanana kadar çekilir.
"""
import datetime
import json
import os
import re
import subprocess
import sys
import tempfile
from html import unescape

from karar_metni import maddeler as karar_maddeleri
from mevzuat_metni import maddeler, paragraflar

KOK = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
UA = 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36'
# kimlik: (ad, en az madde sayısı); kimlik mevzuat.gov.tr'deki tür.tertip.no sırasıdır.
# 9.5.11799 (Kamu İç Kontrol Standartları) bu listede yok: madde değil 18 standarttan oluşur; 25.12.2026'da resmî metin standart numarasına göre elle bölündü.
# bkk-2006-10895 (Gümrük Birliği Kararı), bkk-2017-9962, cbg-2019-6 ve cbg-2021-15 de bu listede yok: metinler Resmî Gazete’den alındı, sonraki değişiklikler elle işlendi (25.12.2026). Yeni değişiklik çıkarsa elle yenilenir; genelgelerde madde sayısı paragraf sırasıdır.
# bkk-1999-13812, bkk-1995-7623, ihr-1996-31, ihr-2006-7 (ekleriyle) Bakanlığın ticaret.gov.tr’deki birleşik metinlerinden, 1.3.5434 (yalnız geçici 205) mevzuat.gov.tr’den 25.12.2026’da alındı; bunlar da elle yenilenir. 96/31 ve 2006/7 listeleri sık değişir.
# gen-5973-* (5973 sayılı Karar’ın destek genelgeleri) Bakanlığın ticaret.gov.tr’deki güncel metinlerinden 25.12.2026’da alındı; değişiklik çıkarsa elle yenilenir.
# 3.5.836061 (Aday Memur Genel Yönetmeliği) mevzuat.gov.tr’deki PDF metninden 25.12.2026’da alındı; değişirse elle yenilenir.
# soz-hs-1983 (RG 1/12/1988, 20006), bkk-1983-egitimplani (RG 19/10/1983, 18196) ve cbk-2024-8971 (taranmış ekten seçilmiş görüşler) 25.12.2026’da resmî metinden okundu; elle yenilenir.
# soz-tbt-1995 (RG 25/2/1995, 22213 mükerrer, seçilmiş hükümler) ve cbk-2024-9376 (2025 cetvelinin açıklamaları ile genel yorum kuralları) 25.12.2026’da resmî metinden okundu; elle yenilenir.
# inkilap-kanunlari (mevzuat.gov.tr'deki on yedi kanunun ve Anayasa m.134 ile 174'ün seçilmiş hükümleri) ve kilavuz-sp-2021 (Stratejik Planlama Kılavuzu 3.1, sp.gov.tr) 25.12.2026'da alındı; elle yenilenir.
# etik-2021-81 (Kamu Görevlileri Etik Kurulu ilke kararı; cdn.bartin.edu.tr'deki imzalı metin) ve tuik-dis-ticaret (www.tuik.gov.tr'deki 2025 mikro veri yayınının metaveri bölümü) 25.12.2026'da alındı; elle yenilenir. TÜİK yayını çoğaltmayı yasaklar: metni kopyalanmaz, bilgiler kendi cümlelerimizle özetlenir.
# bkk-2007-12362 (esnaf-tacir ayrımı) ve kk-2019-3 (esnaf meslek kolları; taranmış metinden okundu, ekten yalnız sektör adları) Resmî Gazete’den 25.12.2026’da alındı; elle yenilenir.
# bkk-2010-339, bkk-2009-15581 ve cbk-2022-6053 (TAMP; taranmış ekten seçilmiş bölümler) Resmî Gazete’den 25.12.2026’da alındı; o güne kadarki sayılarda değişiklik bulunmadı. Elle yenilenir.
# gen-10962-organizator ve sbg-2020-4 (ticaret.gov.tr; 2020/4’ün işleticiye faiz desteği maddeleri 16-18, dayanağı 10819 sayılı Karar’la kalktığı için alınmadı) ile 19.5.4 (yalnız AFAD bölümü, m.30-54; mevzuat.gov.tr PDF) 25.12.2026’da alındı; değişirse elle yenilenir.
# 20.5.9903 (yatırım teşvik kararı) bu listede yok: resmî sitede yalnız taranmış PDF var. Metni 24.12.2026'da o PDF'ten okundu,
# oranlar sayfa görüntüsüyle tek tek karşılaştırıldı; Karar değişirse elle yenilenir.
# 20.5.6038 (Teknik Düzenlemeler Rejimi Kararı) da böyledir (25.12.2026). soz-okk-1-95-ek7, data/mevzuat/metin/soz-okk-1-95.json'daki
# Ek 7'dir; madde numaraları ana Kararla çakıştığı için ayrı dosyada durur.
BELGELER = {
    '1.5.657': ('Devlet Memurları Kanunu', 200),
    '1.5.2709': ('Türkiye Cumhuriyeti Anayasası', 160),
    '1.5.3071': ('Dilekçe Hakkının Kullanılmasına Dair Kanun', 9),
    '1.5.4483': ('Memurlar ve Diğer Kamu Görevlilerinin Yargılanması Hakkında Kanun', 17),
    '1.5.4982': ('Bilgi Edinme Hakkı Kanunu', 31),
    '1.5.5018': ('Kamu Malî Yönetimi ve Kontrol Kanunu', 70),
    '1.5.3628': ('Mal Bildiriminde Bulunulması, Rüşvet ve Yolsuzluklarla Mücadele Kanunu', 18),
    '1.5.5176': ('Kamu Görevlileri Etik Kurulu Kurulması Hakkında Kanun', 7),
    '1.5.6698': ('Kişisel Verilerin Korunması Kanunu', 28),
    '1.3.6245': ('Harcırah Kanunu', 55),
    '1.5.6331': ('İş Sağlığı ve Güvenliği Kanunu', 30),
    '7.5.8044': ('Kamu Görevlileri Etik Davranış İlkeleri Yönetmeliği', 38),
    '21.5.2646': ('Resmî Yazışmalarda Uygulanacak Usul ve Esaslar Hakkında Yönetmelik', 34),
    '21.5.5690': ('Cumhurbaşkanlığı İletişim Merkezi Yönetmeliği', 13),
    '21.5.9014': ('Taşınır Mal Yönetmeliği', 41),
    '21.5.9600': ('Ön Ödeme Usul ve Esasları Hakkında Yönetmelik', 21),
    '1.5.4734': ('Kamu İhale Kanunu', 60),
    '1.5.4735': ('Kamu İhale Sözleşmeleri Kanunu', 35),
    '7.5.34593': ('Ticaret Bakanlığı Personeli Görevde Yükselme ve Unvan Değişikliği Yönetmeliği', 25),
    '7.5.9814': ('Muhasebe Yetkilisi Mutemetleri Hakkında Yönetmelik', 20),
    '7.5.8201': ('Adli Kolluk Yönetmeliği', 14),
    '19.5.1': ('1 sayılı Cumhurbaşkanlığı Kararnamesi, Onaltıncı Bölüm', 25),
    '21.5.3935': ('Devlet Memurları Disiplin Yönetmeliği', 43),
    '3.5.20112226': ('Memurların Hastalık Raporları ile Hastalık ve Refakat İzni Yönetmeliği', 14),
    '7.5.12555': ('Sonradan Kontrol ve Riskli İşlemlerin Kontrolü Yönetmeliği', 20),
    '7.5.10365': ('İhracat Yönetmeliği', 20),
    '7.5.19075': ('Kaçakçılık Mahkûmiyeti Kesinleşenlerin İlanı Yönetmeliği', 9),
    '7.5.8203': ('Adlî ve Önleme Aramaları Yönetmeliği', 28),
    '7.5.8197': ('Yakalama, Gözaltına Alma ve İfade Alma Yönetmeliği', 28),
    '1.5.7315': ('Güvenlik Soruşturması ve Arşiv Araştırması Kanunu', 13),
    '7.5.33899': ('Devlet Arşiv Hizmetleri Hakkında Yönetmelik', 30),
    '1.5.5429': ('Türkiye İstatistik Kanunu', 40),
    '1.5.4572': ('Tarım Satış Kooperatif ve Birlikleri Hakkında Kanun', 5),
    '1.5.5174': ('Türkiye Odalar ve Borsalar Birliği ile Odalar ve Borsalar Kanunu', 15),
    '1.5.3996': ('Bazı Yatırım ve Hizmetlerin Yap-İşlet-Devret Modeli Çerçevesinde Yaptırılması Hakkında Kanun', 5),
    '1.5.6585': ('Perakende Ticaretin Düzenlenmesi Hakkında Kanun', 15),
    '1.5.6502': ('Tüketicinin Korunması Hakkında Kanun', 70),
    '1.5.1163': ('Kooperatifler Kanunu', 70),
    '1.5.5362': ('Esnaf ve Sanatkârlar Meslek Kuruluşları Kanunu', 50),
    '19.5.3': ('Üst Kademe Kamu Yöneticileri ile Kamu Kurum ve Kuruluşlarında Atama Usûllerine Dair Cumhurbaşkanlığı Kararnamesi', 8),
    '19.5.2': ('Genel Kadro ve Usûlü Hakkında Cumhurbaşkanlığı Kararnamesi', 10),
    '7.5.9815': ('Merkezî Yönetim Harcama Belgeleri Yönetmeliği', 50),
    '21.5.200611058': ('Kamu Zararlarının Tahsiline İlişkin Usul ve Esaslar Hakkında Yönetmelik', 20),
    '21.5.836525': ('Devlet Memurlarının Yer Değiştirme Suretiyle Atanmalarına İlişkin Yönetmelik', 20),
    '3.5.85743': ('Devlet Memurlarının Şikâyet ve Müracaatları Hakkında Yönetmelik', 8),
    '21.5.10108': ('Devlet Memurlarının Yarım Zamanlı Çalışma Hakkının Kullanımına İlişkin Yönetmelik', 8),
    '3.5.77756': ('Yetiştirilmek Amacıyla Yurt Dışına Gönderilecek Devlet Memurları Hakkında Yönetmelik', 15),
    '21.5.20023975': ('Kamu Görevlerine İlk Defa Atanacaklar İçin Yapılacak Sınavlar Hakkında Genel Yönetmelik', 15),
    '21.5.715754': ('Sözleşmeli Personel Çalıştırılmasına İlişkin Esaslar', 10),
    '1.5.5957': ('Sebze ve Meyveler ile Yeterli Arz ve Talep Derinliği Bulunan Diğer Malların Ticaretinin Düzenlenmesi Hakkında Kanun', 10),
    '1.5.5300': ('Tarım Ürünleri Lisanslı Depoculuk Kanunu', 20),
    '7.5.20237': ('Mesafeli Sözleşmeler Yönetmeliği', 15),
    '7.5.20444': ('İş Yeri Dışında Kurulan Sözleşmeler Yönetmeliği', 15),
    '7.5.19819': ('Fiyat Etiketi Yönetmeliği', 8),
    '7.5.19782': ('Garanti Belgesi Yönetmeliği', 10),
    '7.5.19783': ('Satış Sonrası Hizmetler Yönetmeliği', 10),
    '7.5.39730': ('Tüketici Hakem Heyetleri Yönetmeliği', 20),
    '9.5.19624': ('Tasfiye Genel Tebliği (Elektronik İhale Seri No: 1)', 8),
    '7.5.12917': ('Mal Alımı İhaleleri Uygulama Yönetmeliği', 60),
    '7.5.12918': ('Hizmet Alımı İhaleleri Uygulama Yönetmeliği', 60),
    '21.5.4022': ('Uygunluk Değerlendirme Kuruluşları ve Onaylanmış Kuruluşlar Yönetmeliği', 10),
    '7.5.42348': ('Uzaktan İletişim Araçları Yoluyla Piyasaya Arz Edilen Ürünlerin Piyasa Gözetimi ve Denetimi Yönetmeliği', 8),
    '7.5.29033': ('Elektronik Tebligat Yönetmeliği', 10),
    '21.5.848422': ('Resmi Mühür Yönetmeliği', 4),
    '21.5.359': ('Yurtdışında Daimî Görevlere Atanacak Personel Hakkında Yönetmelik', 4),
    '7.5.42320': ('Kamu İç Kontrol Yönetmeliği', 4),
    '7.5.31047': ('Esnaf ve Sanatkârlar Sicili Yönetmeliği', 4),
    '7.5.11965': ('Esnaf ve Sanatkârlarca Üretilen Mal ve Hizmetlerin Fiyat Tarifeleri Hakkında Yönetmelik', 4),
    '7.5.9429': ('Esnaf ve Sanatkâr ile Tacir ve Sanayiciyi Belirleme Koordinasyon Kurulu Yönetmeliği', 4),
    '7.5.12349': ('Ahilik Haftası Kutlamaları Yönetmeliği', 4),
    '7.5.14521': ('Esnaf ve Sanatkârlar Meslek Kuruluşlarınca Yapılacak Mesleki Eğitim Uygulamalarının Düzenlenmesine Dair Yönetmelik', 4),
    '7.5.39276': ('Kooperatif Bilgi Sistemi Yönetmeliği', 4),
    '7.5.39277': ('Kooperatif ve Üst Kuruluşlarının Genel Kurul Toplantıları Yönetmeliği', 4),
    '7.5.39278': ('Kooperatifçilik Eğitimi Yönetmeliği', 4),
    '7.5.39279': ('Kooperatiflerde Elektronik Ortamda Yapılacak Genel Kurullara İlişkin Yönetmelik', 4),
    '7.5.39331': ('Kooperatif ve Üst Kuruluşlarının Denetimine Dair Yönetmelik', 4),
    '7.5.18659': ('Kooperatifçilik Proje Destek Yönetmeliği', 4),
    '7.5.4883': ('Sığınak Yönetmeliği', 4),
    '21.5.10810': ('Afet ve Acil Durum Yönetim Merkezleri Yönetmeliği', 4),
    '21.5.3033': ('Kimyasal, Biyolojik, Radyolojik, Nükleer Tehdit ve Tehlikelere Dair Görev Yönetmeliği', 4),
    '1.5.2941': ('Seferberlik ve Savaş Hali Kanunu', 4),
    '7.5.38547': ('Stratejik Planlar, Performans Programları ve Faaliyet Raporları Hakkında Yönetmelik', 4),
    '21.5.5529': ('Gizlilik Dereceli Belgelerde Uygulanacak Usul ve Esaslar Hakkında Yönetmelik', 4),
    '1.5.6085': ('Sayıştay Kanunu', 4),
    '1.5.4857': ('İş Kanunu', 4),
    '7.5.24050': ('Uygunluk Değerlendirme Kuruluşlarının Akreditasyonu Hakkında Yönetmelik', 4),
    '1.5.6356': ('Sendikalar ve Toplu İş Sözleşmesi Kanunu', 4),
    '1.5.5187': ('Basın Kanunu', 4),
    '7.5.4699': ('Trafik İşaretleri Hakkında Yönetmelik', 4),
    '21.5.8510': ('Seferberlik ve Savaş Hâli Yönetmeliği', 4),
    '7.5.12701': ('Büyük Ölçekli Bilgi İşlem Birimlerinde Sözleşmeli Bilişim Personeli İstihdamına İlişkin Esas ve Usuller', 4),
    '7.5.11285': ('Döner Sermayeli İşletmeler Bütçe ve Muhasebe Yönetmeliği', 500),
    '21.5.1025': ('Kurumlar Arası Geçici Görevlendirme Yönetmeliği', 4),
    '7.5.42319': ('Kamu Ön Malî Kontrol Yönetmeliği', 4),
    '4.5.659': ('659 sayılı Kanun Hükmünde Kararname', 4),
    '3.5.20123327': ('Vekalet Ücretlerinin Dağıtımına Dair Usul ve Esaslar Hakkında Yönetmelik', 4),
    '7.5.9443': ('Esnaf ve Sanatkârlar Meslek Kuruluşları Genel Kurul Yönetmeliği', 4),
    '9.5.15071': ('Kooperatiflerde Bağdaşmayan Görevlere İlişkin Tebliğ', 3),
    '9.5.24043': ('Kooperatiflerde Birleştirilmiş Olağan Genel Kurul Tebliği', 3),
    '9.5.18480': ('Bağımsız Denetime Tabi Tarım Satış Kooperatifleri Tebliği', 3),
    '9.5.42321': ('Harcama Yetkilileri Hakkında Genel Tebliğ', 4),
    '9.5.40454': ('Muhasebat Genel Müdürlüğü Genel Tebliği (Sıra No: 83)', 2),
    '9.5.32697': ('Esnaf ve Sanatkârların Kayıt Olacakları Odaların Tespiti Hakkında Tebliğ', 2),
    '1.4.237': ('Taşıt Kanunu', 4),
    '1.3.7126': ('Sivil Savunma Kanunu', 4),
    '9.5.40455': ('Muhasebat Genel Müdürlüğü Genel Tebliği (Sıra No: 84)', 4),
    '9.5.23356': ('Sayaç İşlemleri Tebliği (Seri No: 1)', 4),
    '7.5.36232': ('Ticaret Denetmenliği Yönetmeliği', 4),
    '7.5.34780': ('Ticaret Uzmanlığı Yönetmeliği', 4),
    '7.5.45001': ('Tüketici Hakem Heyeti Raportörlüğü Yönetmeliği', 4),
    '7.5.40075': ('Resmî İstatistik Programı Yönetmeliği', 4),
    '21.5.10809': ('Afet ve Acil Durum Müdahale Hizmetleri Yönetmeliği', 4),
    '7.5.8182': ('Karayolları Trafik Yönetmeliği', 4),
    '1.5.6098': ('Türk Borçlar Kanunu', 4),
    '1.5.6100': ('Hukuk Muhakemeleri Kanunu', 4),
    '1.3.2004': ('İcra ve İflas Kanunu', 4),
    '2.5.63150': ('Sivil Savunma ile İlgili Şahsi Mükellefiyet, Tahliye ve Seyrekleştirme, Planlama ve Diğer Hizmetler Tüzüğü', 4),
    '21.5.4021': ('“CE” İşareti Yönetmeliği', 10),
    '7.5.12064': ('Kontrollü Teslimat Uygulaması Esas ve Usulleri Hakkında Yönetmelik', 14),
    '1.5.5902': ('Afet ve Acil Durum Yönetimi Başkanlığı ile İlgili Bazı Düzenlemeler Hakkında Kanun (5902)', 3),
    '9.5.24588': ('Esnaf Odaları ile Ticaret Odaları Arasında Üye Kaydı Anlaşmazlıkları Tebliği', 11),
    '9.5.45020': ('Muhasebat Genel Müdürlüğü Genel Tebliği (Sıra No: 99) (Parasal Sınırlar)', 15),
    '21.5.4269': ('Ürünlerin Piyasa Gözetimi ve Denetimi Çerçeve Yönetmeliği', 15),
    '20.5.4874': ('Sınır Ticaretinin Düzenlenmesine İlişkin Karar', 18),
    '20.5.5973': ('İhracat Destekleri Hakkında Karar', 40),
    '20.5.10962': ('Hizmet İhracatının Tanımlanması, Sınıflandırılması ve Hizmet Sektörlerinin Desteklenmesi Hakkında Karar', 50),
    '20.5.5986': ('E-İhracat Destekleri Hakkında Karar', 24),
    '20.5.2635': ('İhtisas Serbest Bölgelerinde Sağlanacak Destekler Hakkında Karar', 12),
}
# Cumhurbaşkanı kararlarının metni sitede yalnız PDF’tedir (pdftotext gerekir).
PDF = {'20.5.4874'}
# Değişiklikleri işlenmiş, dipnotlu ve geçici maddeli destek kararları ayrı ayrıştırıcıyla okunur.
KARAR = {'20.5.5973', '20.5.10962', '20.5.5986', '20.5.2635'}
# Yalnız sınav ilanında anılan bölümü alınan uzun metinler: ilk ve son madde.
ARALIK = {'19.5.1': (441, 469)}
# Sınav konusu ek maddelerinde olan kanunlar: ek maddeler de alınır (ör. Kooperatifler Kanunu’nun ceza hükümleri).
EKLI = {'1.5.1163'}
# Asıl kuralı ekindeki cetvelde olan yönetmelik: cetvel “Ek 1” adıyla madde gibi eklenir (LibreOffice gerekir).
CETVEL = {'7.5.46306': ('Disiplin Amirleri Cetveli', 'https://www.mevzuat.gov.tr/MevzuatMetin/yonetmelik/7.5.46306-EK.doc')}
BASLIK = re.compile(r'^[^.;]{3,140}:$')
AYRIM = re.compile(r'^(?:[A-ZÇĞİÖŞÜ]+ )?(?:KISIM|BÖLÜM|KİTAP)\b')
# Anayasa'daki gibi numaralı üst başlık: “3. Üyelikle bağdaşmayan işler”
UST = re.compile(r'^(?:[IVX]+|[A-ZÇĞİÖŞÜ]|\d+)\. .{3,140}[^.;:,]$')


def kur(html, aralik=None, ekli=False):
    """[{n, b, t}] döndürür; yalnız asıl maddeler (geçici maddeler alınmaz, ek maddeler `ekli` ise alınır)."""
    # Resmî metinde bitişik yazılmış madde adı: “Madde12 —”
    ham = maddeler(paragraflar(re.sub(r'>(Madde)(\d+\s+—)', r'>\1 \2', html)))
    if aralik:
        no = lambda x: int(re.match(r'\d+', x['n'] or '0')[0]) if re.match(r'\d', x['n'] or '') else 0  # noqa: E731
        bas = next((i for i, x in enumerate(ham) if no(x) == aralik[0]), len(ham))
        ham = [x for x in ham[bas:] if aralik[0] <= no(x) <= aralik[1]]
    cikti, baslik, ek_basladi = [], '', False
    for x in ham:
        if cikti and re.match(r'(?:Ek|Geçici) ', x['n'] or ''):
            if not ekli:
                break
            ek_basladi = True
        elif ek_basladi:
            break
        satir = [s for s in x['t'].split('\n') if s.strip()]
        yeni = ''
        while len(satir) > 1 and UST.match(re.sub(r'\s*\[\d+\]', '', satir[-1]).strip()):
            yeni = yeni or re.sub(r'\s*\[\d+\]', '', satir[-1]).strip()
            satir.pop()
        if len(satir) > 1 and BASLIK.match(re.sub(r'\[\d+\]', '', satir[-1]).strip()):
            yeni = satir.pop()
        # Maddeden sonra gelen kısım ve bölüm adları metne ait değildir.
        for i, s in enumerate(satir):
            if i and AYRIM.match(s):
                satir = satir[:i]
                break
        if re.fullmatch(r'(?:Ek )?\d+(?:/[A-ZÇĞİÖŞÜ])?', x['n'] or ''):
            cikti.append({'n': x['n'], 'b': re.sub(r'\[\d+\]', '', x.get('b') or baslik).strip(' :'), 't': '\n'.join(satir)})
        baslik = yeni
    for x in cikti:
        x['b'] = '' if x['b'] == '(…)' else x['b']
    return cikti


def kur_pdf(metin):
    """PDF’ten çıkan metni aynı biçime getirir; ekler ve sayfa numaraları alınmaz."""
    cikti, tampon, baslik = [], [], ''
    for s in re.sub(r'\f', '\n', metin).split('\n'):
        s = re.sub(r'\s+', ' ', s).strip()
        if re.fullmatch(r'Sayfa \d+ / \d+', s):
            continue
        if re.match(r'EK ?[:-] ?\d', s, re.I):
            break
        m = re.match(r'MADDE (\d+)\s?- ?(.*)', s)
        if not m:
            # Boş satırdan sonra gelen, madde metnine benzemeyen satırlar sonraki maddenin başlığıdır.
            tampon.append(s)
            continue
        son = len(tampon)
        while son and tampon[son - 1]:
            son -= 1
        while son < len(tampon) and re.match(r'\d+ ', tampon[son]):  # tablo satırı başlık değildir
            son += 1
        baslik = ' '.join(tampon[son:])
        if cikti:
            cikti[-1]['ham'] += tampon[:son]
        cikti.append({'n': m[1], 'b': baslik, 'ham': [m[2]]})
        tampon = []
    if cikti:
        cikti[-1]['ham'] += tampon
    for x in cikti:
        satir = []
        for s in x.pop('ham'):
            if AYRIM.match(s):
                break
            if not s:
                continue
            if satir and not re.match(r'\(\d+\)|[a-zçğıöşü]\) ', s):
                satir[-1] += ' ' + s
            else:
                satir.append(s)
        x['t'] = '\n'.join(satir)
    return cikti


def indir_pdf(kimlik):
    url = f'https://www.mevzuat.gov.tr/MevzuatMetin/{kimlik}.pdf'
    r = subprocess.run(['curl', '-sS', '-f', '--retry', '2', '--retry-all-errors', '-m', '120', '-A', UA, url], capture_output=True)
    if r.returncode or not r.stdout.startswith(b'%PDF'):
        return ''
    r = subprocess.run(['pdftotext', '-layout', '-', '-'], input=r.stdout, capture_output=True)
    return r.stdout.decode('utf-8', 'replace') if r.returncode == 0 else ''


def indir(kimlik):
    tur, tertip, no = kimlik.split('.')
    url = f'https://www.mevzuat.gov.tr/anasayfa/MevzuatFihristDetayIframe?MevzuatTur={tur}&MevzuatNo={no}&MevzuatTertip={tertip}'
    r = subprocess.run(['curl', '-sS', '-f', '--retry', '2', '--retry-all-errors', '-m', '120', '-A', UA, url], capture_output=True)
    return r.stdout.decode('utf-8', 'replace') if r.returncode == 0 else ''


def cetvel(url):
    """Word ekindeki tabloyu “hücre | hücre” satırlarına çevirir; sıra numarası sütunu alınmaz. Okunamazsa boş döner."""
    with tempfile.TemporaryDirectory() as d:
        r = subprocess.run(['curl', '-sS', '-f', '--retry', '2', '-m', '120', '-A', UA, '-o', f'{d}/ek.doc', url], capture_output=True)
        if r.returncode:
            return ''
        try:
            subprocess.run(['soffice', '--headless', '--convert-to', 'html:HTML:EmbedImages', '--outdir', d, f'{d}/ek.doc'], capture_output=True, timeout=120)
            ham = open(f'{d}/ek.html', encoding='utf-8', errors='replace').read()
        except (OSError, subprocess.TimeoutExpired):
            return ''
    # Kelime ortasında biten biçim etiketi boşluk bırakmaz; satır ve paragraf sonu bırakır.
    duz = lambda x: re.sub(r'\s+', ' ', unescape(re.sub(r'<[^>]+>', '', re.sub(r'<br[^>]*>|</p>', ' ', x)))).strip()  # noqa: E731
    satir = []
    for tr in re.findall(r'<tr.*?</tr>', ham, re.S | re.I):
        h = [duz(x) for x in re.findall(r'<t[dh].*?</t[dh]>', tr, re.S | re.I)]
        h = [x for x in h if x and not re.fullmatch(r'\d+|[A-ZÇĞİÖŞÜ]|SIRA NO', x)]
        if h:
            satir.append(' | '.join(h))
    return '\n'.join(satir)


def main():
    dosya = sys.argv[sys.argv.index('--dosya') + 1] if '--dosya' in sys.argv else ''
    bugun = datetime.datetime.now(datetime.timezone(datetime.timedelta(hours=3))).date().isoformat()
    yazildi = False
    for kimlik, (ad, en_az) in BELGELER.items():
        if kimlik in KARAR:
            yeni = [] if dosya else karar_maddeleri(indir_pdf(kimlik))
        elif kimlik in PDF:
            yeni = [] if dosya else kur_pdf(indir_pdf(kimlik))
        else:
            html = open(dosya, encoding='utf-8').read() if dosya else indir(kimlik)
            yeni = kur(html, ARALIK.get(kimlik), kimlik in EKLI) if html else []
        if len(yeni) < en_az:
            print(f'{ad}: metin alınamadı ({len(yeni)} madde). Eski metin duruyor.')
            return 2
        yol = os.path.join(KOK, 'data/akademi/metin', kimlik + '.json')
        eski = json.load(open(yol, encoding='utf-8')) if os.path.exists(yol) else {}
        if kimlik in CETVEL:
            ad_ek, url = CETVEL[kimlik]
            ek = cetvel(url)
            yeni += [{'n': 'Ek 1', 'b': ad_ek, 't': ek}] if ek else [x for x in eski.get('maddeler', []) if x['n'] == 'Ek 1']
        degisti = eski.get('maddeler') != yeni
        satirlar = ',\n'.join(json.dumps(x, ensure_ascii=False, separators=(',', ':')) for x in yeni)
        with open(yol, 'w', encoding='utf-8') as f:
            f.write(f'{{"belge":"{kimlik}","ad":"{ad}","kontrol":"{bugun}","maddeler":[\n{satirlar}\n]}}\n')
        print(f'{ad}: {len(yeni)} madde, ' + ('metin değişti.' if degisti else 'değişiklik yok.'))
        yazildi = yazildi or degisti
    return 0 if yazildi else 3


if __name__ == '__main__':
    sys.exit(main())
