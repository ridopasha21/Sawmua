// Gümrük kıymeti dersleri. p: anlatım, ornek: uydurma sayılarla örnek, dikkat: sık yapılan hata. Atıflar metinden kendiliğinden bağlanır.
const D = (id, ad, ozet, p, ornek, dikkat) => Object.freeze({ id, ad, ozet, p, ornek, dikkat });
export const BOLUMLER = Object.freeze([
  { ad: 'Temel bilgiler', dersler: [
    D('nedir', 'Gümrük kıymeti nedir, neden önemlidir?', 'Verginin üzerinden hesaplandığı değer.', [
      'Vergilerin çoğu eşyanın değerinin yüzdesi olarak alınır. O yüzdenin uygulandığı değere gümrük kıymeti denir. Kıymet düşük bulunursa gümrük vergisi, ilave gümrük vergisi, ÖTV ve KDV hep birlikte eksik çıkar.',
      'Kıymet keyfî belirlenmez. Kurallar Dünya Ticaret Örgütü’nün kıymet anlaşmasıyla uyumludur; bizde GK m.23–31 ve GY m.43–57 içindedir. Kıymet esaslı gözetim gibi önlemlerde de bu kurallar kullanılır (GK m.23).',
    ], 'Kıymeti 100.000 TL yerine 80.000 TL beyan edilen eşyada %10 gümrük vergisi 2.000 TL eksik çıkar. Eksik vergi KDV matrahını da düşürdüğü için kayıp bununla kalmaz.', 'Fatura bedeli ile gümrük kıymeti aynı şey değildir. Fatura başlangıç noktasıdır; eklenecek ve düşülecek unsurlar vardır.'),
    D('sira', 'Altı yöntem ve sırası', 'Yöntem seçilmez, sırayla denenir.', [
      'Altı yöntem vardır: satış bedeli, aynı eşya, benzer eşya, indirgeme, hesaplanmış kıymet ve son yöntem. Üstteki sonuç veriyorsa alttakine geçilemez (GY m.44/1).',
      'Sırası değişebilen yalnız indirgeme ile hesaplanmış kıymettir. Bunun için beyan sahibi yazıyla istemeli, idare de uygun bulmalıdır (GK m.25/1).',
      'Alt yönteme geçen memur, üsttekinin neden uygulanamadığını yazmak zorundadır. 2021/27 sayılı Genelge, bu gerekçe eksik kaldığında davaların kaybedildiğini Danıştay kararlarıyla gösterir.',
    ], 'Faturadaki fiyat, elindeki benzer eşya fiyatından düşük. Doğrudan benzer eşyaya geçemezsin: önce satış bedelinin, sonra aynı eşya yönteminin neden uygulanamadığını göstermen gerekir.', 'Beyan edilen kıymetin emsalden düşük olması, tek başına ret nedeni değildir (2012/29 sayılı Genelge).'),
    D('kur', 'Kur ve Türk lirasına çevirme', 'Tescil günündeki geçerli döviz satış kuru.', [
      'Kıymet Türk lirası olarak beyan edilir. Yabancı para, gümrük yükümlülüğünün başladığı tarihte yürürlükte olan Merkez Bankası döviz satış kuruyla çevrilir (GK m.30, GY m.57/1).',
      'Serbest dolaşıma girişte yükümlülük, beyannamenin tescil tarihinde başlar (GK m.181/1). Fatura günü ya da paranın gönderildiği gün önemli değildir.',
      'Merkez Bankasının alım satım yapmadığı paralarda, bilgi amaçlı kur listesine bakılır (GY m.57/2).',
    ], 'Fatura 1 Mart, ödeme 10 Mart, beyanname tescili 20 Mart tarihli. 20 Mart’ta yürürlükte olan döviz satış kuru kullanılır.', 'Efektif kur ve alış kuru kullanılmaz.'),
  ] },
  { ad: 'Birinci yöntem: satış bedeli', dersler: [
    D('satis', 'Satış bedeli ve dört şartı', 'İşlemlerin büyük bölümü burada biter.', [
      'Satış bedeli, eşya için satıcıya ya da satıcı yararına ödenen veya ödenecek paranın toplamıdır. Para henüz ödenmemiş olsa da ödenecek tutar esas alınır (GK m.24/3, GY m.45/1-b).',
      'Dört şart aranır (GK m.24/1): Alıcı eşyayı serbestçe kullanabilmeli, fiyat değeri bilinmeyen bir koşula bağlanmamalı, satıcıya dönecek hasılat payı hesaplanabilmeli, taraflar arasındaki ilişki fiyatı etkilememeli.',
      'Bazı kısıtlamalar zararsızdır: mevzuatın koyduğu kısıtlama, eşyanın satılacağı bölgenin sınırlanması ve kıymeti önemli ölçüde etkilemeyen kısıtlama satış bedelini düşürmez (GK m.24/1-a).',
      'Hediye, numune, kiralık eşya ve satılmak üzere emanet gönderilen eşyada satış yoktur. Bunlarda satış bedeli yöntemi uygulanmaz, sıradaki yönteme geçilir.',
    ], 'Satıcı, makineyi 40.000 dolara satarken alıcının kendi borcuna karşılık üçüncü bir firmaya 5.000 dolar ödemesini istiyor. Satış bedeli 45.000 dolardır; borcun ödenmesi de satıcı yararınadır.', 'Alıcının kendi hesabına yaptığı reklam ve pazarlama gideri, satıcıyla anlaşma gereği yapılsa bile dolaylı ödeme sayılmaz (GK m.24/3).'),
    D('iliski', 'Alıcı ile satıcı ilişkiliyse', 'İlişki tek başına ret nedeni değildir.', [
      'İlişki yalnız GY m.55/1’deki sekiz hâlde vardır: birbirinin yöneticisi olma, ortaklık, işçi ve işveren bağı, en az %5 ortak pay, birinin öbürünü kontrol etmesi, ikisinin de aynı kişice kontrol edilmesi, birlikte başkasını kontrol etme ve aile bağı.',
      'İlişki varsa satışın koşullarına bakılır. Fiyatın etkilenmediği anlaşılırsa satış bedeli kabul edilir. Etkilendiği düşünülüyorsa gerekçe beyan sahibine yazıyla bildirilir ve cevap hakkı tanınır (GK m.24/2).',
      'Beyan sahibi, fiyatının ilişkisiz alıcılara yapılan satışlardaki bedele çok yakın olduğunu göstererek de ispat yapabilir. Bu emsaller yalnız kıyas içindir; satış bedelinin yerine geçmez.',
    ], 'Türkiye’deki şirketin tamamı Almanya’daki üreticiye ait. Üretici aynı malı bağımsız bir alıcıya da yakın fiyata satıyorsa ilişki fiyatı etkilememiş demektir.', 'Tek distribütör ya da tek bayi olmak kendi başına ilişki değildir (GY m.55/2). İlişki varken beyan edilmemesi ise vergi kaybı olmasa da usulsüzlüktür (GK m.241/3-b).'),
    D('iskonto', 'İskonto', 'Peşin ödeme ve miktar iskontosu kabul edilebilir.', [
      '2001/38 sayılı Genelge iki iskontoyu tanır: bedelin peşin ödenmesi nedeniyle yapılan ve alınan miktara göre yapılan indirim.',
      'Peşin ödeme iskontosunda eşya beyan edilmeden önce indirimin yapılmış ve paranın ödenmiş olması gerekir. Miktar iskontosu önceden belirlenmiş bir listeye dayanmalı ve aynı miktarı alan herkese uygulanmalıdır. Oran ticarette olağan düzeyde olmalıdır.',
      'Tarafların kişisel ilişkisinden doğan özel indirim ve olağan dışı büyüklükteki indirim kıymeti düşürmez.',
    ], 'Satıcının fiyat listesinde 1.000 adet üzerinde %5 indirim yazıyor ve listeyi her müşterisine uyguluyor. 1.200 adet alan ithalatçının %5 indirimi kabul edilir.', 'Faturaya “özel iskonto %40” yazılması yetmez. Listeyi, sözleşmeyi ve ödeme belgesini iste.'),
    D('hasar', 'Hasar, kısmi teslim ve sonradan indirim', 'Fiyat, gelen eşyaya göre hesaplanır.', [
      'Büyük bir satışın yalnız bir bölümü ithal ediliyorsa, toplam fiyatın o bölüme düşen payı alınır. Eşyanın bir kısmı kaybolmuş ya da serbest dolaşıma girmeden hasar görmüşse aynı oranlama yapılır (GY m.45/1-c).',
      'Serbest dolaşıma girişten sonra satıcının yaptığı indirim ancak eşya tescil tarihinde kusurluysa, indirim önceden yapılmış sözleşmedeki garantiden doğuyorsa ve kusur fiyatta hesaba katılmamışsa dikkate alınır. İndirim tescilden sonraki bir yıl içinde yapılmış olmalıdır (GY m.45/1-ç).',
    ], '10.000 kg eşya 50.000 avroya alınmış, 2.000 kg’ı yolda kaybolmuş. Gelen 8.000 kg’ın satış bedeli 40.000 avrodur.', 'Satıştan sonra, beyannameden önce başka bir ülkede kullanılmış eşyada satış bedeli zorunlu değildir (GY m.45/1-e).'),
  ] },
  { ad: 'Eklenenler ve düşülenler', dersler: [
    D('ekler', 'Fiyata neler eklenir?', 'Yalnız Kanunda sayılanlar.', [
      'Eklenecekler GK m.27/1 içinde sayılmıştır: satış komisyonu, kap ve ambalaj; alıcının sağladığı mal ve hizmetler; royalti ve lisans; satıcıya dönen hasılat; giriş yerine kadar taşıma, yükleme ve sigorta.',
      'Bir unsur zaten fiyatın içindeyse ikinci kez eklenmez. Listede olmayan bir gider eklenemez (GK m.27/3). Eklenen tutar nesnel ve ölçülebilir veriye dayanır (GK m.27/2); böyle bir veri yoksa satış bedeli yöntemi bırakılır.',
    ], 'Fatura 10.000 dolar FOB, navlun 1.200, sigorta 100, alıcının ayrıca ödediği ambalaj 300 dolar. Kıymet 11.600 dolardır.', 'Alıcının kendi temsilcisine ödediği satın alma komisyonu eklenmez (GK m.27/4, m.28/e). Fatura “komisyon” diyorsa kimin kim için çalıştığını sor.'),
    D('yardim', 'Alıcının sağladığı kalıp, parça ve tasarım', 'Bedava verilen şey de değerin parçasıdır.', [
      'Alıcı, üretim için satıcıya bedelsiz ya da ucuza kalıp, parça, malzeme veya sarf maddesi vermişse, satıcının fiyatı bu yüzden düşük çıkar. Aradaki değer eşyaya uygun biçimde paylaştırılıp eklenir (GK m.27/1-b).',
      'Tasarım, mühendislik, sanat ve çizim çalışmaları Türkiye dışında yapılmışsa eklenir; Türkiye’de yapılmışsa eklenmez. Araştırma ve ilk taslak giderleri de eklenmez (GY m.51/2).',
    ], 'İthalatçı, üreticiye 20.000 dolarlık kalıbı bedava veriyor. Kalıpla 10.000 parça üretilecek ve hepsi Türkiye’ye gelecek. Üretime göre paylaştırılırsa her parçanın kıymetine 2 dolar eklenir.', 'Kalıp faturada görünmez. Sipariş üzerine üretilen eşyada kalıbı ve tasarımı kimin verdiğini mutlaka sor.'),
    D('royalti', 'Royalti ve lisans ücreti', 'İki şart birlikte aranır.', [
      'Royalti; marka, patent, tasarım, telif ya da üretim bilgisinin kullanılması için ödenen paradır. Kıymete girmesi için eşyayla ilgili olmalı ve satış koşulu olarak ödenmelidir (GY m.56/1, Tebliğ m.5).',
      'Satış koşulu için temel soru şudur: Alıcı bu ücreti ödemeden eşyayı alabilir miydi? Sözleşmelerdeki işaretler Tebliğ m.7/3 içinde sayılır; biri bile bulunsa ödeme satış koşuludur.',
      'Para satıcıya değil üçüncü bir lisans sahibine ödeniyorsa, satıcının ya da onunla ilişkili birinin bu ödemeyi istemesi aranır (GY m.56/4).',
      'Tutar ithalatta belliyse hemen, satıştan sonra belli olacaksa istisnai kıymetle beyan edilir (Tebliğ m.11).',
      'Türkiye’de çoğaltma hakkı için ödenen para eklenmez. Dağıtım ve tekrar satış hakkı bedeli de satış koşulu değilse eklenmez (GK m.27/5).',
    ], 'İthalatçı markalı ayakkabıyı alırken marka sahibine satışlarının %6’sını ödüyor. Sözleşmede “Royalti ödenmezse üretici mal veremez” yazıyor. Eşya markalı, ödeme satış koşulu; royalti kıymete eklenir.', 'Royaltinin KDV’sini vergi dairesine ödemek gümrüğe beyan yükümlülüğünü kaldırmaz. Gümrük vergisi ve ÖTV farkı ayrıca doğabilir (2011/48 sayılı Genelge).'),
    D('hasilat', 'Satıcıya dönen kazanç ve katlı satış', 'Türkiye’deki satıştan pay gidiyorsa.', [
      'Eşya Türkiye’de satıldıktan sonra hasılatın bir bölümü doğrudan ya da dolaylı olarak satıcıya gidiyorsa bu bölüm kıymete eklenir (GK m.27/1-d).',
      '2015/17 sayılı Genelge bunu ev ve iş yerinde yapılan doğrudan satışlara uygular. “Bonus” gibi adlarla yurt dışına giden ve satıcıya ulaşan ödemeler eklenir, istisnai kıymetle beyan edilebilir.',
    ], 'İthalatçı kozmetik ürününü 10 dolara alıyor ve yurt içi satış hasılatından ürün başına 2 doları satıcıya gönderiyor. Kıymet, diğer unsurlardan önce 12 dolardır.', 'Şirketin ortağına dağıttığı olağan kâr payı bu hükümle karıştırılmamalı. Bakılacak yer, paranın ithal eşyanın hasılatından doğup doğmadığıdır.'),
    D('dusulen', 'Fiyattan neler düşülür?', 'Ayrı gösterilebiliyorsa.', [
      'GK m.28 şu giderleri dışarıda bırakır: giriş yerinden sonraki taşıma ve sigorta, ithalattan sonraki kurulum ve teknik yardım, finansman faizi, Türkiye’de çoğaltma hakkı, satın alma komisyonu ve Türkiye’de ödenecek ithalat vergileri.',
      'Ortak şart, giderin fiyattan ayırt edilebilmesidir. Faturada ya da sözleşmede ayrı görünmeyen kurulum bedeli tahminle düşülmez.',
      'Faizde finansman anlaşması yazılı olmalıdır. İstenirse alıcı, eşyanın gerçekten beyan edilen fiyata satıldığını ve faizin olağan düzeyi aşmadığını kanıtlar. Bu şartları taşımayan vade farkı fiyatın içinde kalır (GY m.45/1-a).',
    ], 'Makine 100.000 avro, Türkiye’de kurulum 8.000 avro. Fatura ikisini ayrı yazıyorsa kurulum kıymete girmez. Fatura yalnız “kurulum dahil 108.000 avro” diyorsa ve başka belge yoksa 108.000 avro üzerinden gidilir.', 'Gümrük kıymetinden düşülen bir gider KDV matrahına girebilir (KDV Kanunu m.21).'),
    D('teslim', 'Teslim şekilleri, navlun ve sigorta', 'Fiyatın içinde ne var, önce onu bul.', [
      'Kıymette aranan nokta eşyanın Türkiye’ye giriş yeridir. O noktaya kadar taşıma, yükleme ve sigorta kıymete girer (GK m.27/1-e); sonrası ayırt edilebiliyorsa girmez (GK m.28/a).',
      'EXW ve FCA’da taşımanın neredeyse tamamı, FOB’da navlun ve sigorta, CFR ve CPT’de sigorta eklenir. CIF’te ikisi de fiyattadır. DAP ve DDP’de yurt içi kısım, DDP’de ayrıca vergiler düşülebilir.',
      'Giriş yeri; denizde boşaltma limanı, kara ve demir yolunda ilk varılan sınır gümrüğü, öbür yollarda kara sınırının geçildiği noktadır (GY m.43/1-e).',
      'Navlun iç kapıya kadar tek tutarsa, sınıra kadar ve sınırdan sonra gidilen mesafeye göre bölünür (GY m.51/6). Taşıma bedavaysa ya da alıcı kendi aracıyla getirdiyse, olağan tarifeye göre navlun hesaplanır (GY m.51/3).',
      'Navlun ya da sigorta belgesi verilemiyorsa yükümlü dilekçeyle nedenini yazar ve emsal tutar eklenir. Vergi kaybı yoksa ve yükümlü isterse FOB’un %10’u navlun, %3’ü sigorta alınabilir (GY m.51/9).',
    ], 'FOB 20.000 dolar, navlun ve sigorta belgesi yok, şartlar tamam. Navlun 2.000, sigorta 600 dolar eklenir; kıymet 22.600 dolar olur.', '%13 ekleme kural değil, istisnadır. Navlun faturası eldeyse gerçek tutar kullanılır.'),
    D('kargo', 'Posta ve kargo ücretleri', 'Varış yerine kadar alınan ücret kıymete girer.', [
      'Eşyanın teslim yerine kadar alınan bütün posta ve kargo ücretleri kıymete dahildir. Yalnız ithal ülkesinde alınan ilave posta ve kargo ücretleri dışarıda kalır (GY m.51/4).',
    ], 'Yurt dışındaki satıcı 80 avroluk eşya için 15 avro kargo alıyor. Kıymet 95 avrodur. Kargo firmasının Türkiye’de ayrıca aldığı teslim ücreti eklenmez.', 'Bu maddede 2024 ve 2025’te değişiklik yapıldı; eski notlardaki kargo istisnasına göre işlem yapma.'),
  ] },
  { ad: 'Diğer yöntemler', dersler: [
    D('ayni', 'Aynı ve benzer eşya', 'Daha önce kabul edilmiş bir kıymet emsal olur.', [
      'Aynı eşya, fiziksel özelliği, kalitesi ve tanınırlığıyla her bakımdan aynı olan eşyadır; küçük görünüş farkı önemli değildir. Benzer eşya ise aynı işi görür ve ticarette onun yerini tutar. İkisi de aynı ülkede üretilmiş olmalıdır (GY m.43/1-b, m.43/1-d, m.43/3).',
      'Emsalin kıymeti daha önce satış bedeli yöntemiyle belirlenmiş olmalıdır. Ticari düzey ve miktar yakın olmalı; değilse kesin delile dayanan düzeltme yapılır. Taşıma mesafesi ve türündeki ciddi fark da düzeltilir (GY m.46).',
      'Birden çok emsal bedel bulunursa en düşüğü kullanılır (GY m.46/4, m.47/4).',
    ], 'Aynı model matkap için yakın tarihte, aynı ülkeden ve benzer miktarda kabul edilmiş üç kıymet var: 48, 50 ve 53 dolar. Esas alınacak olan 48 dolardır.', 'Aynı GTİP’te olmak eşyayı aynı ya da benzer yapmaz. Tek GTİP’te çok farklı mallar bulunabilir.'),
    D('indirgeme', 'İndirgeme yöntemi', 'Türkiye’deki satış fiyatından geriye gidilir.', [
      'Eşyanın kendisi ya da aynı veya benzer ithal eşya Türkiye’de ithal edildiği hâliyle satılmışsa, satıcıyla bağı olmayan alıcılara en çok sayıda satıldığı birim fiyat alınır (GY m.48/1, m.48/5).',
      'Bu fiyattan olağan kâr ve genel giderler ya da komisyon, yurt içi taşıma ve sigorta, Türkiye’de ödenen vergiler düşülür (GY m.48/2).',
      'Yakın tarihte satış yoksa ithalattan sonraki 90 gün içindeki ilk satış alınır (GY m.48/3). Eşya işlendikten sonra satılmışsa, ithalatçının talebiyle işleme payı da düşülerek hesap yapılabilir (GY m.48/4).',
    ], 'Aynı mal 65 adet 100 liradan, 80 adet 95 liradan satılmış. En çok sayıda satılan fiyat 95 liradır. Kâr ve gider 20, yurt içi taşıma 3, vergiler 17 lira ise kıymet 55 liradır.', 'Üretime parça ya da kalıp veren kişiye yapılan satış bu hesapta kullanılmaz (GY m.48/6).'),
    D('hesaplanmis', 'Hesaplanmış kıymet', 'Üretim maliyetinden ileri gidilir.', [
      'Malzeme ve imalat maliyeti, aynı türdeki eşyada olağan kâr ve genel giderler, giriş yerine kadar taşıma ve sigorta toplanır (GY m.49/2).',
      'Bu yöntem üreticinin kayıtlarını gerektirir. İthalatçı bilgileri vermeli ve doğruluğunu üretici ülke makamından alınacak belgeyle desteklemelidir (GY m.49/1). Bu yüzden az uygulanır.',
    ], 'Malzeme ve işçilik 60, olağan kâr ve genel gider 15, taşıma ve sigorta 5 dolar. Hesaplanmış kıymet 80 dolardır.', 'İdare ithalatçının verdiği bilgi dışında bilgi kullanırsa, istenince kaynağı ve hesabı açıklar (GY m.49/3).'),
    D('son', 'Son yöntem ve yasak ölçüler', 'Esneklik var, keyfîlik yok.', [
      'Önceki beş yöntem sonuç vermezse, aynı ilkelerle ve Türkiye’deki verilerle makul bir kıymet bulunur (GK m.26/1). Uygulamada önceki yöntemlerin şartları makul ölçüde esnetilir.',
      'Yedi ölçü yasaktır (GK m.26/2): Türkiye’de üretilen malın iç fiyatı, iki değerden yükseğini seçme, ihraç ülkesinin iç piyasa fiyatı, hesaplanmış kıymet dışındaki maliyet, başka ülkeye ihraç fiyatı, asgari kıymet, keyfî ya da uydurma kıymet.',
    ], 'Benzer eşya Türkiye’ye altı ay önce, başka bir komşu ülkeden gelmiş. Tarih ve üretim ülkesi şartı esnetilerek bu kıymet, farkları açıklanarak kullanılabilir.', 'İhraç ülkesindeki bir internet mağazasının fiyatı, o ülkenin iç piyasa fiyatıdır. Araştırma için ipucu verebilir ama kıymetin dayanağı yapılamaz.'),
  ] },
  { ad: 'Özel durumlar', dersler: [
    D('istisnai', 'İstisnai kıymetle beyan', 'Tutarı sonradan belli olacak unsurlar için.', [
      'Royalti, sonradan gözden geçirilecek fiyat, boru hattı ve elektrik gibi sürekli akan eşya ile konsinye gelen bozulabilir eşyada kıymet tescil günü kesinleşmeyebilir. Bu hâllerde eldeki belgeyle işlem yapılır, sonra tamamlayıcı beyan verilir (GY m.53/1, m.53/3).',
      'Başvuru Tek Pencere Sistemi’nde 1093 kodlu formla yapılır. Royalti ve lisans başvurularını bölge müdürlüğü onaylar (2023/8 sayılı Genelge).',
      'Tescil günü varlığı bilinemeyen bir unsur sonradan çıkarsa, muhasebe kaydına girdiği ayı izleyen ayın 26’sı akşamına kadar beyan edilir ve vergisi ödenir (GY m.53/5).',
      'Süre kaçırılırsa tescil tarihinden başlayarak faiz ve usulsüzlük cezası uygulanır (GY m.53/7).',
    ], 'Navlun farkı faturası 12 Mart’ta muhasebeye kaydedildi. Beyan ve ödeme için son gün 26 Nisan’dır.', 'Sonradan daha düşük çıkan kıymette fark kendiliğinden geri verilmez. Farkın iade alındığı ve sözleşmeden doğduğu belgelenmelidir (GY m.53/3).'),
    D('gozetim', 'Kıymet esaslı gözetim', 'Gözetim kıymeti, gerçek kıymetin yerine geçmez.', [
      'Bazı eşyada, birim kıymet tebliğdeki tutarın altındaysa gözetim belgesi aranır. Bu tutar asgari vergi matrahı değildir; asgari kıymet uygulaması GK m.26/2-f ile yasaktır.',
      '2019/1 sayılı Genelgeye göre yükümlü, belge almak yerine “yurt dışı diğer gider” beyan ederek kıymeti gözetim kıymetine tamamlayabilir. Bu, onu bağlayan bir beyandır ve oluşan kıymet nihai kabul edilir.',
      'Kendi beyanıyla kıymeti artıran yükümlü, bu nedenle ödediği vergiyi geri isteyemez (GK m.211/1).',
    ], 'Gözetim kıymeti kilogram başına 10 dolar, fatura 7 dolar. Yükümlü ya gözetim belgesi alır ya da 3 dolar yurt dışı gider beyan ederek 10 dolar üzerinden vergi öder.', 'Gözetim kıymetine ulaşmak için peşin royalti beyan edilmişse 2008/13 sayılı Genelge uyarınca dikkatli ol; royaltinin gerçekten var olup olmadığını araştır.'),
    D('tasit', 'Muafiyetle gelen taşıt ve eşya', 'Amortisman yalnız bu kapsamda uygulanır.', [
      '2025/6 sayılı Genelge, GK’nin 167. maddesi kapsamında gelen taşıt ve eşyanın kıymetini düzenler. Önce fatura alınır. Fatura yoksa taşıtta distribütöre sorulur; sonuç çıkmazsa en az üç kişilik komisyon belirler.',
      'Model yılındaki kıymetten ilk yıl için %20, sonraki her yıl için %10 düşülür. 6 yaşından eskilerde kıymetin %20’si alınır. Tescil tarihi esas alınır, içinde bulunulan model yılı için indirim yapılmaz.',
      'Fatura, model yılından bir yıldan fazla sonra düzenlenmişse fiyat zaten yıpranmayı içerir. O zaman indirim fatura yılından sonraki yıllar için, her yıl %10 olarak yapılır.',
      'Gerçek navlun ve sigorta bilinmiyorsa Avrupa, Yakındoğu ve KKTC’den gelen taşıtta %2, öbür ülkelerden gelende %5 eklenir. Önce amortisman düşülür, sonra bu oran uygulanır.',
    ], '2021 model, 2022’de alınmış, 2024’te getirilen araç: %20, %10 ve %10 düşülür. 30.000 avroluk aracın kıymeti 18.000 avroya iner; Almanya’dan geliyorsa %2 ile 18.360 avro olur.', 'Komisyonun belirlediği kıymetten ayrıca amortisman düşülmez.'),
    D('arac', 'Ticari araç ithalatı', 'Distribütör dışındaki ithalatçılarda ek kontrol.', [
      '2022/12 sayılı Genelge; ihracat ülkesinin beyannamesini, yetkili yurt dışı bayinin satış faturasını ve varsa teknik donanım kartını ister. Aracın çıkış ülkesi ile ticaret yapılan ülke aynı olmalıdır.',
      'Markanın Türkiye distribütörü varsa şasi numarasıyla kıymet ve donanım bilgisi mutlaka istenir. Bu bilgi tek başına kıymet değildir; kıymet kuralları içinde veri olarak kullanılır.',
    ], 'Faturada donanım yazmıyor, araçta cam tavan ve özel jant var. Bunların standart mı ek donanım mı olduğunu ve bedelin faturaya yansıyıp yansımadığını araştır.', 'Donanımı muayenede tek tek yaz; kıymet farkı çoğu zaman buradan çıkar.'),
    D('diger', 'Yazılım, film, icra ve işleme rejimleri', 'Az görülen ama sorulan hâller.', [
      'Bilgisayarda kullanılacak veri yüklü taşıyıcıda, verinin değeri ayrı gösterilebiliyorsa yalnız taşıyıcının değeri alınır. Entegre devre, yarı iletken, ses, sinema ve video kayıtları bu kuralın dışındadır (GY m.54).',
      'Sinemada ya da televizyonda gösterilecek dolu filmlerde royalti kıymete girmez (2009/73 sayılı Genelge).',
      'Serbest dolaşıma girmeden icradan satılan eşyada ihale bedeli değil, kanuna göre bulunan kıymet alınır (2009/5 sayılı Genelge).',
      'Dahilde işleme ürününün serbest dolaşıma girişinde GY m.375, hariçte işlemeden dönen üründe GY m.403 uygulanır.',
    ], 'CD içinde gelen bilgisayar programının faturası taşıyıcı için 5, program için 995 dolar yazıyor. GY m.54’e göre gümrük kıymeti hesabında taşıyıcının 5 doları esas alınır.', 'Cihazın içine yüklü yazılımı bu kurala sokma; önce taşıyıcının entegre devre ya da benzeri olup olmadığına bak.'),
    D('ihracat', 'İhracatta kıymet', 'Bu kez şişirme de önemlidir.', [
      'İhracatta kıymet, haksız vergi iadesi ve destek riski nedeniyle hem düşük hem yüksek olabilir. 2018/23 sayılı Genelgeye göre beyan edilen kıymet, aynı veya benzer eşyanın son 12 aydaki ortalamasının %20 altı ile üstü arasındaysa araştırmaya gidilmez.',
      'Aralığın dışındaysa konu bölge müdürlüğüne iletilir. Araştırma, ihracatın gerçekleşmesini ve beyannamenin kapanmasını engellemez. Yetkilendirilmiş yükümlünün ihracatında kıymet araştırmasına gidilmez.',
      'Destekten yararlanmak için eşyanın fiyatını değişik göstermek kaçakçılık suçu olabilir (5607 m.3/9).',
    ], 'Ortalama 50 dolar. Aralık 40 ile 60 dolardır. 58 dolarlık beyan için araştırma yapılmaz, 75 dolarlık beyan bölgeye iletilir.', 'Aralığın dışında olmak suç ya da yanlış beyan demek değildir; yalnız araştırma yolunu açar.'),
  ] },
  { ad: 'Şüphe, araştırma ve sonuç', dersler: [
    D('suphe', 'Kıymetten şüphelenince', 'Şüphe yaz, belge iste, cevabı değerlendir.', [
      'Düşük kıymet bir işarettir, sonuç değildir. Şüphe varsa ek belge istenir (GK m.65/1). Cevaplara rağmen makul şüphe sürüyorsa satış bedeli bırakılır (GY m.44/5).',
      '2012/29 sayılı Genelge beyan sahibine 45 gün süre verilmesini ister. Süre bitmeden yazılı ve gerekçeli talep gelirse 45 günü aşmayan ek süre verilir.',
      'Belgeler yeterliyse satış bedeli kabul edilir. Cevap gelmezse ya da yetmezse gerekçesi açıkça yazılarak beyan reddedilir ve araştırmaya gidilir.',
      'Bu sırada eşya bekletilmek zorunda değildir. Vergi farkı teminata bağlanarak çekilebilir (GY m.587/1-d). Araştırma bir yılda sonuçlanmazsa eldeki verilerle karar verilir (GY m.587/3).',
    ], 'Birim kıymet 100 dolar, yakın tarihli aynı eşyalar 115 dolar. Yükümlü süresinde satıcının miktar iskontosu listesini ve sözleşmeyi sunuyor, belgeler birbirini tutuyor. Beyan kabul edilir.', 'Satış sözleşmesinin sunulmaması tek başına satış bedelini bırakmaya yetmez (2021/27 sayılı Genelge).'),
    D('yurtdisi', 'Yurt dışı kıymet araştırması', 'Her düşük kıymette başvurulmaz.', [
      'Genelge önce ön inceleme ister: veri tabanında aynı veya benzer eşyanın kıymeti bulunur, gerekli beyanname ve faturalar istenir, banka transferi teyit edilir.',
      'Sonra riske bakılır: Düşük kıymet göstermek için ekonomik neden olmalı ve emsal en az %10 yüksek olmalı. Eşya KDV dışında bir ithalat vergisine de tabi olmalı; yalnız KDV için ciddi şüphe gerekir. Gözetim belgesine tabi eşyada kural olarak araştırmaya gidilmez.',
      'Beyana göre hesaplanan vergiler toplamı 5.000 TL’yi aşmıyorsa yurt dışından bilgi istenmez. Aynı eşya birden çok beyannameyle gelmişse toplam alınır (2012/29 sayılı Genelge).',
    ], 'Beyan 100, emsal 108 dolar. Fark %8 olduğundan %10 eşiği aşılmamıştır. Başka ciddi şüphe yoksa yurt dışı araştırması için yeterli değildir.', 'Genelge bir yerde bu koşulların tümünü, başka yerde “birinin varlığını” arar. Hangi koşulun hangi belgeyle sağlandığını tek tek yazmak en güvenlisidir.'),
    D('ceza', 'Vergi farkı, ceza ve faiz', 'Düşük kıymetin sonucu.', [
      'Kıymet düşük bulunursa vergi farkı alınır ve farkın üç katı para cezası kesilir (GK m.234/1-b). Tarife ve ölçü farkındaki %5 eşiği kıymette aranmaz.',
      'Maddi hesap hatasından doğan noksanlıkta ceza farkın yarısıdır (GK m.234/1-c). Dahilde işleme, gümrük kontrolü altında işleme ve tam muafiyetli geçici ithalatta da yarısıdır (GK m.234/2). Yükümlü farkı idareden önce kendisi bildirirse ceza yüzde on oranında uygulanır (GK m.234/3).',
      'Eksik vergiye ayrıca faiz işler (GK m.193/3). Tebliğ süresi üç yıldır (GK m.197/2). Yükümlü 15 gün içinde itiraz edebilir (GK m.242/1).',
      'Sahte fatura ya da çifte fatura gibi aldatıcı işlem varsa olay yalnız idari ceza ile kapanmaz; kaçakçılık yönü de değerlendirilir (5607 m.3/2).',
    ], 'Vergi farkı 10.000 TL. Ceza 30.000 TL’dir. Yükümlü idareden önce kendisi bildirmişse ceza 3.000 TL olur.', 'Ceza, GK m.241/1’deki usulsüzlük tutarından az olamaz (GK m.234/6).'),
    D('kdv', 'Gümrük kıymeti ile KDV matrahı farkı', 'KDV daha geniş bir tabandan alınır.', [
      'KDV matrahı; gümrük kıymeti, ithalatta ödenen vergi, resim, harç ve paylar, tescile kadar yapılan ve vergilendirilmeyen diğer giderler ile mal bedeli üzerinden hesaplanan fiyat ve kur farkından oluşur (KDV Kanunu m.21).',
      'Bu yüzden limandaki tahliye ve depolama gideri gümrük kıymetine girmese de tescile kadar yapıldıysa KDV matrahına girebilir. Tutarı tescilde kesinleşmeyen böyle giderler için ayın 26’sı kuralı GY m.53/6’dadır.',
    ], 'Gümrük kıymeti 100.000, gümrük vergisi 10.000, tescile kadar yapılan liman gideri 2.000 TL. Başka vergi yoksa KDV matrahı 112.000 TL’dir.', 'Gümrük kıymetinden düştüğün gideri KDV’den de kendiliğinden düşme.'),
  ] },
]);
export const DERSLER = Object.freeze(BOLUMLER.flatMap(b => b.dersler));
