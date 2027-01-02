// Menşe: mevzuat katmanları, düzenlemeler ve sık kullanılan maddeler.
// Madde metinleri sitenin Mevzuat kitaplığından (data/mevzuat/metin) açılır; özetler bu sitenindir, hüküm için resmî metin esastır.

export const KONTROL = '2026-12-24';
const MG = (no, tertip = 5, tur = 7) => `https://www.mevzuat.gov.tr/mevzuat?MevzuatNo=${no}&MevzuatTur=${tur}&MevzuatTertip=${tertip}`;

export const KATMANLAR = [
  { id: 'kanun', ad: 'Gümrük Kanunu', bagli: true, not: '4458 sayılı Kanunun 17-22. maddeleri menşenin iki türünü ayırır: tercihsiz menşe (17-21) ve tercihli menşe (22). Teminat, tahakkuk, geri verme ve ceza hükümleri de buradadır.' },
  { id: 'duzenleyici', ad: 'Cumhurbaşkanı kararı ve yönetmelik', bagli: true, not: 'Gümrük Yönetmeliği şahadetnameyi, 2006/10895 sayılı Karar A.TR belgesini, her anlaşmanın kendi yönetmeliği tercihli menşe kurallarını düzenler. Belgenin süresi ve şekli için önce o ülkenin yönetmeliğine bakılır.' },
  { id: 'teblig', ad: 'Tebliğ ve genelge', bagli: 'idare', not: 'Gümrük Genel Tebliği (Gümrük İşlemleri) Seri No: 10 belgelerin kontrolünü, sonradan kontrolü ve sonucunu anlatır. Genelgeler idareye uygulama talimatıdır.' },
  { id: 'aciklayici', ad: 'Bakanlık tablosu ve açıklamaları', bagli: false, not: 'Türkiye PEM Matrisi, Yönetmeliğin gönderme yaptığı Bakanlık tablosudur; çapraz kümülasyonda esas alınır. Sıkça sorulan sorular ise bağlayıcı değildir, uygulamayı anlamaya yardım eder.' },
];

const M = (no, ozet, muayene, ek) => ({ no, ozet, ...(muayene ? { muayene } : {}), ...ek });
const D = (id, katman, ad, kisa, metin, maddeler = [], ek = {}) => ({ id, katman, ad, kisa, metin, maddeler, ...ek });
const ANL = (id, ad, kisa, no, maddeler) => D(id, 'duzenleyici', ad, kisa, '7.5.' + no, maddeler, { tur: 'Yönetmelik', url: MG(no) });

export const DUZENLEMELER = [
  D('kanun', 'kanun', '4458 sayılı Gümrük Kanunu', 'GK', '1.5.4458', [
    M('m.17', 'Tercihsiz menşe; Diğer Ülkeler vergisi, eşya ticaretiyle ilgili önlemler ve menşe şahadetnamesi için kullanılır.', 'Damping, ilave gümrük vergisi veya ek mali yükümlülük sorusu varsa bu menşee bak; tercihli menşe ayrı bir hesaptır.'),
    M('m.18', 'Bir ülkede tümüyle elde edilen eşya o ülke menşelidir: maden, bitki, orada doğan ve yetiştirilen hayvan, avlanan ürün, hurda gibi.', 'Bu sınıftaki eşyada işçilik oranı aranmaz; eşyanın gerçekten o ülkede elde edildiğini gösteren belgeye bak.'),
    M('m.19', 'Üretimi birden fazla ülkede yapılan eşya, yeni bir ürünün imal edildiği ya da imalatın önemli bir aşamasının ve son esaslı işçiliğin yapıldığı ülke menşelidir.', 'Paketleme, etiketleme ve basit montaj son esaslı işçilik sayılmaz. İşlemin eşyayı gerçekten değiştirip değiştirmediğini sor.'),
    M('m.20', 'Belirli ülkelerin eşyasına uygulanan hükümleri aşmak için yapıldığı anlaşılan işlem menşe kazandırmaz.', 'Önlem uygulanan ülkenin eşyası üçüncü ülkede kısa ve basit bir işlem görmüşse bu maddeyi düşün.'),
    M('m.21', 'Mevzuatta öngörülen hallerde menşe belgeyle ispat edilir; belge olsa bile ciddi şüphede idare ek kanıt isteyebilir.', 'Belge ibraz edilmiş olması incelemeyi kapatmaz.'),
    M('m.22', 'Tercihli menşe kuralları, anlaşmalardan ya da tek taraflı tercihlerden yararlanacak eşya için ayrıca belirlenir.', 'İndirimli vergi isteniyorsa ilgili anlaşmanın yönetmeliğini aç.'),
    M('m.56', 'Üretildiği ülkeden başka bir ülkenin ürünüymüş gibi isim veya simge taşıyan eşya ithal edilemez; işaretin kaldırılması ya da gerçek menşenin gösterilmesi için gümrük gözetiminde işlem yapılabilir.', 'Üzerinde “Made in …” yazan ülke ile belgedeki ülke tutmuyorsa hem menşei hem bu maddeyi incele.'),
    M('m.194', 'Dahilde işlemeyle üretilen Türk menşeli eşyanın karşı ülkede indirimden yararlanması, içindeki serbest dolaşımda olmayan girdinin vergisinin ödenmesine bağlıysa ihracatta gümrük yükümlülüğü doğar: telafi edici vergi (TEV).', 'Önce anlaşmada geri ödeme yasağı olup olmadığına bak. Yasak yoksa bu şart oluşmaz. Vergi, ihracat beyannamesinin tescil tarihindeki orana göre hesaplanır ve eşya çıkana kadar ödenir.', { alt: ['dir:m.33'] }),
    M('m.198', 'Ödenmesi gereken vergi, yetkili makamın yanlış onayından kaynaklanıyor ve yükümlü özenli davranmışsa bazı hallerde kaydedilmez.', 'Sonradan kontrolde ihracatçı ülke idaresi kendi hatasını bildirirse bu maddeye bak.'),
    M('m.211', 'Kanunen ödenmemesi gereken vergiler, tebliğden itibaren üç yıl içinde başvurulursa geri verilir.', 'Vergi en baştan hiç alınmamalıydı ise bu maddeye bakılır. Belgenin sonradan getirilmesi ayrı durumdur: m.214.'),
    M('m.214', 'Uluslararası anlaşmalar çerçevesinde belirlenen hallerde vergi geri verilir; başvuru, verginin tebliğinden itibaren bir yıl içinde yapılır.', 'A.TR veya menşe belgesi ithalattan sonra getirilirse farkın iadesi bu maddeyle istenir. Bir yıllık başvuru süresi ile belgenin kendi geçerlilik süresi ayrı ayrı aranır.', { alt: ['t10:m.6'] }),
    M('m.234', 'Vergi kaybı doğuran beyan farklarında para cezası. Menşe farkı, vergi farkı doğurduğunda bu maddeye girer.', 'Sonradan kontrolde cevap gelmemesi ve belgenin teknik nedenle reddi ceza sebebi değildir; sahte belge ayrı değerlendirilir.'),
  ], { tur: 'Kanun', url: 'https://www.mevzuat.gov.tr/mevzuat?MevzuatNo=4458&MevzuatTur=1&MevzuatTertip=5' }),
  D('yonetmelik', 'duzenleyici', 'Gümrük Yönetmeliği', 'GY', '7.5.13472', [
    M('m.33', 'Üretim birden fazla ülkede yapılmışsa menşe ülkenin nasıl belirleneceği.'),
    M('m.38', 'Menşe şahadetnamesi hangi hallerde aranır; ibraz edilemezse altı ay süre, nakit teminat ve bir defalık otuz gün uzatma.', 'Şahadetname sonradan gelecekse beyannamede bunun yazılması, farkın nakit teminata bağlanması ve tescilden altı ay içinde ibrazı gerekir. Gelmezse teminat gelir yazılır.', { alt: ['t10:m.12'] }),
    M('m.39', 'Ticari olmayan ve CIF kıymeti 430 Avro’yu geçmeyen eşyada şahadetname aranmaz; aynı göndericiden aynı alıcıya gelen koliler birlikte hesaplanır.'),
    M('m.40', 'Şahadetnamede bulunacak bilgiler: gönderen, alıcı, kap bilgisi, cins ve ağırlık, yetkili makamın onayı, işçilikle kazanılan menşede açıklama.', 'Yazım eksikliğini hemen ret sebebi yapma: a, b, ç ve e bentlerindeki eksiklikte karar idare amirinindir.'),
    M('m.41', 'Şahadetnamenin incelenmesi ve ihracatçı ülkeye sonradan kontrol için gönderilmesi.', 'Şüphe varsa eşya teminatla teslim edilebilir; belge ihracatçı ülkenin yetkili makamına sorulur.'),
    M('m.42', 'Türkiye’den ihracatta şahadetnamenin yetkili makamca düzenlenmesi.'),
    M('m.205', 'Önlem, ilave gümrük vergisi ve mali yükümlülüklerin serbest dolaşıma girişte uygulanması ve menşenin şahadetnameyle ispatı.', 'Önce 4. fıkraya bak: tercihli belge, önlem ülkesi menşei beyanı ya da AB’den A.TR varsa şahadetname aranmaz. Birden fazla önlem veya ülkesine göre farklı oran varsa yine aranır; gelmezse en yüksek tutar alınır.', { ust: ['kanun:m.17'], alt: ['yonetmelik:m.38'] }),
  ], { tur: 'Yönetmelik', url: MG(13472) }),
  D('gbk', 'duzenleyici', 'Türkiye ile AB Arasında Oluşturulan Gümrük Birliğinin Uygulanmasına İlişkin Esaslar Hakkında Karar (2006/10895)', '2006/10895', null, [
    M('m.3', 'Serbest dolaşım: Türkiye’de veya Toplulukta elde edilen ya da üçüncü ülkeden gelip ithal işlemleri bitmiş, vergileri tahsil edilmiş ve iade edilmemiş eşya.'),
    M('m.4', 'Serbest dolaşımdaki eşyanın statüsü A.TR ile belgelenir.'),
    M('m.5', 'Kapsam: sanayi ürünleri ve işlenmiş tarım ürünleri. AKÇT ürünleri girmez. Eşya doğrudan nakledilir; üçüncü ülkede aktarma gümrük gözetiminde olur.', 'Eşya üçüncü ülke limanından geldiyse taşıma belgesinden gözetim altında kaldığını doğrula.'),
    M('m.7', 'Türkiye’den ihracatta A.TR elektronik sistemden düzenlenir (1.1.2019’dan beri kâğıt başvuru yok). Dökümün 13. kutusunu ihracatçı imzalar ve belgenin bir kopyasını beş yıl saklar. Dökümde ekleme, düzeltme veya silinti olmaz.'),
    M('m.10', 'A.TR’nin gümrükçe vizesi. Üçüncü ülkeye gönderileceği anlaşılan eşya için vize edilmez.'),
    M('m.11', 'A.TR’nin değiştirilmesi ve sevkiyatın bölünmesi: her parça için yeni belge, ilk belgeden düşüm.'),
    M('m.12', 'A.TR’nin ihracattan sonra verilebileceği haller.'),
    M('m.14', 'Teknik nedenle ret örnekleri: form farkı, zorunlu kutunun boşluğu, mühür veya imza eksikliği, yetkisiz makam, bildirilmemiş mühür veya kaşe, fotokopi, 5. kutuda yabancı ülke. Ret halinde vergi indirimsiz tahsil edilir; GK m.234/1-a cezası uygulanmaz (m.14/3).', 'Teknik ret menşe ya da statü yok demek değildir: belge geri verilir, yenisi “sonradan verilmiştir” kaydıyla gelir.'),
    M('m.17', 'Kaybolan, çalınan veya hasar gören A.TR için ikinci nüsha.'),
    M('m.18', 'A.TR vize tarihinden itibaren dört ay içinde ibraz edilir. Eşya süresinde gümrüğe sunulmuşsa geciken belge kabul edilir; değilse olağan dışı sebep aranır.', 'Süreyi vize tarihinden say. Onaylanmış ihracatçının belgesinde başlangıç fiili ihraç tarihidir.'),
    M('m.19', 'Onaylanmış ihracatçının basitleştirilmiş işlemi.'),
    M('m.27', 'Serbest dolaşıma girişte A.TR yoksa vergi kesin tahsil edilir; belge süresinde gelirse fark iade edilir.'),
    M('m.28', 'Belgedeki kayıtlarla beyan arasındaki küçük farklar belgeyi kendiliğinden geçersiz kılmaz.'),
    M('m.29', 'A.TR’nin örnekleme veya makul şüpheyle sonradan kontrolü.'),
    M('m.32', 'Sonradan kontrol sonucu; on ay içinde cevap gelmezse tercihli işlem reddedilir.'),
    M('m.33', 'Kapsam dışı eşya için düzenlenen A.TR işleme konulmaz.'),
    M('m.34', 'Yolcu eşyasında A.TR aranmaz.'), M('m.35', 'Postayla gelen eşyada, serbest dolaşım şartını taşımadığını gösteren sarı etiket yoksa A.TR aranmaz.'),
    M('m.68', 'Gümrük birliğinde serbest dolaşımdaki PEM menşeli eşyanın PEM ülkelerine tercihli menşele ihracı.', 'A.TR ile gelen girdi, menşei tedarikçi beyanıyla gösterilirse çapraz kümülasyonda kullanılabilir.'),
    M('m.68/A', 'Çapraz kümülasyon yapılabilen ülkeler Bakanlığın internet sitesinde duyurulur; bu bölümde o liste esas alınır (1.1.2026’dan beri).', 'İşlem tarihinde geçerli matrisin bütün ilgili ikili bağlarını kontrol et. Ukrayna, 1.1.2027 itibarıyla matriste yer alır; Türkiye ile Ukrayna arasında 2023 kuralları uygulanır.'),
    M('m.69', 'Bu eşyanın tercihli menşei tedarikçi beyanıyla kanıtlanır.'), M('m.70', 'Tedarikçi beyanının kime, ne zaman verileceği.'),
    M('m.71', 'Uzun dönem tedarikçi beyanı en çok bir yıl geçerlidir.'), M('m.74', 'Tedarikçi beyanının INF 4 bilgi formuyla kontrolü.'),
  ], { tur: 'Bakanlar Kurulu Kararı', rg: '28.9.2006 · 26303 (son değişiklik: 8.1.2026 · 33131)', url: 'https://www.resmigazete.gov.tr/eskiler/2006/09/20060928-2.htm' }),
  D('irk', 'duzenleyici', 'İthalat Rejimi Kararı (3350)', '3350 sayılı Karar', '20.5.3350', [
    M('m.9', 'Dahilde işlemeyle üretilen eşya AB’ye gidince TEV, Türkiye’nin o ülke ve eşyaya uyguladığı oran ile AB’nin en düşük oranı karşılaştırılıp düşük olandan hesaplanır (5. fıkra).', 'Yalnız AB’ye ihracatta uygulanır. İlave gümrük vergisi bu hesaba girmez (3351 sayılı Karar m.4).'),
  ], { tur: 'Cumhurbaşkanı Kararı', url: MG(3350, 5, 20) }),
  D('igvk', 'duzenleyici', 'İthalatta İlave Gümrük Vergisi Uygulanmasına İlişkin Karar (3351)', '3351 sayılı Karar', '20.5.3351', [
    M('m.4', 'Kararın uygulanmadığı haller. Dahilde işlemeyle üretilen eşyanın ihracatında TEV hesaplanırken ilave gümrük vergisi katılmaz (1. fıkra).'),
  ], { tur: 'Cumhurbaşkanı Kararı', url: MG(3351, 5, 20) }),
  ANL('pem', 'PEM Tercihli Menşe Kuralları Yönetmeliği (1/2023 sayılı Ortak Komite Kararı, 2023 kuralları)', 'PEM', 42786, [
    M('m.2', 'Hangi anlaşmalarda uygulandığı.'), M('m.6', 'Tamamen elde edilmiş ürünler.'),
    M('m.7', 'Yeterli işçilik: Ek II’deki liste koşulu; ortalama fiyatla hesap izni.', 'Eşyanın 4’lü pozisyonunun Ek II karşısındaki koşulunu bul; “pozisyon değişikliği” ya da “azami yabancı girdi oranı” yazar.'),
    M('m.8', 'Tolerans: listenin izin vermediği menşeli olmayan girdi %15’e kadar kullanılabilir.', '50-63. fasıllarda bu oran yok, Not 6 ve 7 uygulanır. Listedeki azami oran toleransla aşılamaz.'),
    M('m.9', 'Yetersiz işlemler: muhafaza, ambalaj, yıkama, ütüleme, basit boyama, kesme, eleme, şişeleme, etiketleme, basit karıştırma ve montaj gibi.', 'Yapılan işlem yalnız bunlardan biri ya da birkaçıysa oran tutsa bile menşe kazanılmaz.'),
    M('m.10', 'Çapraz, tam ve ikili tam kümülasyon; ibare ve şartları.', 'Belgede kümülasyon ibaresi varsa yazılı ülkeleri matristen kontrol et. Aynı harfi taşımayan zincirde kümülasyon kurulmaz.', { alt: ['matris:Genel'] }),
    M('m.11', 'Birbirinin yerine geçebilen girdide muhasebesel ayrım.'), M('m.13', 'Setler: menşeli olmayan parçalar fabrika çıkış fiyatının %15’ini geçmezse set menşelidir.'),
    M('m.15', 'Ülkesellik ilkesi ve ülke dışında yapılan işlemin sınırı.'),
    M('m.16', 'Değişmezlik: eşya yolda değişmemeli; üçüncü ülkede gümrük gözetiminde depolama ve bölme mümkündür.', 'Doğrudan taşınmadı diye reddetme; konşimento veya transit ülke gümrüğünün belgesini iste.'),
    M('m.18', 'Vergi iadesi yasağı yalnız 50-63. fasıl ürünlerinde. Tam kümülasyonla kazanılan menşede (4. fıkra) ve başka ülke girdisiyle kümülasyon yapılmadan Mısır, Fas, Filistin gibi Barselona Süreci ülkeleriyle ikili ticarette (5. fıkra) uygulanmaz.'),
    M('m.19', 'Menşe ispat belgeleri: menşe beyanı veya EUR.1.'), M('m.20', 'Menşe beyanı: 6.000 Avro’ya kadar her ihracatçı, üstünde onaylanmış ihracatçı.', 'Kıymeti faturadaki menşeli ürünlerin toplamından hesapla; onaylanmış ihracatçı numarasını beyan metninde ara.'),
    M('m.21', 'Tam kümülasyonda kullanılan tedarikçi beyanı.'), M('m.22', 'EUR.1 hangi koşulda düzenlenir.'),
    M('m.28', 'EUR.1’in ihracattan sonra verilmesi.'), M('m.29', '“ISSUED RETROSPECTIVELY” kaydı ve usul.'),
    M('m.30', 'EUR.1’in teknik nedenle reddi.', 'Belgeyi gerekçesini yazarak iade et; sonradan düzenlenen yenisi kabul edilir. Bu sebeple ceza uygulanmaz.'),
    M('m.31', 'İkinci nüsha: “DUPLICATE”.'), M('m.32', 'Belge on ay geçerlidir; süreden sonra kabul edilebilecek haller ve en çok iki yıl.', 'Antrepodaki eşyada süre dolmadan yazılı başvuru yapılmış mı, bak.'),
    M('m.33', 'Belgenin ibrazı; belge yoksa vergi kesin tahsil edilir, süresinde gelirse fark geri verilir.'),
    M('m.36', 'Belgelerin en az üç yıl saklanması.'), M('m.37', 'Küçük farklar ve yazım hataları belgeyi geçersiz kılmaz.'),
    M('m.38', 'Ticari olmayan eşyada belge aranmaz: küçük paket 500 Avro, yolcu eşyası 1.200 Avro.'), M('m.40', 'Onaylanmış ihracatçı.'),
    M('m.44', 'Sonradan kontrol talebi.'), M('m.46', 'Makul şüphe örnekleri.', 'Şüphenin sebebini tutanağa ve kontrol talebine açıkça yaz; “şüphelenildi” yeterli değildir.'),
    M('m.48', 'Kontrol süresince teminatla teslim; on ay cevap yoksa tercih reddedilir, ceza uygulanmaz.'), M('m.58', 'Geçirgenlik: 2012 kurallarıyla kazanılan menşe, belirli fasıllarda 2023 zincirinde kullanılabilir.'),
  ]),
  ANL('pem2012', 'Pan-Avrupa-Akdeniz Menşe Kümülasyon Sistemi Yönetmeliği (2012 kuralları)', 'PEM 2012', 13574, [
    M('m.2', 'Bugün Tunus ve Mısır anlaşmaları için.'), M('m.6', 'Kümülasyon.'), M('m.8', 'Yeterli işlem ve %10 tolerans.'), M('m.15', 'Doğrudan nakliyat.'), M('m.17', 'Vergi iadesi yasağı bütün ürünlerde. Ürün, başka ülke girdisiyle kümülasyon yapılmadan menşe kazandıysa uygulanmaz (7. fıkra).'),
    M('m.18', 'EUR.1, EUR-MED ve fatura beyanları.'), M('m.19', 'Fatura beyanı.'), M('m.30', 'Belge dört ay geçerlidir.'),
  ]),
  D('gts', 'duzenleyici', 'GTS’den Yararlanan Ülkelerde Kayıtlı İhracatçı Sistemi ve Eşyanın Tercihli Menşei Kararı', 'GTS', '20.5.501', [
    M('m.4', 'GTS menşe beyanı, kümülasyon ibaresi ve on iki aylık geçerlilik.'), M('m.5', '6.000 Avro’ya kadar her ihracatçı, üstünde kayıtlı ihracatçı.'),
    M('m.6', 'Sevkiyat bölününce yeniden sevk eden ihracatçının beyanı.'), M('m.7', 'İthalatçının beyannameye yazacağı numara ve kontrol yükümlülüğü.'),
    M('m.9', 'Farklılıklar ve geç ibraz.'), M('m.13', 'Beyanın sonradan kontrolü.'),
  ], { tur: 'Cumhurbaşkanı Kararı', url: MG(501, 5, 20) }),
  ANL('bk', 'Türkiye - Birleşik Krallık STA Menşe Yönetmeliği', 'Birleşik Krallık', 38648), ANL('kore', 'Türkiye - Güney Kore Menşe Yönetmeliği', 'Kore', 18336),
  ANL('singapur', 'Türkiye - Singapur STA Menşe Yönetmeliği', 'Singapur', 23932), ANL('malezya', 'Türkiye - Malezya STA Menşe Yönetmeliği', 'Malezya', 20896),
  ANL('sili', 'Türkiye - Şili STA Menşe Yönetmeliği', 'Şili', 14805), ANL('morityus', 'Türkiye - Morityus STA Menşe Yönetmeliği', 'Morityus', 18459),
  ANL('venezuela', 'Türkiye - Venezuela Ticaretin Geliştirilmesi Anlaşması Menşe Yönetmeliği', 'Venezuela', 34837), ANL('bae', 'Türkiye - BAE Anlaşması Menşe Yönetmeliği', 'BAE', 40299),
  ANL('katar', 'Türkiye - Katar Anlaşması Menşe Yönetmeliği', 'Katar', 42516), ANL('azerbaycan', 'Türkiye - Azerbaycan TTA Menşe Yönetmeliği', 'Azerbaycan', 38420),
  ANL('iran', 'Türkiye - İran TTA Menşe Yönetmeliği', 'İran', 20489), ANL('pakistan', 'Türkiye - Pakistan Anlaşması Menşe Yönetmeliği', 'Pakistan', 40156),
  ANL('ozbekistan', 'Türkiye - Özbekistan TTA Menşe Yönetmeliği', 'Özbekistan', 40235), ANL('maldivler', 'Türkiye - Maldivler TTA Menşe Yönetmeliği', 'Maldivler', 46257),
  ANL('d8', 'D-8 Tercihli Ticaret Anlaşması Menşe Yönetmeliği', 'D-8', 21545), ANL('tps', 'TPS-OIC Menşe Kuralları Yönetmeliği', 'TPS-OIC', 39611),
  D('t10', 'teblig', 'Gümrük Genel Tebliği (Gümrük İşlemleri) (Seri No: 10)', 'Seri 10', '9.5.40143', [
    M('m.5', 'Belgelerin kabulünde bakılacaklar: kutular, şekil, mühür, beyannameyle uyum.'),
    M('m.6', 'İthalattan sonra ibraz edilen belgeler ve “sonradan verilmiştir” ile “ikinci nüshadır” kayıtlarının hangi kutuda aranacağı.'),
    M('m.8', 'Serbest dolaşım ile menşe ayrı kavramlardır.', 'A.TR gördüğünde “AB menşeli” yazma; menşe ayrıca beyan ve ispat edilir.'),
    M('m.9', 'İhracatta düzenlenen A.TR ve menşe belgelerinin gümrükçe vizesi.'), M('m.12', 'Sonradan kontrole gönderme ve teminatın hesabı.', 'Teminat tercihli vergi ile Diğer Ülkeler vergisi arasındaki farktır; önleme tabi eşyada en yüksek önlem de eklenir.'),
    M('m.13', 'İthalat bittikten sonra yapılan denetimde belgenin sonradan kontrole gönderilmesi.'), M('m.14', 'Sonradan kontrol sonucuna göre yapılacak işlem.', 'Doğru çıkarsa teminat iade edilir. Sahteyse ceza ve kaçakçılık yönü incelenir. Cevap yoksa vergi alınır, ceza uygulanmaz.'),
    M('m.16', 'Türkiye’de düzenlenen belge için yabancı ülkeden gelen kontrol talebinin sonuçlandırılması; fatura bedeli 10.000 ABD Doları’nı aşan ihracatta yetkilendirilmiş gümrük müşaviri raporu.'), M('m.17', 'INF 4 bilgi formu.'),
    M('m.18', 'Belge süresinde ibraz edilmişse eşyanın antrepo veya serbest bölgede kaldığı sürece geçerlilik süresi durur.', 'Bu durdurma için belgenin önce süresi içinde müdürlüğe verilmiş olması gerekir.'), M('m.19', 'Dahilde işlemede kullanılmayan eşyanın serbest dolaşıma girişinde ilk belgenin onaylı fotokopisi.'),
  ], { tur: 'Tebliğ', url: MG(40143, 5, 9) }),
  D('dir', 'teblig', 'Dahilde İşleme Rejimi Tebliği (İhracat: 2006/12)', 'DİR Tebliği', '9.5.10868', [
    M('m.33', 'Telafi edici vergi: A.TR ile AB’ye, menşe belgesiyle anlaşma ülkelerine giden işlem görmüş üründe hangi girdinin vergisi ödenir, hangi tarihin kur ve oranı kullanılır.', 'Girdi menşeini, varış ülkesini ve düzenlenen belgeyi birlikte oku. Belge düzenlenmediyse bu madde vergi istemez. 3. fıkradaki AB tarım kuralı, Bakanlığın 27.3.2026 tarihli yazısıyla birlikte okunur.', { ust: ['kanun:m.194'], alt: ['tevyazi:Genel'] }),
  ], { tur: 'Tebliğ', url: MG(10868, 5, 9) }),
  D('genelge', 'teblig', 'Menşe belgeleri genelgesi (2016/17)', 'Genelge 2016/17', null, [M('Genel', 'Tercihli menşe belgesi menşe şahadetnamesi yerine geçmez; istisna GY m.205/4’tür. GTS dışında bırakılan sektör ve listelerde tercihli belge değil şahadetname aranır.')], { tur: 'Genelge', kitap: 'gnl-2016-17', url: 'https://ticaret.gov.tr/gumruk-islemleri/mevzuat' }),
  D('matris', 'aciklayici', 'Türkiye PEM Matrisi (1.1.2027)', 'PEM Matrisi', null, [M('Genel', 'PEM ülkeleri arasında hangi kural takımının uygulandığını gösteren Bakanlık tablosu. PEM Yönetmeliği m.10/13 bu tabloya gönderme yapar. 31.12.2026 duyurusundaki tablo 1.1.2027 itibarıyla durumu gösterir. İkili uygulama tarihleri Tablo II’dedir.')], { tur: 'Bakanlık tablosu', url: 'https://ticaret.gov.tr/dis-iliskiler/avrupa-birligi/pan-avrupa-akdeniz-tercihli-mense-kurallari/pem-turkiye-matrisi/31-aralik-2026-tarihli-duyuru' }),
  D('tevyazi', 'aciklayici', 'Bakanlık yazısı: Revize PEM Menşe Kuralları Kapsamında TEV Uygulaması (27.3.2026, E-88364507-451.01-00120421282)', 'TEV yazısı (27.3.2026)', null, [M('Genel', 'İhracat Genel Müdürlüğü ülke ülke yazar: AB’ye A.TR’de uygulama aynı; AB’ye EUR.1 ile tarım ve AKÇT ürününde, EFTA, Faroe, Filistin, Fas, Bosna-Hersek, Kosova, Kuzey Makedonya, Karadağ, Gürcistan, Sırbistan, Moldova ve Mısır’da 50-63. fasıl dışında TEV yok; 50-63. fasılda genel kural TEV’dir. Mısır’a EUR-MED’de ve Tunus’ta önceki uygulama sürer.')], { tur: 'Bakanlık yazısı', url: 'https://dkib.org.tr/files/downloads/Revize%20PEM%20Mense%20Kurallari%20Kapsaminda%20TEV%20Uygulamasi.pdf' }),
  D('sss', 'aciklayici', 'Bakanlık sıkça sorulan sorular: Menşe', 'Bakanlık SSS', null, [M('Genel', 'Menşe, A.TR ve şahadetname hakkında açıklamalar. Bağlayıcı değildir.')], { tur: 'Açıklama', url: 'https://ticaret.gov.tr/gumruk-islemleri/sikca-sorulan-sorular/ticari/mense' }),
];
