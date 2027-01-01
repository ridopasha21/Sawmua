// Mevzuat dizini. Yalnız resmî kaynaklar (5846 sayılı FSEK m.31: resmen yayımlanan mevzuat serbesttir).
// Ticari mevzuat programlarının (ör. satın alınmış külliyat yazılımları) açıklama, dipnot, düzen veya
// veri tabanı içeriği buraya ALINMAZ. Künye alanları yalnız resmî kaynakta görüldüyse doldurulur;
// doğrulanmayan alan null kalır ve arayüzde "doğrulanmadı" olarak görünür.
// kontrol: bağlantının ve künyenin resmî kaynakla son karşılaştırıldığı gün (hukuki tarih değildir).

export const RESMI_ALANLAR = Object.freeze([
  'mevzuat.gov.tr', 'www.mevzuat.gov.tr', 'resmigazete.gov.tr', 'www.resmigazete.gov.tr',
  'ticaret.gov.tr', 'www.ticaret.gov.tr', 'gib.gov.tr', 'www.gib.gov.tr', 'cdn.gib.gov.tr',
  'mevzuat.adalet.gov.tr', 'www.trt.net.tr', 'uygulama.gtb.gov.tr'
]);

const b = o => Object.freeze({ kabul: null, rg: null, yururluk: null, maddeler: null, metin: null, ...o });

const RG_PIL = 'https://www.resmigazete.gov.tr/eskiler/2026/12/20261215-8.htm';
const RG_AKARYAKIT = 'https://www.resmigazete.gov.tr/eskiler/2026/12/20261216-1.pdf#page=1';
const RG_SOGAN = 'https://www.resmigazete.gov.tr/eskiler/2026/12/20261217-3.htm';

const RG_12193 = 'https://www.resmigazete.gov.tr/eskiler/2026/12/20261231-11.pdf';
const RG_GSM_20261225 = 'https://www.resmigazete.gov.tr/eskiler/2026/12/20261225-3.htm';
const RG_12153 = 'https://www.resmigazete.gov.tr/eskiler/2026/12/20261225-16.pdf';

const RG_12139 = 'https://www.resmigazete.gov.tr/eskiler/2026/12/20261224-11.pdf';

const RG_SERI_219 = 'https://www.resmigazete.gov.tr/eskiler/2026/12/20261210-12.htm';

export const BELGELER = Object.freeze([
  b({ id: '12193', tur: 'Cumhurbaşkanı Kararı', ad: 'Muafiyet Kararında değişiklik: araştırma eşyası, muafiyet yaptırımı ve hızlı kargoda temsil', no: '12193', kabul: '2026-12-30',
      rg: { tarih: '2026-12-31', sayi: '33477', mukerrer: false }, yururluk: '2027-01-01',
      url: RG_12193, konu: ['2009/15481', 'muafiyet', 'hızlı kargo', 'posta', 'tek ve maktu vergi', 'dolaylı temsil'], kontrol: '2027-01-02' }),
  b({ id: 'gsm-2026-12-25', tur: 'Yönetmelik', ad: 'Gümrüksüz satış mağazalarında eşya sevki ve iadesi',
      rg: { tarih: '2026-12-25', sayi: '33471', mukerrer: false }, yururluk: '2027-01-25', no: null,
      url: RG_GSM_20261225, konu: ['gümrüksüz satış mağazaları', 'depo', 'sevkiyat', 'iade', 'elektronik bildirim'], kontrol: '2026-12-25' }),
  b({ id: '12153', tur: 'Cumhurbaşkanı Kararı', ad: 'Tasfiye edilecek bazı eşyada ek mali yükümlülük', no: '12153', kabul: '2026-12-24',
      rg: { tarih: '2026-12-25', sayi: '33471', mukerrer: false }, yururluk: '2026-12-25',
      url: RG_12153, konu: ['tasfiye', 'ek mali yükümlülük', 'nispi EMY', '3350', 'II sayılı liste'], kontrol: '2026-12-25' }),

  b({ id: '12139', tur: 'Cumhurbaşkanı Kararı', ad: '12139 sayılı Karar: Kuzey Makedonya STA menşe protokolü', no: '12139', kabul: '2026-12-23',
      rg: { tarih: '2026-12-24', sayi: '33470', mukerrer: false },
      url: RG_12139, konu: ['Kuzey Makedonya', 'STA', 'menşe', 'PEM', 'kümülasyon', 'Protokol 2'], kontrol: '2026-12-24' }),
  b({ id: '219', tur: 'Tebliğ', ad: '2027 gümrük usulsüzlük cezası ve diğer tutarlar (Gümrük İşlemleri Seri No: 219)', no: '219',
      rg: { tarih: '2026-12-10', sayi: '33456', mukerrer: false }, yururluk: '2027-01-01',
      url: RG_SERI_219, konu: ['usulsüzlük cezası', 'taşıt', '241', 'fazla çalışma', 'yeniden değerleme'], kontrol: '2026-12-23' }),
  b({ id: '2026-32', tur: 'Tebliğ', ad: 'Doğal çiçek soğanlarının 2027 yılı ihracat listesi', no: '2026/32',
      rg: { tarih: '2026-12-17', sayi: '33463', mukerrer: false }, yururluk: '2027-01-01',
      url: RG_SOGAN, konu: ['çiçek soğanı', 'salep', 'ihracat', 'kota', 'CITES'], kontrol: '2026-12-21' }),
  b({ id: '12131', tur: 'Cumhurbaşkanı Kararı', ad: 'Akaryakıt ürünlerinde maktu ÖTV değişikliği', no: '12131', kabul: '2026-12-15',
      rg: { tarih: '2026-12-16', sayi: '33462', mukerrer: false }, yururluk: '2026-12-16',
      url: RG_AKARYAKIT, konu: ['ÖTV', 'akaryakıt', 'motorin', 'benzin', 'maktu'], kontrol: '2026-12-21' }),
  b({ id: '12129', tur: 'Cumhurbaşkanı Kararı', ad: 'Malttan üretilen birada asgari maktu ÖTV değişikliği', no: '12129', kabul: '2026-12-12',
      rg: { tarih: '2026-12-13', sayi: '33459', mukerrer: false }, yururluk: '2026-12-13',
      url: 'https://www.resmigazete.gov.tr/eskiler/2026/12/20261213-2.pdf#page=2',
      konu: ['ÖTV', 'asgari maktu', 'malt', 'bira', '2203.00'], kontrol: '2026-12-21' }),
  b({ id: '220', tur: 'Tebliğ', ad: 'Pil ve akümülatör ihtisasında Seri 102 değişikliği', no: '220',
      rg: { tarih: '2026-12-15', sayi: '33461', mukerrer: false }, yururluk: '2026-12-15',
      url: RG_PIL, konu: ['pil', 'akümülatör', 'ihtisas', 'otomotiv', 'Tekirdağ', 'Marmaraereğlisi'], kontrol: '2026-12-21' }),
  b({ id: '4458', tur: 'Kanun', ad: 'Gümrük Kanunu', no: '4458', kabul: '1999-10-27',
      url: 'https://www.mevzuat.gov.tr/mevzuatmetin/1.5.4458.pdf',
      fihrist: 'https://mevzuat.gov.tr/anasayfa/MevzuatFihristDetayIframe?MevzuatTur=1&MevzuatNo=4458&MevzuatTertip=5',
      konu: ['gümrük', 'beyan', 'muayene', 'gümrük vergisi', 'yolcu', 'serbest dolaşım', 'tasfiye'], kontrol: '2026-12-17' }),
  b({ id: 'gumruk-yonetmeligi', tur: 'Yönetmelik', ad: 'Gümrük Yönetmeliği', no: null,
      rg: { tarih: '2009-10-07', sayi: null, mukerrer: true },
      url: 'https://www.mevzuat.gov.tr/MevzuatMetin/yonetmelik/7.5.13472.pdf',
      fihrist: 'https://www.mevzuat.gov.tr/anasayfa/MevzuatFihristDetayIframe?MevzuatTur=7&MevzuatNo=13472&MevzuatTertip=5',
      ilkYayim: 'https://www.resmigazete.gov.tr/eskiler/2009/10/20091007M1-1.htm',
      konu: ['gümrük', 'muayene', 'beyanname', 'yolcu beraberi eşya', 'eşya'], kontrol: '2026-12-17' }),
  b({ id: '5607', tur: 'Kanun', ad: 'Kaçakçılıkla Mücadele Kanunu', no: '5607', kabul: '2007-03-21',
      url: 'https://www.mevzuat.gov.tr/MevzuatMetin/1.5.5607.pdf',
      maddeler: [{ no: '2/1-b', konu: 'Gümrüklenmiş değer: ithalatta CIF, ihracatta FOB, gümrük vergileri eklenir',
                   url: 'https://mevzuat.adalet.gov.tr/mevzuat/103106' }],
      konu: ['kaçakçılık', 'gümrüklenmiş değer', 'KEMT', 'el koyma', 'CIF', 'FOB'], kontrol: '2026-12-17' }),
  b({ id: '4760', tur: 'Kanun', ad: 'Özel Tüketim Vergisi Kanunu', no: '4760',
      url: 'https://gib.gov.tr/mevzuat/kanun/437',
      maddeler: [
        { no: '11', konu: 'ÖTV matrahı ve ölçü birimleri', url: 'https://gib.gov.tr/mevzuat/kanun/437/madde/8010' },
        { no: '12', konu: 'Nispi, asgari maktu ve maktu vergi uygulaması', url: 'https://gib.gov.tr/mevzuat/kanun/437/madde/8016' }],
      konu: ['ÖTV', 'özel tüketim vergisi', 'nispi', 'asgari maktu', 'maktu', 'alkol', 'tütün', 'sigara'], kontrol: '2026-12-17' }),
  b({ id: '3065', tur: 'Kanun', ad: 'Katma Değer Vergisi Kanunu', no: '3065',
      url: 'https://www.gib.gov.tr/mevzuat/kanun/436',
      maddeler: [{ no: '21', konu: 'İthalatta KDV matrahı (gümrük vergisine esas kıymet ve eklenen unsurlar)', url: 'https://www.gib.gov.tr/mevzuat/kanun/436' }],
      konu: ['KDV', 'katma değer vergisi', 'ithalat', 'matrah'], kontrol: '2026-12-17' }),
  b({ id: '2007-13033', tur: 'Bakanlar Kurulu Kararı', ad: 'KDV oranları kararı (2007/13033) ve 7346 sayılı CK ile değişik oranlar', no: '2007/13033',
      yururluk: null,
      url: 'https://cdn.gib.gov.tr/api/gibportal-file/file/getFileResources?objectKey=arsiv%2Fyardim-kaynaklar%2Fyararli-bilgiler%2Fkdv-oranlari.pdf',
      konu: ['KDV', 'oran', 'yüzde 20', '7346'], kontrol: '2026-12-17' }),
  b({ id: '3093', tur: 'Kanun', ad: 'Türkiye Radyo-Televizyon Kurumu Gelirleri Kanunu', no: '3093',
      url: 'https://www.trt.net.tr/bandrol/mevzuat/3093-sayili-turkiye-radyo-televizyon-kurumu-gelirleri-kanunu',
      maddeler: [{ no: '4/a', konu: 'Ticari ithalatta TRT bandrol ücreti', url: 'https://www.trt.net.tr/bandrol/mevzuat/3093-sayili-turkiye-radyo-televizyon-kurumu-gelirleri-kanunu' }],
      konu: ['TRT', 'bandrol', 'cihaz'], kontrol: '2026-12-15' }),
  b({ id: 'ck-2022-5610', tur: 'Cumhurbaşkanı Kararı', ad: 'TRT bandrolüne tabi cihazlar ve bandrol oranları', no: '2022/5610', rg: { tarih: '2022-05-26', sayi: null, mukerrer: false },
      url: 'https://www.trt.net.tr/bandrol/mevzuat/2022-5610-sayili-cumhurbaskani-karari',
      konu: ['TRT', 'bandrol', 'oran', 'televizyon', 'cep telefonu', 'bilgisayar', 'taşıt'], kontrol: '2026-12-18' }),
  b({ id: 'genelge-2015-13', tur: 'Genelge', ad: 'Gümrükler Genel Müdürlüğü Genelgesi 2015/13 (TRT bandrol ücreti)', no: '2015/13',
      url: 'https://ticaret.gov.tr/data/5d483f6c13b8762b40ceaeec/b236eb641bd35273c091b4e13e04bba7.pdf',
      konu: ['TRT', 'bandrol', 'matrah', 'ÖTV', 'KDV'], kontrol: '2026-12-15' }),
  b({ id: '3350', tur: 'Cumhurbaşkanı Kararı', ad: 'İthalat Rejimi Kararı (konsolide)', no: '3350',
      url: 'https://ticaret.gov.tr/ithalat/ithalat-mevzuati/ithalat-rejimi-karari-igv-karari-ve-ithalat-tebligleri/1-ithalat-rejimi-kararikarar-sayisi3350karar-metni-ve-tablolar-konsolide-edilmis-olup-gunceldir',
      konu: ['gümrük vergisi', 'GV', 'Diğer Ülkeler', 'tercihli', 'EMY', 'ek mali yükümlülük'], kontrol: '2026-12-17' }),
  b({ id: '3351', tur: 'Cumhurbaşkanı Kararı', ad: 'İthalatta İlave Gümrük Vergisi Uygulanmasına İlişkin Karar (konsolide)', no: '3351',
      url: 'https://www.ticaret.gov.tr/ithalat/ithalat-mevzuati/ithalat-rejimi-karari-igv-karari-ve-ithalat-tebligleri/2-ithalatta-ilave-gumruk-vergisi-uygulanmasina-iliskin-karar-karar-sayisi-3351-karar-metni-ve-tablolar-konsolide-edilmis-olup-gunceldir',
      konu: ['İGV', 'ilave gümrük vergisi', 'menşe', 'tavan'], kontrol: '2026-12-17' }),
  b({ id: 'ithalat-2026-9', tur: 'Tebliğ', ad: 'Kullanılmış veya Yenileştirilmiş Eşya İthalatına İlişkin Tebliğ (İthalat: 2026/9)', no: '2026/9',
      rg: { tarih: '2025-12-31', sayi: '33124', mukerrer: true }, yururluk: '2026-01-01', url: 'https://www.resmigazete.gov.tr/eskiler/2025/12/20251231M3-14.pdf',
      konu: ['kullanılmış makine', 'ikinci el makine', 'yenileştirilmiş', 'izin belgesi', '0970', '0962', 'yatırım teşvik belgesi', 'birim kıymet'], kontrol: '2026-12-26' }),
  b({ id: '10781', tur: 'Cumhurbaşkanı Kararı', ad: '2026 Türk Gümrük Tarife Cetveli', no: '10781',
      rg: { tarih: '2025-12-30', sayi: '33123', mukerrer: true }, yururluk: '2026-01-01',
      url: 'https://www.ticaret.gov.tr/gumruk-islemleri/mevzuat/cumhurbaskanligi-karari-bkk',
      konu: ['GTİP', 'tarife', 'sınıflandırma', 'TGTC'], kontrol: '2026-12-15' }),
  b({ id: 'yolcu-muafiyetleri', tur: 'Bakanlık bilgi sayfası', ad: 'Yolcu muafiyetleri (Ek-9 miktarları)', no: null,
      url: 'https://ticaret.gov.tr/gumruk-islemleri/sikca-sorulan-sorular/bireysel/yolcu-muafiyetleri',
      konu: ['yolcu', 'muafiyet', 'Ek-9', 'sigara', 'alkol', 'çay', 'tütün'], kontrol: '2026-12-15' }),
  b({ id: 'tara', tur: 'Resmî uygulama', ad: 'TARA · Türk Gümrük Tarifesi arama (güncel önlemler ve vergiler)', no: null,
      url: 'https://uygulama.gtb.gov.tr/Tara/TarifeBasitArama',
      konu: ['GTİP', 'izin', 'belge', 'önlem', 'vergi', 'tarife'], kontrol: '2026-12-15' }),
]);

// Resmî Gazete'de yayımlanan ve uygulamayı etkileyen değişiklikler. Yalnız resmî kaynağı görülen kayıtlar.
export const DEGISIKLIKLER = Object.freeze([
  { tarih: '2026-12-31', yururluk: '2027-01-01', belge: '12193',
    ozet: '2009/15481 sayılı Kararın 62, 107 ve 126 ncı maddeleri değişti. Posta ya da hızlı kargoyla gelen, brüt 30 kilogramı ve 30 Avro’yu geçmeyen, ticari olmayan araştırma ve geliştirme eşyasında tek ve maktu vergi uygulanır (m.62/7). m.107’ye aykırılıkta m.112 uygulanmaz (m.107/10). Hızlı kargo şirketinin basitleştirilmiş beyanla temsil edebileceği eşya genişledi (m.126/1-a).',
    url: RG_12193, durum: 'elle-kontrol', uygulamada: 'm.62/7’deki eşyanın cinsini ve kimlerin getirebileceğini Ticaret Bakanlığı belirler (m.62/8); bu belirleme yapılmadan eşyanın kapsama girdiği kesin sayılmaz. m.126/1-a’nın 11 numaralı alt bendindeki eşya da Bakanlıkça belirlenir.' },
  { tarih: '2026-12-25', yururluk: '2027-01-25', belge: 'gsm-2026-12-25',
    ozet: 'Yönetmeliğin m.15/4 ve m.17/2 hükümleri değişti, m.15/7 kaldırıldı. Aynı gümrük müdürlüğünün denetimindeki firma depo ve mağazaları arasındaki sevk veya iade ile mağazalar arası sevkte elektronik bildirim yapılır; gün içi sevkler en geç izleyen iş günü sonunda elektronik onayla tamamlanır.',
    url: RG_GSM_20261225, durum: 'kapsam-disi', uygulamada: 'Depo giriş ve çıkışında yetkilendirilmiş gümrük müşaviri tespiti yapılır, işletmeci stok kayıtlarını düzeltir. Düzenleme 25.01.2027’de yürürlüğe girer. Yolcu muafiyetini veya genel ithalat vergisi hesabını değiştirmez.' },
  { tarih: '2026-12-25', yururluk: '2026-12-25', belge: '12153',
    ozet: '4458 sayılı Kanuna göre tasfiye edilecek 3350 sayılı Kararın eki II sayılı liste kapsamındaki eşyaya, aynı Kararda öngörülen nispi ek mali yükümlülük uygulanır. 25 Aralık itibarıyla işlemleri tamamlanmamış eşya da kapsamdadır (m.2 ve Geçici m.1).',
    url: RG_12153, durum: 'kapsam-disi', uygulamada: 'Tasfiye dosyasında II sayılı liste kapsamını, nispi yükümlülüğü ve işlemin tamamlanma durumunu kontrol et. Usul ve esasları Ticaret Bakanlığı belirler (m.3). Bu kayıt genel ithalat vergisi hesabını değiştirmez.' },

  { tarih: '2026-12-24', belge: '12139',
    ozet: 'Türkiye–Kuzey Makedonya STA Ortak Komitesi’nin 22.12.2025 tarihli 1/2025 sayılı Kararı onaylandı (RG 33470). Yeni Protokol 2, PEM Konvansiyonu’nun güncel Lahika I ve ilgili Lahika II hükümlerine atıf yapıyor. Komite Kararı m.2, 01.01.2025’ten itibaren uygulanmasını öngörür; ayrı yürürlük tarihi STA m.34’e bağlıdır ve doğrulanmadı.',
    url: RG_12139, durum: 'elle-kontrol',
    uygulamada: 'Karar GV veya İGV oranlarını değiştirmiyor. Tercihli menşe için işlem tarihindeki ürün kuralını, menşe ispatını ve gerekiyorsa ilgili taraflar arasındaki kümülasyon matrisini ayrı kontrol et.' },
  { tarih: '2026-12-10', yururluk: '2027-01-01', belge: '219',
    ozet: '4458 sayılı Kanunun 241/1 kapsamındaki usulsüzlük cezası tabanı 1.909 TL. Tebliğ ayrıca fazla çalışma ücretleri ile Gümrük Yönetmeliği m.500 ve m.584 tutarlarını düzenler.',
    url: RG_SERI_219, uygulamada: 'Taşıt süre aşımı hesabında 2027 m.241 tabanı kullanılır. Yıl geçişinde uygulanacak ceza yılı ayrıca doğrulanır. İthalat vergisi oranları değişmez.' },
  { tarih: '2026-12-17', yururluk: '2027-01-01', belge: '2026-32', gtipler: ['0601.10.90.10.00', '0714.90.20.00.12', '1106.20.90.00.11'],
    ozet: 'Ek-1, 2027 için yasak, kota ve üretimden ihracat listelerini belirliyor. Belirtilen iki GTİP’teki salepgillerin yumru ve droglarında ihracat yasağı devam ediyor.',
    url: RG_SOGAN, durum: 'kapsam-disi', uygulamada: 'İhracata özgüdür. İthalat vergilerine veya ithalat izinlerine uygulanmaz. Türü ve Ek-1 koşullarını asıl metinden kontrol et.' },
  { tarih: '2026-12-16', yururluk: '2026-12-16', belge: '12131',
    gtipler: ['2710.19.43.00.11', '2710.20.11.00.11', '2710.12.45.00.11', '2710.12.45.00.13', '2710.12.45.00.18', '2710.12.49.00.11', '2710.12.49.00.12', '2710.12.49.00.18'],
    ozet: 'ÖTV (I) sayılı liste (A): karardaki motorin 16,0166; 95 oktan benzin 16,2777; 98 oktan benzin 16,9937 TL/litre.',
    url: RG_AKARYAKIT, durum: 'elle-kontrol', uygulamada: 'Bu karar için otomatik maktu ÖTV hesabı doğrulanmadı. Ürün türünü, litreyi ve verginin doğduğu aşamayı resmî metinden kontrol et.' },
  { tarih: '2026-12-15', yururluk: '2026-12-15', belge: '220',
    ozet: 'Seri 102 m.3/2 tablosuna Tekirdağ ve Marmaraereğlisi Gümrük Müdürlükleri eklendi. Değişiklik otomotiv imalat ve montajı için yapılan ithalatla sınırlı.',
    url: RG_PIL, durum: 'elle-kontrol', uygulamada: 'Pil ve akümülatörler için genel ihtisas kaydı var; m.3/2’deki özel yetki genel listede gösterilmiyor. Otomotiv şartı ve yetkili idareyi resmî metinden kontrol et.' },
  { tarih: '2026-12-13', yururluk: '2026-12-13', belge: '12129', gtipler: ['2203.00'], ozet: 'Asgari maktu ÖTV 17,8270 TL/litre/alkol derecesi olarak belirlendi. Nispi oran %63 olarak kaldı.',
    url: 'https://www.resmigazete.gov.tr/eskiler/2026/12/20261213-2.pdf#page=2', uygulamada: 'data/rates.js · bira ÖTV kaydı' },
  { tarih: '2026-08-27', belge: '3350', ozet: 'Ticaret Bakanlığı 3350 konsolide tablolarını 27.08.2026 tarihli dosya ile güncelledi (GV satırları bu dosyadan doğrulandı).',
    url: 'https://ticaret.gov.tr/data/68d2951f13b876c2509a480b/rejim%202026%20%2827-08-2026%29.zip', uygulamada: 'data/rates.js · GV kayıtları' },
  { tarih: '2026-07-03', belge: '4760', ozet: '11489 sayılı Cumhurbaşkanı Kararı: tütün içeren sigarada nispi %42, asgari maktu 2,2953 TL/adet, maktu 23,7404 TL/20 adet.',
    url: 'https://www.resmigazete.gov.tr/eskiler/2026/07/20260703M1-2.pdf', uygulamada: 'data/rates.js · sigara ÖTV kaydı' },
  { tarih: '2025-12-30', belge: '10781', ozet: '2026 Türk Gümrük Tarife Cetveli yayımlandı (yürürlük 01.01.2026). Sonraki değişiklikler GTİP önerilerine dahil değildir.',
    url: 'https://www.ticaret.gov.tr/gumruk-islemleri/mevzuat/cumhurbaskanligi-karari-bkk', uygulamada: 'data/tgtc · GTİP önerileri' },
]);
