#!/usr/bin/env python3
"""Akademi'nin kadro ve sınav konusu verisini Bakanlığın yayımladığı “Ek-2: Sınav Konuları” tablosundan kurar.

  python3 scripts/akademi-kadro.py <Sınav Konuları.xlsx>  →  data/akademi/kadrolar.json

Tablodaki konu adları olduğu gibi alınır. Yeni bir ilan yayımlanınca aşağıdaki ILAN künyesi ilandan elle okunup yazılır;
ilanda bulunmayan bilgi null kalır, önceki yıldan taşınmaz.
"""
import html
import json
import os
import re
import sys
import zipfile

KOK = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
P = 'https://personel.ticaret.gov.tr/'
D = P + 'data/68cd50cf13b876c2509a3d82/'
ILAN = {
    'id': '2025', 'yil': 2025, 'ad': '2025 yılı görevde yükselme sınavı', 'soru': 80, 'secenek': 5, 'sure': 120, 'ortak': 40, 'ozel': 60,
    'gecme': 60, 'sozluGecme': 70, 'kesim': '2025-09-16', 'kontrol': '2026-12-24',
    'puan': {'tam': 100, 'goturen': 0}, 'kisa': 'Görevde yükselme',
    'ozet': '80 soru, beş şık, 120 dakika. Soruların yüzde 40’ı ortak, yüzde 60’ı göreve özel konulardan. Yazılıda 60, sözlüde 70 alan başarılı sayıldı; başarı puanı ikisinin ortalamasıydı.',
    'puanNotu': 'Puan bu ilanın kuralıyla hesaplanır: doğru sayısı ÷ soru sayısı × 100. Yanlış cevap doğruyu götürmez.',
    'dogrulama': 'Sınavda 16.09.2025 tarihine kadarki mevzuat esas alındı. Akademi’deki dersler ve sorular ise mevzuatın bugünkü metnine göredir. İlan, konu listesi ve kılavuz 24.12.2026’da resmî sitelerden okundu.',
    'kaynaklar': [
        {'ad': 'Sınav ilanı duyurusu', 'url': P + 'duyurular/2025-yili-gorevde-yukselme-sinav-ilani-19-09-2025'},
        {'ad': 'İlan metni (PDF)', 'url': D + 'S%C4%B1nav%20%C4%B0lan%C4%B1.pdf'},
        {'ad': 'Ek-2 sınav konuları (Excel)', 'url': D + 'S%C4%B1nav%20Konular%C4%B1.xlsx'},
        {'ad': 'Sınav uygulama kılavuzu', 'url': 'https://asym.ankara.edu.tr/wp-content/uploads/sites/372/2025/10/TICARET-BAKANLIGI-GY-YAZILI-SINAVI-UYGULAMA-KILAVUZU_13.12.2025_-1.pdf'},
    ],
}
# Müşavirlik sınavları: başlıklar ve oranlar Gümrük Yönetmeliği m.566-568'den, biçim 2026 sınavının kılavuzundan elle yazıldı.
# Yönetmelik düzenlemeleri tek tek saymaz; başlık altındaki belgeleri biz eşledik ve bunu ekranda söylüyoruz.
YONETMELIK = {'ad': 'Gümrük Yönetmeliği m.566-571', 'url': 'https://www.mevzuat.gov.tr/mevzuat?MevzuatNo=13472&MevzuatTur=7&MevzuatTertip=5'}
KILAVUZ26 = {'ad': '2026 sınavı uygulama kılavuzu (PDF)', 'url': 'https://sinav.hacettepe.edu.tr/2026%20Gumruk%20Mu%C2%A8savir%20ve%20Mu%C2%A8savir%20Yard%C4%B1mc%C4%B1l%C4%B1g%C4%B1%20S%C4%B1nav%20Uygulama%20K%C4%B1lavuzu_30092026.pdf.pdf'}
DUYURU26 = {'ad': '2026 sınavı duyurusu', 'url': 'https://ticaret.gov.tr/duyurular/2026-yili-gumruk-musavirligi-ve-gumruk-musavir-yardimciligi-sinavi-duyurusu'}
GUMRUK = [
    ('4458 sayılı Gümrük Kanunu', '4458'), ('Gümrük Yönetmeliği', 'gy'), ('Gümrük müşavirliği mesleği (Kanun m.225-230, Yönetmelik m.561-573)', 'musavirlik'),
    ('2009/15481 sayılı Karar: muafiyetler ve geçici ithalat', 'muafiyet'), ('Gümrük İşlemlerinin Kolaylaştırılması Yönetmeliği', 'kolay'),
    ('Gümrüksüz Satış Mağazaları Yönetmeliği', 'gsm'), ('Tasfiye Yönetmeliği', 'tasfiye'), ('Gümrük Uzlaşma Yönetmeliği', 'uzlasma'),
    ('Sonradan Kontrol ve Riskli İşlemlerin Kontrolü Yönetmeliği', 'sonkontrol'), ('Konteynerlerle İlgili Gümrük Sözleşmesi Yönetmeliği', 'konteyner'),
    ('Yetkilendirilmiş Gümrük Müşavirliği Tebliği', 'ygm'), ('Onaylanmış Kişi Statüsü Tebliği', 'onaylanmis'), ('Varış Öncesi Gümrük İşlemleri Tebliği', 'varisoncesi'),
    ('Nihai Kullanım Tebliği', 'nihai'), ('Hariçte İşleme ve Geçici İhracat Tebliği', 'gecicihrac'), ('Gümrük Kontrolü Altında İşleme Tebliği', 'kontrolalti'),
    ('Posta ve Hızlı Kargo Tebliği', 'hizlikargo'),
    ('Geçici İthalat Tebliği: ATA karnesi', 'atakarnesi'),
    ('Bağlayıcı Tarife Bilgisi Tebliği', 'btb'),
    ('Tahsilat İşlemleri Tebliği', 'tahsilat'),
    ('Geçici İthal Edilen Kara Taşıtları Tebliği', 'karatasitlari'),
    ('Transit Rejimi Tebliği', 'transit'),
    ('TIR İşlemleri Tebliği', 'tir'),
]
KACAK = [
    ('5607 sayılı Kaçakçılıkla Mücadele Kanunu', '5607'), ('Elkonulan Eşya ve Alıkonulan Taşıtlar Yönetmeliği', 'elkoyma'),
    ('Kaçak eşya yakalayanlara ikramiye yönetmeliği', 'ikramiye'), ('Kaçakçılık mahkûmiyetlerinin ilanı yönetmeliği', 'ilan'),
]
DISMALI = [
    ('İthalat Rejimi Kararı ve 3577 sayılı Kanun (damping, sübvansiyon)', 'ithalat'), ('İhracat Yönetmeliği', 'ihracatyon'), ('2976 sayılı Dış Ticaretin Düzenlenmesi Hakkında Kanun', '2976'),
    ('Sınır Ticaretinin Düzenlenmesine İlişkin Karar', 'sinirtic'), ('3218 sayılı Serbest Bölgeler Kanunu', '3218'), 
    ('3065 sayılı KDV Kanunu', '3065'), ('4760 sayılı ÖTV Kanunu', '4760'), ('6183 sayılı Kanun (kamu alacağının tahsili)', '6183'),
    ('Uluslararası taşıma: TIR', 'tir'), ('ATA karnesiyle geçici ithalat', 'atakarnesi'), ('Ulusal ve ortak transit', 'transit'), ('AB mevzuatının gümrüğe ilişkin hükümleri (Gümrük Birliği)', None),
    ('474 sayılı Gümrük Giriş Tarife Cetveli Hakkında Kanun', '474'), ('Türk Gümrük Tarife Cetveli ve İzahnamesi', 'tarifeizahname'),
    ('1567 sayılı Kanun ve kambiyo mevzuatı', 'kambiyo'),
    ('Hariçte işleme rejimi', 'haricisleme'),
    ('Dahilde işleme rejimi', 'dahildeisleme'),
    ('Dış ticarette ürün denetimi: Teknik Düzenlemeler Yönetmeliği', 'teknikyon'),
    ('İthalatta ilave gümrük vergisi', 'igvkarar'),
]


def musavir():
    """İki müşavirlik sınavı: tek kadrolu ilan gibi durur, aynı ekranları kullanır."""
    k = lambda l: [{'ad': a, **({'ders': d} if d else {})} for a, d in l]  # noqa: E731
    ortak = {
        'tur': 'musavirlik', 'yil': 2026, 'soru': 100, 'secenek': 5, 'sure': 150, 'gecme': 70, 'kesim': '2026-10-05', 'kontrol': '2026-12-24', 'puan': {'tam': 100, 'goturen': 0},
        'agirlik': {'4458': 5, 'gy': 5, '5607': 2},
        'uyari': 'Konu başlıkları ve oranlar Gümrük Yönetmeliği’nden, soru sayısı ve süre 2026 sınavının uygulama kılavuzundan alındı. O sınavda 05.10.2026’ya kadarki mevzuat esas tutuldu; yeni sınavın kılavuzunda bunlar değişebilir.',
        'puanNotu': 'Puan 2026 kılavuzundaki kuralla hesaplanır: doğru sayısı ÷ soru sayısı × 100. Yanlış cevap doğruyu götürmez; 70 alan başarılı sayılır.',
        'dogrulama': 'Yönetmelik düzenlemeleri tek tek saymaz; başlıkların altındaki kanun ve yönetmelikleri biz eşledik. Derslerin denemedeki ağırlığı da resmî değildir: Gümrük Kanunu ve Yönetmeliği öne alındı. Son sınav 15.11.2026’da yapıldı.',
        'kaynaklar': [YONETMELIK, KILAVUZ26, DUYURU26],
    }
    return [
        {**ortak, 'id': 'gmy', 'ad': 'Gümrük müşavir yardımcılığı sınavı', 'kisa': 'Müşavir yardımcılığı', 'ortak': 20, 'ozel': 80, 'ortakEsit': True, 'sozluGecme': None,
         'adlar': {'ortak': 'Genel yetenek ve genel kültür', 'ozel': 'Meslek konuları'},
         'ozet': '100 soru, beş şık, 150 dakika. İlk 20 soru Türkçe, matematik, İnkılap Tarihi ve vatandaşlıktan beşer; kalan 80’i gümrük ve kaçakçılık mevzuatından. 70 alan başarılı sayılır; sözlüsü yoktur.',
         'sozlu': 'Müşavir yardımcılığı sınavının sözlüsü yoktur; yalnız yazılı yapılır. Aşağıdaki sorularla yine de konuyu anlatmayı deneyebilirsin.',
         'ortakKonular': k([('Türkçe', None), ('Matematik', None), ('T.C. İnkılap Tarihi ve Atatürkçülük', None), ('Vatandaşlık bilgisi: Anayasa', 'anayasa')]),
         'kadrolar': [{'id': 'gmy', 'ad': 'Gümrük müşavir yardımcılığı', 'konular': k(GUMRUK + KACAK)}]},
        {**ortak, 'id': 'gm', 'ad': 'Gümrük müşavirliği sınavı', 'kisa': 'Gümrük müşavirliği', 'ortak': 0, 'ozel': 100, 'sozluGecme': 70,
         'adlar': {'ortak': '', 'ozel': 'Sınav konuları'},
         'ozet': '100 soru, beş şık, 150 dakika. Gümrük ve kaçakçılık mevzuatına dış ticaret, kambiyo, vergi, uluslararası anlaşmalar ve Tarife Cetveli eklenir. Yazılıda 70 alan sözlüye girer.',
         'sozlu': 'Müşavirlikte yazılıyı kazananlar sözlüye girer: bilgi 60, ifade ve muhakeme 20, mesleğe uygunluk 10, genel yetenek ve genel kültür 10 puan. Ortalaması 70 olan başarılıdır (Gümrük Yönetmeliği m.566). Aşağıdaki sorular görevde yükselme için hazırlandı; gümrük konuları burada da işine yarar.',
         'ortakKonular': [], 'kadrolar': [{'id': 'gm', 'ad': 'Gümrük müşavirliği', 'konular': k(GUMRUK + KACAK + DISMALI)}]},
    ]


# Sayfa numarası → listede görünecek kısa kadro adı.
AD = {
    1: 'Şube Müdürü (iç ticaret)', 2: 'Şef (iç ticaret)', 3: 'Şube Müdürü ve Dış Ticaret İşlemleri Müdürü', 4: 'Şef (dış ticaret)', 5: 'Şube Müdürü (gümrük)',
    6: 'Şef (gümrük, merkez)', 7: 'Şube Müdürü ve Personel Müdürü (personel)', 8: 'Şef (personel)', 9: 'Eğitim Uzmanı', 10: 'Şube Müdürü (hukuk)', 11: 'Şef (hukuk)',
    12: 'Hukuk Hizmetleri Müdürü', 13: 'Şef (bilgi teknolojileri)', 14: 'Şube Müdürü (destek hizmetleri)', 15: 'Şef (destek hizmetleri)', 16: 'Şube Müdürü (teftiş)',
    17: 'Şef (teftiş)', 18: 'Şef (strateji)', 19: 'Gümrük Müdürü', 20: 'Gümrük Müdür Yardımcısı', 21: 'Tasfiye İşletme Müdürü', 22: 'İşletme Müdür Yardımcısı',
    23: 'Gümrük Muhafaza Kaçakçılık ve İstihbarat Müdürü', 24: 'Laboratuvar Müdürü', 25: 'Bölge Amiri', 26: 'Kısım Amiri', 27: 'Şef (bölge müdürlükleri)',
    28: 'Şef (döner sermaye)', 29: 'Şef (basın ve halkla ilişkiler)', 30: 'Memur', 31: 'Şoför', 32: 'Sivil Savunma Uzmanı',
}
ONCE = [19, 20, 23, 5, 25, 27, 26, 6]  # Gümrük teşkilatının kadroları listede önce gelir.


# Konu adı → ders kimliği. Adında kanun numarası geçen başka düzenlemeler (ikramiye yönetmeliği gibi) bağlanmasın diye ad baştan eşlenir.
DERS = [
    (r'657 sayılı devlet memurları kanunu', '657'),
    (r'4458 sayılı gümrük kanunu(?!n)', '4458'),
    (r'gümrük yönetmeliği$', 'gy'),
    (r'5607 sayılı kaçak[çc]ılıkla mücadele kanunu(?!n)', '5607'),
    (r'(?:t\.?c\.? )?anayasası', 'anayasa'),
    (r'2577 (?:sayılı )?idari yargılama usulü kanunu(?!n)', '2577'),
    (r'4982 sayılı bilgi edinme hakkı kanunu(?!n)', '4982'),
    (r'3071 sayılı dilekçe hak', '3071'),
    (r'4483 sayılı memurlar ve diğer kamu', '4483'),
    (r'5018 sayılı kamu mal[iî] yönetimi ve kontrol kanunu(?!n)', '5018'),
    (r'3628 sayılı mal bildiriminde', '3628'),
    (r'5176 sayılı kamu görevlileri etik', '5176'),
    (r'6698 sayılı kişisel veri', '6698'),
    (r'7201 sayılı tebligat kanunu(?!n)', '7201'),
    (r'6245 sayılı harcırah kanunu(?!n)', '6245'),
    (r'6331 sayılı iş sağlığı ve (?:iş )?güvenliği kanunu(?!n)', '6331'),
    (r'resm[iî] yazışmalarda uygulanacak', 'yazisma'),
    (r'(?:5690 sayılı )?cumhurbaşkanlığı iletişim merkezi', 'cimer'),
    (r'1 sayılı cumhurbaşkanlığı teşkilatı hakkında', 'cbk1'),
    (r'ticaret bakanlığı taşra teşkilatı hakkında yönetmelik', 'tasra'),
    (r'6183 sayılı amme alaca', '6183'),
    (r'5607 sayılı kaçak[çc]ılıkla mücadele kanununa göre ikramiye', 'ikramiye'),
    (r'3218 sayılı serbest bölgeler kanunu(?!n)', '3218'),
    (r'taşınır mal yönetmeliği$', 'tasinir'),
    (r'ön ödeme usul ve esasları hakkında yönetmelik', 'onodeme'),
    (r'4734 sayılı kamu ihale kanunu(?!n)', '4734'),
    (r'4735 sayılı kamu ihale sözleşmeleri kanunu(?!n)', '4735'),
    (r'474 sayılı gümrük giriş tarife cetveli', '474'),
    (r'2976 sayılı dış ticaretin düzenlenmesi', '2976'),
    (r'gümrük uzlaşma yönetmeliği$', 'uzlasma'),
    (r'ticaret bakanlığı personeli görevde yükselme', 'gyy'),
    (r'muhasebe yetkilisi mutemetleri', 'mutemet'),
    (r'adl[iî] kolluk yönetmeliği$', 'adlikolluk'),
    (r'5607 sayılı kaçak[çc]ılıkla mücadele kanununa göre el ?konulan eşya ve alıkonulan', 'elkoyma'),
    (r'sivil hava meydanları, limanlar ve sınır kapıları', 'kapilar'),
    (r'3065 sayılı katma değer vergisi kanunu(?!n)', '3065'),
    (r'4760 sayılı özel tüketim vergisi kanunu(?!n)', '4760'),
    (r'gümrüksüz satış mağazaları yönetmeliği$', 'gsm'),
    (r'tasfiye yönetmeliği$', 'tasfiye'),
    (r'(?:2021/4874 sayılı )?sınır ticaretinin düzenlenmesine ilişkin karar', 'sinirtic'),
    (r'4458 sayılı gümrük kanununun bazı maddelerinin uygulanması hakkında (?:karar|2009/15481)', 'muafiyet'),
    (r'gümrük işlemlerinin kolaylaştırılması yönetmeliği$', 'kolay'),
    (r'640 sayılı gümrük personeli', 'khk640'),
    (r'5326 sayılı kabahatler', '5326'),
    (r'devlet memurları disiplin yönetmeliği', 'disiplin'),
    (r'devlet memurlarına verilecek hastalık raporları', 'hastalik'),
    (r'kaçakçılık türleri ile ilgili mahk', 'ilan'),
    (r'sonradan kontrol ve riskli', 'sonkontrol'),
    (r'ihracat yönetmeliği$', 'ihracatyon'),
    (r'1972 konteynerlerle ilgili gümrük sözleşmesi.*yönetmelik$', 'konteyner'),
    (r'ithalat mevzuatı|3577 sayılı ithalatta haksız rekabetin|ithalat rejimi? kararı 3350', 'ithalat'),
    (r'gümrük genel tebliği ?\(varış öncesi', 'varisoncesi'),
    (r'gümrük genel tebliği ?\(nihai kullanım', 'nihai'),
    (r'gümrük genel tebliği ?\(hariçte işleme', 'gecicihrac'),
    (r'gümrük genel tebliği ?\(gümrük kontrolü altında işleme', 'kontrolalti'),
    (r'yetkilendirilmiş gümrük müşavirliği tebliği', 'ygm'),
    (r'onaylanmış kişi statüsüne ilişkin gümrük genel tebliği', 'onaylanmis'),
    (r'posta ve hızlı kargo yoluyla taşınan', 'hizlikargo'),
    (r'gümrük genel tebliği ?\(geçici ithalat\)', 'atakarnesi'),
    (r'(?:gümrük genel tebliği|g\.g\.t\.) ?\(tarife\) ?\(?seri no:? ?14', 'btb'),
    (r'gümrük genel tebliği ?\(tahsilat', 'tahsilat'),
    (r'geçici ithal edilen kara taşıtlarına', 'karatasitlari'),
    (r'gümrük genel tebliği ?\(transit rejimi\)', 'transit'),
    (r'gümrük genel tebliği ?\(t[ıi]r işlemleri\)', 'tir'),
    (r'1567 sayılı', 'kambiyo'),
    (r'5549 sayılı', '5549'),
    (r'815 sayılı t', 'kabotaj'),
    (r'hariçte işleme rejimi mevzuatı', 'haricisleme'),
    (r'(?:2006/12 )?dahilde işleme rejimi', 'dahildeisleme'),
    (r'6136 sayılı', '6136'),
    (r'2313 sayılı', '2313'),
    (r'2863 sayılı', '2863'),
    (r'dış hatlara sefer', 'gemigiris'),
    (r'türkiye limanları ve iskeleleri arasında deniz', 'denizgozetim'),
    (r'nakit kontrolleri genelgesi', 'nakit'),
    (r'ticaret bakanlığı döner sermaye', 'donersermaye'),
    (r'5607 sayılı kaçakçılıkla mücadele kanununa göre el ?konulan akaryakıt', 'akaryakit'),
    (r'7223 sayılı', '7223'),
    (r'ihracat mevzuatı|bedelsiz ihracata ilişkin tebliğ', 'ihracat'),
    (r'5237 sayılı', '5237'),
    (r'5271 sayılı', '5271'),
    (r'adli ve önleme aramaları', '8203'),
    (r'yakalama, gözaltına', '8197'),
    (r'ticaret bakanlığı yer değiştirme', '38592'),
    (r'güvenlik soruşturması ve arşiv', '7315'),
    (r'tebligat kanununun uygulanmasına', 'tebligat-yon'),
    (r'6563 sayılı', '6563'),
    (r'devlet arşiv hizmetleri', '33899'),
    (r'(?:.*)5429 sayılı', '5429'),
    (r'6585 sayılı', '6585'),
    (r'6502 sayılı', '6502'),
    (r'1163 sayılı', '1163'),
    (r'5362 sayılı', '5362'),
    (r'2 sayılı genel kadro', 'cbk2'),
    (r'3 sayılı üst kademe', 'cbk3'),
    (r'merkez[iî] yönetim harcama belgeleri', 'harcama'),
    (r'kamu zararlarının tahsiline', 'zarar'),
    (r'devlet memurlarının şik[aâ]yet ve müracaat', 'sikayet'),
    (r'devlet memurlarının yarım zamanlı', 'yarimzaman'),
    (r'devlet memurlarının yer değiştirme', 'yergenel'),
    (r'yetiştirilmek amacıyla yurt ?dışına', 'yurtdisi'),
    (r'kamu görevlerine i̇?lk defa', 'ilkatama'),
    (r'sözleşmeli personel çalıştırılmasına', 'sozlesmeli'),
    (r'5957 sayılı', '5957'),
    (r'5300 sayılı', '5300'),
    (r'mesafeli sözleşmeler', 'mesafeli'),
    (r'iş ?yeri dışında kurulan', 'isyeridisi'),
    (r'fiyat etiketi', 'etiket'),
    (r'garanti belgesi', 'garanti'),
    (r'satış sonrası hizmetler', 'satissonrasi'),
    (r'tüketici hakem heyetleri', 'hakemheyeti'),
    (r'tasfiye genel tebliği \(kaçak', 'tasfiyekacak'),
    (r'tasfiye genel tebliği \(elektronik', 'eihale'),
    (r'2016/11 sayılı sınır', 'sinirteblig'),
    (r'ihracat sayılan satış', 'ihracatsayilan'),
    (r'mal alım', 'malalimi'),
    (r'hizmet alım', 'hizmetalimi'),
    (r'ürünlerin piyasa gözetimi', 'pgd'),
    (r'ihracat,? transit ticaret', 'vrhi'),
    (r'5174', '5174'),
    (r'4572', '4572'),
    (r'3996', '3996'),
    (r'genel ürün güvenliği', 'urunguvenligi'),
    (r'uzaktan iletişim araçları yoluyla', 'uzaktanpgd'),
    (r'elektronik tebligat yön', 'etebligat'),
    (r'uygunluk değerlendirme kuruluşları ile onay', 'onaykurulus'),
    (r'serbest bölgeler uygulama', 'serbestuyg'),
    (r'gümrük laboratuvar', 'gumruklab'),
    (r'resmi mühür', 'resmimuhur'),
    (r'türkiye ihracatçılar meclisi ile ihracatçı birliklerinin kuruluş ve görevleri hakkında kanun', '5910'),
    (r'yurtdışı(nda)? daim', 'daimigorev'),
    (r'kamu iç kontrol yönetmeliği', 'ickontrolyon'),
    (r'esnaf ve sanatk[aâ]rlar sicil', 'esnafsicil'),
    (r'esnaf ve sanatk[aâ]rlarca üretilen', 'esnaftarife'),
    (r'esnaf ve sanatk[aâ]r(lar)? ile tacir ve sanayiciyi belirleme koordinasyon kurulu yön', 'esnafkurul'),
    (r'ahilik haftası', 'ahilik'),
    (r'esnaf ve sanatk[aâ]rlar meslek kuruluşlarınca yapılacak', 'esnafegitim'),
    (r'kooperatif bilgi sistemi', 'koopbis'),
    (r'kooperatifçilik eğitimi', 'koopegitim'),
    (r'kooperatiflerde elektronik', 'koopegks'),
    (r'kooperatif ve üst kuruluşlarının genel kurul', 'koopgenelkurul'),
    (r'kooperatif ve üst kuruluşlarının denetimine', 'koopdenetim'),
    (r'kooperatifçilik proje destek', 'koopproje'),
    (r'sığınak yönetmeliği', 'siginak'),
    (r'afet ve acil durum yönetim merkezleri', 'afetmerkez'),
    (r'kimyasal, biyolojik, radyolojik, nükleer tehdit', 'kbrn'),
    (r'2941 sayılı', 'seferberlik'),
    (r'kamu idarelerince hazırlanacak stratejik planlar', 'stratejikplan'),
    (r'gizlilik dereceli belgelerde', 'gizlilik'),
    (r'6085 sayılı', 'sayistay'),
    (r'4857 sayılı', 'iskanunu'),
    (r'(6356|sendikalar ve toplu)', 'tis'),
    (r'5187 sayılı', 'basin'),
    (r'2918 sayılı', 'trafik'),
    (r'trafik işaretleri hakkında', 'trafikisaret'),
    (r'uygunluk değerlendirme kuruluşlarının akreditasyonu', 'akreditasyon'),
    (r'türkiye ihracatçılar meclisi ile ihracatçı birliklerinin kuruluş ve görevleri hakkında yönetmelik', 'timyon'),
    (r'seferberlik ve savaş hali yönetmeliği', 'seferyon'),
    (r'kamu kurum ve kuruluşlarının büyük ölçekli bilgi işlem', 'bilisimpers'),
    (r'döner sermayeli işletmeler bütçe ve muhasebe', 'donermuh'),
    (r'gümrük genel tebliği \(serbest dolaşıma giriş\) ?\(seri no: 15', 'boruhatti'),
    (r'antrepolarda akaryakıt karıştırma', 'akarkar'),
    (r'g\.g\.t\.\(tarife\) seri no 11', 'tarifebilgi'),
    (r'ozon tabakasını incelten maddelerin ve florlu', 'ozonihr'),
    (r'ticaret bakanlığı zati demirbaş', 'zatitabanca'),
    (r'6102 sayılı türk ticaret kanunu', 'ttk'),
    (r'ticaret bakanlığı rehberlik ve teftiş başkanlığı yönetmeliği', 'teftisyon'),
    (r'kurumlar ?arası geçici görevlendirme', 'gecicigorev'),
    (r'kamu ön mali kontrol', 'onmali'),
    (r'659 sayılı', 'khk659'),
    (r'vekalet ücretlerinin dağıtımına', 'vekaletdag'),
    (r'2025/9903 sayılı|yatırımlarda devlet yardımları', 'tesvik9903'),
    (r'5973 sayılı ihracat destekleri hakkında karar$', 'ihrdestek'),
    (r'2014/10 sayılı teknik müşavirlik|2564 sayılı döviz|5447 sayılı türkiye|5448 sayılı hizmet|5449 sayılı yurt', 'hizmetihr'),
    (r'5986 sayılı e-ihracat destekleri', 'eihracat'),
    (r'2635 sayılı ihtisas', 'ihtisassb'),
    (r'ticaret bakanlığı disiplin amirleri', 'disiplinamir'),
    (r'esnaf ve sanatkarlar meslek kuruluşlarının genel kurul toplantıları', 'esnafgk'),
    (r'kooperatifler ve üst kuruluşlarının yönetim kurulu üyeleri ve denetçileri', 'kopbagdas'),
    (r'kooperatif ve üst kuruluşlarının olağan genel kurul toplantılarının birleştirilerek', 'kopbirlesik'),
    (r'bağımsız denetime tabi olacak tarım satış', 'birlikdenetim'),
    (r'harcama yetkilileri hakkında', 'harcamayetki'),
    (r'muhasebat genel müdürlüğü genel tebliğ.{0,12}83', 'fazlaaylik'),
    (r'dış ticarette risk esaslı', 'tareks'),
    (r'esnaf ve sanatkarların kayıt olacakları', 'odakayit'),
    (r'237 sayılı taşıt', 'tasitkanun'),
    (r'7126 sayılı sivil', 'sivilsav'),
    (r'teknik düzenlemeler rejimi', 'teknikrejim'),
    (r'dış ticarette teknik düzenlemeler', 'teknikyon'),
    (r'ilave gümrük vergisi', 'igvkarar'),
    (r'muhasebat genel müdürlüğü genel tebliğ.{0,14}84', 'yuklenme'),
    (r'g.g.t.\(gümrük tarife cetveli izahnamesi', 'tarifeizahname'),
    (r'g.g.t.\(gümrük tarife cetveli açıklama', 'tarifenotlari'),
    (r'türkiye-ab arasında avrupa kömür', 'akct'),
    (r'türkiye-ab 1/95 sayılı ortaklık konseyi kararının 7', 'abyardimlasma'),
    (r'sayaç işlemleri', 'sayac'),
    (r'ticaret denetmenliği yönetmeliği', 'denetmenlik'),
    (r'ticaret uzmanlığı yönetmeliği', 'uzmanlik'),
    (r'tüketici hakem heyeti raportörlüğü', 'raportor'),
    (r'2022-2026 resm', 'istatprogram'),
    (r'afet ve acil durum müdahale hizmetleri', 'afadmudahale'),
    (r'karayolları trafik yönetmeliği', 'trafikyon'),
    (r'6098 sayılı', 'tbk'),
    (r'6100 sayılı', 'hmk'),
    (r'2004 sayılı', 'iik'),
    (r'bazı tarım ürünlerinin ihracatında', 'ticarikalite'),
    (r'sivil savunma ile ilgili şahsi', 'savunmayukum'),
    (r'(kamu )?iç kontrol standart', 'ickontrol'),
    (r'türkiye i.{0,2}le avrupa topluluğu arasında oluşturulan gümrük birliği', 'gbkarar'),
    (r'2017/9962 sayılı', 'ihrpasaport'),
    (r'ticaretin kolaylaştırılması koordinasyon komitesi', 'kolaykomite'),
    (r'yeşil mutabakat eylem planı', 'yesilmut'),
    (r'99/13812 sayılı', 'vrhikarar'),
    (r'ihracat rejimi kararı', 'ihrrejim'),
    (r'i.{0,2}hracı yasak ve', 'ihryasak'),
    (r'i.{0,2}hracı kayda', 'ihrkayit'),
    (r'ce i.{0,2}şareti', 'ceisareti'),
    (r'5434 sayılı', 'kademeyas'),
    (r'5973 sayılı i.{0,2}hracat destekleri hakkında karar kapsamında yurt dışı pazar', 'pazararast'),
    (r'birim kira desteğine', 'birimkira'),
    (r'tanıtım desteğine', 'tanitimdestek'),
    (r'5973 sayılı i.{0,2}hracat destekleri hakkında karar kapsamında sektörel ticaret', 'ticheyet'),
    (r'5973 sayılı i.{0,2}hracat destekleri hakkında karar kapsamında ur-ge', 'urge'),
    (r'tasarım organizasyonu desteğine', 'tasarimorg'),
    (r'turqual.{1,2}ty® tanıtım projesi', 'tqtanitim'),
    (r'gemi ve yat sektöründe', 'gemitasarim'),
    (r'tasarımcı şirket ve tasarım ofisi', 'tasarimofis'),
    (r'şirket ve marka alım', 'sirketalim'),
    (r'çok kanallı zincir', 'zincirmagaza'),
    (r'yeşil mutabakata uyum projesi', 'yesilproje'),
    (r'marka ve turqual', 'markaturq'),
    (r'aday memurların yetiştirilmelerine ilişkin genel yönetmelik', 'adaygenel'),
    (r'tarım ürünleri i.{0,2}thalatı gümrük genel tebliği', 'tarimtahlil'),
    (r'of+set uygulamaları', 'offset'),
    (r'yurt dışı etkinlik organizatör', 'organizator'),
    (r'4 sayılı cumhurbaşkanlığı kararnamesi', 'afadcbk'),
    (r'2020/4 sayılı ihtisas', 'ihtisasgen'),
    (r'kontrollü teslimat', 'konteslim'),
    (r'tarife kontenjanları$', 'kontenjan'),
    (r'2009/15581', 'muhafazaihale'),
    (r'.*türkiye afet müdahale planı', 'tamp'),
    (r'5902 sayılı', 'afad5902'),
    (r'esnaf ve sanatkar odaları arasında', 'odamutabakat'),
    (r'muhasebat genel müdürlüğü genel tebliğ.{0,40}94', 'parasalsinir'),
    (r'esnaf ve sanatkar ile tacir ve sanayicinin ayrımına', 'esnaftacir'),
    (r'esnaf ve sanatkarlar ile tacir ve sanayiciyi belirleme koordinasyon kurulu kararı', 'esnafmeslek'),
    (r'3501 sayılı', 'hssozlesme'),
    (r'devlet memurları eğitimi genel planı', 'egitimplani'),
    (r'idare hukuku', 'idarehukuku'),
    (r's.n.fland.rma av.', 'sinifgorus'),
    (r'ticarette teknik engeller', 'tbt'),
    (r'istatistik pozisyonlarına bölünmüş', 'tarifecetveli'),
    (r'ithalat rejimi kararı eki liste', 'ithalatliste'),
    (r'.*nk[ıi]lap tarihi', 'inkilap'),
    (r'.*stratejik planlama k[ıi]lavuzu', 'spkilavuz'),
    (r'.*sosyal medya etik', 'sosyalmedya'),
    (r'.*tuik.*metaveri', 'disticaretist'),
    (r'.*istatistiklerinin derlenmesi', 'disticaretist'),
]


def ders(ad):
    """Konuyu hazır derse bağlar; dersi olmayan konu bağlanmaz."""
    a = re.sub(r'\s+', ' ', ad.replace('İ', 'i').replace('I', 'ı').lower().replace('i̇', 'i')).strip()
    return next((d for kalip, d in DERS if re.match(kalip, a)), None)


def sayfalar(yol):
    z = zipfile.ZipFile(yol)
    metin = lambda x: html.unescape(''.join(re.findall(r'<t[^>]*>(.*?)</t>', x, re.S)))  # noqa: E731
    ortak = [metin(x) for x in re.findall(r'<si>(.*?)</si>', z.read('xl/sharedStrings.xml').decode(), re.S)]
    bag = {}
    for t in re.findall(r'<Relationship [^>]*>', z.read('xl/_rels/workbook.xml.rels').decode()):
        bag[re.search(r' Id="([^"]+)"', t)[1]] = re.search(r'Target="([^"]+)"', t)[1]
    for t in re.findall(r'<sheet [^>]*>', z.read('xl/workbook.xml').decode()):
        veri, satir = z.read('xl/' + bag[re.search(r'r:id="([^"]+)"', t)[1]]).decode(), []
        for r in re.findall(r'<row [^>]*>(.*?)</row>', veri, re.S):
            h = {a: ortak[int(v)] if 't="s"' in o else v for a, o, v in re.findall(r'<c r="([A-Z]+)\d+"([^>]*)>(?:<f>.*?</f>)?<v>(.*?)</v>', r, re.S)}
            if h:
                satir.append(h)
        yield html.unescape(re.search(r'name="([^"]+)"', t)[1]), satir


def konular(satir):
    bas = next(i for i, h in enumerate(satir) if h.get('A', '').strip() == 'SIRA NO')
    s = [re.sub(r'\s+', ' ', h['B']).strip() for h in satir[bas + 1:] if h.get('B', '').strip()]
    return [{'ad': x, **({'ders': ders(x)} if ders(x) else {})} for x in s]


def main():
    ilan, kadrolar = dict(ILAN), {}
    for ad, satir in sayfalar(sys.argv[1]):
        if ad == 'ORTAK':
            ilan['ortakKonular'] = konular(satir)
            continue
        no = int(ad.split('-')[0])
        yer = [re.sub(r'\s+', ' ', x).strip(' *') for x in (satir[1].get('B') or '').splitlines() if x.strip()]
        kadrolar[no] = {'id': str(no), 'ad': AD[no], 'not': 'İlandaki karşılığı: ' + '; '.join(yer), 'konular': konular(satir)}
    if set(kadrolar) != set(AD) or not ilan.get('ortakKonular'):
        sys.exit('Tablodaki sayfalar beklenenden farklı; AD listesini ilana göre güncelle.')
    ilan['kadrolar'] = [kadrolar[n] for n in ONCE + [n for n in AD if n not in ONCE]]
    veri = {'uyari': 'Yeni sınavın ilanı daha yayımlanmadı. Aşağıdaki liste 2025 ilanındandır ve örnek müfredattır; bir sonraki sınavda konular, soru sayısı ve kurallar değişebilir.', 'ilanlar': [ilan, *musavir()]}
    with open(os.path.join(KOK, 'data/akademi/kadrolar.json'), 'w') as f:
        json.dump(veri, f, ensure_ascii=False, indent=1)
        f.write('\n')
    print(len(kadrolar), 'kadro,', len(ilan['ortakKonular']), 'ortak konu')


if __name__ == '__main__':
    main()
