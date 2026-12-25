// Resmî açık kaynaklarla hazırlanmış eğitim ve karar destek içeriği.
import { NCTS_KAYNAK, NCTS_DERS, NCTS_VAKA, NCTS_SSS } from './ncts-uygulama.js';
export const TRANSIT = {
  "id": "transit",
  "title": "Transit Muayenesi ve NCTS",
  "intro": "Ulusal transit, ortak transit ve TIR işlemlerini hareketten ibraya kadar ayrı ayrı incele. Bu rehber eğitim ve dosya kontrolü için hazırlanmıştır; resmî sisteme bağlı değildir. Kaynağın kontrol edildiği tarih, hükmün işlem tarihinde yürürlükte olduğunu göstermez.",
  "sources": [
    ...NCTS_KAYNAK,
    {
      "id": "gk",
      "title": "4458 sayılı Gümrük Kanunu",
      "url": "https://www.mevzuat.gov.tr/MevzuatMetin/1.5.4458.htm",
      "provision": "m.84–92",
      "scope": "Transit kapsamı, sorumluluk ve sona erme; işlem tarihindeki metni kontrol et.",
      "checked": "2026-12-25"
    },
    {
      "id": "gk-y",
      "title": "4458 sayılı Gümrük Kanunu",
      "url": "https://www.mevzuat.gov.tr/MevzuatMetin/1.5.4458.htm",
      "provision": "m.235/5 ve m.241",
      "scope": "Olayın unsurları ve yürürlük denetlenir; ceza otomatik önerilmez.",
      "checked": "2026-12-25"
    },
    {
      "id": "gy",
      "title": "Gümrük Yönetmeliği",
      "url": "https://www.mevzuat.gov.tr/MevzuatMetin/yonetmelik/7.5.13472.htm",
      "provision": "m.212–224",
      "scope": "Ulusal ve sözleşme kapsamındaki transit usullerinin genel çerçevesi; özel süreçte ilgili sözleşmeyi ayrıca kontrol et.",
      "checked": "2026-12-25"
    },
    {
      "id": "gy-b",
      "title": "Gümrük Yönetmeliği",
      "url": "https://www.mevzuat.gov.tr/MevzuatMetin/yonetmelik/7.5.13472.htm",
      "provision": "m.228–234",
      "scope": "Basitleştirme ve izin usulü.",
      "checked": "2026-12-25"
    },
    {
      "id": "gy-u",
      "title": "Gümrük Yönetmeliği",
      "url": "https://www.mevzuat.gov.tr/MevzuatMetin/yonetmelik/7.5.13472.htm",
      "provision": "m.239–244 ve Ek-11",
      "scope": "Transit aykırılıkları; özellikle hareket idaresi yurt dışında bulunan ortak transit ile ulusal transit arasındaki ayrım.",
      "checked": "2026-12-25"
    },
    {
      "id": "ct",
      "title": "Ortak Transit Rejimine İlişkin Sözleşme (EUR-Lex)",
      "url": "https://eur-lex.europa.eu/eli/convention/1987/415/2025-02-01/eng",
      "provision": "Ek I m.8, 33–53",
      "scope": "Bağlantı, Ortak Transit Sözleşmesi’nin 01.02.2025 tarihli birleştirilmiş metnine gider. İşlem tarihinde geçerli metni, resmî değişiklik kararlarıyla karşılaştır.",
      "checked": "2026-12-25"
    },
    {
      "id": "ct-g",
      "title": "Ortak Transit Rejimine İlişkin Sözleşme (EUR-Lex)",
      "url": "https://eur-lex.europa.eu/eli/convention/1987/415/2025-02-01/eng",
      "provision": "Ek I m.10, 18–23, 55 ve 74–85",
      "scope": "Ortak transit teminatı ve basitleştirme koşulları; işlem tarihine göre sonraki kararları ayrıca kontrol et.",
      "checked": "2026-12-25"
    },
    {
      "id": "ct-p6",
      "title": "Ortak Transit Ortak Komitesi Kararı 1/2024",
      "url": "https://eur-lex.europa.eu/eli/dec/2025/137/oj/eng",
      "provision": "Ek I ve Ek IIIa değişiklikleri",
      "scope": "NCTS Faz-6 ile ilgili hukukî/teknik değişiklikler; ulusal üretim ortamı geçiş kanıtı değildir.",
      "checked": "2026-12-25"
    },
    {
      "id": "n5",
      "title": "Ticaret Bakanlığı · NCTS Faz-5/6",
      "url": "https://ticaret.gov.tr/gumruk-islemleri/dijital-gumruk-uygulamalari/ncts-faz-5",
      "provision": "Faz geçiş duyurusu ve teknik belgeler",
      "scope": "Faz-5 geçişi 17.11.2024. Bu sayfa Faz-6 için 01.06.2026’yı tahmini verir; gerçekleşen yerel yayına tek başına kanıt değildir.",
      "checked": "2026-12-25"
    },
    {
      "id": "ens",
      "title": "Ticaret Bakanlığı · Avrupa karayolu ENS duyurusu",
      "url": "https://ticaret.gov.tr/duyurular/ulkemizden-avrupaya-yapilan-karayolu-tasimalarinda-ens-yukumlulugune-iliskin-bilgilendirme",
      "provision": "Güzergâh örnekleri ve 01.06.2026 Bulgaristan",
      "scope": "AB giriş/yeniden girişte emniyet ve güvenlik beyanını rota bazında kontrol et. Türkiye ulusal üretim ekranı sürümü kanıtı değildir.",
      "checked": "2026-12-25"
    },
    {
      "id": "opt",
      "title": "Polonya maliye idaresi · PUESC geçiş sunumu",
      "url": "https://puesc.gov.pl/documents/d/guest/prezentacja-ncts2-plus-faza-6-ics2-webinar-15-05-2026#page=6",
      "provision": "15.05.2026 sunumu, slayt 6 (07.04.2026 planı)",
      "scope": "Türkiye için 31.05 opt-out planını gösterir. Plan, 25.12.2026’daki opt-in durumunu veya üretim ekranını doğrulamaz.",
      "checked": "2026-12-25"
    },
    {
      "id": "ssf",
      "title": "Ticaret Bakanlığı · Ortak Transit ve NCTS SSS",
      "url": "https://www.ticaret.gov.tr/gumruk-islemleri/sikca-sorulan-sorular/ticari/ortak-transit-rejimi-ve-ncts",
      "provision": "Ortak transit, teminat ve basitleştirmeler",
      "scope": "Rehber niteliğindedir. Kanunun veya sözleşmenin yerine geçmez.",
      "checked": "2026-12-25"
    },
    {
      "id": "tir",
      "title": "UNECE · 1975 TIR Sözleşmesi",
      "url": "https://unece.org/fileadmin/DAM/tir/handbook/english/newtirhand/TIR-6Rev10EN_Convention.pdf",
      "provision": "m.4–5, 8, 19, 21–22, 25 ve 28",
      "scope": "Sözleşme el kitabı metni; güncel ulusal elektronik ekranı veya teminat limitini göstermez.",
      "checked": "2026-12-25"
    },
    {
      "id": "tir-sss",
      "title": "Ticaret Bakanlığı · TIR SSS",
      "url": "https://www.ticaret.gov.tr/gumruk-islemleri/sikca-sorulan-sorular/ticari/tir",
      "provision": "TIR uygulamasına ilişkin SSS",
      "scope": "TIR hamil, karne ve araç kontrolleri; talimat değişikliklerini işlem günü karşılaştır.",
      "checked": "2026-12-25"
    },
    {
      "id": "kmk",
      "title": "5607 sayılı Kaçakçılıkla Mücadele Kanunu",
      "url": "https://www.mevzuat.gov.tr/MevzuatMetin/1.5.5607.htm",
      "provision": "m.3 ve m.9",
      "scope": "Adlî süreç, ihlalin olguları ve kanuni unsurlarıyla ayrı değerlendirilir.",
      "checked": "2026-12-25"
    }
  ],
  "lessons": [
    ...NCTS_DERS,
    {
      "id": "temel",
      "title": "Transit türünü ve sorumluyu ayır",
      "refs": [
        "gk",
        "gy",
        "ct",
        "ssf"
      ],
      "intro": "Transit, eşyanın gümrük gözetimi altında bir idareden diğerine taşınmasıdır; ithalat izni veya serbest dolaşıma giriş değildir.",
      "steps": [
        "Beyan dayanağını belirle: ulusal transit, Ortak Transit Sözleşmesi ya da TIR Sözleşmesi.",
        "Ulusal transit için Türkiye Gümrük Bölgesi içindeki taşıma ve ulusal beyanı kontrol et. Ortak transitte taraf ülke, güzergâh ve eşyanın statüsüne göre T1, T2 veya gerektiğinde T2F verisini kontrol et; ülke adına bakarak kod seçme.",
        "TIR ise karne ve hamil üzerinden ayrı sözleşme akışını kullan.",
        "Hareket, transit ve varış idaresi rollerini teyit et. Hak sahibi, temsilci, taşıyıcı, alıcı ve kefili birbirinin yerine koyma."
      ],
      "expert": "Hak sahibinin eşya ve bilgiyi süresinde ve ayniyet önlemleri korunmuş biçimde sunma yükümlülüğü vardır. Transit statüsünü bilerek teslim alan taşıyıcı/alıcı bakımından da sunma yükümlülüğü söz konusu olabilir. Teminat, bu görevlerin yerine geçmez.",
      "roles": "Hareket idaresi beyan/sevk, transit idaresi sınır geçişi, varış idaresi sunum/kontrol, hareket idaresi ise verileri karşılaştırarak ibra işini yürütür. Yerel görev dağılımına göre memur tespiti kayda geçirir.",
      "next": "Beyan türü ve bulunulan idare doğrulandıktan sonra uygun aşama rehberine geç.",
      "mistakes": [
        "Sadece MRN gördüğü için işlemi ortak transit saymak",
        "TIR hamilini her işte NCTS rejim hak sahibiyle aynı görmek"
      ],
      "docs": [
        {
          "name": "Transit beyanı veya TIR Karnesi",
          "status": "required",
          "reason": "İşleme uygun ana belge/veri kaydı."
        },
        {
          "name": "Eşya statüsü ve önceki işlem kanıtı",
          "status": "conditional",
          "reason": "Beyan türü veya statü gerektiriyorsa."
        }
      ]
    },
    {
      "id": "ncts",
      "title": "NCTS Faz-5 ve Faz-6: ekrandan önce işlemi öğren",
      "refs": [
        "n5",
        "ct-p6",
        "ens",
        "opt",
        "ct"
      ],
      "intro": "Faz-5 elektronik beyanın kabulü, sevki, varış bildirimi, kontrol sonucu ve ibrası gibi ayrı olayları izler. Türkiye Faz-5’e 17.11.2024’te geçti.",
      "steps": [
        "Taslak/yerel numara, kabul sonrası verilen MRN ve sevk statüsünü birbirinden ayır.",
        "Hareket kaydında beyan, referans teminat, süre ve ayniyet bilgilerinin doğruluğunu kontrol et; MRN’nin varlığı tek başına sevk izni değildir.",
        "Varış bildirimi ile kontrol sonucunun iletimini ayrı statülerden izle; sonra hareket idaresinin ibra durumunu kontrol et.",
        "Faz-5’teki belgeli süreç eğitimde anlatılır. Faz-6’daki ayrı veya birleşik ENS akışını ilk AB girişine ve güzergâha göre resmî duyurulardan doğrula."
      ],
      "expert": "Bakanlığın Faz sayfası Faz-6 için 01.06.2026’yı planlanan tarih olarak verir. PUESC’nin 07.04.2026 plan haritasında Türkiye için 31.05.2026 opt-out planı vardır; bu, bugün yerel ekranda opt-in/opt-out gerçekleşme tarihi kanıtı değildir. Haziran tarihli Bakanlık rotaları özellikle Bulgaristan’da ENS şartını açıklar, Türkiye’de kullanılan NCTS ekranının sürümünü doğrulamaz.",
      "roles": "Beyan sahibi bildirimi hazırlayabilir; kabul ve kontrol sistemde yetkili işlem rollerince yürütülür. Bu rehber NCTS’ye bağlı değildir ve MRN sorgulamaz.",
      "next": "İşlem gününde kurumun güncel üretim rolünü ve yayımlanmış teknik duyuruyu teyit et.",
      "mistakes": [
        "Eski ekran görüntüsünü güncel talimat sanmak",
        "ENS ile transit beyanını her rotada tek mesaj varsaymak"
      ],
      "docs": [
        {
          "name": "Gerçek beyan referansı ve sistem statüsü",
          "status": "required",
          "reason": "Yetkili sistemde ayrı ayrı teyit edilir."
        },
        {
          "name": "ENS referansı ve ilk giriş bilgisi",
          "status": "conditional",
          "reason": "Rota ve operasyon şartları gerektiriyorsa."
        }
      ]
    },
    {
      "id": "hareket",
      "title": "Hareket idaresi: tescil, muayene ve sevk",
      "refs": [
        "gk",
        "gy",
        "ct",
        "ct-g"
      ],
      "intro": "Önce beyan ve taşıma birimini eşleştir. Sonra ayniyet, süre ve teminat şartları tamamlanırsa yetkili hareket idaresi sevke izin verir.",
      "steps": [
        "Beyan/kabul statüsünü, önceki belgenin ilişkisini, taraf rollerini ve doğru varış idaresini kontrol et.",
        "Kalem kalem cins, miktar, kap işaretleri, brüt ağırlık, araç/konteyner kimliğini belgeler ve fiilî tespitle karşılaştır.",
        "GTİP’in gerekip gerekmediği işlem veri setine bağlıdır; yasak/kısıtlama, eşyanın tanınması ve teminat etkisi bakımından açıklamayı kanıtlarla doğrula.",
        "Teminat statüsünü yetkili kayıttan teyit et. Süreyi ve mühür/alternatif ayniyet tedbirini hareket birimi belirler. Mührün kimliği ve sayısı kayda girer.",
        "Aykırılık varsa miktar/cins/aynıyet ayrımını delille kaydet. Gerekli inceleme ve hukuki değerlendirme bitmeden uygunluk yazma."
      ],
      "expert": "Kolay tanınabilir eşyanın yeterli ayrıntıda tanımı, miktarı ve seri numarası gibi özellikleri mevcutsa yetkili hareket idaresi alternatif ayniyeti değerlendirebilir. Mühürsüz sevk, taşıyıcının tercihi veya otomatik muafiyet değildir.",
      "roles": "Kabul/tescil, muayene ve teminat kontrolleri farklı rollerce yürütülebilir. Muayene memuru fiilî tespiti gerekçesiyle kaydeder; sevk kararı yetkili hareket iş akışındadır.",
      "next": "Sevk bildirimini, süreyi ve ayniyet kaydını tamamla. Eksik şart varsa ilgili birime bildir.",
      "mistakes": [
        "Fiilî miktar farkını belgesiz düzeltmek",
        "Konteyner olarak çekici plakasını kaydetmek"
      ],
      "docs": [
        {
          "name": "Kabul edilmiş transit beyanı",
          "status": "required",
          "reason": "Kalemler, hareket/varış ve araç/konteyner doğrulanır."
        },
        {
          "name": "Ticari/taşıma belgesi",
          "status": "conditional",
          "reason": "Taşıma türü ve beyan veri setine göre."
        },
        {
          "name": "Geçerli teminat referansı",
          "status": "conditional",
          "reason": "Teminat gereken işlemde."
        },
        {
          "name": "Her gönderide ithalat vergisi makbuzu",
          "status": "irrelevant",
          "reason": "Transit serbest dolaşıma giriş değildir."
        }
      ]
    },
    {
      "id": "yol",
      "title": "Sınır geçişi, araç değişikliği ve taşıma olayı",
      "refs": [
        "ct",
        "gy",
        "gy-u",
        "tir"
      ],
      "intro": "Sınır geçişi, varış ve ibra değildir. Taşıma sırasında olay yaşandıysa önce ayniyeti ve eşyanın gözetimini koru.",
      "steps": [
        "MRN veya karne, taşıma birimi ve mührü kayıtla eşleştir; sınır geçişinin hangi makamda kaydedileceğini belirle.",
        "Kaza, mühür bozulması, aktarma veya rota değişikliğinde olayın yeri/zamanı, eski ve yeni araç/mühür ile eşya durumu belgelenir.",
        "Gerekli durumlarda taşıyıcının olay ülkesindeki yetkili gümrük idaresine gecikmeksizin bildirimi ve uygun kontrol kaydı aranır.",
        "Belge ve ayniyeti kaybetmeden yetkili birime sevk veya aktarma koşullarını değerlendirmesini iste. Bulgunun olağan taşıma olayı mı, olası ihlal mi olduğunu ayrı değerlendir."
      ],
      "expert": "Ortak transit Ek I m.44 taşıma sırasındaki olayları ve bildirim yükümlülüğünü düzenler. Çekicinin değişmesi, mühürlü yük bölmesinin açılması veya eşyanın aktarılması aynı olgu değildir; ilgili istisnayı ve fiilî durumu kontrol et.",
      "roles": "En yakın/yetkili gümrük idaresi taşıma olayının tespitini ve gerekli kayıtları yürütür; varış idaresi bu kaydı kendi kontrolünde dikkate alır.",
      "next": "Olay kaydı sonraki idareye ulaşır. Uygun sevk izni veya muhafaza kararı yetkili birimden gelir.",
      "mistakes": [
        "Her plaka değişikliğini izinsiz boşaltma saymak",
        "Emniyet tutanağını tek başına gümrük onayı saymak"
      ],
      "docs": [
        {
          "name": "Taşıma olayı evrakı",
          "status": "conditional",
          "reason": "Kaza, aktarma, mühür hasarı ya da rota olayı varsa."
        },
        {
          "name": "Eski/yeni mühür ile araç/konteyner kayıtları",
          "status": "conditional",
          "reason": "Değişiklik veya müdahale varsa."
        },
        {
          "name": "MRN veya karne",
          "status": "required",
          "reason": "Mevcut transit hareketiyle ilişkilendir."
        }
      ]
    },
    {
      "id": "varis",
      "title": "Varış idaresi: sunum, mühür ve kontrol sonucu",
      "refs": [
        "gk",
        "gy",
        "gy-u",
        "ct"
      ],
      "intro": "Eşya ve gerekli bilgiler yetkili varışa sunulur. Varış bildirimi, muayenenin tamamlanması veya hareket idaresince ibra değildir.",
      "steps": [
        "Fiilî sunum yeri ve zamanı, MRN, varış idaresi ve süreyi karşılaştır.",
        "Orijinal mühür numarası, sağlamlık, önceki yetkili mühür değişikliği ve kap/araç bilgilerini kontrol et.",
        "Gerekirse sayım, tartım ve cins/aynıyet muayenesi yap. Tutanakta ölçüm yöntemini ve karşılaştırma birimini belirt.",
        "Kontrol sonucunu ve uyuşmazlıkları kaydet, hareket idaresine iletilecek iş akışını tamamla.",
        "Eşyanın teslimi veya sonraki rejimine geçirilmesini, varış bildiriminin ötesindeki hukuki koşullar ve yetkili kayıtlar açısından ayrı incele."
      ],
      "expert": "Farklı varış, taşıma olayı veya gecikme otomatik olarak kaçakçılık değildir. Ulusal ve ortak transit farklılıkları ile yetkili idare ve kesin olgular teyit edilir.",
      "roles": "Varış kabulü ve fiilî muayene ayrı roller olabilir. Varış idaresi kontrol sonucunu bildirir; hareket idaresinin ibra kararını vermiş sayılmaz.",
      "next": "Uygun kontrol sonucu, sonraki işlem ve ibra takibi; uyuşmazlık varsa ilgili talimat ve araştırma.",
      "mistakes": [
        "Mühür sağlamken miktarı kontrol etmeye gerek görmemek",
        "Varış bildiriminin ithalat izni olduğunu düşünmek"
      ],
      "docs": [
        {
          "name": "Fiilî sunum ve varış kaydı",
          "status": "required",
          "reason": "Eşya, zaman ve yetkili idare eşleştirilir."
        },
        {
          "name": "Mühür ve önceki olay kayıtları",
          "status": "conditional",
          "reason": "Ayniyet mühür veya taşıma olayıyla ilgiliyse."
        },
        {
          "name": "Tartım/sayım/muayene tutanağı",
          "status": "conditional",
          "reason": "Muayene veya farklılık tespiti varsa."
        }
      ]
    },
    {
      "id": "ibra",
      "title": "Rejimin sona ermesi, ibra ve araştırma",
      "refs": [
        "gk",
        "ct",
        "gy-u",
        "n5"
      ],
      "intro": "Sonlandırma ve ibra aynı olay değildir: eşyanın ve gerekli bilgilerin varışta sunulması ile hareket idaresinin iki uçtaki sonuçları karşılaştırması ayrıdır.",
      "steps": [
        "Hareket ve varış kaydını MRN, varış yeri, zaman ve kontrol sonucu üzerinden karşılaştır.",
        "Beklenen bildirim yoksa hareket idaresi yetkili sistemde eksik aşamayı tespit eder; gerektiğinde araştırma açar.",
        "Varışa ait imzalı evrak, alternatif ispat veya teslim belgesinin niteliğini yetkili makam inceler; özel teslim makbuzu tek başına yeterli varsayılmaz.",
        "Uyuşmazlık, tahsil yetkisi, usul ve teminat bağlantısını ayrı değerlendir; kaydı belgesiz kapatma."
      ],
      "expert": "Hareket idaresi, eşya ve gerekli bilgilerin varışa sunulduğunu ve rejimin doğru sona erdiğini hareket/varış verilerini karşılaştırarak saptar. Araştırma, sonlandırma veya gümrük yükümlülüğünün tespiti için yürütülen ayrı bir süreçtir.",
      "roles": "Varış idaresi kontrol sonucu ve ispat dosyasını iletir. Hareket idaresi ibra ve araştırma statüsünü yürütür; teminat idaresi kendi kayıtlarını ayrıca işler.",
      "next": "Uygun ibra kaydı veya açık araştırma/tahsil takip sonucu ve ilgili teminat kontrolü.",
      "mistakes": [
        "Teslim fişini otomatik ibra saymak",
        "Araştırmayı yanlış MRN üzerinden kapatmak"
      ],
      "docs": [
        {
          "name": "Hareket ve varış kayıtları",
          "status": "required",
          "reason": "Karşılaştırma ve ibra için."
        },
        {
          "name": "Alternatif ispat evrakı",
          "status": "conditional",
          "reason": "Normal varış bilgisi yoksa ve ilgili hükümde kabul edilen nitelikteyse."
        }
      ]
    },
    {
      "id": "teminat",
      "title": "Teminat, GRN ve referans tutarı",
      "refs": [
        "gk",
        "gy",
        "gy-b",
        "ct-g",
        "ssf"
      ],
      "intro": "GRN teminat referansıdır, yeterlilik onayı değildir. Bireysel teminat tek işlem için, kapsamlı teminat izin şartlarıyla birden çok işlem için kullanılabilir.",
      "steps": [
        "İşlemin türü ve güzergâhına göre gereken teminat türünü, coğrafi kapsamı ve istisnayı belirle.",
        "GRN, hak sahibi/izin ilişkisi, erişim yetkisi, geçerlilik, kullanılabilir tutar ve para birimini yetkili sistemden kontrol et; erişim kodunu rehbere yazma.",
        "Risk altındaki vergiler ve diğer yükler ilgili resmî kurala göre hesaplanır; kesin bilgiler yoksa yetkili teminat birimi azami risk/esasları doğrular.",
        "İndirim veya vazgeçme varsa iznin kapsamını ve koşullarını doğrula; yoksa varsayılan indirim verilemez.",
        "Yetersizse yetkili makamın tamamlatma veya alternatif geçerli teminat kararı olmadan sevk etme. Sonlandırma, ibra ve teminat kaydını ayrı takip et."
      ],
      "expert": "Kapsamlı teminatta referans tutarı toplam risk ölçüsüdür; kâğıttaki nominal tutar veya GRN tek başına kullanılabilir bakiye değildir. Bu rehber tahminî teminat oranı, otomatik tahsil/çözüm veya garanti üst sınırı üretmez.",
      "roles": "Teminat idaresi ve izin makamı yetki/teminat kayıtlarını yönetir. Hareket idaresi ilgili işlemin geçerli ve yeterli teminata dayanmasını kontrol eder.",
      "next": "Teminat yeterliği teyit edilirse sevk sürecine dön; ibra veya yükümlülük takibinde teminat idaresi kaydını yeniden kontrol et.",
      "mistakes": [
        "GRN var diye limiti görmeden sevk etmek",
        "Kapsamlı izni her rota ve eşya için geçerli varsaymak"
      ],
      "docs": [
        {
          "name": "Teminat referansı ve yetkili kontrol kaydı",
          "status": "conditional",
          "reason": "Teminat gerektiğinde."
        },
        {
          "name": "Kapsamlı teminat/indirim/vazgeçme izni",
          "status": "conditional",
          "reason": "İlgili kolaylık isteniyorsa."
        },
        {
          "name": "TIR için NCTS kapsamlı teminatını varsaymak",
          "status": "irrelevant",
          "reason": "TIR kefalet düzeni ayrıdır."
        }
      ]
    },
    {
      "id": "usulsuzluk",
      "title": "Uyuşmazlık: delil, takip ve yaptırım ayrımı",
      "refs": [
        "gy-u",
        "gk-y",
        "kmk",
        "ct"
      ],
      "intro": "Miktar, cins, mühür, süre ve sunum sorunlarını ayrı tespit et. Her düzensizlik suç değildir; idari ve adli hükümler ayrı unsurlara dayanır.",
      "steps": [
        "Beyan türü, eşyanın statüsü, tespit idaresi ve aşamasını kaydet.",
        "Miktar farkında tartım, kap ve sayım birimini, cins farkında teknik tanım ve ayniyeti, mühür olayında yetkili değişiklik kanıtını değerlendir.",
        "Doğal kayıp iddiasında eşya ve koşullar gerçekten Ek-11 kapsamına giriyor mu ve fark hangi kısmı aşıyor, doğrula.",
        "Süre aşımında belirlenen sürenin kayıtlarını ve gecikme delillerini; sunulmamada beklenen mesaj, yanlış varış ve resmî alternatif ispatı araştır.",
        "Tutanak, bildirim, soruşturma ve tahsil yetkisini ayrı değerlendir. Kanuni unsur, kusur ve yürürlük doğrulanmadan ceza veya adli sonuç verme."
      ],
      "expert": "GY m.239–241’de ulusal ve ortak, varış ve transit idaresi, orijinal mühür durumu ve miktar/cins ayrımları sonucu değiştirir. GK m.235/5 bentleri birbirinin ikamesi değildir. GY ile GK madde numarası 241’i karıştırma. GK m.241/1’in işlem tarihindeki metni ve Anayasa Mahkemesi kararları ayrıca denetlenir.",
      "roles": "Tespiti yapan yetkili idare delili kayda alır ve ilgili idareye bildirir. Yaptırıma karar veren makam ve varsa adli bildirim yetkisi mevzuat ve görev dağılımına göre ayrıca belirlenir.",
      "next": "Uyuşmazlığın çözümü, resmî araştırma veya Hukuki Güvence rehberi; otomatik yaptırım yok.",
      "mistakes": [
        "Mühür hasarını tek başına eksik eşya sanmak",
        "Ek-11’deki toleransı tüm eşyaya uygulamak"
      ],
      "docs": [
        {
          "name": "Beyan ve fiilî tespit kayıtları",
          "status": "required",
          "reason": "Uyuşmazlığın ne olduğunu ve ilgili aşamayı ispatlar."
        },
        {
          "name": "Tartım, fotoğraf, servis/kaza belgesi, mühür tutanağı",
          "status": "conditional",
          "reason": "İddianın türüne göre."
        },
        {
          "name": "Hukuki dayanak, yetki ve tebliğ kaydı",
          "status": "conditional",
          "reason": "Yaptırım değerlendiriliyorsa."
        }
      ]
    },
    {
      "id": "tir",
      "title": "TIR Karnesi: taşıt, hamil ve kefalet",
      "refs": [
        "tir",
        "tir-sss",
        "gy"
      ],
      "intro": "TIR, 1975 Sözleşmesi altında karne ve kefalet ağıyla yürütülen ayrı bir uluslararası transit usulüdür.",
      "steps": [
        "TIR Karnesi, hamil, taşıma evrakı ve mal manifestosunu eşleştir.",
        "Uygun yük bölmesini/konteyneri ve gerektiğinde araç onay belgesini; ağır-havaleli yükte özel usulü kontrol et.",
        "Hareket idaresi manifesto doğruluğu ve ayniyet önlemini, transit idaresi sunum/mührü, varış idaresi sonlandırma kaydını kontrol eder.",
        "Olayda karneye ilişkin tutanak ve resmî mühür değişikliği kayıtlarını inceler; elektronik iş akışının yürürlükteki Bakanlık kaynağını teyit et."
      ],
      "expert": "TIR mührü, başka bir ülkede takıldığı için kontrol dışı değildir. TIR Sözleşmesi m.5 kapsamındaki genel kolaylık ve şüphede muayene yetkisi birlikte değerlendirilir. TIR kefaletini ortak transit GRN’siyle ikame etme.",
      "roles": "Hamil ve taşıyıcı yükümlülükleri, TIR kefil kuruluşu ve ilgili sözleşme idareleri rollerine göre ayrılır.",
      "next": "Sonlandırma ve ibra takibini TIR akışında sürdür; aykırılık varsa yetkili kanal.",
      "mistakes": [
        "TIR ve NCTS teminatını eş tutmak",
        "Eski el kitabından güncel ekran alanı uydurmak"
      ],
      "docs": [
        {
          "name": "TIR Karnesi ve mal manifestosu",
          "status": "required",
          "reason": "Aktif TIR işleminin temel belgesi."
        },
        {
          "name": "Araç/konteyner onay belgesi",
          "status": "conditional",
          "reason": "Taşıma birimi ve özel istisnaya göre."
        },
        {
          "name": "NCTS kapsamlı teminat GRN",
          "status": "irrelevant",
          "reason": "TIR kefaleti yerine varsayılmaz."
        }
      ]
    },
    {
      "id": "basitlestirme",
      "title": "İzinli gönderici/alıcı ve diğer basitleştirmeler",
      "refs": [
        "gy-b",
        "ct-g",
        "ssf"
      ],
      "intro": "Basitleştirme, işlemin belirli aşamasını izin kapsamında kolaylaştırır; gözetimi, kayıtları veya teminatı kendiliğinden kaldırmaz.",
      "steps": [
        "İzin sahibi, faaliyet yeri, işlem türü ve iznin güncel durumunu kontrol et.",
        "İzinli gönderici için öngörülen hareket bildirim, mühür ve kontrol süresini; izinli alıcı için sunum, boşaltma izni ve sonuç bildirimi koşullarını ayrı kontrol et.",
        "Özel tip mühür, kapsamlı teminat veya teminattan vazgeçme gibi hakları ayrı izin kapsamından teyit et.",
        "İzin kapsamı dışında genel usule ve ilgili yetkili idareye yönlendir."
      ],
      "expert": "Ortak transit basitleştirmeleri ayrı izin ve işletim koşullarına bağlıdır; bir izin diğerini kendiliğinden sağlamaz. Deniz, hava veya demiryolu işlemlerindeki yerel ve sözleşme temelli özel kuralları aynı kabul etme.",
      "roles": "İzin makamı izin kararını verir. Hareket/varış idaresi ve saha muayenesi yönünden yetki, izin ve iş bölümü kapsamında sürer.",
      "next": "İzin geçerli ve ilgili işlem kapsamındaysa izin akışı; değilse genel usul.",
      "mistakes": [
        "İzinli alıcı statüsüyle boşaltma kontrolünü atlamak",
        "Yeri başka, izni başka dosyaya taşımak"
      ],
      "docs": [
        {
          "name": "İzin kaydı ve işlem yeri",
          "status": "conditional",
          "reason": "Basitleştirme kullanılıyorsa."
        },
        {
          "name": "Bildirim ve boşaltma/kontrol sonucu",
          "status": "conditional",
          "reason": "İzinli alıcı işleminde."
        },
        {
          "name": "Normal transit beyanı/elektronik kayıt",
          "status": "required",
          "reason": "İzin, kayıt ihtiyacını kaldırmaz; usule özgü veri istisnaları ayrıca teyit edilir."
        }
      ]
    }
  ],
  "faq": [
    ...NCTS_SSS,
    {
      "q": "Ulusal transit, ortak transit ve TIR aynı mı?",
      "a": "Hayır. Ülke, eşya statüsü ve taşıma belgeleriyle uygulanacak rejimi belirle. TIR ayrı karne ve kefalet düzenidir. Ulusal/ortak transit işlemleri NCTS’de görünse de hukuki dayanakları ayrı olabilir.",
      "refs": [
        "gk",
        "gy",
        "ct",
        "tir"
      ]
    },
    {
      "q": "Faz-6 kesin olarak 1 Haziran 2026’da Türkiye’de devreye girdi mi?",
      "a": "Bakanlığın Faz-5/6 sayfasında bu tarih Faz-6 için tahmin olarak verilir. Faz-5’in 17.11.2024 geçişi ayrı ve doğrulanmıştır. Bakanlığın Bulgaristan için ENS duyurusu ile ulusal üretim sistemi geçişini karıştırma. İşlem günü güncel resmî sürümü ayrıca teyit et.",
      "refs": [
        "n5",
        "ens",
        "opt"
      ]
    },
    {
      "q": "MRN ile bu uygulamadan yükü sorgulayabilir miyim?",
      "a": "Hayır. Girilecek örnek referans eğitim amaçlıdır. Kurum yetkilisi gerçek MRN’yi resmî sistemde beyan, sevk, varış ve ibra statülerinden ayrı teyit etmelidir.",
      "refs": [
        "n5",
        "ct"
      ]
    },
    {
      "q": "Yük mühürsüz sevk edilebilir mi?",
      "a": "Hareket idaresi yeterli alternatif ayniyet koşullarını doğrulayabiliyorsa mevzuat buna izin verebilir. Seri numarası, cins/miktar ve ayırt edici özellikleri belgele. Kararı taşıyıcı veya bu uygulama vermez.",
      "refs": [
        "gy",
        "ct"
      ]
    },
    {
      "q": "Mühür bozulmuşsa ne yapılır?",
      "a": "Eşya, taşıma birimi ve mühür zincirini koru. Kaza/aktarma kaydını, yetkili değişim belgesini ve fiilî miktarı doğrula; ilgili idareye bildir ve tespiti kaydet. Yalnız hasardan kesin eksiklik, ceza veya suç çıkarma.",
      "refs": [
        "ct",
        "gy-u",
        "kmk"
      ]
    },
    {
      "q": "Transit süresi aşılmışsa ne yapılır?",
      "a": "Hareketçe belirlenen süreyi ve fiilî sunumu kontrol et. Gecikmenin sebebi, belgeler ve hak sahibine/taşıyıcıya atfedilebilirliği uygulanacak ulusal veya ortak transit hükmüne göre yetkili idarece değerlendirilir.",
      "refs": [
        "gy-u",
        "ct",
        "gk-y"
      ]
    },
    {
      "q": "Varış bildirimi, kontrol sonuçları ve ibra farklı mı?",
      "a": "Evet. Varış, sunumun bildirimidir. Kontrol sonucu fizikî ve belge kontrollerini bildirir. İbra, hareket idaresince iki uç verileri karşılaştırılarak değerlendirilir. Üç statüyü ayrı teyit et.",
      "refs": [
        "ct",
        "n5",
        "gk"
      ]
    },
    {
      "q": "Varışta fazla eşya çıkarsa ne olur?",
      "a": "Cins ve miktarı ayrı saptayıp ölçüm yöntemini kaydet. Ulusal ve ortak transit hükümlerini, tespit makamını, doğal fark ihtimalini ve varsa özel transit idaresi hükmünü ayır. GY m.239–241 ve ilgili GK bendini kontrol et.",
      "refs": [
        "gy-u",
        "gk-y"
      ]
    },
    {
      "q": "Kayıp mesajı özel teslim fişiyle kapatabilir miyim?",
      "a": "Özel teslim fişi tek başına ibra kanıtı değildir. Yetkili hareket idaresi resmî varış verisini araştırır ve varsa ilgili hükme uygun alternatif ispatı değerlendirir.",
      "refs": [
        "ct",
        "gk"
      ]
    },
    {
      "q": "Teminat yetersizse ne olur?",
      "a": "Kullanılabilir tutar, kapsam, hak sahibi ve geçerlilik yetkili kayıttan kontrol edilir. Geçerli ek/alternatif teminat veya uygulanabilir bir istisna sağlanmadıkça teminat gereken işlemde sevk onayı verilmez.",
      "refs": [
        "gy",
        "ct-g"
      ]
    },
    {
      "q": "Teminat ne zaman serbest bırakılır?",
      "a": "Kullanılabilir tutar ve garanti kaydı işlem statüsüyle yetkili idarede takip edilir. Varış bildirimi tek başına çözüm emri değildir. İbra ve varsa açık tahsil/araştırma kaydı ile uygulanacak teminat türünü kontrol et.",
      "refs": [
        "ct-g",
        "gk",
        "ssf"
      ]
    },
    {
      "q": "İzinli alıcı varış bildirir bildirmez boşaltabilir mi?",
      "a": "İzin belgesi, izinli yer, kontrol fırsatı, izin/boşaltma koşulu ve sonuç kaydı doğrulanır. Salt varış bildirimi her durumda boşaltma yetkisi değildir.",
      "refs": [
        "ct-g",
        "gy-b"
      ]
    },
    {
      "q": "TIR Karnesi NCTS kapsamlı teminatı yerine mi geçer?",
      "a": "TIR kefalet mekanizması ayrı sözleşme rejimidir. TIR düzeninde belge, hamil, ayniyet ve kefalet koşullarını TIR’a göre; ortak transit teminatını Ek I ve yetkili teminat kaydına göre kontrol et.",
      "refs": [
        "tir",
        "ct-g"
      ]
    },
    {
      "q": "Usulsüzlük bulunduğunda her zaman adli işlem mi yapılır?",
      "a": "Hayır. Önce uygulanabilir rejim, tespit yeri, fiil ve deliller belirlenir. İdari yaptırımın kanuni şartları, 5607 kapsamındaki suç unsurları ve makamın yetkisi ayrı ayrı değerlendirilir. Bilgi eksikken otomatik yaptırım yoktur.",
      "refs": [
        "gk-y",
        "gy-u",
        "kmk"
      ]
    }
  ],
  "cases": [
    ...NCTS_VAKA,
    {
      "lesson": "temel",
      "title": "Liman ile iç gümrük arasında gönderi",
      "story": "Serbest dolaşımda olmayan makine uluslararası transit işlemi açılmamış olarak Türkiye limanına geliyor. Bir iç gümrükte yeni rejime alınacak. İlk doğru yaklaşım nedir?",
      "options": [
        "İç gümrüğe kesin ithalat işlemi olmadan hiçbir nakil yapılamaz",
        "Taşıma beyanları ve ulusal transit uygulanabilirliğini kontrol etmek",
        "T2 kodunu limana göre otomatik seçmek",
        "TIR Karnesi açılmış varsaymak",
        "Taşıma belgesini sevk izni saymak"
      ],
      "answer": 1,
      "explanation": "Hareket/kabul birimi ulusal işlem kapsamını ve beyanı, muayene kalem ve taşıma birimini, teminat birimi geçerli güvenceyi değerlendirir. Evrak eksikse uygun sevke hükmedilmez.",
      "refs": [
        "gy",
        "gk"
      ]
    },
    {
      "lesson": "temel",
      "title": "Taraf ülke ve eşyanın statüsü",
      "story": "Almanya’ya giden bir yük için gönderici sadece varış ülkesine bakarak T2 yazıldığını söylüyor. Önce ne doğrulanır?",
      "options": [
        "Almanya’ya giden her yük T2 olur",
        "İhracat faturası T2’ye yeter",
        "Ulusal transit kodu değiştirilmeden kullanılır",
        "MRN varsa statü incelenmez",
        "Eşyanın gümrük statüsü, önceki beyan ve sözleşme kapsamı"
      ],
      "answer": 4,
      "explanation": "Beyan kabulü ve hareket kontrolü T türünü gerçek statü ve beyan bağlantısına göre inceler. Fotoğraf veya ülke adı statü kanıtı değildir.",
      "refs": [
        "ct",
        "ssf"
      ]
    },
    {
      "lesson": "temel",
      "title": "Hak sahibi ve taşıyıcı farklı",
      "story": "Sözleşmeli taşıyıcı ortak transit eşyasını varışa götürüyor. Hak sahibi şirket de başka. Sorumluluk nasıl ayrılır?",
      "options": [
        "Sadece sürücü sorumludur",
        "Hak sahibi bir sözleşmeyle tüm gümrük yükümlülüklerini devreder",
        "Hak sahibi ve transit statüsünü bilerek kabul eden taşıyıcının sunma yükümlülüğünü ayrı incelemek",
        "Kefil mühür kontrolünü yapar",
        "Varış alıcısı her durumda tüm borcun tek yükümlüsüdür"
      ],
      "answer": 2,
      "explanation": "Beyan ve taşıma sözleşmesi tarafları ortaya koyar. İlgili idare, hak sahibi ile taşıyıcı ve alıcının yükümlülüklerini somut kabul ve bilgi durumuna göre değerlendirir.",
      "refs": [
        "gk",
        "ct"
      ]
    },
    {
      "lesson": "ncts",
      "title": "MRN var, sevk yok",
      "story": "Şoförün kâğıdında MRN var ancak yetkili sistemde henüz sevk kaydı görülmüyor. Ne yapılır?",
      "options": [
        "Hareket statüsünü teyit edip sevk kararı olmadan göndermemek",
        "MRN dışında kayıt aranmaz",
        "Sevk kaydını şoförün ifadesiyle girmek",
        "Varış bildirimiyle sevki açmak",
        "Referansı yeni bir MRN’ye dönüştürmek"
      ],
      "answer": 0,
      "explanation": "Beyan kabulü ve sevk farklı statülerdir. Hareket birimi teminatı, risk/aynıyet işlemlerini ve yetkili sevk kaydını görmeden hareketi tamamlamaz.",
      "refs": [
        "n5",
        "ct"
      ]
    },
    {
      "lesson": "ncts",
      "title": "Bulgaristan ilk giriş ve ENS",
      "story": "Türkiye’den çıkıp kara yoluyla Bulgaristan’a ilk AB girişini yapacak gönderici, transit beyanının her zaman ENS yerine geçtiğini düşünüyor. Nasıl yönlendirilir?",
      "options": [
        "Bütün transit MRN’leri AB ENS sayılır",
        "Bildirim gerekmez çünkü transit Türkiye’de başladı",
        "Türk taşıyıcı ENS veremez",
        "Bakanlığın güncel rota/ENS açıklaması ve giriş idaresi usulünü doğrulamak",
        "Faz-5 ekran metninden ENS statüsü çıkarılır"
      ],
      "answer": 3,
      "explanation": "Bakanlık duyurusu 01.06.2026 Bulgaristan koşulunu ve rota örneklerini ayrı gösterir. Kullanılacak ENS süreci ilk giriş, rota, geçerli opt-in/opt-out uygulaması ve beyan sahibine göre netleştirilir.",
      "refs": [
        "ens",
        "ct-p6"
      ]
    },
    {
      "lesson": "ncts",
      "title": "Eski kılavuz ve canlı iş akışı",
      "story": "Ekip 2022 ekranında gösterilen düğmenin 2026 NCTS uygulamasında da bulunduğunu varsayıyor. Ne yapılır?",
      "options": [
        "Kılavuz eski olsa da düğme aynıdır",
        "Sürüm ve yetkili ekranı güncel duyuru veya kurum kaydından doğrulamak",
        "Kılavuzda olmayan işlemi yasak saymak",
        "Faz-6 tahmin tarihini üretim ortamına geçildiğinin kanıtı saymak",
        "SAWMUA giriş kutusunu canlı NCTS kabul etmek"
      ],
      "answer": 1,
      "explanation": "Faz-5 geçişi doğrulanmıştır. Plan ve teknik doküman, işlem günü yerel rol, üretim sürümü veya ekran menüsü kanıtı değildir. Kullanıcıya işlemin safhaları anlatılır, ekran uydurulmaz.",
      "refs": [
        "n5",
        "opt"
      ]
    },
    {
      "lesson": "hareket",
      "title": "Kap ve brüt ağırlık uyuşmuyor",
      "story": "Paletin paket listesinde 40 kap, beyanda 38 kap kayıtlı. Tartım da 150 kg farklı görünüyor. İlk işlem nedir?",
      "options": [
        "Daha düşük değeri seçmek",
        "38’e ulaşmak için iki kap ayırmak",
        "Her kg farkını eksik kap saymak",
        "Taşıyıcının sözlü beyanıyla sevk etmek",
        "Kap birimini ve tartım yöntemini doğrulayıp fiilî farkı kayıt altına almak"
      ],
      "answer": 4,
      "explanation": "Kutu/palet tanımı ve dara dahil ölçüm birimleri ayrılır, sayım/tartım belgelenir. Muayene sonucu yetkili hareket birimine bildirilir; sevk uygunluğu fark çözümlenince değerlendirilir.",
      "refs": [
        "gy",
        "ct"
      ]
    },
    {
      "lesson": "hareket",
      "title": "Etiket ve eşya cinsi farklı",
      "story": "Beyanda vana parçası yazıyor, muayenede benzer gövdeli cihazlar çıkıyor. Teknik inceleme gerekiyor. Ne yapılır?",
      "options": [
        "Her GTİP farkını GK m.235/5(b) saymak",
        "Tedarikçinin önceki GTİP’ini kopyalamak",
        "Ayırt edici özellikleri ve teknik inceleme ihtiyacını tutanağa geçirmek",
        "Ambalaj etiketiyle nihai cins tespiti yapmak",
        "İnceleme gereksiz diyerek dosyayı kapatmak"
      ],
      "answer": 2,
      "explanation": "Fotoğraf, teknik doküman, model ve işlev karşılaştırılır. Belirgin cins farkı ve teknik incelemesiz tespit gibi kanuni koşullar yokken yaptırım varsayılmaz. Yetkili idareye uyuşmazlık kaydı verilir.",
      "refs": [
        "gy-u",
        "gk-y"
      ]
    },
    {
      "lesson": "hareket",
      "title": "Seri numaralı açık yük",
      "story": "Ağır makine kapalı konteynere sığmıyor. Tanımı, miktarı ve münferit seri numaraları beyanda açık. Nasıl ilerlenir?",
      "options": [
        "Yetkili hareket idaresinin alternatif ayniyet değerlendirmesini kayda almak",
        "Her açık yükü koşulsuz salmak",
        "Seri numarası mevcut diye beyanı iptal etmek",
        "Yükü transit saymamak",
        "Tek taraflı olarak mührü gereksiz ilan etmek"
      ],
      "answer": 0,
      "explanation": "GY m.223 kapsamında eşyanın açık biçimde teşhisi mümkünse yetkili idare alternatif ayniyeti değerlendirebilir. Uygulanacak usul ve kayıt kararını taşıyıcı vermez.",
      "refs": [
        "gy",
        "ct"
      ]
    },
    {
      "lesson": "hareket",
      "title": "Mühür numarası hatalı okutuldu",
      "story": "Henüz sevk yapılmadı. Kayda giren mühür numarası ile takılı mühür arasında bir rakam fark ediyor.",
      "options": [
        "Rakam farkını önemseme",
        "Mührü sessizce değiştir",
        "Sonradan varış memurunun düzeltmesini iste",
        "Mühür fizikî kimliğini doğrula, yetkili sistemde iz bırakarak düzelt",
        "Eski numarayla sevk edip telefon aç"
      ],
      "answer": 3,
      "explanation": "Fotoğraf/tespit ile takılı mühür ve kayıt eşleştirilir, resmî kayıt düzeltme usulü uygulanır. Hata ve düzeltilen değer izlenebilir olmalıdır.",
      "refs": [
        "gy",
        "ct"
      ]
    },
    {
      "lesson": "yol",
      "title": "Trafik kazası ve mühür",
      "story": "Ortak transit aracının kazasından sonra yük bölmesinin mührü kopmuş. Taşıyıcı direkt varışa gitmek istiyor.",
      "options": [
        "Kaza kaydı tek başına yeter",
        "Yükü koruyup yetkili gümrüğe olay bildirimi ve tespit yapmak",
        "Mührü bağlayıp hiçbir kayıt oluşturmamak",
        "Her kazada doğrudan kaçakçılık kabul etmek",
        "Hasarlı mühür yerine isimsiz mühür takmak"
      ],
      "answer": 1,
      "explanation": "Olay yeri/zamanı, eski mühür, taşıt, yükün fiilî durumu ve kaza belgesi kaydedilir. Yetkili makam kontrol ve gerekiyorsa yeni mühür/sevk kaydı oluşturur. Adli değerlendirme bağımsızdır.",
      "refs": [
        "ct",
        "gk-y",
        "kmk"
      ]
    },
    {
      "lesson": "yol",
      "title": "Çekici değişti, dorse aynı",
      "story": "Yolda arızalanan çekici değişti; mühürlü dorse, konteyner ve yük aynen yerinde. İlk hukuki ayrım nedir?",
      "options": [
        "Doğrudan izinsiz boşaltma saymak",
        "Her değişiklikte rejim sona erer demek",
        "Yeni çekiciyi eski plakayla kaydetmek",
        "Mührü kontrol etmeden devam izni vermek",
        "Çekici değişimini yük aktarması veya mühür sökülmesinden ayırıp bildirim koşulunu teyit etmek"
      ],
      "answer": 4,
      "explanation": "Eski/yeni plaka, dorse/konteyner ve mühür eşleştirilir; izin ve kayıt yükümlülükleri usule göre değerlendirilir. Motorlu taşıt ve mühürlü yük birimi aynı değildir.",
      "refs": [
        "ct",
        "gy"
      ]
    },
    {
      "lesson": "yol",
      "title": "Yük aktarma talebi",
      "story": "Arızalı araçtaki eşya başka yük bölmesine aktarılacak. Yük bölmesi açılmadan önce ne gerekir?",
      "options": [
        "Şoförün telefon videosuna dayanarak serbestçe aktarmak",
        "İlk mühür numarasını yeni taşıta taşımak",
        "Yetkili idarenin kontrolüyle aktarma ve mühür kayıtlarını usulüne göre planlamak",
        "Bütün taşımaları yasaklamak",
        "Yeni taşıtın adına bağımsız ithalat beyannamesi açmak"
      ],
      "answer": 2,
      "explanation": "Ayniyet, sayım, eski ve yeni mühürler ve taşıma birimi kayda alınır. Tehlike nedeniyle acil müdahale olmuşsa olay ve bildirim delili ayrıca toplanır; sonradan kayıt uydurulmaz.",
      "refs": [
        "ct",
        "gy"
      ]
    },
    {
      "lesson": "yol",
      "title": "Başka sınır kapısından geçiş",
      "story": "Planlanan transit idaresi yerine hava koşulları nedeniyle başka bir giriş kapısına ulaşıldı. MRN mevcut.",
      "options": [
        "Fiilî idare, rota şartı ve olay bildirimini kontrol edip sistem kaydı yapmak",
        "Her kapı değişikliğiyle otomatik ibra vermek",
        "Önceki geçişi gerçekleşmiş gibi kaydetmek",
        "Sahibin faturasıyla yeni kapıyı kesin kabul etmek",
        "Rota kayıtlarını silmek"
      ],
      "answer": 0,
      "explanation": "Yetkili sınır idaresi beyanı ve rota/olay bilgisini karşılaştırır. Usul izin veriyorsa fiilî idare kayda geçirilir; kısıt ve gözetim koşulları ayrıca incelenir.",
      "refs": [
        "ct",
        "gy"
      ]
    },
    {
      "lesson": "varis",
      "title": "Sunum var, kontrol sonucu yok",
      "story": "Yetkili sistemde eşyanın varış bildirimi görünüyor. Kontrol sonucu kaydı henüz yok. Malı ithalatçıya teslim edebilir misin?",
      "options": [
        "Beyan varışta otomatik ibra oldu",
        "Mühür fotoğrafıyla ithalata izin ver",
        "Rejim hak sahibine sorup teslim et",
        "Varış bildirimiyle teslimi ayır; muayene ve sonraki işlem statüsünü doğrula",
        "Varış kaydını sil"
      ],
      "answer": 3,
      "explanation": "Varış idaresi sunum ve kontrol sonucunu ayrı kaydeder. Sonraki gümrük işlemi ve teslim için bağımsız şartların tamamlandığı görülmelidir.",
      "refs": [
        "gk",
        "ct",
        "n5"
      ]
    },
    {
      "lesson": "varis",
      "title": "Yanlış varış idaresi",
      "story": "İç gümrükte sunulan transit beyannamesinde başka bir varış idaresi yazıyor. Eşya ve mühür sağlam.",
      "options": [
        "Görünen MRN ile her idarede kayıtsız teslim",
        "Fiilî varış idaresinin yetkisini ve doğru bildirim usulünü teyit etmek",
        "Planlanan idareye gitmiş gibi yaz",
        "Yalnız bu farktan suç işlemi aç",
        "Özel alıcı deposuna gönder"
      ],
      "answer": 1,
      "explanation": "Ortak transit usulünde fiilî varışın nasıl kaydedileceği ve hareket idaresine nasıl bildirileceği denetlenir. Taşımanın türü ve özel izinleri doğrulanmadan kesin karar verilmez.",
      "refs": [
        "ct",
        "gy"
      ]
    },
    {
      "lesson": "varis",
      "title": "Farklı mühür, resmî değişim kaydı",
      "story": "Varışta mühür numarası farklı. Yol üstünde yetkili gümrük tarafından düzenlenen değişiklik kaydı bulunuyor.",
      "options": [
        "Yeni numara varsa her durumda ihlal",
        "Kayıt varsa hiçbir kontrol yapılmaz",
        "Mühür numarasını hiç kaydetmemek",
        "Gönderiyi resmi beyana bakmadan ibra etmek",
        "Düzenleyen idareyi, eski-yeni mühür zincirini ve fiilî ayniyeti doğrulamak"
      ],
      "answer": 4,
      "explanation": "Mühür değişim yetkisi ve taşıma olayının bağlamı incelenir. Numara değişikliği yetkisiz açılma demek değildir, kâğıt da tek başına fiilî eşleşme değildir.",
      "refs": [
        "ct",
        "gy-u"
      ]
    },
    {
      "lesson": "varis",
      "title": "Gecikme ve kapalı yol",
      "story": "Varış zamanı sürenin sonundan iki saat sonra. Yetkili makamdan alınmış güzergâh kapanış kaydı sunuluyor.",
      "options": [
        "İki saat gecikme otomatik kaçakçılık",
        "Tutanaktan sonra teslim saati geriye alınır",
        "Uygulanan usul, fiilî zaman ve gecikmenin yükümlüye atfedilebilirliğini incelemek",
        "Yol olayı her durumda cezayı kaldırır",
        "Süre kontrolünü teminat yeterliyse kaldırmak"
      ],
      "answer": 2,
      "explanation": "Bildirim ve sunum saatleri, başlangıç süresi, yol kapanışı ve nedensellik değerlendirilir. İlgili usulün süre/mazeret kuralı ve diğer şartlar yetkili makamca uygulanır.",
      "refs": [
        "ct",
        "gy-u",
        "gk-y"
      ]
    },
    {
      "lesson": "ibra",
      "title": "Teslim fişi ama elektronik sonuç yok",
      "story": "Özel depo teslim fişi sunulmuş, hareket idaresi varış sonucu görmüyor. Nasıl ilerlenir?",
      "options": [
        "Yetkili idare kayıtlarını ve varsa mevzuata uygun alternatif ispatı araştırmak",
        "Teslim fişini tek başına ibra saymak",
        "Depoya telefon ederek borcu kesin kapatmak",
        "Her kayıp mesajdan alıcıyı suçlamak",
        "Teminat numarasını iptal etmek"
      ],
      "answer": 0,
      "explanation": "Resmî alternatif ispatın şartları ayrı değerlendirilir. Özel teslim evrakı araştırma için veri olabilir ama yetkili ibranın yerini almaz.",
      "refs": [
        "ct",
        "gk"
      ]
    },
    {
      "lesson": "ibra",
      "title": "Varış bildirimi farklı referansa ait",
      "story": "Aynı plakaya bağlı iki transit MRN var. İkinci yükün varış kaydı ilk MRN ile ilişkilendirilmiş görünüyor.",
      "options": [
        "İki hareketi bir varışla kapatmak",
        "İlk bildirimi kopyalamak",
        "Plaka aynı diye verileri birleştirmek",
        "Aynı plaka yerine MRN ve eşya kayıtlarını eşleştirerek idareler arası düzeltme istemek",
        "Farkı teslim tutanağından silmek"
      ],
      "answer": 3,
      "explanation": "Hareket ve varış birimleri, MRN, yük, zaman ve ilgili kontrol sonuçlarını ayrı doğrular. Kayıt hatası yetkili düzeltme iziyle ele alınır, olumsuz sonuç uydurulmaz.",
      "refs": [
        "n5",
        "ct"
      ]
    },
    {
      "lesson": "ibra",
      "title": "Varış hiç görünmüyor",
      "story": "Beklenen süre geçti. Taşıyıcı teslimi yaptığını söylüyor ama sistemde ne varış ne sonuç var.",
      "options": [
        "Eksik mesajı doğrudan kaçakçılık saymak",
        "Hareket idaresi araştırması için fiilî sunum kanıtını ve kayıtları toplamak",
        "Taşıyıcı beyanıyla dosyayı kapatmak",
        "İbra olmadan teminatı otomatik çözmek",
        "Varış olmadığı için tüm beyan verisini silmek"
      ],
      "answer": 1,
      "explanation": "Yetkili hareket idaresi araştırma sürecini yürütür. Alternatif resmî ispat, yanlış varış, sunulmama veya kayıt hatası olguları ayırt edilir; tahsil ve yaptırım bundan sonra ayrı değerlendirilir.",
      "refs": [
        "ct",
        "gk",
        "kmk"
      ]
    },
    {
      "lesson": "teminat",
      "title": "GRN doğru, kullanılabilir tutar düşük",
      "story": "GRN hak sahibine ait ancak yetkili sistemde kullanılabilir tutar işlem riskinin altında. Ne yapılır?",
      "options": [
        "GRN geçerliyse bakiye önemsiz",
        "Sonraki işlemin teminatından habersiz düşmek",
        "Düşük vergi tutarı varsaymak",
        "Varışta tamamlama sözüyle göndermek",
        "Yetkili makamda yeterli teminat sağlanmadan sevk etmemek"
      ],
      "answer": 4,
      "explanation": "Teminat ihtiyacı ve kapsamı doğrulanır, eksiklik geçerli yeni/ek teminatla giderilir. Muayene memuru teminatı aynıyet veya fatura ile ikame etmez.",
      "refs": [
        "gy",
        "ct-g",
        "ssf"
      ]
    },
    {
      "lesson": "teminat",
      "title": "Başka rota için de geçerli mi?",
      "story": "Kapsamlı teminat belgesi mevcut ancak güzergâhtaki taraf ülke kapsamı sistemde açık değil.",
      "options": [
        "Tüm sözleşme ülkelerinde otomatik geçerli saymak",
        "GRN’nin ilk hanelerine göre tahmin etmek",
        "Teminatın coğrafi geçerliliğini ve iznin işlem kapsamını doğrulamak",
        "Müşavir teyidiyle yeterli kabul etmek",
        "Rotayı sistemden silmek"
      ],
      "answer": 2,
      "explanation": "Teminat idaresi ve hareket birimi, referansın güzergâhı kapsadığını ve yeterli olduğunu resmî kayıttan görür. Doğrulanana kadar uygunluk verilmez.",
      "refs": [
        "ct-g",
        "ssf"
      ]
    },
    {
      "lesson": "teminat",
      "title": "Vazgeçme talebi ve yetki",
      "story": "Hak sahibi düzenli taşıma yaptığı için teminattan vazgeçme ister, fakat ilgili izin gösterilmemiş.",
      "options": [
        "İzin ve koşullar doğrulanmadan kolaylığı uygulamamak",
        "Düzenli taşıma tek başına yeter",
        "Taşıyıcı beyanıyla otomatik izin vermek",
        "TIR kefaletini NCTS izni yerine kullanmak",
        "Geçmiş bir ibra ile yeni izni varsaymak"
      ],
      "answer": 0,
      "explanation": "Basitleştirme yetkili izin makamınca ve gerekli kriterlerle değerlendirilir. Hareket birimi geçerli kayıt yokken teminatı yok saymaz.",
      "refs": [
        "gy-b",
        "ct-g",
        "ssf"
      ]
    },
    {
      "lesson": "usulsuzluk",
      "title": "Aynı cins eksik, mühür sağlam",
      "story": "Yabancı hareketli ortak transitte Türk varışında beyan edilen cins aynı, miktar eksik ve orijinal mühür sağlam. İlk değerlendirme nedir?",
      "options": [
        "Her eksikte doğrudan 235/5(c) kesmek",
        "Mühür sağlam olduğundan farkı silmek",
        "Ulusal transit hükmünü aynen uygulamak",
        "GY m.240/1-a koşullarını ve uyuşmazlık bildirimini kontrol etmek",
        "İthalat beyannamesini resen ibraya çevirmek"
      ],
      "answer": 3,
      "explanation": "Varış idaresi mühür ve muayeneyi belgeler, ortak transit ve m.240/1-a şartları sağlanıyorsa ilgili sonlandırma/uyuşmazlık kaydını hareket idaresine iletir. Ek-11 varsa ayrıca incelenir.",
      "refs": [
        "gy-u",
        "gk-y"
      ]
    },
    {
      "lesson": "usulsuzluk",
      "title": "Mühür bozuk ve eşya eksik",
      "story": "Varışta orijinal mühür hasarlı, ilk sayımda eksik çıkıyor. Taşıma sırasında resmî mühür değişimi iddiası var.",
      "options": [
        "Fotoğrafla kesin 5607 suçu ilan etmek",
        "İddia, eksiklik ve ayniyet zincirini teyit edip rejime ve tespit yerine göre incelemek",
        "Zayiatı her durumda doğal kabul etmek",
        "Mührü değiştirince dosyayı kapatmak",
        "Hareket idaresi verisini görmeden yaptırım miktarı kesinleştirmek"
      ],
      "answer": 1,
      "explanation": "Orijinal ve varsa yetkili değişim kayıtları, fiilî eksik miktar, yurt içinde boşaltılma ihtimali ve m.239–241’in ilgili hükmü birlikte incelenir. Yaptırım unsurları ve adli deliller ayrı ele alınır.",
      "refs": [
        "gy-u",
        "gk-y",
        "kmk"
      ]
    },
    {
      "lesson": "usulsuzluk",
      "title": "Fazlalık transit idaresinde",
      "story": "Ortak transit girişinde, aynı cinsten 6 kap fazla tespit edildi. Yer transit idaresi; henüz varış yok.",
      "options": [
        "Varışa özgü cezayı doğrudan uygula",
        "Fazlalığı toplam miktara belgesiz ekle",
        "Fazla kapları şoförün deposuna bırak",
        "Her durumda karneyi iptal et",
        "Tespit aşamasını kaydet, GY m.240/3 özel hükmünü ve varsa ayrı ulusal sevk talebini incele"
      ],
      "answer": 4,
      "explanation": "Fiilî fazlalık, eşya cinsi ve tespit yeri belgelenir. Türk transit idaresinde m.240/3 şartları varsa ayrı ulusal transit talebi değerlendirilebilir; fıkradaki m.235/5(c)-(d) istisnası dikkate alınır.",
      "refs": [
        "gy-u",
        "gk-y"
      ]
    },
    {
      "lesson": "usulsuzluk",
      "title": "Tartım farkı ve doğal kayıp",
      "story": "Bir yükte brüt tartım farkı var. İlgili firma doğal kayıp iddiasında bulunuyor.",
      "options": [
        "Tüm yüklerde otomatik %5 fark kabul et",
        "Rapor yoksa tamamını yok say",
        "Ek-11 kapsamı, ölçüm birimi, dara ve fiilî şartları doğrulamak",
        "Kap farkını ağırlık kaybı kabul et",
        "Her fark için tam tutarlı ceza ver"
      ],
      "answer": 2,
      "explanation": "Eşyanın tabiatına bağlı tolerans ancak ilgili kapsam ve oran doğrulanırsa değerlendirilir. GY m.241/1’de, takip gereken durumda ilgili toleransı aşan kısım ayrılır.",
      "refs": [
        "gy-u"
      ]
    },
    {
      "lesson": "usulsuzluk",
      "title": "İzinsiz boşaltma iddiası",
      "story": "Taşıma sırasında özel hangarda yükün bir bölümünün boşaltıldığı bildirilmiş; henüz resmî tespit yok.",
      "options": [
        "Yükün yerini ve gözetimini doğrula, delilleri koru ve yetkili idareye bildir",
        "İddia var diye kesin mahkûmiyet yaz",
        "Araca geri yüklenince olayı sil",
        "Sadece sürücünün inkârıyla kapat",
        "Tüm kapları otomatik beyan fazlası say"
      ],
      "answer": 0,
      "explanation": "Olay yeri/zamanı, depo girişi-çıkışı, mühür ve yük tutanakları incelenir, resmî aktarma izni olup olmadığı araştırılır. İdari ve adli süreçler ayrı eşiklerle değerlendirilir.",
      "refs": [
        "ct",
        "gy-u",
        "kmk"
      ]
    },
    {
      "lesson": "usulsuzluk",
      "title": "Eşyanın kaybolduğu ileri sürülüyor",
      "story": "Hak sahibi, transit yükünün selde kaybolduğunu iddia ediyor. Yük ve taşıtın durumu doğrulanmadı.",
      "options": [
        "Mücbir sebep beyanı tek başına ibra",
        "Nalbur faturasını kayıp kanıtı saymak",
        "Her kaybı otomatik kaçakçılık saymak",
        "Selin olayla bağlantısını, fiilî kaybı ve usul kayıtlarını yetkili birimde incelemek",
        "Belgesiz tam muafiyet vermek"
      ],
      "answer": 3,
      "explanation": "Kurtarma/olay tutanakları, konum, miktar, ayniyet, yetkili gümrük bildirimi ve kısmi kayıp kontrol edilir. Borç veya yaptırım sonucu ilgili rejim hükmü ve kanıta göre yetkili makamca değerlendirilir.",
      "refs": [
        "ct",
        "gk",
        "kmk"
      ]
    },
    {
      "lesson": "tir",
      "title": "Karne manifestosu ve taşıma belgesi farklı",
      "story": "TIR Karnesinde 80 koli, taşıma belgesinde 82 koli. Hareket sırasında fark fark edildi.",
      "options": [
        "NCTS GRN vererek farkı kapatmak",
        "Manifesto, fiilî yük ve belge farkını hareket idaresinde doğrulamak",
        "Karneye sayı ekleyip onaysız mühürlemek",
        "Karnede hangisi azsa onu seçmek",
        "Varışa belgeyi değiştirmeden bırakmak"
      ],
      "answer": 1,
      "explanation": "Hamil ve asıl belgeler tespit edilir, m.19 kapsamında beyan doğruluğu ve ayniyet denetlenir. Yetkili hareket iş akışı olmadan fark giderilmiş sayılmaz.",
      "refs": [
        "tir",
        "tir-sss"
      ]
    },
    {
      "lesson": "tir",
      "title": "Yetkili TIR mührü ve somut şüphe",
      "story": "Mühür sağlam; dış gözlem ve belge uyuşmazlığı şüphe doğuruyor. TIR kolaylığı muayeneye engel mi?",
      "options": [
        "Sağlam mühür mutlak muayene yasağıdır",
        "Bütün TIR’lar açılır",
        "Hiç tutanak tutmadan mühür kesilir",
        "TIR olduğu için sadece kabin aranır",
        "TIR m.5’in kolaylığı ile istisnai muayene yetkisini birlikte değerlendirmek"
      ],
      "answer": 4,
      "explanation": "Yetkili idare somut bulguları gerekçelendirir, gerekli muayene ve yeni ayniyet kayıtlarını yapar. Kolaylık muayene yetkisini tümden kaldırmaz.",
      "refs": [
        "tir",
        "tir-sss"
      ]
    },
    {
      "lesson": "tir",
      "title": "Havaleli taşıt ve araç onayı",
      "story": "Bir taşınan makine tek parça ve olağan kapalı yük bölmesine sığmıyor. Hamil normal kapalı araç belgesi gerekmeyeceğini söylüyor.",
      "options": [
        "Açıkta taşıma her zaman yasaktır",
        "Bütün açık kamyonlar otomatik uygundur",
        "Ağır/havaleli özel usul ve ayniyet koşullarını yetkili makamda doğrulamak",
        "İthalat belgesiyle TIR ayniyetini atlamak",
        "Hamilin beyanını tek başına izin yapmak"
      ],
      "answer": 2,
      "explanation": "Eşyanın boyutu, bölünebilirliği, izinler ve ayniyet tedbiri belgelenir. TIR Sözleşmesi ve Bakanlık TIR açıklamasındaki özel işlem koşulları doğrulanır.",
      "refs": [
        "tir",
        "tir-sss"
      ]
    },
    {
      "lesson": "basitlestirme",
      "title": "İzinli alıcının başka deposu",
      "story": "İzinli alıcı, izin belgesinde olmayan bir depoda boşaltma talep ediyor.",
      "options": [
        "İzin kapsamı/yerini ve yetkili idarenin genel usulünü teyit etmek",
        "İzin tüzel kişiye ait, tüm depolar otomatik kapsamda",
        "Beyan şirket içinde olduğundan boşaltma serbest",
        "Sonradan depoyu izne eklemiş gibi yaz",
        "Kapsam dışı sahayı fiilen varış idaresi say"
      ],
      "answer": 0,
      "explanation": "İzinli yer ve mevcut izin kapsamı karşılaştırılır. Yetkili izin/varış idaresi sonucu belirler; kapsam dışı yer için otomatik boşaltma olmaz.",
      "refs": [
        "gy-b",
        "ct-g"
      ]
    },
    {
      "lesson": "basitlestirme",
      "title": "İzinli alıcı boşaltma izni görmüyor",
      "story": "İzinli alıcı varış bildirimi gönderdi ancak sistemde izin/uygun statüyü görmüyor. Ne yapılır?",
      "options": [
        "Varış bildirimi gönderilir gönderilmez boşalt",
        "Teminat yeterliyse aç",
        "Mühür numarası okunuyorsa onay şartı yok",
        "Usule göre boşaltma koşulunu ve kontrol kayıtlarını yetkili varış sistemiyle doğrulamak",
        "İzinli alıcı olduğundan sonuç mesajı gerekmez"
      ],
      "answer": 3,
      "explanation": "Varış bildirimi ile boşaltma izni/uygun şart ve kontrol sonuçları ayrı olaylardır. Yetkili varış idaresinin kontrol etme imkânı ve izin koşulları korunur.",
      "refs": [
        "gy-b",
        "ct-g",
        "ct"
      ]
    }
  ]
};
