// SAWMUA Akademi motoru: soru kaydı ve yayın denetimi, aralıklı tekrar, deneme, eksik tamamlama, çalışma planı ve rozetler.
// Saf işlevlerdir; tarih ve depo dışarıdan verilir. Öğrenme kaydı yalnız bu tarayıcıda tutulur, hiçbir yere gönderilmez.
export const ANAHTAR = 'sawmua-akademi-v1';
export const HARF = 'ABCDE';
export const DERSLER = Object.freeze(['657', '4458', 'gy', '5607', 'anayasa', '2577', '4982', '3071', '4483', '5018', '3628', '5176', '6698', '7201', '6245', '6331', 'yazisma', 'cimer', 'cbk1', 'tasra', '6183', 'ikramiye', '3218', 'tasinir', 'onodeme', '4734', '4735', '474', '2976', 'uzlasma', 'gyy', 'mutemet', 'adlikolluk', 'elkoyma', 'kapilar', '3065', '4760', 'gsm', 'tasfiye', 'sinirtic', 'muafiyet', 'kolay', 'konteyner', 'ithalat', 'khk640', '5326', 'disiplin', 'hastalik', 'ilan', 'sonkontrol', 'ihracatyon', 'musavirlik', 'varisoncesi', 'nihai', 'gecicihrac', 'kontrolalti', 'ygm', 'onaylanmis', 'hizlikargo', 'atakarnesi', 'btb', 'tahsilat', 'karatasitlari', 'transit', 'tir', 'kambiyo', '5549', 'kabotaj', 'haricisleme', 'dahildeisleme', '6136', '2313', '2863', 'denizgozetim', 'gemigiris', 'nakit', 'donersermaye', 'akaryakit', '7223', 'ihracat', '5237', '5271', '8203', '8197', '38592', '7315', 'tebligat-yon', '6563', '33899', '5429', '6585', '6502', '1163', '5362', 'cbk2', 'cbk3', 'harcama', 'zarar', 'sikayet', 'yarimzaman', 'yergenel', 'yurtdisi', 'ilkatama', 'sozlesmeli', '5957', '5300', 'mesafeli', 'isyeridisi', 'etiket', 'garanti', 'satissonrasi', 'hakemheyeti', 'tasfiyekacak', 'eihale', 'sinirteblig', 'ihracatsayilan', 'malalimi', 'hizmetalimi', 'pgd', 'vrhi', '5174', '4572', '3996', 'urunguvenligi', 'uzaktanpgd', 'etebligat', 'onaykurulus', 'serbestuyg', 'gumruklab', 'resmimuhur', '5910', 'daimigorev', 'ickontrolyon', 'esnafsicil', 'esnaftarife', 'esnafkurul', 'ahilik', 'esnafegitim', 'koopbis', 'koopegitim', 'koopegks', 'koopgenelkurul', 'koopdenetim', 'koopproje', 'siginak', 'afetmerkez', 'kbrn', 'seferberlik', 'stratejikplan', 'gizlilik', 'sayistay', 'iskanunu', 'tis', 'basin', 'trafik', 'trafikisaret', 'akreditasyon', 'timyon', 'seferyon', 'bilisimpers', 'donermuh', 'boruhatti', 'akarkar', 'tarifebilgi', 'ozonihr', 'zatitabanca', 'ttk', 'teftisyon', 'gecicigorev', 'onmali', 'khk659', 'vekaletdag', 'tesvik9903', 'ihrdestek', 'hizmetihr', 'eihracat', 'ihtisassb', 'disiplinamir', 'esnafgk', 'kopbagdas', 'kopbirlesik', 'birlikdenetim', 'harcamayetki', 'fazlaaylik', 'tareks', 'odakayit', 'tasitkanun', 'sivilsav', 'teknikrejim', 'teknikyon', 'igvkarar', 'yuklenme', 'tarifeizahname', 'tarifenotlari', 'akct', 'abyardimlasma', 'sayac', 'denetmenlik', 'uzmanlik', 'raportor', 'istatprogram', 'afadmudahale', 'trafikyon', 'tbk', 'hmk', 'iik', 'ticarikalite', 'savunmayukum', 'ickontrol', 'gbkarar', 'ihrpasaport', 'kolaykomite', 'yesilmut', 'vrhikarar', 'ihrrejim', 'ihryasak', 'ihrkayit', 'ceisareti', 'kademeyas', 'pazararast', 'birimkira', 'tanitimdestek', 'ticheyet', 'urge', 'tasarimorg', 'tqtanitim', 'gemitasarim', 'tasarimofis', 'sirketalim', 'zincirmagaza', 'yesilproje', 'markaturq', 'adaygenel', 'tarimtahlil', 'offset', 'organizator', 'afadcbk', 'ihtisasgen', 'konteslim', 'kontenjan', 'muhafazaihale', 'tamp', 'afad5902', 'odamutabakat', 'parasalsinir', 'esnaftacir', 'esnafmeslek', 'hssozlesme', 'egitimplani', 'idarehukuku', 'sinifgorus', 'tbt', 'tarifecetveli', 'ithalatliste', 'inkilap', 'spkilavuz', 'sosyalmedya', 'disticaretist']);
export const BELGELER = Object.freeze({
  '1.5.657': { ad: '657 sayılı Devlet Memurları Kanunu', kisa: '657', metin: 'akademi/metin/1.5.657.json' },
  '1.5.4458': { ad: '4458 sayılı Gümrük Kanunu', kisa: '4458', metin: 'mevzuat/metin/1.5.4458.json', site: true },
  '7.5.13472': { ad: 'Gümrük Yönetmeliği', kisa: 'Gümrük Yönetmeliği', metin: 'mevzuat/metin/7.5.13472.json', site: true },
  '1.5.5607': { ad: '5607 sayılı Kaçakçılıkla Mücadele Kanunu', kisa: '5607', metin: 'mevzuat/metin/1.5.5607.json', site: true },
  '1.5.2709': { ad: 'Türkiye Cumhuriyeti Anayasası', kisa: 'Anayasa', metin: 'akademi/metin/1.5.2709.json' },
  '1.5.2577': { ad: '2577 sayılı İdari Yargılama Usulü Kanunu', kisa: '2577', metin: 'mevzuat/metin/1.5.2577.json', site: true },
  '1.5.4982': { ad: '4982 sayılı Bilgi Edinme Hakkı Kanunu', kisa: '4982', metin: 'akademi/metin/1.5.4982.json' },
  '1.5.3071': { ad: '3071 sayılı Dilekçe Hakkının Kullanılmasına Dair Kanun', kisa: '3071', metin: 'akademi/metin/1.5.3071.json' },
  '1.5.4483': { ad: '4483 sayılı Memurlar ve Diğer Kamu Görevlilerinin Yargılanması Hakkında Kanun', kisa: '4483', metin: 'akademi/metin/1.5.4483.json' },
  '1.5.5018': { ad: '5018 sayılı Kamu Malî Yönetimi ve Kontrol Kanunu', kisa: '5018', metin: 'akademi/metin/1.5.5018.json' },
  '1.5.3628': { ad: '3628 sayılı Mal Bildiriminde Bulunulması, Rüşvet ve Yolsuzluklarla Mücadele Kanunu', kisa: '3628', metin: 'akademi/metin/1.5.3628.json' },
  '1.5.5176': { ad: '5176 sayılı Kamu Görevlileri Etik Kurulu Kurulması Hakkında Kanun', kisa: '5176', metin: 'akademi/metin/1.5.5176.json' },
  '1.5.6698': { ad: '6698 sayılı Kişisel Verilerin Korunması Kanunu', kisa: '6698', metin: 'akademi/metin/1.5.6698.json' },
  '1.3.7201': { ad: '7201 sayılı Tebligat Kanunu', kisa: '7201', metin: 'mevzuat/metin/1.3.7201.json', site: true },
  '1.3.6245': { ad: '6245 sayılı Harcırah Kanunu', kisa: '6245', metin: 'akademi/metin/1.3.6245.json' },
  '1.5.6331': { ad: '6331 sayılı İş Sağlığı ve Güvenliği Kanunu', kisa: '6331', metin: 'akademi/metin/1.5.6331.json' },
  '7.5.8044': { ad: 'Kamu Görevlileri Etik Davranış İlkeleri ile Başvuru Usul ve Esasları Hakkında Yönetmelik', kisa: 'Etik Yönetmeliği', metin: 'akademi/metin/7.5.8044.json' },
  '21.5.2646': { ad: 'Resmî Yazışmalarda Uygulanacak Usul ve Esaslar Hakkında Yönetmelik', kisa: 'Resmî Yazışma Yönetmeliği', metin: 'akademi/metin/21.5.2646.json' },
  '21.5.5690': { ad: 'Cumhurbaşkanlığı İletişim Merkezi Yönetmeliği', kisa: 'CİMER Yönetmeliği', metin: 'akademi/metin/21.5.5690.json' },
  '19.5.1': { ad: '1 sayılı Cumhurbaşkanlığı Teşkilatı Hakkında Cumhurbaşkanlığı Kararnamesi', kisa: '1 sayılı CBK', metin: 'akademi/metin/19.5.1.json' },
  '7.5.39272': { ad: 'Ticaret Bakanlığı Taşra Teşkilatı Hakkında Yönetmelik', kisa: 'Taşra Teşkilatı Yönetmeliği', metin: 'mevzuat/metin/7.5.39272.json', site: true },
  '1.3.6183': { ad: '6183 sayılı Amme Alacaklarının Tahsil Usulü Hakkında Kanun', kisa: '6183', metin: 'mevzuat/metin/1.3.6183.json', site: true },
  '7.5.34313': { ad: '5607 sayılı Kaçakçılıkla Mücadele Kanununa Göre İkramiye Ödenmesi Hakkında Yönetmelik', kisa: 'İkramiye Yönetmeliği', metin: 'mevzuat/metin/7.5.34313.json', site: true },
  '1.5.3218': { ad: '3218 sayılı Serbest Bölgeler Kanunu', kisa: '3218', metin: 'mevzuat/metin/1.5.3218.json', site: true },
  '21.5.9014': { ad: 'Taşınır Mal Yönetmeliği', kisa: 'Taşınır Mal Yönetmeliği', metin: 'akademi/metin/21.5.9014.json' },
  '21.5.9600': { ad: 'Ön Ödeme Usul ve Esasları Hakkında Yönetmelik', kisa: 'Ön Ödeme Yönetmeliği', metin: 'akademi/metin/21.5.9600.json' },
  '1.5.4734': { ad: '4734 sayılı Kamu İhale Kanunu', kisa: '4734', metin: 'akademi/metin/1.5.4734.json' },
  '1.5.4735': { ad: '4735 sayılı Kamu İhale Sözleşmeleri Kanunu', kisa: '4735', metin: 'akademi/metin/1.5.4735.json' },
  '1.5.474': { ad: '474 sayılı Gümrük Giriş Tarife Cetveli Hakkında Kanun', kisa: '474', metin: 'mevzuat/metin/1.5.474.json', site: true },
  '1.5.2976': { ad: '2976 sayılı Dış Ticaretin Düzenlenmesi Hakkında Kanun', kisa: '2976', metin: 'mevzuat/metin/1.5.2976.json', site: true },
  '7.5.15261': { ad: 'Gümrük Uzlaşma Yönetmeliği', kisa: 'Uzlaşma Yönetmeliği', metin: 'mevzuat/metin/7.5.15261.json', site: true },
  '7.5.34593': { ad: 'Ticaret Bakanlığı Personeli Görevde Yükselme ve Unvan Değişikliği Yönetmeliği', kisa: 'Görevde Yükselme Yönetmeliği', metin: 'akademi/metin/7.5.34593.json' },
  '7.5.9814': { ad: 'Muhasebe Yetkilisi Mutemetlerinin Görevlendirilmeleri, Yetkileri, Denetimi ve Çalışma Usul ve Esasları Hakkında Yönetmelik', kisa: 'Mutemetler Yönetmeliği', metin: 'akademi/metin/7.5.9814.json' },
  '7.5.8201': { ad: 'Adli Kolluk Yönetmeliği', kisa: 'Adli Kolluk Yönetmeliği', metin: 'akademi/metin/7.5.8201.json' },
  '7.5.19023': { ad: '5607 sayılı Kaçakçılıkla Mücadele Kanununa Göre Elkonulan Eşya ve Alıkonulan Taşıtlara İlişkin Uygulama Yönetmeliği', kisa: 'Elkonulan Eşya Yönetmeliği', metin: 'mevzuat/metin/7.5.19023.json', site: true },
  '21.5.979707': { ad: 'Sivil Hava Meydanları, Limanlar ve Sınır Kapılarında Güvenliğin Sağlanması, Görev ve Hizmetlerin Yürütülmesi Hakkında Yönetmelik', kisa: 'Sınır Kapıları Yönetmeliği', metin: 'mevzuat/metin/21.5.979707.json', site: true },
  '1.5.3065': { ad: '3065 sayılı Katma Değer Vergisi Kanunu', kisa: '3065', metin: 'mevzuat/metin/1.5.3065.json', site: true },
  '1.5.4760': { ad: '4760 sayılı Özel Tüketim Vergisi Kanunu', kisa: '4760', metin: 'mevzuat/metin/1.5.4760.json', site: true },
  '7.5.23831': { ad: 'Gümrüksüz Satış Mağazaları Yönetmeliği', kisa: 'Gümrüksüz Satış Mağazaları Yönetmeliği', metin: 'mevzuat/metin/7.5.23831.json', site: true },
  '7.5.18511': { ad: 'Tasfiye Yönetmeliği', kisa: 'Tasfiye Yönetmeliği', metin: 'mevzuat/metin/7.5.18511.json', site: true },
  '20.5.4874': { ad: 'Sınır Ticaretinin Düzenlenmesine İlişkin Karar (4874)', kisa: 'Sınır Ticareti Kararı', metin: 'akademi/metin/20.5.4874.json' },
  '20.5.200915481': { ad: '4458 Sayılı Gümrük Kanununun Bazı Maddelerinin Uygulanması Hakkında Karar (2009/15481)', kisa: 'Muafiyet Kararı', metin: 'mevzuat/metin/20.5.200915481.json', site: true },
  '7.5.19689': { ad: 'Gümrük İşlemlerinin Kolaylaştırılması Yönetmeliği', kisa: 'Kolaylaştırma Yönetmeliği', metin: 'mevzuat/metin/7.5.19689.json', site: true },
  '7.5.8058': { ad: 'Konteynerlerle İlgili Sözleşme Hükümlerinin Uygulanmasına Dair Yönetmelik', kisa: 'Konteyner Yönetmeliği', metin: 'mevzuat/metin/7.5.8058.json', site: true },
  '4.5.640': { ad: '640 sayılı Gümrük Personeli ile Bazı Düzenlemeler Hakkında KHK', kisa: '640 sayılı KHK', metin: 'mevzuat/metin/4.5.640.json', site: true },
  '1.5.5326': { ad: '5326 sayılı Kabahatler Kanunu', kisa: '5326', metin: 'mevzuat/metin/1.5.5326.json', site: true },
  '21.5.3935': { ad: 'Devlet Memurları Disiplin Yönetmeliği', kisa: 'Disiplin Yönetmeliği', metin: 'akademi/metin/21.5.3935.json' },
  '3.5.20112226': { ad: 'Memurların Hastalık Raporları ile Hastalık ve Refakat İzni Yönetmeliği', kisa: 'Hastalık Raporu Yönetmeliği', metin: 'akademi/metin/3.5.20112226.json' },
  '7.5.19075': { ad: 'Kaçakçılık Mahkûmiyeti Kesinleşenlerin Kamuoyuna İlanı Yönetmeliği', kisa: 'Mahkûmiyet İlan Yönetmeliği', metin: 'akademi/metin/7.5.19075.json' },
  '7.5.12555': { ad: 'Sonradan Kontrol ve Riskli İşlemlerin Kontrolü Yönetmeliği', kisa: 'Sonradan Kontrol Yönetmeliği', metin: 'akademi/metin/7.5.12555.json' },
  '7.5.10365': { ad: 'İhracat Yönetmeliği', kisa: 'İhracat Yönetmeliği', metin: 'akademi/metin/7.5.10365.json' },
  '20.5.3350': { ad: 'İthalat Rejimi Kararı (3350)', kisa: 'İthalat Rejimi Kararı', metin: 'mevzuat/metin/20.5.3350.json', site: true },
  '1.5.3577': { ad: '3577 sayılı İthalatta Haksız Rekabetin Önlenmesi Hakkında Kanun', kisa: '3577', metin: 'mevzuat/metin/1.5.3577.json', site: true },
  '9.5.31219': { ad: 'Gümrük Genel Tebliği (Varış Öncesi Gümrük İşlemleri) (Seri No: 1)', kisa: 'Varış Öncesi Tebliği', metin: 'mevzuat/metin/9.5.31219.json', site: true },
  '9.5.22883': { ad: 'Gümrük Genel Tebliği (Nihai Kullanım) (Seri No: 1)', kisa: 'Nihai Kullanım Tebliği', metin: 'mevzuat/metin/9.5.22883.json', site: true },
  '9.5.13084': { ad: 'Gümrük Genel Tebliği (Hariçte İşleme-Geçici İhracat) (Seri No: 1)', kisa: 'Geçici İhracat Tebliği', metin: 'mevzuat/metin/9.5.13084.json', site: true },
  '9.5.13587': { ad: 'Gümrük Genel Tebliği (Gümrük Kontrolü Altında İşleme) (Seri No: 3)', kisa: 'Kontrol Altında İşleme Tebliği', metin: 'mevzuat/metin/9.5.13587.json', site: true },
  '9.5.34846': { ad: 'Yetkilendirilmiş Gümrük Müşavirliği Tebliği', kisa: 'Yetkilendirilmiş Müşavirlik Tebliği', metin: 'mevzuat/metin/9.5.34846.json', site: true },
  '9.5.15732': { ad: 'Onaylanmış Kişi Statüsüne İlişkin Gümrük Genel Tebliği (Sıra No: 1)', kisa: 'Onaylanmış Kişi Tebliği', metin: 'mevzuat/metin/9.5.15732.json', site: true },
  '9.5.39511': { ad: 'Posta ve Hızlı Kargo Yoluyla Taşınan Eşyanın Gümrük İşlemlerine İlişkin Tebliğ (Seri No: 1)', kisa: 'Hızlı Kargo Tebliği', metin: 'mevzuat/metin/9.5.39511.json', site: true },
  '9.5.8891': { ad: 'Gümrük Genel Tebliği (Geçici İthalat) (Seri No: 4)', kisa: 'ATA Karnesi Tebliği', metin: 'mevzuat/metin/9.5.8891.json', site: true },
  '9.5.21559': { ad: 'Gümrük Genel Tebliği (Tarife) (Seri No: 14)', kisa: 'BTB Tebliği', metin: 'mevzuat/metin/9.5.21559.json', site: true },
  '9.5.19313': { ad: 'Gümrük Genel Tebliği (Tahsilat İşlemleri) (Seri No: 2)', kisa: 'Tahsilat Tebliği', metin: 'mevzuat/metin/9.5.19313.json', site: true },
  '9.5.14931': { ad: 'Geçici İthal Edilen Kara Taşıtlarına İlişkin Gümrük Genel Tebliği (Seri No: 1)', kisa: 'Kara Taşıtları Tebliği', metin: 'mevzuat/metin/9.5.14931.json', site: true },
  '9.5.23812': { ad: 'Gümrük Genel Tebliği (Transit Rejimi) (Seri No: 4)', kisa: 'Transit Tebliği', metin: 'mevzuat/metin/9.5.23812.json', site: true },
  '9.5.14635': { ad: 'Gümrük Genel Tebliği (TIR İşlemleri) (Seri No: 1)', kisa: 'TIR Tebliği', metin: 'mevzuat/metin/9.5.14635.json', site: true },
  '1.3.1567': { ad: '1567 sayılı Türk Parasının Kıymetini Koruma Hakkında Kanun', kisa: '1567 sayılı Kanun', metin: 'mevzuat/metin/1.3.1567.json', site: true },
  '1.5.5549': { ad: 'Suç Gelirlerinin Aklanmasının Önlenmesi Hakkında Kanun', kisa: '5549 sayılı Kanun', metin: 'mevzuat/metin/1.5.5549.json', site: true },
  '1.3.815': { ad: '815 sayılı Kabotaj Kanunu', kisa: 'Kabotaj Kanunu', metin: 'mevzuat/metin/1.3.815.json', site: true },
  '9.5.11304': { ad: 'Hariçte İşleme Rejimi Tebliği (İhracat: 2007/5)', kisa: 'Hariçte İşleme Tebliği', metin: 'mevzuat/metin/9.5.11304.json', site: true },
  '20.5.8914391': { ad: 'Türk Parası Kıymetini Koruma Hakkında 32 Sayılı Karar', kisa: '32 sayılı Karar', metin: 'mevzuat/metin/20.5.8914391.json', site: true },
  '9.5.24798': { ad: 'İhracat Bedelleri Hakkında Tebliğ (Tebliğ No: 2018-32/48)', kisa: 'İhracat Bedelleri Tebliği', metin: 'mevzuat/metin/9.5.24798.json', site: true },
  '9.5.10868': { ad: 'Dahilde İşleme Rejimi Tebliği (İhracat: 2006/12)', kisa: 'Dahilde İşleme Tebliği', metin: 'mevzuat/metin/9.5.10868.json', site: true },
  '1.3.6136': { ad: '6136 sayılı Ateşli Silahlar ve Bıçaklar ile Diğer Aletler Hakkında Kanun', kisa: '6136 sayılı Kanun', metin: 'mevzuat/metin/1.3.6136.json', site: true },
  '1.3.2313': { ad: '2313 sayılı Uyuşturucu Maddelerin Murakabesi Hakkında Kanun', kisa: '2313 sayılı Kanun', metin: 'mevzuat/metin/1.3.2313.json', site: true },
  '1.5.2863': { ad: '2863 sayılı Kültür ve Tabiat Varlıklarını Koruma Kanunu', kisa: '2863 sayılı Kanun', metin: 'mevzuat/metin/1.5.2863.json', site: true },
  '9.5.18454': { ad: 'Limanlar Arası Deniz Taşımalarında Gümrük Gözetim ve Kontrolü Tebliği', kisa: 'Deniz Gözetim Tebliği', metin: 'mevzuat/metin/9.5.18454.json', site: true },
  '3.5.51806': { ad: 'Dış Hatlara Sefer Yapan Gemilere Giriş ve Çıkışın Düzenlenmesi Hakkında Yönetmelik', kisa: 'Gemilere Giriş Yönetmeliği', metin: 'mevzuat/metin/3.5.51806.json', site: true },
  'gnl-2024-1-2': { ad: 'Nakit Kontrolleri Genelgesi (2024/1)', kisa: 'Nakit Genelgesi', metin: 'akademi/metin/gnl-2024-1-2.json', site: false },
  '7.5.31524': { ad: 'Ticaret Bakanlığı Döner Sermaye İşletmesi Yönetmeliği', kisa: 'Döner Sermaye Yönetmeliği', metin: 'mevzuat/metin/7.5.31524.json', site: true },
  '7.5.19507': { ad: '5607 sayılı Kanuna Göre Elkonulan Akaryakıtın Teslimi, Muhafazası ve Tasfiyesi Yönetmeliği', kisa: 'Kaçak Akaryakıt Yönetmeliği', metin: 'mevzuat/metin/7.5.19507.json', site: true },
  '1.5.7223': { ad: '7223 sayılı Ürün Güvenliği ve Teknik Düzenlemeler Kanunu', kisa: '7223 sayılı Kanun', metin: 'mevzuat/metin/1.5.7223.json', site: true },
  '9.5.12254': { ad: 'Bedelsiz İhracata İlişkin Tebliğ (İhracat: 2008/12)', kisa: 'Bedelsiz İhracat Tebliği', metin: 'mevzuat/metin/9.5.12254.json', site: true },
  '1.5.5237': { ad: '5237 sayılı Türk Ceza Kanunu', kisa: 'Türk Ceza Kanunu', metin: 'mevzuat/metin/1.5.5237.json', site: true },
  '1.5.5271': { ad: '5271 sayılı Ceza Muhakemesi Kanunu', kisa: 'Ceza Muhakemesi Kanunu', metin: 'mevzuat/metin/1.5.5271.json', site: true },
  '7.5.8203': { ad: 'Adlî ve Önleme Aramaları Yönetmeliği', kisa: 'Arama Yönetmeliği', metin: 'akademi/metin/7.5.8203.json', site: false },
  '7.5.8197': { ad: 'Yakalama, Gözaltına Alma ve İfade Alma Yönetmeliği', kisa: 'Yakalama Yönetmeliği', metin: 'akademi/metin/7.5.8197.json', site: false },
  '7.5.38592': { ad: 'Ticaret Bakanlığı Yer Değiştirme Yönetmeliği', kisa: 'Yer Değiştirme Yönetmeliği', metin: 'mevzuat/metin/7.5.38592.json', site: true },
  '1.5.7315': { ad: '7315 sayılı Güvenlik Soruşturması ve Arşiv Araştırması Kanunu', kisa: 'Güvenlik Soruşturması Kanunu', metin: 'akademi/metin/1.5.7315.json', site: false },
  '7.5.15828': { ad: 'Tebligat Kanununun Uygulanmasına Dair Yönetmelik', kisa: 'Tebligat Yönetmeliği', metin: 'mevzuat/metin/7.5.15828.json', site: true },
  '1.5.6563': { ad: '6563 sayılı Elektronik Ticaretin Düzenlenmesi Hakkında Kanun', kisa: 'Elektronik Ticaret Kanunu', metin: 'mevzuat/metin/1.5.6563.json', site: true },
  '7.5.33899': { ad: 'Devlet Arşiv Hizmetleri Hakkında Yönetmelik', kisa: 'Devlet Arşiv Yönetmeliği', metin: 'akademi/metin/7.5.33899.json', site: false },
  '1.5.5429': { ad: '5429 sayılı Türkiye İstatistik Kanunu', kisa: 'Türkiye İstatistik Kanunu', metin: 'akademi/metin/1.5.5429.json', site: false },
  '1.5.6585': { ad: '6585 sayılı Perakende Ticaretin Düzenlenmesi Hakkında Kanun', kisa: 'Perakende Ticaret Kanunu', metin: 'akademi/metin/1.5.6585.json', site: false },
  '1.5.6502': { ad: 'Tüketicinin Korunması Hakkında Kanun', kisa: '6502 Tüketici', metin: 'akademi/metin/1.5.6502.json', site: false },
  '1.5.1163': { ad: 'Kooperatifler Kanunu', kisa: '1163 Kooperatifler', metin: 'akademi/metin/1.5.1163.json', site: false },
  '1.5.5362': { ad: 'Esnaf ve Sanatkârlar Meslek Kuruluşları Kanunu', kisa: '5362 Esnaf', metin: 'akademi/metin/1.5.5362.json', site: false },
  '19.5.2': { ad: 'Genel Kadro ve Usûlü Hakkında Cumhurbaşkanlığı Kararnamesi', kisa: '2 sayılı CBK', metin: 'akademi/metin/19.5.2.json', site: false },
  '19.5.3': { ad: 'Üst Kademe Kamu Yöneticileri ile Kamu Kurum ve Kuruluşlarında Atama Usûllerine Dair Cumhurbaşkanlığı Kararnamesi', kisa: '3 sayılı CBK', metin: 'akademi/metin/19.5.3.json', site: false },
  '7.5.9815': { ad: 'Merkezî Yönetim Harcama Belgeleri Yönetmeliği', kisa: 'Harcama Belgeleri Yönetmeliği', metin: 'akademi/metin/7.5.9815.json', site: false },
  '21.5.200611058': { ad: 'Kamu Zararlarının Tahsiline İlişkin Usul ve Esaslar Hakkında Yönetmelik', kisa: 'Kamu Zararı', metin: 'akademi/metin/21.5.200611058.json', site: false },
  '3.5.85743': { ad: 'Devlet Memurlarının Şikâyet ve Müracaatları Hakkında Yönetmelik', kisa: 'Şikâyet ve Müracaat', metin: 'akademi/metin/3.5.85743.json', site: false },
  '21.5.10108': { ad: 'Devlet Memurlarının Yarım Zamanlı Çalışma Hakkının Kullanımına İlişkin Yönetmelik', kisa: 'Yarım Zamanlı Çalışma', metin: 'akademi/metin/21.5.10108.json', site: false },
  '21.5.836525': { ad: 'Devlet Memurlarının Yer Değiştirme Suretiyle Atanmalarına İlişkin Yönetmelik', kisa: 'Yer Değiştirme (Genel)', metin: 'akademi/metin/21.5.836525.json', site: false },
  '3.5.77756': { ad: 'Yetiştirilmek Amacıyla Yurt Dışına Gönderilecek Devlet Memurları Hakkında Yönetmelik', kisa: 'Yurt Dışında Yetiştirme', metin: 'akademi/metin/3.5.77756.json', site: false },
  '21.5.20023975': { ad: 'Kamu Görevlerine İlk Defa Atanacaklar İçin Yapılacak Sınavlar Hakkında Genel Yönetmelik', kisa: 'İlk Atama Sınavları', metin: 'akademi/metin/21.5.20023975.json', site: false },
  '21.5.715754': { ad: 'Sözleşmeli Personel Çalıştırılmasına İlişkin Esaslar', kisa: 'Sözleşmeli Personel', metin: 'akademi/metin/21.5.715754.json', site: false },
  '1.5.5957': { ad: '5957 sayılı Sebze ve Meyveler ile Yeterli Arz ve Talep Derinliği Bulunan Diğer Malların Ticaretinin Düzenlenmesi Hakkında Kanun', kisa: 'Hal Kanunu', metin: 'akademi/metin/1.5.5957.json', site: false },
  '1.5.5300': { ad: '5300 sayılı Tarım Ürünleri Lisanslı Depoculuk Kanunu', kisa: 'Lisanslı Depoculuk', metin: 'akademi/metin/1.5.5300.json', site: false },
  '7.5.20237': { ad: 'Mesafeli Sözleşmeler Yönetmeliği', kisa: 'Mesafeli Sözleşmeler', metin: 'akademi/metin/7.5.20237.json', site: false },
  '7.5.20444': { ad: 'İş Yeri Dışında Kurulan Sözleşmeler Yönetmeliği', kisa: 'İş Yeri Dışı Satış', metin: 'akademi/metin/7.5.20444.json', site: false },
  '7.5.19819': { ad: 'Fiyat Etiketi Yönetmeliği', kisa: 'Fiyat Etiketi', metin: 'akademi/metin/7.5.19819.json', site: false },
  '7.5.19782': { ad: 'Garanti Belgesi Yönetmeliği', kisa: 'Garanti Belgesi', metin: 'akademi/metin/7.5.19782.json', site: false },
  '7.5.19783': { ad: 'Satış Sonrası Hizmetler Yönetmeliği', kisa: 'Satış Sonrası Hizmetler', metin: 'akademi/metin/7.5.19783.json', site: false },
  '7.5.39730': { ad: 'Tüketici Hakem Heyetleri Yönetmeliği', kisa: 'Tüketici Hakem Heyeti', metin: 'akademi/metin/7.5.39730.json', site: false },
  '9.5.29011': { ad: 'Tasfiye Genel Tebliği (Kaçak Eşya ve Taşıtlar, Seri No: 1)', kisa: 'Kaçak Eşya Tasfiyesi', metin: 'mevzuat/metin/9.5.29011.json', site: true },
  '9.5.19624': { ad: 'Tasfiye Genel Tebliği (Elektronik İhale, Seri No: 1)', kisa: 'Elektronik İhale', metin: 'akademi/metin/9.5.19624.json', site: false },
  '9.5.23108': { ad: 'Sınır Ticaretinin Uygulanmasına İlişkin Tebliğ (İhracat: 2016/11)', kisa: 'Sınır Ticareti Tebliği', metin: 'mevzuat/metin/9.5.23108.json', site: true },
  '9.5.8791': { ad: 'İhracat Sayılan Satış ve Teslimler Hakkında Tebliğ (İhracat: 2005/2)', kisa: 'İhracat Sayılan Satış', metin: 'mevzuat/metin/9.5.8791.json', site: true },
  '7.5.12917': { ad: 'Mal Alımı İhaleleri Uygulama Yönetmeliği', kisa: 'Mal Alımı İhaleleri', metin: 'akademi/metin/7.5.12917.json', site: false },
  '7.5.12918': { ad: 'Hizmet Alımı İhaleleri Uygulama Yönetmeliği', kisa: 'Hizmet Alımı İhaleleri', metin: 'akademi/metin/7.5.12918.json', site: false },
  '21.5.4269': { ad: 'Ürünlerin Piyasa Gözetimi ve Denetimi Çerçeve Yönetmeliği', kisa: 'Piyasa Gözetimi ve Denetimi', metin: 'akademi/metin/21.5.4269.json', site: false },
  '9.5.23598': { ad: 'İhracat 2017/4: Vergi, Resim ve Harç İstisnası Tebliği', kisa: 'Vergi, Resim ve Harç İstisnası', metin: 'mevzuat/metin/9.5.23598.json', site: true },
  '1.5.5174': { ad: '5174 sayılı Türkiye Odalar ve Borsalar Birliği ile Odalar ve Borsalar Kanunu', kisa: '5174 Odalar ve Borsalar', metin: 'akademi/metin/1.5.5174.json', site: false },
  '1.5.4572': { ad: '4572 sayılı Tarım Satış Kooperatif ve Birlikleri Hakkında Kanun', kisa: '4572 Tarım Satış Kooperatifleri', metin: 'akademi/metin/1.5.4572.json', site: false },
  '1.5.3996': { ad: '3996 sayılı Yap-İşlet-Devret Kanunu', kisa: '3996 Yap-İşlet-Devret', metin: 'akademi/metin/1.5.3996.json', site: false },
  '7.5.38396': { ad: 'Genel Ürün Güvenliği Yönetmeliği', kisa: 'Genel Ürün Güvenliği', metin: 'mevzuat/metin/7.5.38396.json', site: true },
  '7.5.42348': { ad: 'Uzaktan İletişim Araçları Yoluyla Piyasaya Arz Edilen Ürünlerin Piyasa Gözetimi ve Denetimi Yönetmeliği', kisa: 'Uzaktan Satışta Ürün Denetimi', metin: 'akademi/metin/7.5.42348.json', site: false },
  '7.5.29033': { ad: 'Elektronik Tebligat Yönetmeliği', kisa: 'Elektronik Tebligat', metin: 'akademi/metin/7.5.29033.json', site: false },
  '21.5.4022': { ad: 'Uygunluk Değerlendirme Kuruluşları ve Onaylanmış Kuruluşlar Yönetmeliği', kisa: 'Onaylanmış Kuruluşlar', metin: 'akademi/metin/21.5.4022.json', site: false },
  '7.5.34473': { ad: 'Serbest Bölgeler Uygulama Yönetmeliği', kisa: 'Serbest Bölgeler Uygulama', metin: 'mevzuat/metin/7.5.34473.json', site: true },
  '7.5.13519': { ad: 'Gümrük Laboratuvarlarının Faaliyetleri Hakkında Yönetmelik', kisa: 'Gümrük Laboratuvarları', metin: 'mevzuat/metin/7.5.13519.json', site: true },
  '21.5.848422': { ad: 'Resmi Mühür Yönetmeliği', kisa: 'Resmi Mühür', metin: 'akademi/metin/21.5.848422.json', site: false },
  '1.5.5910': { ad: 'Türkiye İhracatçılar Meclisi ile İhracatçı Birliklerinin Kuruluş ve Görevleri Hakkında Kanun', kisa: '5910 TİM ve İhracatçı Birlikleri', metin: 'mevzuat/metin/1.5.5910.json', site: true },
  '21.5.359': { ad: 'Yurtdışında Daimî Görevlere Atanacak Personel Hakkında Yönetmelik', kisa: 'Yurt Dışı Daimî Görev', metin: 'akademi/metin/21.5.359.json', site: false },
  '7.5.42320': { ad: 'Kamu İç Kontrol Yönetmeliği', kisa: 'Kamu İç Kontrol', metin: 'akademi/metin/7.5.42320.json', site: false },
  '7.5.31047': { ad: 'Esnaf ve Sanatkârlar Sicili Yönetmeliği', kisa: 'Esnaf ve Sanatkâr Sicili', metin: 'akademi/metin/7.5.31047.json', site: false },
  '7.5.11965': { ad: 'Esnaf ve Sanatkârlarca Üretilen Mal ve Hizmetlerin Fiyat Tarifeleri Hakkında Yönetmelik', kisa: 'Esnaf Fiyat Tarifeleri', metin: 'akademi/metin/7.5.11965.json', site: false },
  '7.5.9429': { ad: 'Esnaf ve Sanatkâr ile Tacir ve Sanayiciyi Belirleme Koordinasyon Kurulu Yönetmeliği', kisa: 'Esnaf ve Tacir Ayrımı Kurulu', metin: 'akademi/metin/7.5.9429.json', site: false },
  '7.5.12349': { ad: 'Ahilik Haftası Kutlamaları Yönetmeliği', kisa: 'Ahilik Haftası', metin: 'akademi/metin/7.5.12349.json', site: false },
  '7.5.14521': { ad: 'Esnaf ve Sanatkârlar Meslek Kuruluşlarınca Yapılacak Mesleki Eğitim Uygulamalarının Düzenlenmesine Dair Yönetmelik', kisa: 'Esnaf Meslek Eğitimi', metin: 'akademi/metin/7.5.14521.json', site: false },
  '7.5.39276': { ad: 'Kooperatif Bilgi Sistemi Yönetmeliği', kisa: 'Kooperatif Bilgi Sistemi', metin: 'akademi/metin/7.5.39276.json', site: false },
  '7.5.39278': { ad: 'Kooperatifçilik Eğitimi Yönetmeliği', kisa: 'Kooperatifçilik Eğitimi', metin: 'akademi/metin/7.5.39278.json', site: false },
  '7.5.39279': { ad: 'Kooperatiflerde Elektronik Ortamda Yapılacak Genel Kurullara İlişkin Yönetmelik', kisa: 'Kooperatif Elektronik Genel Kurul', metin: 'akademi/metin/7.5.39279.json', site: false },
  '7.5.39277': { ad: 'Kooperatif ve Üst Kuruluşlarının Genel Kurul Toplantılarının Usul ve Esasları ile Bu Toplantılarda Bulundurulacak Bakanlık Temsilcisinin Nitelik ve Görevleri Hakkında Yönetmelik', kisa: 'Kooperatif Genel Kurulu ve Temsilci', metin: 'akademi/metin/7.5.39277.json', site: false },
  '7.5.39331': { ad: 'Kooperatif ve Üst Kuruluşlarının Denetimine Dair Yönetmelik', kisa: 'Kooperatif Denetimi', metin: 'akademi/metin/7.5.39331.json', site: false },
  '7.5.18659': { ad: 'Kooperatifçilik Proje Destek Yönetmeliği', kisa: 'Kooperatif Proje Desteği', metin: 'akademi/metin/7.5.18659.json', site: false },
  '7.5.4883': { ad: 'Sığınak Yönetmeliği', kisa: 'Sığınak Yönetmeliği', metin: 'akademi/metin/7.5.4883.json', site: false },
  '21.5.10810': { ad: 'Afet ve Acil Durum Yönetim Merkezleri Yönetmeliği', kisa: 'Afet Yönetim Merkezleri', metin: 'akademi/metin/21.5.10810.json', site: false },
  '21.5.3033': { ad: 'Kimyasal, Biyolojik, Radyolojik, Nükleer Tehdit ve Tehlikelere Dair Görev Yönetmeliği', kisa: 'KBRN Görev Yönetmeliği', metin: 'akademi/metin/21.5.3033.json', site: false },
  '1.5.2941': { ad: 'Seferberlik ve Savaş Hali Kanunu (2941)', kisa: '2941 Seferberlik', metin: 'akademi/metin/1.5.2941.json', site: false },
  '7.5.38547': { ad: 'Stratejik Planlar, Performans Programları ve Faaliyet Raporları Hakkında Yönetmelik', kisa: 'Stratejik Plan ve Raporlar', metin: 'akademi/metin/7.5.38547.json', site: false },
  '21.5.5529': { ad: 'Gizlilik Dereceli Belgelerde Uygulanacak Usul ve Esaslar Hakkında Yönetmelik', kisa: 'Gizlilik Dereceli Belgeler', metin: 'akademi/metin/21.5.5529.json', site: false },
  '1.5.6085': { ad: 'Sayıştay Kanunu (6085)', kisa: '6085 Sayıştay', metin: 'akademi/metin/1.5.6085.json', site: false },
  '1.5.4857': { ad: 'İş Kanunu (4857)', kisa: '4857 İş Kanunu', metin: 'akademi/metin/1.5.4857.json', site: false },
  '1.5.6356': { ad: 'Toplu İş Sözleşmesi, Grev ve Lokavt (6356)', kisa: '6356 Toplu İş', metin: 'akademi/metin/1.5.6356.json', site: false },
  '1.5.5187': { ad: 'Basın Kanunu (5187)', kisa: '5187 Basın', metin: 'akademi/metin/1.5.5187.json', site: false },
  '1.5.2918': { ad: 'Karayolları Trafik Kanunu (2918)', kisa: '2918 Trafik', metin: 'mevzuat/metin/1.5.2918.json', site: true },
  '7.5.4699': { ad: 'Trafik İşaretleri Hakkında Yönetmelik', kisa: 'Trafik İşaretleri', metin: 'akademi/metin/7.5.4699.json', site: false },
  '7.5.24050': { ad: 'Uygunluk Değerlendirme Kuruluşlarının Akreditasyonu Hakkında Yönetmelik', kisa: 'Akreditasyon Yönetmeliği', metin: 'akademi/metin/7.5.24050.json', site: false },
  '7.5.13398': { ad: 'TİM ve İhracatçı Birlikleri Yönetmeliği', kisa: 'TİM Yönetmeliği', metin: 'mevzuat/metin/7.5.13398.json', site: true },
  '21.5.8510': { ad: 'Seferberlik ve Savaş Hâli Yönetmeliği', kisa: 'Seferberlik Yön.', metin: 'akademi/metin/21.5.8510.json', site: false },
  '7.5.12701': { ad: 'Sözleşmeli Bilişim Personeli Yönetmeliği', kisa: 'Bilişim Personeli', metin: 'akademi/metin/7.5.12701.json', site: false },
  '7.5.11285': { ad: 'Döner Sermayeli İşletmeler Bütçe ve Muhasebe Yönetmeliği', kisa: 'Döner Sermaye Muhasebe', metin: 'akademi/metin/7.5.11285.json', site: false },
  '9.5.22853': { ad: 'Boru Hattı ve Elektrik Teliyle Gelen Eşya (Serbest Dolaşım Seri 15)', kisa: 'Boru Hattı Tebliği', metin: 'mevzuat/metin/9.5.22853.json', site: true },
  '9.5.32700': { ad: 'Antrepolarda Akaryakıt Karıştırma Tebliği (Seri No: 1)', kisa: 'Akaryakıt Karıştırma', metin: 'mevzuat/metin/9.5.32700.json', site: true },
  '9.5.12579': { ad: 'Tarife Bilgisi Tebliği (Tarife Seri No: 11)', kisa: 'Tarife Bilgisi', metin: 'mevzuat/metin/9.5.12579.json', site: true },
  '9.5.40164': { ad: 'Ozon Tabakasını İncelten Maddeler ve Florlu Sera Gazlarının İhracı Tebliği (2023/4)', kisa: 'Ozon İhracat Tebliği', metin: 'mevzuat/metin/9.5.40164.json', site: true },
  '7.5.34507': { ad: 'Zati Demirbaş Tabanca Satışı Yönetmeliği', kisa: 'Zati Tabanca', metin: 'mevzuat/metin/7.5.34507.json', site: true },
  '1.5.6102': { ad: 'Türk Ticaret Kanunu (6102)', kisa: 'Ticaret Kanunu', metin: 'mevzuat/metin/1.5.6102.json', site: true },
  '7.5.34314': { ad: 'Ticaret Bakanlığı Rehberlik ve Teftiş Başkanlığı Yönetmeliği', kisa: 'Teftiş Yönetmeliği', metin: 'mevzuat/metin/7.5.34314.json', site: true },
  '21.5.1025': { ad: 'Kurumlar Arası Geçici Görevlendirme Yönetmeliği', kisa: 'Geçici Görevlendirme', metin: 'akademi/metin/21.5.1025.json', site: false },
  '7.5.42319': { ad: 'Kamu Ön Mali Kontrol Yönetmeliği', kisa: 'Ön Mali Kontrol', metin: 'akademi/metin/7.5.42319.json', site: false },
  '4.5.659': { ad: '659 sayılı KHK: Kamuda Hukuk Hizmetleri', kisa: '659 KHK', metin: 'akademi/metin/4.5.659.json', site: false },
  '3.5.20123327': { ad: 'Vekâlet Ücretlerinin Dağıtımı Yönetmeliği', kisa: 'Vekâlet Ücreti', metin: 'akademi/metin/3.5.20123327.json', site: false },
  '20.5.9903': { ad: 'Yatırımlarda Devlet Yardımları Hakkında Karar (9903)', kisa: 'Yatırım Teşvik', metin: 'akademi/metin/20.5.9903.json', site: false },
  '20.5.5973': { ad: 'İhracat Destekleri Hakkında Karar (5973)', kisa: 'İhracat Destekleri', metin: 'akademi/metin/20.5.5973.json', site: false },
  '20.5.10962': { ad: 'Hizmet İhracatının Tanımlanması ve Desteklenmesi Hakkında Karar (10962)', kisa: 'Hizmet İhracatı', metin: 'akademi/metin/20.5.10962.json', site: false },
  '20.5.5986': { ad: 'E-İhracat Destekleri Hakkında Karar (5986)', kisa: 'E-İhracat Destekleri', metin: 'akademi/metin/20.5.5986.json', site: false },
  '20.5.2635': { ad: 'İhtisas Serbest Bölgelerinde Sağlanacak Destekler Hakkında Karar (2635)', kisa: 'İhtisas Serbest Bölge', metin: 'akademi/metin/20.5.2635.json', site: false },
  '7.5.46306': { ad: 'Ticaret Bakanlığı Disiplin Amirleri Yönetmeliği', kisa: 'Disiplin Amirleri', metin: 'akademi/metin/7.5.46306.json', site: false },
  '7.5.9443': { ad: 'Esnaf ve Sanatkârlar Meslek Kuruluşları Genel Kurul Yönetmeliği', kisa: 'Esnaf Genel Kurulu', metin: 'akademi/metin/7.5.9443.json', site: false },
  '9.5.15071': { ad: 'Kooperatiflerde Bağdaşmayan Görevlere İlişkin Tebliğ', kisa: 'Bağdaşmayan Görevler', metin: 'akademi/metin/9.5.15071.json', site: false },
  '9.5.24043': { ad: 'Kooperatiflerde Birleştirilmiş Olağan Genel Kurul Tebliği', kisa: 'Birleşik Genel Kurul', metin: 'akademi/metin/9.5.24043.json', site: false },
  '9.5.18480': { ad: 'Bağımsız Denetime Tabi Tarım Satış Kooperatif Birlikleri Tebliği', kisa: 'Birliklerin Bağımsız Denetimi', metin: 'akademi/metin/9.5.18480.json', site: false },
  '9.5.42321': { ad: 'Harcama Yetkilileri Hakkında Genel Tebliğ', kisa: 'Harcama Yetkilileri', metin: 'akademi/metin/9.5.42321.json', site: false },
  '9.5.40454': { ad: 'Fazla veya Yersiz Ödenen Aylıklar Tebliği (Muhasebat Sıra No: 83)', kisa: 'Fazla Ödenen Aylık', metin: 'akademi/metin/9.5.40454.json', site: false },
  '9.5.42552': { ad: 'Dış Ticarette Risk Esaslı Kontrol Sistemi Hakkında Tebliğ (2025/28)', kisa: 'TAREKS', metin: 'mevzuat/metin/9.5.42552.json', site: true },
  '9.5.32697': { ad: 'Esnaf ve Sanatkârların Kayıt Olacakları Odaların Tespiti Hakkında Tebliğ', kisa: 'Esnaf Oda Kaydı', metin: 'akademi/metin/9.5.32697.json', site: false },
  '1.4.237': { ad: '237 sayılı Taşıt Kanunu', kisa: 'Taşıt Kanunu', metin: 'akademi/metin/1.4.237.json', site: false },
  '1.3.7126': { ad: '7126 sayılı Sivil Savunma Kanunu', kisa: 'Sivil Savunma', metin: 'akademi/metin/1.3.7126.json', site: false },
  '20.5.6038': { ad: 'Teknik Düzenlemeler Rejimi Kararı (Karar Sayısı: 6038)', kisa: 'Teknik Düzenlemeler Rejimi', metin: 'akademi/metin/20.5.6038.json', site: false },
  '7.5.40282': { ad: 'Dış Ticarette Teknik Düzenlemeler Yönetmeliği', kisa: 'Dış Ticarette Teknik Düzenlemeler', metin: 'mevzuat/metin/7.5.40282.json', site: true },
  '20.5.3351': { ad: 'İthalatta İlave Gümrük Vergisi Uygulanmasına İlişkin Karar (Karar Sayısı: 3351)', kisa: 'İlave Gümrük Vergisi', metin: 'mevzuat/metin/20.5.3351.json', site: true },
  '9.5.40455': { ad: 'Yurt Dışına Gönderilenler İçin Yüklenme Senedi Tebliği (Muhasebat Sıra No: 84)', kisa: 'Yüklenme Senedi', metin: 'akademi/metin/9.5.40455.json', site: false },
  '9.5.39450': { ad: 'Gümrük Genel Tebliği (Gümrük Tarife Cetveli İzahnamesi) (Seri No: 4)', kisa: 'Tarife İzahnamesi', metin: 'mevzuat/metin/9.5.39450.json', site: true },
  '9.5.34111': { ad: 'Gümrük Genel Tebliği (Gümrük Tarife Cetveli Açıklama Notları) (Seri No: 6)', kisa: 'Tarife Açıklama Notları', metin: 'mevzuat/metin/9.5.34111.json', site: true },
  'soz-akct': { ad: 'Türkiye-AKÇT Serbest Ticaret Anlaşması', kisa: 'AKÇT Anlaşması', metin: 'mevzuat/metin/soz-akct.json', site: true },
  'soz-okk-1-95-ek7': { ad: '1/95 sayılı Ortaklık Konseyi Kararı Ek 7 (İdari Yardımlaşma)', kisa: 'AB ile İdari Yardımlaşma', metin: 'akademi/metin/soz-okk-1-95-ek7.json', site: false },
  '9.5.23356': { ad: 'Sayaç İşlemleri Tebliği (Seri No: 1)', kisa: 'Sayaç İşlemleri', metin: 'akademi/metin/9.5.23356.json', site: false },
  '7.5.36232': { ad: 'Ticaret Denetmenliği Yönetmeliği', kisa: 'Ticaret Denetmenliği', metin: 'akademi/metin/7.5.36232.json', site: false },
  '7.5.34780': { ad: 'Ticaret Uzmanlığı Yönetmeliği', kisa: 'Ticaret Uzmanlığı', metin: 'akademi/metin/7.5.34780.json', site: false },
  '7.5.45001': { ad: 'Tüketici Hakem Heyeti Raportörlüğü Yönetmeliği', kisa: 'Hakem Heyeti Raportörlüğü', metin: 'akademi/metin/7.5.45001.json', site: false },
  '7.5.40075': { ad: 'Resmî İstatistik Programı Hazırlama ve Uygulama Yönetmeliği', kisa: 'Resmî İstatistik Programı', metin: 'akademi/metin/7.5.40075.json', site: false },
  '21.5.10809': { ad: 'Afet ve Acil Durum Müdahale Hizmetleri Yönetmeliği', kisa: 'Afet Müdahale Hizmetleri', metin: 'akademi/metin/21.5.10809.json', site: false },
  '7.5.8182': { ad: 'Karayolları Trafik Yönetmeliği', kisa: 'Trafik Yönetmeliği', metin: 'akademi/metin/7.5.8182.json', site: false },
  '1.5.6098': { ad: '6098 sayılı Türk Borçlar Kanunu', kisa: 'Borçlar Kanunu', metin: 'akademi/metin/1.5.6098.json', site: false },
  '1.5.6100': { ad: '6100 sayılı Hukuk Muhakemeleri Kanunu', kisa: 'Hukuk Muhakemeleri', metin: 'akademi/metin/1.5.6100.json', site: false },
  '1.3.2004': { ad: '2004 sayılı İcra ve İflas Kanunu', kisa: 'İcra ve İflas', metin: 'akademi/metin/1.3.2004.json', site: false },
  '9.5.42906': { ad: 'Bazı Tarım Ürünlerinin İhracatında ve İthalatında Ticari Kalite Denetimi Tebliği (2026/21)', kisa: 'Ticari Kalite', metin: 'mevzuat/metin/9.5.42906.json', site: true },
  '2.5.63150': { ad: 'Sivil Savunma ile İlgili Şahsi Mükellefiyet, Tahliye ve Seyrekleştirme, Planlama ve Diğer Hizmetler Tüzüğü', kisa: 'Sivil Savunma Tüzüğü', metin: 'akademi/metin/2.5.63150.json', site: false },
  '9.5.11799': { ad: 'Kamu İç Kontrol Standartları Tebliği', kisa: 'İç Kontrol Standartları', metin: 'akademi/metin/9.5.11799.json', site: false },
  'bkk-2006-10895': { ad: 'Gümrük Birliğinin Uygulanmasına İlişkin Esaslar Hakkında Karar (2006/10895)', kisa: 'Gümrük Birliği Kararı', metin: 'akademi/metin/bkk-2006-10895.json', site: false },
  'bkk-2017-9962': { ad: 'İhracatçılara Hususi Damgalı Pasaport Verilmesi (2017/9962 sayılı Karar)', kisa: 'İhracatçı Pasaportu', metin: 'akademi/metin/bkk-2017-9962.json', site: false },
  'cbg-2019-6': { ad: 'Ticaretin Kolaylaştırılması Koordinasyon Komitesi (2019/6 sayılı Cumhurbaşkanlığı Genelgesi)', kisa: 'Kolaylaştırma Komitesi', metin: 'akademi/metin/cbg-2019-6.json', site: false },
  'cbg-2021-15': { ad: 'Yeşil Mutabakat Eylem Planı (2021/15 sayılı Cumhurbaşkanlığı Genelgesi)', kisa: 'Yeşil Mutabakat', metin: 'akademi/metin/cbg-2021-15.json', site: false },
  'bkk-1999-13812': { ad: 'İhracat, Transit Ticaret, İhracat Sayılan Satış ve Teslimler ile Döviz Kazandırıcı Hizmet ve Faaliyetlerde Vergi, Resim ve Harç İstisnası Hakkında Karar (99/13812)', kisa: 'Vergi, Resim, Harç Kararı', metin: 'akademi/metin/bkk-1999-13812.json', site: false },
  'bkk-1995-7623': { ad: 'İhracat Rejimi Kararı (95/7623)', kisa: 'İhracat Rejimi Kararı', metin: 'akademi/metin/bkk-1995-7623.json', site: false },
  'ihr-1996-31': { ad: 'İhracı Yasak ve Ön İzne Bağlı Mallara İlişkin Tebliğ (İhracat: 96/31)', kisa: 'İhracı Yasak Mallar', metin: 'akademi/metin/ihr-1996-31.json', site: false },
  'ihr-2006-7': { ad: 'İhracı Kayda Bağlı Mallara İlişkin Tebliğ (İhracat: 2006/7)', kisa: 'Kayda Bağlı Mallar', metin: 'akademi/metin/ihr-2006-7.json', site: false },
  '21.5.4021': { ad: '“CE” İşareti Yönetmeliği', kisa: 'CE İşareti', metin: 'akademi/metin/21.5.4021.json', site: false },
  '1.3.5434': { ad: 'Türkiye Cumhuriyeti Emekli Sandığı Kanunu (geçici 205 inci madde)', kisa: 'Emekli Sandığı Kanunu', metin: 'akademi/metin/1.3.5434.json', site: false },
  'gen-5973-ydpa': { ad: 'Yurt Dışı Pazar Araştırması Desteğine İlişkin Genelge (5973)', kisa: 'Pazar Araştırması Desteği', metin: 'akademi/metin/gen-5973-ydpa.json', site: false },
  'gen-5973-kira': { ad: 'Birim Kira Desteğine İlişkin Genelge (5973)', kisa: 'Birim Kira Desteği', metin: 'akademi/metin/gen-5973-kira.json', site: false },
  'gen-5973-tanitim': { ad: 'Tanıtım Desteğine İlişkin Genelge (5973)', kisa: 'Tanıtım Desteği', metin: 'akademi/metin/gen-5973-tanitim.json', site: false },
  'gen-5973-heyet': { ad: 'Sektörel Ticaret Heyeti ve Alım Heyeti Desteklerine İlişkin Genelge (5973)', kisa: 'Ticaret ve Alım Heyeti', metin: 'akademi/metin/gen-5973-heyet.json', site: false },
  'gen-5973-urge': { ad: 'UR-GE Proje Desteğine İlişkin Genelge (5973)', kisa: 'UR-GE Projesi', metin: 'akademi/metin/gen-5973-urge.json', site: false },
  'gen-5973-torg': { ad: 'Tasarım Organizasyonu Desteğine İlişkin Genelge (5973)', kisa: 'Tasarım Organizasyonu', metin: 'akademi/metin/gen-5973-torg.json', site: false },
  'gen-5973-tqtanitim': { ad: 'TURQUALITY® Tanıtım Projesi Desteğine İlişkin Genelge (5973)', kisa: 'TURQUALITY® Tanıtım', metin: 'akademi/metin/gen-5973-tqtanitim.json', site: false },
  'gen-5973-gemi': { ad: 'Gemi ve Yat Sektöründe Faaliyet Gösteren Şirketlere Tasarım Desteğine İlişkin Genelge (5973)', kisa: 'Gemi ve Yat Tasarımı', metin: 'akademi/metin/gen-5973-gemi.json', site: false },
  'gen-5973-ofis': { ad: 'Tasarımcı Şirket ve Tasarım Ofisi Desteğine İlişkin Genelge (5973)', kisa: 'Tasarımcı Şirket ve Ofis', metin: 'akademi/metin/gen-5973-ofis.json', site: false },
  'gen-5973-sirketalim': { ad: 'Şirket ve Marka Alım Desteğine İlişkin Genelge (5973)', kisa: 'Şirket ve Marka Alımı', metin: 'akademi/metin/gen-5973-sirketalim.json', site: false },
  'gen-5973-magaza': { ad: 'Çok Kanallı Zincir Mağaza Desteğine İlişkin Genelge (5973)', kisa: 'Zincir Mağaza Desteği', metin: 'akademi/metin/gen-5973-magaza.json', site: false },
  'gen-5973-yesil': { ad: 'Yeşil Mutabakata Uyum Projesi Desteğine İlişkin Genelge (5973)', kisa: 'Yeşil Mutabakata Uyum Projesi', metin: 'akademi/metin/gen-5973-yesil.json', site: false },
  'gen-5973-marka': { ad: 'Marka ve TURQUALITY® Desteğine İlişkin Genelge (5973)', kisa: 'Marka ve TURQUALITY®', metin: 'akademi/metin/gen-5973-marka.json', site: false },
  '3.5.836061': { ad: 'Aday Memurların Yetiştirilmelerine İlişkin Genel Yönetmelik (83/6061)', kisa: 'Aday Memur Eğitimi (Genel)', metin: 'akademi/metin/3.5.836061.json', site: false },
  '9.5.9475': { ad: 'Gümrük Genel Tebliği (Serbest Dolaşıma Giriş Rejimi) (Seri No: 2)', kisa: 'İşlenmiş Tarım Ürünü Tahlili', metin: 'mevzuat/metin/9.5.9475.json', site: true },
  '9.5.11471': { ad: 'Offset Uygulamalarına İlişkin Tebliğ (İhracat: 2007/6)', kisa: 'Offset Uygulamaları', metin: 'mevzuat/metin/9.5.11471.json', site: true },
  'gen-10962-organizator': { ad: 'Yurt Dışı Etkinlik Organizatörlerinin Yetkilendirilmesi ve Değerlendirilmesi ile Gözlemcilerin Seçimi ve Görevlerine İlişkin Genelge', kisa: 'Yurt Dışı Etkinlik Organizatörleri', metin: 'akademi/metin/gen-10962-organizator.json', site: false },
  '19.5.4': { ad: '4 sayılı Cumhurbaşkanlığı Kararnamesi: Afet ve Acil Durum Yönetimi Başkanlığı bölümü', kisa: '4 sayılı CBK (AFAD)', metin: 'akademi/metin/19.5.4.json', site: false },
  'sbg-2020-4': { ad: 'İhtisas Serbest Bölgelerinde Sağlanacak Destekler Hakkında Karar’ın Uygulama Usul ve Esaslarına İlişkin Genelge (2020/4)', kisa: 'İhtisas Serbest Bölge Genelgesi', metin: 'akademi/metin/sbg-2020-4.json', site: false },
  '7.5.12064': { ad: 'Kontrollü Teslimat Uygulaması Esas ve Usulleri Hakkında Yönetmelik', kisa: 'Kontrollü Teslimat', metin: 'akademi/metin/7.5.12064.json', site: false },
  'bkk-2010-339': { ad: 'İthalatta Kota ve Tarife Kontenjanı İdaresi Hakkında Karar (2010/339)', kisa: 'Kota ve Tarife Kontenjanı', metin: 'akademi/metin/bkk-2010-339.json', site: false },
  'bkk-2009-15581': { ad: 'Gümrükler Muhafaza Genel Müdürlüğünün 4734 sayılı Kanun m.3/b Kapsamındaki Alımlarına İlişkin Esaslar (2009/15581)', kisa: 'Muhafaza Alımları (3/b)', metin: 'akademi/metin/bkk-2009-15581.json', site: false },
  'cbk-2022-6053': { ad: 'Türkiye Afet Müdahale Planı (TAMP) (Karar Sayısı: 6053)', kisa: 'Afet Müdahale Planı', metin: 'akademi/metin/cbk-2022-6053.json', site: false },
  '1.5.5902': { ad: '5902 sayılı Afet ve Acil Durum Yönetimi Başkanlığı ile İlgili Bazı Düzenlemeler Hakkında Kanun', kisa: '5902 sayılı Kanun', metin: 'akademi/metin/1.5.5902.json', site: false },
  '9.5.24588': { ad: 'Esnaf ve Sanatkâr Odaları Arasında veya Esnaf ve Sanatkâr Odaları ile Türkiye Odalar ve Borsalar Birliği Bünyesindeki Odalar Arasında Üye Kayıt Zorunluluğu Bakımından Çıkacak Anlaşmazlıkları Çözümlemek Üzere Oluşturulan Mutabakat Komitelerinin Çalışma Usul ve Esaslarına İlişkin Tebliğ', kisa: 'Mutabakat Komiteleri Tebliği', metin: 'akademi/metin/9.5.24588.json', site: false },
  '9.5.45020': { ad: 'Muhasebat Genel Müdürlüğü Genel Tebliği (Sıra No: 99) (Parasal Sınırlar)', kisa: 'Muhasebat Parasal Sınırlar', metin: 'akademi/metin/9.5.45020.json', site: false },
  'bkk-2007-12362': { ad: 'Esnaf ve Sanatkâr ile Tacir ve Sanayicinin Ayrımına İlişkin Karar (2007/12362)', kisa: 'Esnaf–Tacir Ayrımı', metin: 'akademi/metin/bkk-2007-12362.json', site: false },
  'kk-2019-3': { ad: 'Esnaf ve Sanatkâr ile Tacir ve Sanayiciyi Belirleme Koordinasyon Kurulu Kararı (No: 3)', kisa: 'Esnaf Meslek Kolları Kararı', metin: 'akademi/metin/kk-2019-3.json', site: false },
  'soz-hs-1983': { ad: 'Armonize Mal Tanımı ve Kodlama Sistemi Hakkında Uluslararası Sözleşme (3501 sayılı Kanun)', kisa: 'Armonize Sistem Sözleşmesi', metin: 'akademi/metin/soz-hs-1983.json', site: false },
  'bkk-1983-egitimplani': { ad: 'Devlet Memurları Eğitimi Genel Planı (Resmî Gazete 19/10/1983, 18196)', kisa: 'Memur Eğitimi Genel Planı', metin: 'akademi/metin/bkk-1983-egitimplani.json', site: false },
  'cbk-2024-8971': { ad: 'Armonize Sistem Sınıflandırma Görüşleri (Karar Sayısı: 8971)', kisa: 'Sınıflandırma Görüşleri', metin: 'akademi/metin/cbk-2024-8971.json', site: false },
  'soz-tbt-1995': { ad: 'Ticarette Teknik Engeller Anlaşması (Resmî Gazete 25/2/1995, 22213 mükerrer)', kisa: 'Teknik Engeller Anlaşması', metin: 'akademi/metin/soz-tbt-1995.json', site: false },
  'cbk-2024-9376': { ad: 'İstatistik Pozisyonlarına Bölünmüş Türk Gümrük Tarife Cetveli (Karar Sayısı: 9376)', kisa: 'Tarife Cetveli (9376)', metin: 'akademi/metin/cbk-2024-9376.json', site: false },
  'inkilap-kanunlari': { ad: 'İnkılap kanunları ve ilgili kanunlar (mevzuat.gov.tr)', kisa: 'İnkılap Kanunları', metin: 'akademi/metin/inkilap-kanunlari.json', site: false },
  'kilavuz-sp-2021': { ad: 'Kamu İdareleri İçin Stratejik Planlama Kılavuzu, Sürüm 3.1 (Strateji ve Bütçe Başkanlığı, 2021)', kisa: 'Stratejik Planlama Kılavuzu', metin: 'akademi/metin/kilavuz-sp-2021.json', site: false },
  'etik-2021-81': { ad: 'Kamu Görevlileri Etik Kurulunun 20.09.2021 tarihli ve 2021/81 sayılı İlke Kararı (Sosyal Medya Etik İlkeleri)', kisa: 'Sosyal Medya Etik İlkeleri', metin: 'akademi/metin/etik-2021-81.json', site: false },
  'tuik-dis-ticaret': { ad: 'TÜİK Dış Ticaret İstatistikleri metaverisinin özeti (Ağustos 2026 yayınına göre; kendi cümlelerimizle)', kisa: 'TÜİK metaverisi (özet)', metin: 'akademi/metin/tuik-dis-ticaret.json', site: false },
});
// Sayısal MBS kimliği taşımayan belgelerin gerçek resmî bağlantıları.
const OZEL_KAYNAK = Object.freeze({
  "bkk-1983-egitimplani": "https://www.resmigazete.gov.tr/arsiv/18196.pdf#page=25",
  "bkk-1995-7623": "https://ticaret.gov.tr/data/5b87066213b8761450e18deb/%C4%B0hracat%20Rejim%20Karar%C4%B1.docx",
  "bkk-1999-13812": "https://ticaret.gov.tr/data/5b8701de13b8761450e18d91/99-13812%20VRH%C4%B0%20karar%2005.09.2026.doc",
  "bkk-2006-10895": "https://www.resmigazete.gov.tr/eskiler/2006/09/20060928-2.htm",
  "bkk-2007-12362": "https://resmigazete.gov.tr/eskiler/2007/07/20070721-4.htm",
  "bkk-2009-15581": "https://www.resmigazete.gov.tr/eskiler/2009/11/20091119-6.htm",
  "bkk-2010-339": "https://ticaret.gov.tr/data/5b89b18613b87618846c2306/%C4%B0thalatta%20Kota%20Ve%20Tarife%20Kontenjan%C4%B1%20%C4%B0daresi%20Hakk%C4%B1nda%20Karar.pdf",
  "bkk-2017-9962": "https://ticaret.gov.tr/data/602cfe8a13b876f918da9da3/%C4%B0hracat%C3%A7%C4%B1lara%20Hususi%20Damgal%C4%B1%20Pasaport%20Verilmesine%20%C4%B0li%C5%9Fkin%20Esaslar%20Hakk%C4%B1nda%20Karar.pdf",
  "cbg-2019-6": "https://www.mevzuat.gov.tr/MevzuatMetin/CumhurbaskanligiGenelgeleri/20190413-6.pdf",
  "cbg-2021-15": "https://www.resmigazete.gov.tr/eskiler/2021/07/20210716.pdf#page=69",
  "cbk-2022-6053": "https://www.resmigazete.gov.tr/eskiler/2022/09/20220915-28.pdf",
  "cbk-2024-8971": "https://www.resmigazete.gov.tr/eskiler/2024/09/20240917-1.pdf",
  "cbk-2024-9376": "https://www.resmigazete.gov.tr/eskiler/2024/12/20241230M1-1.pdf",
  "etik-2021-81": "https://www.etik.gov.tr/media/h4ejlnu0/sosyalmedyaetikilkeleri-ilkekarari-2021-81.pdf",
  "gen-10962-organizator": "https://ticaret.gov.tr/data/69aac654269de14590be9f25/0.%20Yurt%20D%C4%B1%C5%9F%C4%B1%20Etkinlik%20Organizat%C3%B6rlerinin%20Yetkilendirilmesi%20ve%20De%C4%9Ferlendirilmesi%20ile%20G%C3%B6zlemcilerin%20Se%C3%A7imi%20ve%20G%C3%B6revlerine%20%C4%B0li%C5%9Fkin%20Genelge.pdf",
  "gen-5973-gemi": "https://ticaret.gov.tr/data/6334204213b8769ec0647ee1/Gemi%20ve%20Yat%20Sekt%C3%B6r%C3%BCnde%20Faaliyet%20G%C3%B6steren%20%C5%9Eirketlere%20Deste%C4%9Fine%20%C4%B0li%C5%9Fkin%20Genelge.pdf",
  "gen-5973-heyet": "https://ticaret.gov.tr/data/63403a7b13b87692b0e3b9cb/Sekt%C3%B6rel%20Ticaret%20Heyeti%20ve%20Al%C4%B1m%20Heyeti%20Desteklerine%20%C4%B0li%C5%9Fkin%20Genelge%2016.11.2026.pdf",
  "gen-5973-kira": "https://ticaret.gov.tr/data/633420e513b8769ec0647ee9/Birim%20Kira%20Deste%C4%9Fine%20%C4%B0li%C5%9Fkin%20Genelge.pdf",
  "gen-5973-magaza": "https://ticaret.gov.tr/data/6373814713b8765e08761cfe/%C3%87ok%20Kanall%C4%B1%20Zincir%20Ma%C4%9Faza%20Deste%C4%9Fine%20%C4%B0li%C5%9Fkin%20Genelge.pdf",
  "gen-5973-marka": "https://ticaret.gov.tr/data/63403c7213b87692b0e3b9d6/Marka%20ve%20TURQUALITY%C2%AE%20Deste%C4%9Fine%20%C4%B0li%C5%9Fkin%20Genelge.pdf",
  "gen-5973-ofis": "https://ticaret.gov.tr/data/63341fc613b8769ec0647ed8/Tasar%C4%B1mc%C4%B1%20%C5%9Eirket%20ve%20Tasar%C4%B1m%20Ofisi%20Deste%C4%9Fine%20%C4%B0li%C5%9Fkin%20Genelge.pdf",
  "gen-5973-sirketalim": "https://ticaret.gov.tr/data/6340408513b87692b0e3ba38/%C5%9Eirket%20ve%20%20Marka%20Al%C4%B1m%20Deste%C4%9Fine%20%C4%B0li%C5%9Fkin%20Genelge.docx",
  "gen-5973-tanitim": "https://ticaret.gov.tr/data/6334210013b8769ec0647eec/Tan%C4%B1t%C4%B1m%20Deste%C4%9Fine%20%C4%B0li%C5%9Fkin%20Genelge.pdf",
  "gen-5973-torg": "https://ticaret.gov.tr/data/6334202113b8769ec0647ede/Tasar%C4%B1m%20Organizasyonu%20Deste%C4%9Fine%20%C4%B0li%C5%9Fkin%20Genelge.pdf",
  "gen-5973-tqtanitim": "https://ticaret.gov.tr/data/637380f913b8765e08761cf9/TURQUALITY%C2%AE%20Tan%C4%B1t%C4%B1m%20Projesi%20Deste%C4%9Fine%20%C4%B0li%C5%9Fkin%20Genelge.pdf",
  "gen-5973-urge": "https://ticaret.gov.tr/data/63341d0f13b8769ec0647ec1/URGE%20Proje%20Deste%C4%9Fine%20%C4%B0li%C5%9Fkin%20Genelge%20%2820.04.2026%29%29.pdf",
  "gen-5973-ydpa": "https://ticaret.gov.tr/data/63403f5e13b87692b0e3b9fe/02.03.2026%20Yurt%20D%C4%B1%C5%9F%C4%B1%20Pazar%20Ara%C5%9Ft%C4%B1rmas%C4%B1%20Deste%C4%9Fine%20%C4%B0li%C5%9Fkin%20Genelge.pdf",
  "gen-5973-yesil": "https://ticaret.gov.tr/data/66a2407413b87634b8ce2b30/Ye%C5%9Fil%20Mutabakata%20Uyum%20Projesi%20Deste%C4%9Fine%20%C4%B0li%C5%9Fkin%20Genelge%2010082026.pdf",
  "gnl-2024-1-2": "https://ticaret.gov.tr/data/65966a8013b876fb4cb76a9d/Nakit%20Kontrolleri%20Genelgesi%20ve%20ekleri.pdf",
  "ihr-1996-31": "https://ticaret.gov.tr/data/5b87071513b8761450e18dfd/%C4%B0hrac%C4%B1%20Yasak%20ve%20%C3%96n%20%C4%B0zne%20Ba%C4%9Fl%C4%B1%20Mallara%20%C4%B0li%C5%9Fkin%20Tebli%C4%9F%20dercedilmi%C5%9F%2006.08.2021.docx",
  "ihr-2006-7": "https://ticaret.gov.tr/data/5b87071513b8761450e18dfd/2025-6%20%C4%B0hrac%C4%B1%20Kayda%20Ba%C4%9Fl%C4%B1%20Mallara%20%C4%B0li%C5%9Fkin%20Tebli%C4%9F-11.09.2025.docx",
  "kilavuz-sp-2021": "https://www.sp.gov.tr/wp-content/uploads/2025/07/0QRaiKamu_Idareleri_Icin_Stratejik_Planlama_Kilavuzu_V3_1_.pdf",
  "kk-2019-3": "https://www.resmigazete.gov.tr/eskiler/2019/02/20190213.pdf#page=38",
  "sbg-2020-4": "https://ticaret.gov.tr/data/5b9b964513b8761cc09f9c21/2020-4%20say%C4%B1l%C4%B1%20Genelge_16.12.2025.pdf",
  "soz-akct": "https://ticaret.gov.tr/data/5b8724ca13b8761450e18efa/T%C3%BCrkiye-AK%C3%87T%20Serbest%20Ticaret%20Anla%C5%9Fmas%C4%B1.pdf",
  "soz-hs-1983": "https://www.wcoomd.org/en/topics/nomenclature/instrument-and-tools/hs_convention.aspx",
  "soz-okk-1-95-ek7": "https://ticaret.gov.tr/data/5b87240b13b8761450e18eea/1_95%20OKKtr.pdf",
  "soz-tbt-1995": "https://www.wto.org/english/docs_e/legal_e/tbt_e.htm",
  "tuik-dis-ticaret": "https://veriportali.tuik.gov.tr/tr/press/58239/metadata",
});
const INKILAP_KAYNAK = Object.freeze({
  "1288": "https://www.mevzuat.gov.tr/mevzuatmetin/1.3.1288.pdf",
  "1353": "https://www.mevzuat.gov.tr/mevzuatmetin/1.3.1353.pdf",
  "2429": "https://www.mevzuat.gov.tr/mevzuatmetin/1.5.2429.pdf",
  "2525": "https://www.mevzuat.gov.tr/mevzuatmetin/1.3.2525.pdf",
  "2590": "https://www.mevzuat.gov.tr/mevzuatmetin/1.3.2590.pdf",
  "2596": "https://www.mevzuat.gov.tr/mevzuatmetin/1.3.2596.pdf",
  "340": "https://www.mevzuat.gov.tr/mevzuatmetin/1.3.340.pdf",
  "341": "https://www.mevzuat.gov.tr/mevzuatmetin/1.3.341.pdf",
  "342": "https://www.mevzuat.gov.tr/mevzuatmetin/1.3.342.pdf",
  "343": "https://www.mevzuat.gov.tr/mevzuatmetin/1.3.343.pdf",
  "430": "https://www.mevzuat.gov.tr/mevzuatmetin/1.3.430.pdf",
  "431": "https://www.mevzuat.gov.tr/mevzuatmetin/1.3.431.pdf",
  "5816": "https://www.mevzuat.gov.tr/mevzuatmetin/1.3.5816.pdf",
  "671": "https://www.mevzuat.gov.tr/mevzuatmetin/1.3.671.pdf",
  "677": "https://www.mevzuat.gov.tr/mevzuatmetin/1.3.677.pdf",
  "697": "https://www.mevzuat.gov.tr/mevzuatmetin/1.3.697.pdf",
  "698": "https://www.mevzuat.gov.tr/mevzuatmetin/1.3.698.pdf",
  "Anayasa": "https://www.mevzuat.gov.tr/mevzuatmetin/1.5.2709.pdf",
});
export const resmiAdres = (belge, madde = '') => {
  if (belge === 'inkilap-kanunlari') { const no = String(madde).split('/')[0]; return Object.hasOwn(INKILAP_KAYNAK, no) ? INKILAP_KAYNAK[no] : null; }
  if (!Object.hasOwn(BELGELER, belge)) return null;
  if (Object.hasOwn(OZEL_KAYNAK, belge)) return OZEL_KAYNAK[belge];
  if (!/^\d+\.\d+\.\d+$/.test(belge)) return null;
  const [tur, tertip, no] = belge.split('.');
  return `https://www.mevzuat.gov.tr/mevzuat?MevzuatNo=${no}&MevzuatTur=${tur}&MevzuatTertip=${tertip}`;
};
// Bu denetim bağlantı biçimini doğrular; erişimi veya hükmün yorumunu doğrulamaz.
export function resmiBagMi(adres) {
  if (typeof adres !== 'string' || /undefined|\s/.test(adres)) return false;
  try {
    const x = new URL(adres);
    return x.protocol === 'https:' && !x.username && !x.password &&
      (/(^|\.)(gov|edu)\.tr$/.test(x.hostname) || ['eur-lex.europa.eu', 'www.wto.org', 'www.wcoomd.org'].includes(x.hostname));
  } catch { return false; }
}
export const dayanakAdi = d => `${BELGELER[d.belge].kisa} m.${d.madde}` + (d.fikra ? ` (${d.fikra})` : '');

/** Gerçek sınav sorusu ile hazırlanmış soru hiçbir yerde aynı adla görünmez. */
export const ETIKET = Object.freeze({
  resmi: 'Resmî çıkmış soru',
  tarz: 'Çıkmış soru tarzında özgün soru',
  ai: 'Yapay zekâ tarafından hazırlanmış özgün soru',
});
export const TURLER = Object.freeze({
  kural: 'Doğrudan bilgi', kavram: 'Kavram', olay: 'Olay', karsilastirma: 'Karşılaştırma', sure: 'Süre', yetki: 'Yetkili makam',
  olumsuz: 'Hangisi değildir?', oncul: 'Öncüllü', eslestirme: 'Eşleştirme', sira: 'Sıralama', yorum: 'Yorum', hesap: 'Hesaplama',
});
export const ZORLUK = Object.freeze({ 1: 'Kolay', 2: 'Orta', 3: 'Zor' });
export const DESTELER = Object.freeze({ sayi: 'Sayılar', sure: 'Süreler', oran: 'Oranlar', makam: 'Yetkili makamlar', kavram: 'Kavramlar' });

/** Dosyadaki soruyu ortak alanlarıyla tamamlar (etiket, geçerlilik tarihi, durum, kaynak). */
export const sorulariAc = dosya => dosya.sorular.map(s => ({ ...dosya.varsayilan, ders: dosya.ders, kaynak: resmiAdres(s.dayanak.belge, s.dayanak.madde), ...s }));

// ---- Ders dizini: sayfa açılırken yalnız bu küçük özet iner, dersin kendisi gerekince eklenir.
/** Bütün derslerin özeti (`data/akademi/dizin.json`). `scripts/akademi-dizin.mjs` yazar; `izle`, dosyaların içerik izini verir. */
export const dizinKur = (dersler, sorular, izle = () => '') => ({
  dersler: dersler.map((r, i) => ({
    id: r.id, ad: r.ad, kisa: r.kisa, belge: r.belge, aciklama: r.aciklama, iz: izle(r.id),
    konular: r.konular.map(k => ({ id: k.id, ad: k.ad, dk: k.dk, ...k.belge ? { belge: k.belge } : {}, gorsel: k.gorsel.ad, kartlar: k.kartlar.map(c => [c.id, c.deste, c.m ?? '']) })),
    sorular: sorulariAc(sorular[i]).map(s => [s.id, s.konu, s.zorluk, s.tur, s.etiket, s.dayanak.belge, s.dayanak.madde, ...s.durum === 'yayinda' ? [] : [s.durum]]),
  })),
});
/** Dizinden ders, konu, kart ve soru kayıtları kurar. Metinleri taşımaz; sayım, süzme ve seçim için yeter. */
export function dizinAc({ dersler: ham }) {
  const dersler = ham.map(({ sorular, konular, ...r }) => ({ ...r, konular: konular.map(k => ({ ...k, gorsel: { ad: k.gorsel }, kartlar: k.kartlar.map(([id, deste, m]) => ({ id, deste, ...m ? { m } : {} })) })) }));
  const konular = dersler.flatMap(r => r.konular.map(k => ({ ...k, ders: r, anahtar: r.id + '-' + k.id })));
  const kartlar = konular.flatMap(k => k.kartlar.map(c => ({ ...c, belge: k.belge ?? k.ders.belge, konu: k.anahtar })));
  const sorular = ham.flatMap(r => r.sorular.map(([id, konu, zorluk, tur, etiket, belge, madde, durum = 'yayinda']) => ({ id, ders: r.id, konu, zorluk, tur, etiket, durum, dayanak: { belge, madde } })));
  return { dersler, konular, kartlar, sorular, soru: new Map(sorular.map(s => [s.id, s])), konu: new Map(konular.map(k => [k.anahtar, k])), kart: new Map(kartlar.map(c => [c.id, c])) };
}
/** İnen dersin metinlerini dizinden kurulan kayıtlara yazar; kayıtlar aynı nesne kaldığı için listeler de dolar. */
export function dersEkle(D, ders, dosya) {
  for (const k of ders.konular) {
    const x = D.konu.get(ders.id + '-' + k.id); if (x) Object.assign(x, k);
    for (const c of k.kartlar) if (D.kart.has(c.id)) Object.assign(D.kart.get(c.id), c);
  }
  for (const s of sorulariAc(dosya)) if (D.soru.has(s.id)) Object.assign(D.soru.get(s.id), s);
}

const duzelt = s => String(s ?? '').replace(/\[\d+\]/g, '').replace(/[’‘´]/g, "'").replace(/\s+/g, ' ').trim();
export const duzMetin = duzelt;
/** Yayın denetimi. Boş liste: soru yayımlanabilir. `madde`, dayanak maddenin güncel metnidir. */
export function soruSorunlari(s, madde) {
  const h = [], sec = s.secenekler ?? [], yanlis = s.yanlis ?? [];
  if (!s.id || !s.ders || !s.konu || !s.alt) h.push('kimlik, ders, konu ya da alt konu eksik');
  if (!s.kok || s.kok.length < 20) h.push('soru metni eksik');
  if (sec.length !== 5 || sec.some(x => !String(x ?? '').trim())) h.push('beş seçenek yok');
  if (new Set(sec.map(x => duzelt(x).toLocaleLowerCase('tr'))).size !== sec.length) h.push('aynı seçenek iki kez var');
  if (sec.some(x => /^(hepsi|hiçbiri|yukarıdakilerin|tümü)/i.test(x))) h.push('“hepsi” ya da “hiçbiri” seçeneği var');
  if (!Number.isInteger(s.dogru) || s.dogru < 0 || s.dogru > 4) h.push('doğru cevap tek ve A–E arasında değil');
  if (!s.neden || s.neden.length < 30) h.push('doğru cevabın açıklaması yok');
  if (yanlis.length !== 5 || yanlis.some((x, i) => (i === s.dogru) !== !x)) h.push('dört yanlış seçeneğin her birinin açıklaması yok');
  if (new Set(yanlis.filter(Boolean)).size < 3) h.push('yanlış seçeneklerin açıklamaları birbirinin aynısı');
  if (!s.ipucu || !s.hafiza) h.push('sınav ipucu ya da hafıza yöntemi yok');
  if (!TURLER[s.tur]) h.push('soru türü tanımsız');
  if (!ZORLUK[s.zorluk]) h.push('zorluk tanımsız');
  if (!ETIKET[s.etiket]) h.push('kaynak türü etiketi yok');
  if (s.etiket === 'resmi' && !(s.sinav?.yil && s.sinav?.kurum && s.sinav?.no && s.sinav?.kaynak)) h.push('resmî çıkmış sorunun sınav bilgisi eksik');
  if (s.tur === 'oncul' && !(s.onculler?.length >= 3)) h.push('öncüller yok');
  if (!gunMu(s.gecerlilik)) h.push('geçerlilik tarihi yok veya geçersiz');
  if (!BELGELER[s.dayanak?.belge] || !s.dayanak?.madde) h.push('hukuki dayanak yok');
  else if (madde === undefined) h.push('dayanak madde güncel metinde yok');
  else if (!s.dayanak.alinti || !duzelt(madde).includes(duzelt(s.dayanak.alinti))) h.push('dayanak alıntısı maddede geçmiyor');
  const kaynakBekliyor = s.kaynak === null && Object.hasOwn(BELGELER, s.dayanak?.belge) && !resmiAdres(s.dayanak.belge, s.dayanak.madde);
  if (!resmiBagMi(s.kaynak) && !kaynakBekliyor) h.push('resmî kaynak bağlantısı yok veya geçersiz');
  return h;
}
/** Maddesi değişen ya da bildirilen kayıtlar yeniden doğrulanana kadar sorulmaz. */
export function yayinda(kayitlar, askida) {
  const madde = new Set((askida?.maddeler ?? []).map(x => x.belge + '/' + x.madde)), soru = new Set(askida?.kayitlar ?? []);
  const belgeler = new Set((askida?.belgeler ?? []).map(x => x.belge));
  return kayitlar.filter(k => {
    const belge = k.dayanak?.belge ?? k.belge;
    return (k.durum ?? 'yayinda') === 'yayinda' && !soru.has(k.id) && !belgeler.has(belge) && !madde.has(belge + '/' + (k.dayanak?.madde ?? k.m));
  });
}

// ---- Tarih
export const gunEkle = (gun, n) => new Date(Date.parse(gun + 'T00:00:00Z') + n * 864e5).toISOString().slice(0, 10);
export const gunFarki = (a, b) => Math.round((Date.parse(b + 'T00:00:00Z') - Date.parse(a + 'T00:00:00Z')) / 864e5);
const gunMu = s => typeof s === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s) && !Number.isNaN(Date.parse(s)) && new Date(s + 'T00:00:00Z').toISOString().slice(0, 10) === s;

// ---- Kayıt
export const bosDurum = () => ({ v: 1, kadro: '', sinav: '', dakika: 45, soru: {}, kart: {}, ders: {}, konu: {}, eksik: {}, denemeler: [], gun: {}, gizli: [], bildirim: [], acik: null });
const nesne = x => x && typeof x === 'object' && !Array.isArray(x);
/** Bozuk ya da yabancı kayıt uygulamayı durdurmaz; tanınan alanlar alınır. */
export function durumTemizle(ham) {
  const d = bosDurum(); if (!nesne(ham) || ham.v !== 1) return d;
  if (typeof ham.kadro === 'string') d.kadro = ham.kadro.slice(0, 60);
  if (gunMu(ham.sinav)) d.sinav = ham.sinav;
  if (Number.isFinite(ham.dakika)) d.dakika = Math.min(600, Math.max(10, Math.round(ham.dakika)));
  for (const [id, x] of Object.entries(nesne(ham.soru) ? ham.soru : {})) if (nesne(x) && Number.isInteger(x.d) && Number.isInteger(x.y) && gunMu(x.g)) d.soru[id] = x;
  for (const [id, x] of Object.entries(nesne(ham.kart) ? ham.kart : {})) if (nesne(x) && Number.isInteger(x.k) && gunMu(x.g)) d.kart[id] = x;
  for (const [id, x] of Object.entries(nesne(ham.ders) ? ham.ders : {})) if (gunMu(x)) d.ders[id] = x;
  for (const [id, x] of Object.entries(nesne(ham.konu) ? ham.konu : {})) if (/^[01]{1,10}$/.test(x)) d.konu[id] = x;
  for (const [id, x] of Object.entries(nesne(ham.eksik) ? ham.eksik : {})) if (Number.isInteger(x)) d.eksik[id] = x;
  for (const [g, n] of Object.entries(nesne(ham.gun) ? ham.gun : {})) if (gunMu(g) && Number.isInteger(n)) d.gun[g] = n;
  if (Array.isArray(ham.denemeler)) d.denemeler = ham.denemeler.filter(x => nesne(x) && gunMu(x.t) && Number.isFinite(x.puan)).slice(-50);
  if (Array.isArray(ham.gizli)) d.gizli = ham.gizli.filter(x => typeof x === 'string').slice(0, 500);
  if (Array.isArray(ham.bildirim)) d.bildirim = ham.bildirim.filter(nesne).slice(-100);
  if (nesne(ham.acik) && Array.isArray(ham.acik.sorular) && nesne(ham.acik.cevap) && Number.isFinite(ham.acik.bitis)) d.acik = { isaret: [], sure: {}, i: 0, ...ham.acik };
  return d;
}
export function durumOku(depo = globalThis.localStorage) { try { return durumTemizle(JSON.parse(depo.getItem(ANAHTAR) ?? 'null')); } catch { return bosDurum(); } }
/** Kayıt yapılamazsa (gizli pencere, dolu alan) false döner; ekran bunu söyler. */
export function durumYaz(d, depo = globalThis.localStorage) { try { depo.setItem(ANAHTAR, JSON.stringify(d)); return true; } catch { return false; } }

// ---- Aralıklı tekrar: aynı gün, sonra 1, 3, 7, 14 ve 30 gün. Sonuca göre ilerler, bekler ya da başa döner.
export const ARALIK = Object.freeze([0, 1, 3, 7, 14, 30]);
export function kartCevapla(d, id, sonuc, bugun) {
  const e = d.kart[id] ?? { k: 0, n: 0 };
  const k = sonuc === 'ogrendim' ? Math.min(e.k + 1, ARALIK.length - 1) : sonuc === 'zorlandim' ? Math.max(1, e.k) : 0;
  d.kart[id] = { k, n: e.n + 1, s: sonuc, g: gunEkle(bugun, sonuc === 'zorlandim' ? Math.max(1, Math.floor(ARALIK[k] / 2)) : ARALIK[k]) };
  d.gun[bugun] = (d.gun[bugun] ?? 0) + 1;
  return d.kart[id];
}
/** Önce günü gelenler (en eskisi başta), sonra hiç görülmeyenler. */
export function kartSirasi(kartlar, d, bugun, { yeni = 10 } = {}) {
  const vade = kartlar.filter(k => d.kart[k.id] && d.kart[k.id].g <= bugun).sort((a, b) => d.kart[a.id].g.localeCompare(d.kart[b.id].g));
  return [...vade, ...kartlar.filter(k => !d.kart[k.id]).slice(0, yeni)];
}

// ---- Soru cevabı ve yanlış defteri
export const SEBEP = Object.freeze({
  bilgi: 'Bilgi eksikliği', kavram: 'Kavram karışıklığı', sayi: 'Süre veya sayı hatası', okuma: 'Soruyu yanlış okuma',
  istisna: 'İstisnayı gözden kaçırma', yorum: 'Mevzuat hükmünü eksik yorumlama',
});
/** Olası yanlış sebebi. Soru türünden ve süreden çıkan bir tahmindir; kesin teşhis diye gösterilmez. */
export function olasiSebep(s, secilen, saniye = 0) {
  if (secilen === null || secilen === undefined) return 'bilgi';
  if (['olumsuz', 'eslestirme'].includes(s.tur) || (saniye > 0 && saniye < 6)) return 'okuma';
  if (['sure', 'hesap'].includes(s.tur)) return 'sayi';
  if (/istisna|dışında|hariç|yalnız/i.test(s.yanlis?.[secilen] ?? '')) return 'istisna';
  if (['karsilastirma', 'kavram', 'yetki', 'sira'].includes(s.tur)) return 'kavram';
  return ['yorum', 'oncul'].includes(s.tur) ? 'yorum' : 'bilgi';
}
export const konuAnahtari = s => s.ders + '-' + s.konu;
export function cevapla(d, s, secilen, { bugun, saniye = 0 } = {}) {
  const dogru = secilen === s.dogru, e = d.soru[s.id] ?? { d: 0, y: 0, k: 0 }, a = konuAnahtari(s);
  const k = dogru ? Math.min(e.k + 1, ARALIK.length - 1) : 0;
  const x = d.soru[s.id] = { ...e, d: e.d + dogru, y: e.y + !dogru, k, g: gunEkle(bugun, ARALIK[k]), t: bugun };
  if (!dogru) Object.assign(x, { h: { v: 2, t: bugun, s: secilen ?? null, z: olasiSebep(s, secilen, saniye) }, u: 0 });
  else if (x.h) x.u = Math.min(2, (e.u ?? 0) + 1); // Yanlıştan sonra iki doğru: öğrenildi.
  d.konu[a] = ((d.konu[a] ?? '') + (dogru ? '1' : '0')).slice(-10);
  d.gun[bugun] = (d.gun[bugun] ?? 0) + 1;
  return dogru;
}
export const YANLIS_DURUM = Object.freeze(['Tekrar gerekiyor', 'Toparlanıyor', 'Öğrenildi']);
export function yanlislar(sorular, d, { konu = '', gun = '', ogrenilen = false } = {}) {
  return sorular.filter(s => { const x = d.soru[s.id]; return x?.h && (ogrenilen || (x.u ?? 0) < 2) && (!konu || konuAnahtari(s) === konu) && (!gun || x.h.t >= gun); })
    .sort((a, b) => d.soru[b.id].h.t.localeCompare(d.soru[a.id].h.t));
}

// ---- Seçim: tohumla tekrarlanabilir karıştırma
export function rastgele(tohum) { let a = tohum >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
export function karistir(dizi, r) { const x = [...dizi]; for (let i = x.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [x[i], x[j]] = [x[j], x[i]]; } return x; }
/** Karma tekrar: konular sırayla dönüşür, aynı konu arka arkaya yığılmaz. Günü gelen ve az görülen öne gelir. */
export function calismaSec(sorular, d, { adet = 10, bugun, tohum = 1 }) {
  const r = rastgele(tohum), oncelik = s => { const x = d.soru[s.id]; return !x ? 1 : x.g <= bugun ? 0 : 2; };
  const kume = new Map();
  for (const s of karistir(sorular, r).sort((a, b) => oncelik(a) - oncelik(b))) { const a = konuAnahtari(s); if (!kume.has(a)) kume.set(a, []); kume.get(a).push(s); }
  const sec = [], sira = [...kume.values()].sort((a, b) => oncelik(a[0]) - oncelik(b[0]));
  while (sec.length < adet && sira.some(x => x.length)) for (const x of sira) { if (x.length && sec.length < adet) sec.push(x.shift()); }
  return sec;
}
export function benzer(s, sorular, d = bosDurum()) {
  const uygun = sorular.filter(x => x.id !== s.id && konuAnahtari(x) === konuAnahtari(s));
  return uygun.sort((a, b) => (b.alt === s.alt) - (a.alt === s.alt) || (d.soru[a.id] ? 1 : 0) - (d.soru[b.id] ? 1 : 0) || a.id.localeCompare(b.id))[0] ?? null;
}

// ---- Deneme sınavı
/** Görevde yükselme denemesinde iki bölüm ayrı kotalanır; eksik soru öteki bölümden alınmaz. */
export function denemeBolumleri(sorular, adet, { ortakDersler, ortakYuzde }) {
  const ortak = new Set(ortakDersler), havuz = [[], []], ortakAdet = Math.round(adet * ortakYuzde / 100);
  for (const s of new Map(sorular.map(s => [s.id, s])).values()) havuz[ortak.has(s.ders) ? 0 : 1].push(s);
  return [ortakAdet, adet - ortakAdet].map((hedef, i) => ({ hedef, adet: Math.min(hedef, havuz[i].length), havuz: havuz[i] }));
}

/** Bir bölümün tam sayı kotalarını, kalan kapasite ve ders paylarına göre tamamlar. */
function bolumKotalari(havuz, adet, pay) {
  const kapasite = new Map();
  for (const s of havuz) kapasite.set(s.ders, (kapasite.get(s.ders) ?? 0) + 1);
  const ders = [...kapasite.keys()], toplam = ders.reduce((a, x) => a + (pay?.[x] ?? 0), 0);
  const hedef = ders.map(x => adet * (toplam ? (pay?.[x] ?? 0) / toplam : 1 / ders.length));
  const kota = ders.map(() => 0);
  for (let n = 0; n < adet; n++) {
    let i = -1;
    for (let j = 0; j < ders.length; j++) {
      if (kota[j] < kapasite.get(ders[j]) && (i < 0 || hedef[j] - kota[j] > hedef[i] - kota[i])) i = j;
    }
    if (i >= 0) kota[i]++;
  }
  return Object.fromEntries(ders.map((x, i) => [x, kota[i]]));
}

/** Soruları derslere eşit (ya da verilen paylarla), ders içinde konulara eşit dağıtır. */
export function denemeKur(sorular, { adet, dakika, simdi, tohum, pay = null, bolum = null, tamKota = null }) {
  if (bolum) {
    const parcalar = denemeBolumleri(sorular, adet, bolum), dagilim = parcalar.map(p => p.adet);
    const sec = parcalar.flatMap((p, i) => denemeKur(p.havuz, { adet: p.adet, dakika, simdi, tohum: (tohum >>> 0) + i, tamKota: bolumKotalari(p.havuz, p.adet, pay) }).sorular);
    return { sorular: sec, cevap: {}, isaret: [], sure: {}, i: 0, basla: simdi, bitis: simdi + dakika * 60000, dakika, dagilim };
  }
  const r = rastgele(tohum), dersler = [...new Set(sorular.map(s => s.ders))], kota = {};
  const n = Math.min(adet, sorular.length), toplam = pay ? dersler.reduce((a, x) => a + (pay[x] ?? 0), 0) : 0;
  for (const x of dersler) kota[x] = tamKota?.[x] ?? Math.floor(n * (toplam ? (pay[x] ?? 0) / toplam : 1 / dersler.length));
  const sec = [];
  for (const x of dersler) {
    const kume = Object.values(Object.groupBy ? Object.groupBy(sorular.filter(s => s.ders === x), s => s.konu) : sorular.filter(s => s.ders === x).reduce((a, s) => ((a[s.konu] ??= []).push(s), a), {})).map(l => karistir(l, r));
    for (let i = 0; i < kota[x] && kume.some(l => l.length);) for (const l of kume) if (l.length && i < kota[x]) { sec.push(l.shift()); i++; }
  }
  const var_ = new Set(sec.map(s => s.id));
  for (const s of karistir(sorular, r)) { if (sec.length >= n) break; if (!var_.has(s.id)) sec.push(s); }
  return { sorular: sec.sort((a, b) => dersler.indexOf(a.ders) - dersler.indexOf(b.ders)).map(s => s.id), cevap: {}, isaret: [], sure: {}, i: 0, basla: simdi, bitis: simdi + dakika * 60000, dakika };
}
export const kalanSure = (a, simdi) => Math.max(0, a.bitis - simdi);
/** Puan kuralı seçilen ilandan gelir. Boş kural: her doğru eşit puan, yanlış doğruyu götürmez. */
export const puanla = (dogru, yanlis, toplam, kural = {}) => {
  const net = dogru - (kural.goturen ? yanlis / kural.goturen : 0);
  return toplam ? Math.max(0, Math.round(net / toplam * (kural.tam ?? 100) * 100) / 100) : 0;
};
export function denemeRapor(a, bul, { kural = {}, onceki = null } = {}) {
  const say = () => ({ d: 0, y: 0, b: 0, ms: 0 }), top = say(), ders = {}, konu = {};
  const satir = a.sorular.map(bul).filter(Boolean).map(s => {
    const c = a.cevap[s.id], sonuc = c === undefined || c === null ? 'b' : c === s.dogru ? 'd' : 'y', ms = a.sure[s.id] ?? 0;
    for (const x of [top, ders[s.ders] ??= say(), konu[konuAnahtari(s)] ??= say()]) { x[sonuc]++; x.ms += ms; }
    return { id: s.id, secilen: c ?? null, sonuc, ms };
  });
  const n = satir.length, oran = x => x.d / (x.d + x.y + x.b), sirali = Object.entries(konu).sort((x, y) => oran(x[1]) - oran(y[1]) || y[1].y - x[1].y);
  const puan = puanla(top.d, top.y, n, kural);
  return { ...top, toplam: n, puan, ders, konu, satir, ort: n ? Math.round(top.ms / n / 1000) : 0,
    zayif: sirali.filter(x => oran(x[1]) < 0.7).slice(0, 3).map(x => x[0]), guclu: sirali.filter(x => oran(x[1]) >= 0.7).reverse().slice(0, 3).map(x => x[0]),
    fark: onceki ? Math.round((puan - onceki.puan) * 100) / 100 : null };
}

// ---- Akıllı Eksik Tamamlama Sistemi
export const EKSIK_ADIM = Object.freeze(['ozet', 'sema', 'kart', 'kolay', 'orta', 'zor', 'tekrar']);
/** Son beş cevapta en az iki yanlış varsa konu eksik sayılır. Son üç cevap doğruysa gereksiz tekrar verilmez. */
export const eksikMi = s => { const x = (s ?? '').slice(-5); return (x.match(/0/g) ?? []).length >= 2 && !x.endsWith('111'); };
export const eksikKonular = d => Object.keys(d.konu).filter(k => eksikMi(d.konu[k])).sort((a, b) => basari(d.konu[a]) - basari(d.konu[b]));
export const basari = s => s ? (s.match(/1/g) ?? []).length / s.length : 0;
/** İki kolay, bir orta, bir zor soru. Aynı soru iki adımda kullanılmaz; konuda o zorluk yoksa en yakını alınır. */
export function eksikSorulari(sorular) {
  const kalan = [...sorular].sort((a, b) => a.zorluk - b.zorluk || a.id.localeCompare(b.id));
  const kolay = kalan.splice(0, 2), zor = kalan.splice(-1, 1), orta = kalan.splice(Math.max(0, kalan.findIndex(s => s.zorluk === 2)), 1);
  return { kolay, orta, zor };
}

// ---- Çalışma planı
/** Kalan güne, günlük dakikaya ve başarıya göre bugünün işi ve önümüzdeki yedi gün. Her açılışta yeniden hesaplanır. */
export function planKur(d, konular, { bugun, vadeliKart = 0, vadeliSoru = 0 }) {
  const kalan = d.sinav ? gunFarki(bugun, d.sinav) : null;
  const acik = konular.filter(k => !d.ders[k.anahtar]), eksik = eksikKonular(d).filter(k => konular.some(x => x.anahtar === k));
  const tekrarDk = Math.min(Math.ceil(d.dakika * .4), Math.ceil(vadeliKart * .4 + vadeliSoru * 1.2));
  // Sınava kalan sürenin son beşte biri tekrar ve denemeye ayrılır.
  const dersGunu = kalan === null ? acik.length : Math.max(1, Math.floor(kalan * .8)), gunde = acik.length ? Math.max(1, Math.ceil(acik.length / dersGunu)) : 0;
  const bugunIs = [];
  if (vadeliKart) bugunIs.push({ tur: 'kart', ad: vadeliKart + ' kart tekrarı', dk: Math.ceil(vadeliKart * .4) });
  if (eksik.length) bugunIs.push({ tur: 'eksik', konu: eksik[0], dk: 15 });
  let kalanDk = Math.max(0, d.dakika - tekrarDk - (eksik.length ? 15 : 0));
  acik.slice(0, Math.max(1, gunde)).forEach((k, i) => { if (i === 0 || kalanDk >= k.dk) { bugunIs.push({ tur: 'ders', konu: k.anahtar, dk: k.dk }); kalanDk -= k.dk; } });
  if (vadeliSoru || !acik.length) bugunIs.push({ tur: 'soru', ad: '10 soruluk karma tekrar', dk: 12 });
  const hafta = Array.from({ length: 7 }, (_, i) => {
    const gun = gunEkle(bugun, i), liste = acik.slice(i * gunde, (i + 1) * gunde).map(k => k.anahtar);
    return { gun, konular: liste, deneme: i === 6 || (kalan !== null && kalan > 0 && i === kalan - 1), sinav: kalan !== null && i === kalan };
  }).filter(x => kalan === null || kalan < 0 || x.gun <= d.sinav);
  const gerekli = acik.reduce((a, k) => a + k.dk, 0), sigan = kalan === null ? null : dersGunu * d.dakika;
  return { kalan, bugun: bugunIs, hafta, gerekli, yetisir: sigan === null || gerekli <= sigan, onerilenDakika: kalan > 0 ? Math.ceil(gerekli / dersGunu) : null };
}

// ---- Seri, hafta ve rozetler: çalışma alışkanlığı içindir, meslekî unvan değildir.
export function seri(d, bugun) { let n = 0, g = d.gun[bugun] ? bugun : gunEkle(bugun, -1); while (d.gun[g]) { n++; g = gunEkle(g, -1); } return n; }
export const HAFTA_HEDEF = 5;
export const haftalik = (d, bugun) => { const g = (new Date(bugun + 'T00:00:00Z').getUTCDay() + 6) % 7; return Array.from({ length: g + 1 }, (_, i) => gunEkle(bugun, -i)).filter(x => d.gun[x]).length; };
export const konuTamam = (d, k) => Boolean(d.ders[k]) && (d.konu[k] ?? '').length >= 5 && basari(d.konu[k]) >= .7;
export function rozetler(d, dersler, bugun) {
  const r = dersler.map(x => ({ id: 'ders-' + x.id, ad: x.kisa + ' Temelleri Tamamlandı', nasil: 'Dersin bütün konularını oku ve her konuda son cevaplarının en az %70’ini doğru yap.', var: x.konular.every(k => konuTamam(d, x.id + '-' + k.id)) }));
  const n = d.denemeler.length, iyi = d.denemeler.some(x => x.puan >= 70), s = seri(d, bugun);
  r.push({ id: 'deneme-1', ad: 'İlk Deneme', nasil: 'Bir deneme sınavını bitir.', var: n >= 1 }, { id: 'deneme-5', ad: 'Beş Deneme', nasil: 'Beş deneme sınavı bitir.', var: n >= 5 },
    { id: 'deneme-70', ad: '70 ve Üzeri', nasil: 'En az 40 soruluk bir denemede 70 puana ulaş.', var: d.denemeler.some(x => x.puan >= 70 && x.toplam >= 40) }, { id: 'seri-7', ad: 'Yedi Gün Üst Üste', nasil: 'Yedi gün aralıksız çalış.', var: s >= 7 || (d.enSeri ?? 0) >= 7 });
  r.push({ id: 'akademi', ad: 'SAWMUA Akademi Temel Dersleri', nasil: 'En az dört dersin rozetini al ve bir denemede 70 puana ulaş.', var: iyi && r.slice(0, dersler.length).filter(x => x.var).length >= 4 });
  return r;
}

// ---- Çıkmış sorular
/** Yayımlanabilir çıkmış soru kaydı: gerçek kaynağı ve sınav bilgisi olmayan kayıt “resmî” sayılmaz. */
export const cikmisSorunlari = k => [!/^\d{4}$/.test(String(k.yil ?? '')) && 'yıl yok', !k.kurum && 'kurum yok', !resmiBagMi(k.kaynak) && 'resmî kaynak yok', !['acik', 'giris', 'belirsiz'].includes(k.erisim) && 'erişim durumu yok', !gunMu(k.kontrol) && 'kontrol günü yok veya geçersiz'].filter(Boolean);
