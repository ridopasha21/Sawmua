// “Haklarım” rehberi: gümrük vergisine ve cezasına itiraz, uzlaşma, dava ve fazla ödenen verginin iadesi.
// Kaynak yalnız resmî metindir; dayanak ['belge kimliği', 'madde'] mevzuat kitaplığını açar, { ad, url } resmî sayfayı ya da sitedeki bölümü.
// Kesinleşmeyen bilgi `dogrulanmadi` alanında durur. Oran ve hesap yazılmaz.
const GK = '1.5.4458', GY = '7.5.13472', IYUK = '1.5.2577', TAHSILAT = '9.5.19313', UZLASMA = '7.5.15261', KARAR = '20.5.200915481';

export const REHBER = {
  id: 'haklarim',
  baslik: 'Haklarım: vergiye itiraz ve iade',
  ozet: 'Gümrüğün istediği vergi ya da ceza size yanlış geliyorsa veya fazla ödediyseniz ne yapabilirsiniz, nereye ve kaç gün içinde başvurursunuz?',
  kontrol: '2026-12-26',
  bolumler: [
    {
      id: 'hak-yol', ad: 'Hangi yol bana uyar?',
      giris: 'Süre çoğu yolda yazının size tebliğ edildiği gün başlar. Önce yazının üzerindeki tebliğ tarihine bakın.',
      adimlar: [
        { b: 'Yeni tebliğ edilen vergiye ya da cezaya karşı çıkıyorum', m: ['Tebliğden itibaren 15 gün içinde itiraz edin.', 'Vergi farkı ve cezada itiraz yerine aynı 15 gün içinde uzlaşma da isteyebilirsiniz.'], d: [[GK, '242'], [GK, '244']] },
        { b: 'İtirazım reddedildi', m: ['İşlemin yapıldığı yerdeki idari yargıya, yani mahkemeye başvurabilirsiniz. Vergi mahkemesinde süre, özel kanunda başka süre yoksa 30 gündür.'], d: [[GK, '242'], [IYUK, '7']] },
        { b: 'Vergiyi fazla ya da yersiz ödedim', m: ['Verginin size tebliğinden itibaren 3 yıl içinde geri verilmesini isteyin.'], d: [[GK, '211'], [GY, '502']] },
        { b: 'Eşya kusurlu ya da sözleşmeye aykırı çıktı', m: ['Verginin tebliğinden itibaren 1 yıl içinde geri verilmesini isteyin. Eşyanın kullanılmamış olması ve kural olarak yurt dışına geri gönderilmesi gerekir.'], d: [[GK, '213']] },
        { b: '15 günlük itiraz süresini kaçırdım', m: ['Vergi kanunen alınmaması gereken bir vergiyse iade yolu yine açıktır. İtiraz etmemiş olmanız, süresinde yapılan geri verme başvurusuna engel değildir.'], d: [[TAHSILAT, '32'], [GK, '211']] },
      ],
    },
    {
      id: 'hak-itiraz', ad: 'İtiraz nasıl edilir?',
      giris: 'İtiraz bir dilekçeyle yapılır. Gümrük vergisine, ithalatta alınan KDV ve ÖTV gibi vergilere, Gümrük Kanunu’ndaki cezalara ve gümrüğün diğer kararlarına karşı kullanılır.',
      adimlar: [
        { b: 'Süreye bakın: 15 gün', m: ['Süre, kararın size tebliğ edildiği tarihten başlar.', 'Dilekçeyi taahhütlü postayla gönderirseniz postaya verdiğiniz tarih geçerlidir. Normal postada ya da elden verirken gümrüğün kayıt tarihi esas alınır.'], d: [[GK, '242'], [GY, '585']], uyari: 'Son günü beklemeyin; süresinde yapılmayan itiraz reddedilir.' },
        { b: 'Dilekçeyi yazın', m: ['Hangi karara itiraz ettiğinizi (tarihi ve sayısı), tebliğ tarihini, beyanname numarasını ve neden yanlış bulduğunuzu açıkça yazın. Gerekçe yazmak zorunludur.', 'Fatura, ödeme belgesi, menşe belgesi, katalog, fotoğraf gibi iddianızı gösteren belgeleri ekleyin.'], d: [[GY, '585'], [GY, '586']] },
        { b: 'Doğru yere verin', m: ['İtiraz bir üst makama yapılır; üst makam yoksa kararı veren makama. Dilekçeyi, üst makama sunulmak üzere işlemi yapan gümrük idaresine verirsiniz; gümrük onu iletir.', 'Süresi içinde yanlış makama verdiyseniz hakkınız yanmaz: itiraz süresinde yapılmış sayılır ve yetkili makama gönderilir.'], d: [[GK, '242'], [GY, '585']] },
        { b: 'Cevabı bekleyin: 30 gün', m: ['İtiraz 30 gün içinde karara bağlanıp size bildirilir. Yetişmeyecekse gümrük, süre dolmadan gerekçesini ve ek süreyi bildirir.', '30 gün içinde cevap gelmezse isteğiniz reddedilmiş sayılabilir ve dava süresi işlemeye başlar.'], d: [[GK, '242'], [GY, '586'], [IYUK, '10'], ['gnl-2014-26']], uyari: 'Cevap gelmedi diye beklemeyin. 30 günün bittiği tarihi not edin; dava süresi o tarihten sayılır.' },
        { b: 'Eşyam gümrükte bekliyor', m: ['İtiraz sonuçlanmadan da eşyayı çekmeyi dilekçeyle isteyebilirsiniz. Beyanınıza göre hesaplanan vergiyle gümrüğün hesapladığı vergi arasındaki fark ve varsa para cezası için teminat verirsiniz.', 'Uyuşmazlık bir yasaklama ya da kısıtlama kuralıyla ilgiliyse bu yol kullanılamaz.'], d: [[GY, '587']] },
        { b: 'Laboratuvar sonucuna itiraz', m: ['Vergi tahlil sonucuna göre hesaplandıysa, sonuca da tebliğden itibaren 15 gün içinde yazılı itiraz edebilirsiniz. İkinci tahlili başka kimyagerler yapar; isterseniz gözlemci kimyager bulundurursunuz. Ücretlidir.', 'İkinci tahlilin eşyanın teknik özellikleriyle ilgili sonucu kesindir.'], d: [[GK, '243'], [GY, '588']] },
      ],
    },
    {
      id: 'hak-uzlasma', ad: 'Uzlaşma',
      giris: 'Uzlaşma, vergi farkı ya da ceza üzerinde gümrükle anlaşma yoludur.',
      adimlar: [
        { b: 'Ne zaman istenir?', m: ['Tebliğden itibaren 15 gün içinde. Henüz itiraz etmediyseniz ya da itirazınız sonuçlanmadıysa isteyebilirsiniz.', 'Başvuru itiraz ve dava süresini durdurur. Anlaşma olmazsa süre kaldığı yerden devam eder; 5 günden az kaldıysa 5 güne tamamlanır.'], d: [[GK, '244'], [UZLASMA, '11'], [UZLASMA, '14']] },
        { b: 'Nasıl başvurulur?', m: ['BİLGE şifresiyle Bakanlığın internet sayfasından. Şifre alınamıyorsa yönetmeliğin Ek-3 formuyla.', 'Başvuruyu kendiniz, temsilciniz ya da özel vekâlet verdiğiniz gümrük müşaviri yapabilir.'], d: [[UZLASMA, '10'], [UZLASMA, '12']] },
        { b: 'Anlaşırsanız', m: ['Uzlaşma tutanağı kesindir: anlaştığınız konuda artık dava açamazsınız.', 'Tutar, tutanağın tebliğinden itibaren 1 ay içinde ödenir. Vergi için ayrıca gecikme faizi hesaplanır.'], d: [[GK, '244']], uyari: 'Anlaşma olmazsa aynı alacak için ikinci kez uzlaşma istenemez.' },
        { b: 'Ne zaman kullanılamaz?', m: ['Fiil kaçakçılık suçuyla ilgiliyse uzlaşma istenemez. Eşyanın kamuya geçirilmesi kararı da uzlaşmaya konu olmaz.', 'Uzlaşma komisyonu, belirli bir tutarın altındaki talepler için tek başına toplanmaz; güncel sınırı gümrüğe sorun.'], d: [[GK, '244'], [UZLASMA, '6'], [UZLASMA, '7']] },
      ],
    },
    {
      id: 'hak-dava', ad: 'Dava ve ödeme',
      giris: 'Vergi ve cezada önce itiraz edilir; itiraz reddedilirse mahkemeye gidilir.',
      adimlar: [
        { b: 'Nereye, kaç günde?', m: ['İşlemin yapıldığı yerdeki idari yargı mercisine. Özel kanunda başka süre yoksa vergi mahkemesinde 30, idare mahkemesinde 60 gün vardır. Süre tebliği izleyen gün başlar.', 'Kararda mahkeme ve süre yazıyorsa önce ona bakın.'], d: [[GK, '242'], [IYUK, '7'], [IYUK, '8']], dogrulanmadi: 'Vergiye bağlı olmayan cezalarda (örneğin usulsüzlük cezası) davaya hangi mahkemenin baktığı. Süre mahkemeye göre değiştiği için kısa olan 30 günü esas alın ve karardaki yazıya bakın.' },
        { b: 'Dava açınca ödeme durur mu?', m: ['Vergi mahkemesinde vergi uyuşmazlığı için açılan dava, dava ettiğiniz kısmın tahsilini durdurur.', 'İhtirazi kayıtla (itiraz hakkını saklı tutarak) verilen beyannameye dayanan işlemlerde ve tahsilat işlemlerine karşı davalarda tahsil kendiliğinden durmaz; mahkemeden ayrıca yürütmeyi durdurma istenir.'], d: [[IYUK, '27']] },
        { b: 'Hiçbir şey yapmazsam', m: ['Süresinde itiraz edilmeyen ya da dava açılmayan vergi, sürenin bittiği gün kesinleşir.', 'Hatalı beyan yüzünden eksik alındığı anlaşılan vergiye, kesinleştiği tarihe kadar faiz de işler. Vergiyi kesinleşmeden öderseniz faiz ödeme gününe kadar hesaplanır.'], d: [[GK, '197'], [GK, '193']] },
        { b: 'Cezayı indirimli ödeyip yine de itiraz edebilir miyim?', m: ['Genel kurala göre idari para cezası ödeme süresi içinde ödenirse %25 indirim yapılır ve ödemek, karara karşı başvuru hakkınızı etkilemez.', 'Uzlaşılan cezada bu indirim ayrıca uygulanmaz.'], d: [['1.5.5326', '17'], [GK, '244']] },
        { b: 'Ödeme emri geldi', m: ['Borcunuz yoksa, bir kısmını ödediyseniz ya da borç zamanaşımına uğradıysa tebliğden itibaren 15 gün içinde itiraz edebilirsiniz. Bu, yukarıdaki itirazdan ayrı bir yoldur.'], d: [['1.3.6183', '58']], dogrulanmadi: 'Kanun metni başvuru yeri olarak “vergi itiraz komisyonu” der. Bugün nereye başvurulacağını ödeme emrinin üzerindeki açıklamadan kontrol edin.' },
      ],
    },
    {
      id: 'hak-iade', ad: 'Fazla ödenen vergiyi geri alma',
      giris: 'Mevzuattaki adı “geri verme”dir. Henüz ödenmemiş verginin silinmesine “kaldırma” denir.',
      adimlar: [
        { b: 'Hangi durumda, kaç yılda?', m: ['Kanunen ödenmemesi gereken vergi ödendiyse: tebliğden itibaren 3 yıl.', 'Eşya kusurlu ya da sözleşmeye aykırıysa: tebliğden itibaren 1 yıl.', 'Yanlış adrese gönderme, siparişte hata, geç teslim gibi Karar’da sayılan durumlarda: tebliğden itibaren 1 yıl.', 'Beyanname iptal edildiyse: iptal başvurusu için öngörülen süre içinde.'], d: [[GK, '211'], [GK, '212'], [GK, '213'], [GK, '214'], [KARAR, '118']] },
        { b: 'Sık görülen örnekler', m: ['Ağırlık, adet, kıymet ya da döviz cinsinin, ekteki belgelere aykırı olarak beyannameye yanlış yazılması.', 'Vergiyi düşüren menşe ya da dolaşım belgesinin sonradan getirilmesi. Belgenin o eşyaya ait olması ve bütün şartları taşıması gerekir. Bu sebep Karar’da sayıldığı için süre 1 yıldır.'], d: [[TAHSILAT, '31'], [TAHSILAT, '37'], [GY, '508'], [KARAR, '118'], [GK, '214']] },
        { b: 'Nasıl başvurulur?', m: ['Yönetmeliğin Ek-78’indeki “Geri Verme veya Kaldırma Başvurusu Formu” elektronik ortamda doldurulur, belgeler eklenir ve ilgili gümrük idaresine gönderilir.', 'Vergiyi ödeyen ya da ödemekle yükümlü olan kişi, temsilcisi veya hakkı devralan başvurabilir. Her beyanname için ayrı form düzenlenir.'], d: [[GY, '502'], [TAHSILAT, '30']] },
        { b: 'Kim karar verir?', m: ['Tutara göre gümrük müdürlüğü, bölge müdürlüğü ya da Bakanlık. Siz yine ilgili gümrük idaresine başvurursunuz; dosyayı o iletir.', 'Başvuru 30 gün içinde karara bağlanır. Yetişmeyecekse gümrük, gerekçesini ve ek süreyi bildirir.'], d: [[GY, '500'], [GY, '504'], [TAHSILAT, '31']] },
        { b: 'Başvuru reddedilirse', m: ['Ret de bir gümrük kararıdır; gerekçesi ve itiraz yolu kararda yazmalıdır. Tebliğden itibaren 15 gün içinde itiraz edebilirsiniz.'], d: [[GK, '6'], [GK, '242']] },
        { b: 'KDV ve ÖTV de geri gelir mi?', m: ['İthalatta fazla alınan KDV, indirim hakkı olmayanlara (örneğin vatandaşa) Gümrük Kanunu’na göre geri verilir. Bunun için vergi dairesinden alınacak belge istenir.', 'İndirim hakkı olan firmada iadeyi, gümrüğün yazısı üzerine bağlı olunan vergi dairesi sonuçlandırır.', 'Yanlışlıkla ya da fazla alınan ÖTV’de de Gümrük Kanunu esasları uygulanır.'], d: [['1.5.3065', '48'], [TAHSILAT, '31'], ['1.5.4760', '16']] },
        { b: 'Ceza da geri alınabilir mi?', m: ['Evet. Yersiz ödenen para cezası için de aynı süreler ve aynı form geçerlidir; başvuru cezayı veren gümrük müdürlüğüne yapılır.'], d: [[TAHSILAT, '34'], [GY, '511']] },
        { b: 'Faiz alır mıyım?', m: ['Geri verme kararı size tebliğ edildikten sonra 4 ay içinde ödeme yapılmazsa, isteğiniz üzerine tebliğden ödemeye kadar geçen süre için kanuni faiz ödenir.'], d: [[GK, '216'], { ad: 'Anayasa Mahkemesi, E.2023/165, K.2025/165', url: 'https://normkararlarbilgibankasi.anayasa.gov.tr/Dosyalar/Kararlar/KararPDF/K.2025-165..nrm.pdf' }], dogrulanmadi: 'Vergiyi ödediğiniz günden iade kararına kadar geçen sürenin faizi. Bunu düzenleyen fıkrayı Anayasa Mahkemesi iptal etti; yerine yeni hüküm bulunamadı.' },
        { b: 'Ne zaman geri verilmez?', m: ['Vergi, kasten yapılan bir tahrifat yüzünden ödendiyse.', 'Ticaret politikası önlemine (örneğin gözetime) tabi eşyanın kıymetini kendi beyanınızla artırdığınız için fazla ödediyseniz.'], d: [[GK, '211']] },
      ],
    },
    {
      id: 'hak-internet', ad: 'İnternetten aldığım ürünü geri gönderiyorum',
      giris: 'Satıcının parayı iade etmesi, gümrükte ödenen verginin kendiliğinden geri gelmesi demek değildir.',
      adimlar: [
        { b: 'Ürün kusurlu ya da siparişe aykırı', m: ['Verginin tebliğinden itibaren 1 yıl içinde geri verme isteyebilirsiniz.', 'Ürünü kusuru anlamak için gereken ilk kullanım dışında kullanmamış ve yurt dışına gümrük üzerinden geri göndermiş olmanız gerekir. Gümrük izin verirse gönderme yerine imha da olur.'], d: [[GK, '213']] },
        { b: 'Yanlış adrese geldi ya da siparişte hata oldu', m: ['Bu durumlar da geri verme sebebi sayılmıştır. Süre yine 1 yıldır; ürün kullanılmamış ve satılmamış olmalıdır.', 'Yanlış adrese gelen eşya, satıcıya ya da onun gösterdiği adrese gönderilir.'], d: [[KARAR, '118'], [KARAR, '119'], [GK, '214']] },
        { b: 'Hangi belgeleri saklayayım?', m: ['Vergi ödeme belgesi, sipariş ve fatura, satıcıyla yazışma, kusuru gösteren fotoğraf ve ürünün yurt dışına çıktığını gösteren belge.'], d: [[KARAR, '119'], [GY, '503']], uyari: 'Ürünü göndermeden önce taşıyıcıya ve gümrüğe sorun: çıkış gümrük kaydına girmezse geri göndermeyi ispat edemeyebilirsiniz.' },
        { b: 'Beğenmedim, vazgeçtim', m: ['Yalnız fikir değiştirmek, geri verme sebepleri arasında açıkça sayılmıyor.'], d: [[KARAR, '118'], [GK, '213']], dogrulanmadi: 'Kargo ya da postayla gelen eşyada kargo şirketinin sizin adınıza ödediği tek ve maktu vergi için geri verme başvurusunun nasıl yapıldığı. Gümrük müdürlüğüne sorun.' },
      ],
    },
    {
      id: 'hak-daha', ad: 'Daha fazlası',
      giris: 'Bu sayfa genel bilgidir; hukuki görüş yerine geçmez. Süre kaçırmak hak kaybettirebilir, tereddütte avukata ya da gümrük müşavirine danışın.',
      adimlar: [
        { b: 'Mahkemeler benzer olayda ne demiş?', m: ['Hukuki Güvence bölümünde ceza ve vergi kararlarının denetim listesi ve resmî yargı kararları var. O bölüm daha çok işlemi yapan memura göre yazılmıştır, ama kararın hangi noktada bozulduğunu görmek size de yardımcı olur.'], d: [{ ad: 'Hukuki Güvence ve Yargı Denetimi', url: '../hukuki-guvence/' }] },
      ],
    },
  ],
};
