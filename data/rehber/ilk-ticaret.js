// Rehber: ilk ithalat ve ihracat. Metin kitaplıktaki resmî metinlerden ve Ticaret Bakanlığı sayfalarından özetlenmiştir (26.12.2026).
// Oran ve tutar yazılmaz; değişen rakamlar için ilgili sayfaya gidilir. Kesinleşmeyen bilgi “dogrulanmadi” alanında durur.
const GK = m => ['1.5.4458', m], GY = m => ['7.5.13472', m], YKTS = m => ['9.5.20320', m], IRK = m => ['20.5.3350', m], IHR = m => ['7.5.10365', m], TAREKS = m => ['9.5.42552', m], BEDEL = m => ['9.5.24798', m];
const SSS = 'https://ticaret.gov.tr/gumruk-islemleri/sikca-sorulan-sorular/ticari/';
const SSS_ITH = { ad: 'Bakanlık SSS: İthalat', url: SSS + 'ithalat' }, SSS_IHR = { ad: 'Bakanlık SSS: İhracat', url: SSS + 'ihracat' }, SSS_MUS = { ad: 'Bakanlık SSS: Gümrük müşavirleri', url: SSS + 'gumruk-musavirleri' };
const SSS_DIJITAL = { ad: 'Bakanlık SSS: Dijital gümrük', url: 'https://ticaret.gov.tr/gumruk-islemleri/dijital-gumruk-uygulamalari/sikca-sorulan-sorular' };
const BROSUR = { ad: 'Bakanlık ihracat broşürü (2019)', url: 'https://ticaret.gov.tr/data/5d4819db13b8762b40ceac90/a2d2d88d4078e50987ed3b6ac035f621.pdf' };

export const REHBER = Object.freeze({
  id: 'ilk-ticaret', baslik: 'İlk ithalat ve ihracat, baştan sona', kontrol: '2026-12-26',
  ozet: 'İlk kez yurt dışından mal getirecek ya da yurt dışına mal satacak kişi ve firmalar için: kim beyan verir, hangi kayıt ve izin gerekir, eşya gümrükten nasıl geçer?',
  kisaAd: { '1.5.4458': 'Gümrük Kanunu', '7.5.13472': 'Gümrük Yönetmeliği', '9.5.20320': 'YKTS Tebliği', '20.5.3350': 'İthalat Rejimi Kararı', '7.5.10365': 'İhracat Yönetmeliği', '9.5.42552': 'TAREKS Tebliği (2025/28)', '9.5.24798': 'İhracat Bedelleri Tebliği', '1.5.5910': '5910 sayılı Kanun' },
  bolumler: [
    { id: 'ilk-karar', ad: '1. Başlamadan önce', giris: 'Önce işi kimin yapacağını netleştir.',
      adimlar: [
        { b: 'İthalatı ve ihracatı kim yapabilir?', m: ['İthalat için kural olarak vergi kimlik numarası yeter: gerçek kişi, şirket ya da hukuki işlem yapmaya yetkili ortaklık ithalat yapabilir. Ayrı bir “ithalatçı belgesi” bu maddede aranmaz; bazı eşyada özel şart olabilir.', 'İhracat için vergi numarasına ek olarak, satacağın mala göre ilgili ihracatçı birliğine üye olman gerekir.'], d: [IRK('8'), IHR('4'), SSS_ITH] },
        { b: 'Kargo ve yolcu eşyası için yol ayrıdır', m: ['Posta ve hızlı kargoda, sınırları ayrıca belirlenen gönderilerin işlemini kargo şirketi ya da posta idaresi senin hesabına yürütebilir. Tek bir paket getiriyor ya da gönderiyorsan önce Hızlı Kargo sayfasına bak.'], d: [GK('225'), GY('561')] },
        { b: 'Beyanı sen mi vereceksin, müşavir mi?', m: ['Gümrük müşaviriyle çalışmak zorunlu değildir; kendi işini kendin takip edebilirsin.', 'Müşavirle çalışacaksan noterden vekâletname verirsin. Müşavir beyannameyi kendi adına, senin hesabına verir; buna dolaylı temsil denir. Müşavirden izin belgesini göstermesini isteyebilirsin.', 'Şirketin kendi personeli de şirket adına iş takip edebilir; bunun için temsil belgesi ve Kanun’daki kişisel şartlar aranır.'], d: [GK('5'), GK('225'), GY('561'), SSS_MUS],
          uyari: 'Başkasının ticari malını vekâletle, müşavir olmadan gümrükten çekemezsin. Gerçek kişiye verilen vekâlet yalnız ticari olmayan eşya ve özel kullanıma mahsus taşıt için geçerlidir.' },
        { b: 'Müşavir tutmak sorumluluğu bitirmez', m: ['İthalat vergisinde yükümlü, beyanı verendir. Müşavir senin hesabına beyan verdiyse sen de yükümlüsün. Bu yüzden müşavire verdiğin fatura, miktar ve ürün bilgisinin doğru olması senin için de önemlidir.'], d: [GK('181'), GY('113')] },
      ] },
    { id: 'ilk-kayit', ad: '2. Bir kez yapılan kayıtlar', giris: 'Bunları mal yola çıkmadan bitir. İşini müşavir yürütecekse hangisini onun yapacağını baştan konuş.',
      adimlar: [
        { b: 'Elektronik imza', m: ['YKTS’ye girilen bilgiler elektronik imzayla imzalanır; ihracat beyannamesini de beyan sahibi elektronik imzayla imzalar.'], d: [YKTS('3'), GY('112')] },
        { b: 'BİLGE kullanıcı kodu', m: ['BİLGE, gümrüğün bilgisayar sistemidir. Sisteme kendisi veri girecek kişinin gümrük idaresinden önceden kullanıcı kodu ve şifre alması gerekir.', 'Beyanname, gümrükteki veri giriş salonundan ya da özel yazılımlarla kendi iş yerinden doldurulabilir.'], d: [GY('174'), SSS_DIJITAL],
          dogrulanmadi: 'Başvuruda istenen belgeler. Bakanlığın soru-cevap sayfası 81 seri numaralı Tebliğ’e gönderiyor, fakat bu Tebliğ yürürlükten kalkmış. Güncel belge listesini başvuracağın gümrük müdürlüğüne sor.' },
        { b: 'YKTS (Yükümlü Kayıt ve Takip Sistemi)', m: ['Hem beyan veren hem de hesabına beyan verilen kişi YKTS’ye kayıtlı olmalıdır. Onaylı kaydı olmayan elektronik beyanda bulunamaz. Müşavirin ya da temsilcin varsa onun yetkisi de buraya işlenir.', 'Kaydı sen ya da temsilcin internetten yapar. Sonra onay için herhangi bir gümrük idaresine başvurulur: gerçek kişi kimlik belgesiyle, şirket güncel Ticaret Sicil Gazetesi’yle. Temsilci için temsil belgesi de istenir.', 'Başvuru, evrak kaydına girdiği günden itibaren en geç iki iş gününde sonuçlanır.'], d: [YKTS('4'), YKTS('5'), YKTS('6'), YKTS('7'), YKTS('8')],
          uyari: 'Adres, unvan gibi bilgiler değişirse on iş günü içinde güncelle. Temsilcinin yetkisini kaldırırsan kaydını hemen iptal et; yapılmazsa usulsüzlük cezası uygulanır.' },
        { b: 'Malı kimin teslim alacağını kaydet', m: ['Eşya geçici depolama yerinden çıkarken teslim alan kişinin YKTS’de senin için kayıtlı olup olmadığına bakılır. Müşavir, müşavir yardımcısı ya da firma çalışanı önceden kaydedilmelidir.'], d: [{ ad: 'Bakanlık SSS: YKTS eşya teslimi', url: SSS + 'ykts-esya-teslimi-yapilacak-kisilerin-kaydina-iliskin-sikca-sorulan-sorular' }],
          dogrulanmadi: 'Bakanlığın bu açıklaması 2020 tarihli. Yönetmelik’in eşya teslimini düzenleyen fıkrası (m.130/1) 2026’da Danıştay kararıyla iptal edildi; kontrolün bugün aynen sürüp sürmediğini gümrük müdürlüğüne sor.' },
        { b: 'İhracatçı birliği üyeliği (yalnız ihracat)', m: ['İhracatçının ilgili birliğe üye olması ve Kanun’daki ödemeleri yapması zorunludur. Bir birliğe üye olduktan sonra başka birliğin alanına giren malı da ayrıca üye olmadan ihraç edebilirsin.'], d: [['1.5.5910', '4'], IHR('4')],
          dogrulanmadi: 'Giriş aidatı, yıllık aidat ve üyelikte istenen belgeler. Bunları üye olacağın birliğe sor.' },
        { b: 'TAREKS (ürünün denetime giriyorsa)', m: ['Ürün güvenliği denetimleri TAREKS üzerinden yürüyorsa firmanın önce burada tanımlanması gerekir. Tanımlamayı yalnız firma yetkilisi yapar; sonra işlem yapacak kullanıcıları belirler.'], d: [TAREKS('4'), TAREKS('5')] },
        { b: 'Elektronik tebligat adresi', m: ['Birkaç istisna dışında şirketler ve gerçek usulde vergilendirilen ticaret erbabı, Gelir İdaresi’nin elektronik tebligat sistemine girmek zorundadır. Yeni işe başlayan, başlama tarihini izleyen 15 gün içinde dâhil olur. Gümrüğün yazıları da bu adrese gelebilir; düzenli bak.'], d: [{ ad: 'VUK Genel Tebliği (Sıra No: 596) m.5, m.7', url: 'https://www.resmigazete.gov.tr/eskiler/2026/10/20261011-4.htm' }, { ad: 'Bakanlık SSS: Elektronik tebligat', url: SSS + 'elektronik-tebligat' }] },
      ] },
    { id: 'ilk-ithalat', ad: '3. İthalat adımları', giris: 'Sıra önemlidir: ürünün kodunu ve iznini öğrenmeden sipariş verme.',
      adimlar: [
        { b: 'Ürünün 12 haneli kodunu (GTİP) bul', m: ['Vergi, izin, kota ve denetim bu koda göre belirlenir. Yanlış kod, yanlış vergi ve eksik izin demektir. Kodu Araştırma sayfasında arayabilir, emin değilsen Bakanlıktan bağlayıcı tarife bilgisi (BTB) isteyebilirsin.'], d: [GK('15'), SSS_ITH] },
        { b: 'İzin ve denetim var mı, siparişten önce bak', m: ['İthalat kural olarak serbesttir; fakat sağlık, güvenlik, çevre gibi nedenlerle bazı eşya yasak, izne ya da denetime bağlıdır. Eski, kullanılmış, yenileştirilmiş ve kusurlu eşyanın ithali izne tabidir.', 'Gözetim, kota, ihtisas gümrüğü ve korunma önlemleri de aynı aşamada öğrenilir. İzin belgesini veren kurum ürüne göre değişir; birçok izin Tek Pencere Sistemi üzerinden elektronik alınır.'], d: [IRK('5'), IRK('7'), SSS_ITH, SSS_DIJITAL],
          uyari: 'Mal gümrüğe geldikten sonra izin peşine düşmek bekleme ve ardiye masrafı doğurur; iznin çıkmama ihtimali de vardır.' },
        { b: 'Vergisini önceden hesapla', m: ['Ödenecek vergi ürünün koduna, menşeine ve kıymetine göre değişir. Hesapta beyannamenin tescil edildiği günün oranı geçerlidir; sipariş günündeki oran değil.'], d: [GK('193'), GK('181'), GK('15')] },
        { b: 'Satıcıdan belgeleri doğru iste', m: ['Faturada satıcı ve alıcı, ürünün tanımı, miktarı, birim fiyatı, teslim ve ödeme şartı yazmalıdır. Birden çok kap varsa çeki listesi, taşımaya göre konşimento ya da CMR gerekir. İndirimli vergi istiyorsan menşe ya da dolaşım belgesini de iste.'], d: [GY('115'), GY('117'), GY('118'), GY('114')] },
        { b: 'Mal gelir, özet beyan verilir', m: ['Eşya Türkiye’ye girmeden önce gümrüğe özet beyan verilir. Mal, işlemi bitene kadar gümrüğün uygun gördüğü yerde geçici olarak depolanır.', 'İşlemleri bitirmek için süren vardır: denizyoluyla gelen eşyada özet beyandan itibaren 45 gün, diğer yollarda 20 gün.'], d: [GK('35/A'), GK('46'), GK('48'), GK('50')],
          uyari: 'Süresinde işleme başlanmayan eşya tasfiye edilir. Gecikeceksen süre dolmadan gümrüğe başvur.' },
        { b: 'Beyanname ver', m: ['Malı satmak ya da kullanmak üzere getiriyorsan “serbest dolaşıma giriş” beyannamesi verilir. Beyannamenin sistemden tarih ve sayı almasına tescil denir; tescil edilen beyan seni bağlar.'], d: [GK('58'), GK('61'), GK('74'), GY('112')] },
        { b: 'Kontrol: hangi hatta düştün?', m: ['Kontrol türünü sistem, risk ölçütlerine göre belirler. Kırmızı hatta belge ve mal birlikte kontrol edilir. Sarı hatta yalnız belgelere bakılır. Yeşil hatta ikisi de yapılmaz; bu, sonradan kontrol olmayacağı anlamına gelmez.'], d: [GY('180'), GY('182'), GK('73')] },
        { b: 'Vergiyi öde, malı teslim al', m: ['Vergiler ödenmeden ya da teminata bağlanmadan eşya teslim edilmez. İzin ve diğer şartlar da tamamlanmış olmalıdır.'], d: [GK('69'), GK('74')] },
      ],
      git: [{ ad: 'GTİP araştır', url: '../kart/' }, { ad: 'Vergi hesapla', url: '../hesap/' }, { ad: 'Kıymeti hesapla', url: '../kiymet/#hesapla' }, { ad: 'Hızlı kargo', url: '../kargo/' }] },
    { id: 'ilk-ihracat', ad: '4. İhracat adımları', giris: 'İthalattan en büyük farkı, beyannamenin önce ihracatçı birliğinin onayından geçmesidir.',
      adimlar: [
        { b: 'Ürünün kodunu ve kısıtlamasını öğren', m: ['İhracat beyannamesine de 12 haneli GTİP yazılır. Eşyanın ihracı kural olarak serbesttir; bazı mallar yasak, bazıları ön izne ya da kayda bağlıdır.', 'Ön izne bağlı malda önce ilgili kurumdan izin alınır. Kayda bağlı malda beyanname, ihracattan önce ihracatçı birliğinde kayda alınır ve 30 gün içinde gümrüğe sunulur; bu süre uzatılmaz.'], d: [IHR('6'), IHR('7'), SSS_IHR, BROSUR] },
        { b: 'Alıcının ülkesinin şartlarını sor', m: ['İstenen belgeler ürüne ve gideceği ülkeye göre değişir. Hangi menşe ya da sağlık belgesini istediğini, malı göndermeden alıcına yazılı olarak sor.'], d: [BROSUR] },
        { b: 'Faturanı düzenle', m: ['İhracat faturasında alıcı, ürün, miktar, birim fiyat ve teslim şartı bulunur; satış bedeli yabancı parayla gösterilebilir.'], d: [GY('115')] },
        { b: 'Beyannameyi hazırla, birliğe onaylat', m: ['İhracat, birliğe onaylatılmış gümrük beyannamesiyle gümrüğe başvurunca başlar. Gümrük tescilden önce sistemde “Birlik Onay Kodu”nu arar; onayı doğrulanmayan beyannameyle mal çıkmaz.'], d: [IHR('5'), IHR('17'), GK('150')] },
        { b: 'Kontrol ve çıkış', m: ['İthalattaki gibi sistem bir hat belirler. Mavi hat yalnız onaylanmış kişi statüsü olan firmaların ihracatı içindir; kontrol, mal çıktıktan sonra yapılır.', 'Mal, beyan edildiği hâliyle Türkiye Gümrük Bölgesi’ni terk edince ihracat fiilen gerçekleşmiş sayılır.'], d: [GY('180'), GK('151')],
          uyari: 'Malı kamyona yüklemek ihracatın bittiği anlamına gelmez. Beyannamenin kapandığını Bakanlığın e-işlemler sayfasındaki beyanname durum sorgusundan kontrol et.' },
        { b: 'Parayı süresinde getir', m: ['İhracat bedeli, alıcı ödedikten sonra gecikmeden aracı bankaya gelmelidir. Süre, fiilî ihraç tarihinden itibaren en çok 180 gündür. Bedelin gelmesinden ve hesabın kapatılmasından ihracatçı sorumludur.'], d: [BEDEL('3'), BEDEL('6'), BEDEL('8')],
          dogrulanmadi: 'Bazı ülke ve tutarlar için istisnalar ve gelen dövizin bankaya satılma zorunluluğu bu rehberde işlenmedi. Güncel durumu bankana sor.' },
      ],
      git: [{ ad: 'İhracat işlem rehberi (ayrıntılı)', url: '../muayene-rehber/?mod=ihracat#islem' }, { ad: 'Kargoyla ihracat', url: '../kargo/#ihracat' }, { ad: 'İhracatta menşe', url: '../mense/#ihracat' }] },
    { id: 'ilk-sonra', ad: '5. İş bittikten sonra', giris: 'Mal teslim edilince dosya kapanmaz.',
      adimlar: [
        { b: 'Belgeleri beş yıl sakla', m: ['Fatura, taşıma belgesi, izin ve ödeme kayıtlarını beş yıl sakla. Süre, beyannamenin tescil edildiği yılın sonundan başlar. Gümrük sonradan isteyebilir.'], d: [GK('13'), GK('11')] },
        { b: 'Yanlışı kendin fark edersen bildir', m: ['İthalatta eksik vergiye yol açan bazı yanlış beyanlarda vergi farkının üç katı ceza vardır. Gümrük fark etmeden önce kendin bildirirsen bu cezanın yüzde onu uygulanır.'], d: [GK('234')] },
      ] },
  ],
});
