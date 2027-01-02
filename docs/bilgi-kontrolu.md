# Bilgi kontrolü çizelgesi

Sitedeki bilgiler her çarşamba ve pazar akşamı kısım kısım yeniden okunur (24.12.2026, proje sahibinin isteğiyle; 27.12.2026’dan beri duraklatılmış durumda). Hiç kontrol edilmeyenden, sonra en eski kontrol edilenden başlanır; bulunan hata resmî metne göre düzeltilir, sonuç buraya yazılır.

- Yalnız baştan sona okunan ders ya da bölüm “kontrol edildi” sayılır. Otomatik tarama kontrol yerine geçmez.
- Emin olunamayan soru yayından çıkarılır, nedeni bulgu sütununa yazılır.
- Otomatik taramalar: `node scripts/akademi-denetle.mjs` (alıntı, dayanak, biçim) ve `node scripts/akademi-sayi.mjs` (cevaptaki sayı dayanılan maddede geçiyor mu; hesap soruları dışında).

## Otomatik tarama

| Tarih | Sonuç |
| --- | --- |
| 24.12.2026 | Cevaptaki sayılar maddelerle karşılaştırıldı. Listeye düşenler tarih hesabı, toplama, sayma ve yazım farkıydı; yanlış sayı görülmedi. |

## Sitenin öbür bölümleri

| Bölüm | Son kontrol | Bulgu |
| --- | --- | --- |
| Yolcu Muayenesi (`data/yolcu/`) | – | |
| Hızlı Kargo (`data/kargo/`) | – | |
| Gümrük Kıymeti (`data/kiymet/`) | – | |
| Yabancı Plakalı Taşıtlar (`data/tasit/`) | – | |
| Menşe (`data/mense/`) | – | |
| Oyun soruları (`data/oyun-arena.js`, `data/oyun-mevzuat.js`, `data/mevzuat-soru/`) | – | |
| Bavul Röntgeni açıklamaları (`data/xray/`) | – | |
| Araştırma: gözetim, damping, izin, ürün güvenliği | – | |
| Vergi Masası ve KEMT açıklama metinleri | – | |
| GTİP Saptırması Avcısı (`modules/avci.js`) | – | |
| Mevzuat bağları ve yürürlük durumu (`data/mevzuat/`) | – | |

## Akademi dersleri

Çizelgede olmayan yeni ders hiç kontrol edilmemiş sayılır.

| Ders | Son kontrol | Bulgu |
| --- | --- | --- |
| `657` 657 | – | Ders bütün olarak okunmadı. 02.01.2027’de yalnız `disiplin` ve `usul` konuları (m.122, 125–145; anlatım, kartlar, 28 soru) mevzuat.gov.tr metniyle okundu: yanlış cevap yok; bir fıkra numarası, iptal sonrası sürenin başlangıcı ve savunmayı kimin istediği düzeltildi. |
| `4458` 4458 | – | Ders bütün olarak okunmadı. 02.01.2027’de yalnız m.234–242 (anlatım ve sekiz soru) mevzuat.gov.tr metniyle okundu: iki ceza hesabına eksik olan rejim bilgisi eklendi, idari işlemle yasak ile kanun gereği yasak ayrıldı. |
| `gy` Yönetmelik | – | |
| `5607` 5607 | – | |
| `anayasa` Anayasa | – | |
| `2577` 2577 | – | |
| `4982` 4982 | – | |
| `3071` 3071 | – | |
| `4483` 4483 | – | |
| `5018` 5018 | – | |
| `3628` 3628 | – | |
| `5176` 5176 | – | |
| `6698` 6698 | – | |
| `7201` 7201 | – | |
| `6245` 6245 | – | |
| `6331` 6331 | – | |
| `yazisma` Resmî Yazışma | – | |
| `cimer` CİMER | – | |
| `cbk1` 1 sayılı CBK | – | |
| `tasra` Taşra Teşkilatı | – | |
| `6183` 6183 | 02.01.2027 | 27 soru ve iki konu mevzuat.gov.tr metniyle okundu: m.48 (72 ay) ile Tahsilat Tebliği m.23 (36 ay) ayrıldı, teminatta zamanaşımının yeniden başlaması ve m.79 fıkra numarası düzeltildi. |
| `ikramiye` İkramiye | – | |
| `3218` 3218 | – | |
| `tasinir` Taşınır | – | |
| `onodeme` Ön ödeme | – | |
| `4734` 4734 | – | |
| `4735` 4735 | – | |
| `474` 474 | – | |
| `2976` 2976 | – | |
| `uzlasma` Uzlaşma | – | |
| `gyy` Görevde yükselme | – | |
| `mutemet` Mutemetler | – | |
| `adlikolluk` Adli kolluk | – | |
| `elkoyma` Elkonulan eşya | – | |
| `kapilar` Sınır kapıları | – | |
| `3065` 3065 (KDV) | – | |
| `4760` 4760 (ÖTV) | – | |
| `gsm` Gümrüksüz satış | – | |
| `tasfiye` Tasfiye | – | |
| `sinirtic` Sınır ticareti | – | |
| `muafiyet` Muafiyet Kararı | – | |
| `kolay` Kolaylaştırma Yön. | – | |
| `konteyner` Konteyner Yön. | – | |
| `ithalat` İthalat Mevzuatı | – | |
| `khk640` 640 sayılı KHK | – | |
| `5326` 5326 | – | |
| `disiplin` Disiplin Yön. | – | |
| `hastalik` Hastalık Raporu Yön. | – | |
| `ilan` Mahkûmiyet İlan Yön. | – | |
| `sonkontrol` Sonradan Kontrol Yön. | – | |
| `ihracatyon` İhracat Yön. | – | |
| `musavirlik` Müşavirlik | – | |
| `varisoncesi` Varış Öncesi Tebliği | – | |
| `nihai` Nihai Kullanım Tebliği | – | |
| `gecicihrac` Geçici İhracat Tebliği | – | |
| `kontrolalti` Kontrol Altında İşleme Tebliği | – | |
| `ygm` Yetkilendirilmiş Müşavirlik | – | |
| `onaylanmis` Onaylanmış Kişi Tebliği | – | |
| `hizlikargo` Hızlı Kargo | – | |
| `atakarnesi` ATA Karnesi | – | |
| `btb` BTB | – | |
| `tahsilat` Tahsilat | – | |
| `karatasitlari` Yabancı Taşıtlar | – | |
| `transit` Transit | – | |
| `tir` TIR Tebliği | – | |
| `kambiyo` Kambiyo Mevzuatı | – | |
| `5549` 5549 sayılı Kanun | – | |
| `kabotaj` Kabotaj Kanunu | – | |
| `haricisleme` Hariçte İşleme Tebliği | – | |
| `dahildeisleme` Dahilde İşleme Tebliği | – | |
| `6136` 6136 sayılı Kanun | – | |
| `2313` 2313 sayılı Kanun | – | |
| `2863` 2863 sayılı Kanun | – | |
| `denizgozetim` Deniz Gözetim Tebliği | – | |
| `gemigiris` Gemilere Giriş Yönetmeliği | – | |
| `nakit` Nakit Genelgesi | – | |
| `donersermaye` Döner Sermaye Yönetmeliği | – | |
| `akaryakit` Kaçak Akaryakıt Yönetmeliği | – | |
| `7223` 7223 | – | |
| `ihracat` İhracat Mevzuatı | – | |
| `5237` TCK | – | |
| `5271` CMK | – | |
| `8203` Arama Yönetmeliği | – | |
| `8197` Yakalama Yönetmeliği | – | |
| `38592` Yer Değiştirme Yönetmeliği | – | |
| `7315` Güvenlik Soruşturması Kanunu | – | |
| `tebligat-yon` Tebligat Yönetmeliği | – | |
| `6563` Elektronik Ticaret Kanunu | – | |
| `33899` Devlet Arşiv Yönetmeliği | – | |
| `5429` Türkiye İstatistik Kanunu | – | |
| `6585` Perakende Ticaret Kanunu | – | |
| `6502` 6502 Tüketici | – | |
| `1163` 1163 Kooperatifler | – | |
| `5362` 5362 Esnaf | – | |
| `cbk2` 2 sayılı CBK | – | |
| `cbk3` 3 sayılı CBK | – | |
| `harcama` Harcama Belgeleri | – | |
| `zarar` Kamu Zararı | – | |
| `sikayet` Şikâyet ve Müracaat | – | |
| `yarimzaman` Yarım Zamanlı Çalışma | – | |
| `yergenel` Yer Değiştirme (Genel) | – | |
| `yurtdisi` Yurt Dışında Yetiştirme | – | |
| `ilkatama` İlk Atama Sınavları | – | |
| `sozlesmeli` Sözleşmeli Personel | – | |
| `5957` Hal Kanunu | – | |
| `5300` Lisanslı Depoculuk | – | |
| `mesafeli` Mesafeli Sözleşmeler | – | |
| `isyeridisi` İş Yeri Dışı Satış | – | |
| `etiket` Fiyat Etiketi | – | |
| `garanti` Garanti Belgesi | – | |
| `satissonrasi` Satış Sonrası Hizmetler | – | |
| `hakemheyeti` Tüketici Hakem Heyeti | – | |
| `tasfiyekacak` Kaçak Eşya Tasfiyesi | – | |
| `eihale` Elektronik İhale | – | |
| `sinirteblig` Sınır Ticareti Tebliği | – | |
| `ihracatsayilan` İhracat Sayılan Satış | – | |
| `malalimi` Mal Alımı İhaleleri | – | |
| `hizmetalimi` Hizmet Alımı İhaleleri | – | |
| `pgd` Piyasa Gözetimi ve Denetimi | – | |
| `vrhi` Vergi, Resim ve Harç İstisnası | – | |
| `5174` 5174 Odalar ve Borsalar | – | |
| `4572` 4572 Tarım Satış Kooperatifleri | – | |
| `3996` 3996 Yap-İşlet-Devret | – | |
| `urunguvenligi` Genel Ürün Güvenliği | – | |
| `uzaktanpgd` Uzaktan Satışta Ürün Denetimi | – | |
| `etebligat` Elektronik Tebligat | – | |
| `onaykurulus` Onaylanmış Kuruluşlar | – | |
| `serbestuyg` Serbest Bölgeler Uygulama | – | |
| `gumruklab` Gümrük Laboratuvarları | – | |
| `resmimuhur` Resmi Mühür | – | |
| `5910` 5910 TİM ve İhracatçı Birlikleri | – | |
| `daimigorev` Yurt Dışı Daimî Görev | – | |
| `ickontrolyon` Kamu İç Kontrol | – | |
| `esnafsicil` Esnaf ve Sanatkâr Sicili | – | |
| `esnaftarife` Esnaf Fiyat Tarifeleri | – | |
| `esnafkurul` Esnaf ve Tacir Ayrımı Kurulu | – | |
| `ahilik` Ahilik Haftası | – | |
| `esnafegitim` Esnaf Meslek Eğitimi | – | |
| `koopbis` Kooperatif Bilgi Sistemi | – | |
| `koopegitim` Kooperatifçilik Eğitimi | – | |
| `koopegks` Kooperatif Elektronik Genel Kurul | – | |
| `koopgenelkurul` Kooperatif Genel Kurulu ve Temsilci | – | |
| `koopdenetim` Kooperatif Denetimi | – | |
| `koopproje` Kooperatif Proje Desteği | – | |
| `siginak` Sığınak Yönetmeliği | – | |
| `afetmerkez` Afet Yönetim Merkezleri | – | |
| `kbrn` KBRN Görev Yönetmeliği | – | |
| `seferberlik` 2941 Seferberlik | – | |
| `stratejikplan` Stratejik Plan ve Raporlar | – | |
| `gizlilik` Gizlilik Dereceli Belgeler | – | |
| `sayistay` Sayıştay Kanunu (6085) | – | |
| `iskanunu` İş Kanunu (4857) | – | |
| `tis` Toplu İş Sözleşmesi, Grev ve Lokavt (6356) | – | |
| `basin` Basın Kanunu (5187) | – | |
| `trafik` Karayolları Trafik Kanunu (2918) | – | |
| `trafikisaret` Trafik İşaretleri | – | |
| `akreditasyon` Akreditasyon Yönetmeliği | – | |
| `timyon` TİM ve İhracatçı Birlikleri Yönetmeliği | – | |
| `seferyon` Seferberlik ve Savaş Hâli Yönetmeliği | – | |
| `bilisimpers` Sözleşmeli Bilişim Personeli Yönetmeliği | – | |
| `donermuh` Döner Sermayeli İşletmeler Bütçe ve Muhasebe Yönetmeliği | – | |
| `boruhatti` Boru Hattı ve Elektrik Teliyle Gelen Eşya (Serbest Dolaşım Seri 15) | – | |
| `akarkar` Antrepolarda Akaryakıt Karıştırma Tebliği (Seri No: 1) | – | |
| `tarifebilgi` Tarife Bilgisi Tebliği (Tarife Seri No: 11) | – | |
| `ozonihr` Ozon Tabakasını İncelten Maddeler ve Florlu Sera Gazlarının İhracı Tebliği (2023/4) | – | |
| `zatitabanca` Zati Demirbaş Tabanca Satışı Yönetmeliği | – | |
| `ttk` Türk Ticaret Kanunu (6102) | – | |
| `teftisyon` Rehberlik ve Teftiş Başkanlığı Yönetmeliği | – | |
| `gecicigorev` Kurumlar Arası Geçici Görevlendirme Yönetmeliği | – | |
| `onmali` Kamu Ön Mali Kontrol Yönetmeliği | – | |
| `khk659` 659 sayılı KHK | – | |
| `vekaletdag` Vekâlet Ücretlerinin Dağıtımı Yönetmeliği | – | |
| `tesvik9903` Yatırımlarda Devlet Yardımları Hakkında Karar (9903; metni taranmış PDF’ten okundu, Karar değişirse elle yenilenir) | – | |
| `ihrdestek` İhracat Destekleri Hakkında Karar (5973) | – | |
| `hizmetihr` Hizmet İhracatı Kararı (10962) | – | |
| `eihracat` E-İhracat Destekleri Hakkında Karar (5986) | – | |
| `ihtisassb` İhtisas Serbest Bölge Destekleri Kararı (2635) | – | |
| `disiplinamir` Ticaret Bakanlığı Disiplin Amirleri Yönetmeliği | – | |
| `esnafgk` Esnaf ve Sanatkârlar Genel Kurul Yönetmeliği | – | |
| `kopbagdas` Kooperatiflerde Bağdaşmayan Görevler Tebliği | – | |
| `kopbirlesik` Birleştirilmiş Olağan Genel Kurul Tebliği | – | |
| `birlikdenetim` Birliklerin Bağımsız Denetimi Tebliği | – | |
| `harcamayetki` Harcama Yetkilileri Hakkında Genel Tebliğ | – | |
| `fazlaaylik` Fazla veya Yersiz Ödenen Aylıklar Tebliği (83) | – | |
| `tareks` TAREKS Tebliği (2025/28) | – | |
| `odakayit` Esnafın Kayıt Olacağı Oda Tebliği | – | |
| `tasitkanun` Taşıt Kanunu (237) | – | |
| `sivilsav` Sivil Savunma Kanunu (7126) | – | |
| `teknikrejim` Teknik Düzenlemeler Rejimi Kararı (6038) | – | |
| `teknikyon` Dış Ticarette Teknik Düzenlemeler Yönetmeliği | – | |
| `igvkarar` İlave Gümrük Vergisi Kararı (3351) | – | |
| `yuklenme` Yüklenme Senedi (Muhasebat 84) | – | |
| `tarifeizahname` Tarife İzahnamesi Tebliği (Seri 4) | – | |
| `tarifenotlari` Tarife Açıklama Notları Tebliği (Seri 6) | – | |
| `akct` AKÇT Serbest Ticaret Anlaşması | – | |
| `abyardimlasma` 1/95 sayılı Karar Ek 7 (idari yardımlaşma) | – | |
| `sayac` Sayaç İşlemleri Tebliği (Seri 1) | – | |
| `denetmenlik` Ticaret Denetmenliği Yönetmeliği | – | |
| `uzmanlik` Ticaret Uzmanlığı Yönetmeliği | – | |
| `raportor` Hakem Heyeti Raportörlüğü Yönetmeliği | – | |
| `istatprogram` Resmî İstatistik Programı Yönetmeliği | – | |
| `afadmudahale` Afet Müdahale Hizmetleri Yönetmeliği | – | |
| `trafikyon` Karayolları Trafik Yönetmeliği (seçilmiş maddeler) | – | |
| `tbk` 6098 sayılı Türk Borçlar Kanunu (seçilmiş maddeler) | – | |
| `hmk` Hukuk Muhakemeleri Kanunu (seçilmiş maddeler) | – | |
| `iik` İcra ve İflas Kanunu (seçilmiş maddeler) | – | |
| `ticarikalite` Ticari Kalite Denetimi Tebliği (2026/21) | – | |
| `savunmayukum` Sivil Savunma Mükellefiyet ve Tahliye Tüzüğü (seçilmiş maddeler) | – | |
| `ickontrol` Kamu İç Kontrol Standartları Tebliği | – | |
| `gbkarar` Gümrük Birliğinin Uygulanmasına İlişkin Esaslar Hakkında Karar (2006/10895) | – | |
| `ihrpasaport` İhracatçılara Hususi Damgalı Pasaport Verilmesi (2017/9962 sayılı Karar) | – | |
| `kolaykomite` Ticaretin Kolaylaştırılması Koordinasyon Komitesi (2019/6 sayılı Cumhurbaşkanlığı Genelgesi) | – | |
| `yesilmut` Yeşil Mutabakat Eylem Planı (2021/15 sayılı Cumhurbaşkanlığı Genelgesi) | – | |
| `vrhikarar` İhracat, Transit Ticaret, İhracat Sayılan Satış ve Teslimler ile Döviz Kazandırıcı Hizmet ve Faaliyetlerde Vergi, Resim ve Harç İstisnası Hakkında Karar (99/13812) | – | |
| `ihrrejim` İhracat Rejimi Kararı (95/7623) | – | |
| `ihryasak` İhracı Yasak ve Ön İzne Bağlı Mallara İlişkin Tebliğ (İhracat: 96/31) | – | |
| `ihrkayit` İhracı Kayda Bağlı Mallara İlişkin Tebliğ (İhracat: 2006/7) | – | |
| `ceisareti` “CE” İşareti Yönetmeliği | – | |
| `kademeyas` 5434 sayılı Kanun geçici 205 inci madde (kademeli emeklilik yaşı) | – | |
| `pazararast` Yurt Dışı Pazar Araştırması Desteğine İlişkin Genelge | – | |
| `birimkira` Birim Kira Desteğine İlişkin Genelge | – | |
| `tanitimdestek` Tanıtım Desteğine İlişkin Genelge | – | |
| `ticheyet` Sektörel Ticaret Heyeti ve Alım Heyeti Desteklerine İlişkin Genelge | – | |
| `urge` UR-GE Proje Desteğine İlişkin Genelge | – | |
| `tasarimorg` Tasarım Organizasyonu Desteğine İlişkin Genelge | – | |
| `tqtanitim` TURQUALITY® Tanıtım Projesi Desteğine İlişkin Genelge | – | |
| `gemitasarim` Gemi ve Yat Sektörü Tasarım Desteğine İlişkin Genelge | – | |
| `tasarimofis` Tasarımcı Şirket ve Tasarım Ofisi Desteğine İlişkin Genelge | – | |
| `sirketalim` Şirket ve Marka Alım Desteğine İlişkin Genelge | – | |
| `zincirmagaza` Çok Kanallı Zincir Mağaza Desteğine İlişkin Genelge | – | |
| `yesilproje` Yeşil Mutabakata Uyum Projesi Desteğine İlişkin Genelge | – | |
| `markaturq` Marka ve TURQUALITY® Desteğine İlişkin Genelge | – | |
| `adaygenel` Aday Memurların Yetiştirilmelerine İlişkin Genel Yönetmelik | – | |
| `tarimtahlil` Serbest Dolaşıma Giriş Rejimi Tebliği (Seri No: 2) | – | |
| `offset` Offset Uygulamalarına İlişkin Tebliğ (İhracat: 2007/6) | – | |
| `organizator` Yurt Dışı Etkinlik Organizatörleri ve Gözlemciler Genelgesi | – | |
| `afadcbk` 4 sayılı CBK: AFAD bölümü | – | |
| `ihtisasgen` İhtisas Serbest Bölge Destekleri Genelgesi (2020/4) | – | |
| `konteslim` Kontrollü Teslimat Yönetmeliği | – | |
| `kontenjan` İthalatta Kota ve Tarife Kontenjanı İdaresi (2010/339) | – | |
| `muhafazaihale` Gümrükler Muhafaza 3/b Alımları (2009/15581) | – | |
| `tamp` Türkiye Afet Müdahale Planı | – | |
| `afad5902` 5902 sayılı Kanun (afet harcamaları) | – | |
| `odamutabakat` Oda Üye Kaydı Mutabakat Komiteleri Tebliği | – | |
| `parasalsinir` Muhasebat Genel Tebliği (Sıra No: 99) (Parasal Sınırlar) | – | |
| `esnaftacir` Esnaf–Tacir Ayrımı Kararı (2007/12362) | – | |
| `esnafmeslek` Esnaf Meslek Kolları Kurul Kararı (No: 3) | – | |
| `hssozlesme` Armonize Sistem Sözleşmesi (3501 sayılı Kanun) | – | |
| `egitimplani` Devlet Memurları Eğitimi Genel Planı | – | |
| `idarehukuku` İdare Hukuku (Anayasa’daki temel ilkeler) | – | |
| `sinifgorus` Sınıflandırma Görüşleri (8971 sayılı Karar) | – | |
| `tbt` Ticarette Teknik Engeller Anlaşması | – | |
| `tarifecetveli` Türk Gümrük Tarife Cetveli (9376 sayılı Karar) | – | |
| `ithalatliste` İthalat Rejimi Kararı Eki Listeler | – | |
| `inkilap` İnkılap Kanunları | – | |
| `spkilavuz` Stratejik Planlama Kılavuzu | – | |
| `sosyalmedya` Sosyal Medya Etik İlkeleri | – | |
| `disticaretist` Dış Ticaret İstatistikleri Metaverisi | – | |
