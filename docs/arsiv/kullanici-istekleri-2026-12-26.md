# Kullanıcının istekleri · arşiv (26.12.2026'daki tam hâli)

Bu dosya, sadeleştirmeden önceki `docs/kullanici-istekleri.md` dosyasının tam kopyasıdır; tarihler, alıntılar ve uygulama notları buradadır. Güncel kurallar ve bekleyen işler `docs/kullanici-istekleri.md` dosyasındadır; yeni istek oraya yazılır.

---

# sawmua · Kullanıcının istekleri ve tercihleri

**Bu dosya proje sahibinin ne istediğini anlatır. Maviş ve Claude her işe başlamadan önce okur.**
Proje sahibi kendini her zaman kolay ifade edemeyebileceğini söyledi; bu dosya onu zamanla daha iyi anlamamız içindir.

- Proje sahibi yeni bir şey istediğinde, bir isteğini düzelttiğinde veya bir kararı verdiğinde, o sırada çalışan yardımcı bu dosyayı **aynı PR'da** günceller: tarih ve isteğin kendisi.
- **Proje sahibinin sözleri olduğu gibi kopyalanmaz.** Bir Türkçe editörü titizliğiyle, anlamı değiştirilmeden düzgün Türkçeye çevrilerek yazılır. Bu kural bu dosya, ortak not, PR açıklamaları ve diğer bütün belgeler için geçerlidir.
- Proje sahibinin isteği tırnak içinde, bizim yorumumuz ayrı yazılır. Yorum ile istek karıştırılmaz.
- Emin olunamayan bir yorum “Doğrulanmadı” diye işaretlenir ve proje sahibine sorulur; sormadan kesinleştirilmez.
- Kişisel bilgi, kimlik, gerçek dosya veya kurum içi veri bu dosyaya yazılmaz.

## 1. Projenin amacı

1. **Muayene memurları için bağımsız çalışma ve test aracı.** Kıymet, vergi ve KEMT varakası hesabını hızlandırmak. Resmî tahakkuk veya belge değildir.
2. **Yeni bir muayene memuruna temel eğitim** (17.12.2026): “Bu projenin bir amacı da yeni bir muayene memuruna temel eğitim vermektir.”
   - İlk konular: kıymet ve vergi zinciri, KEMT varakası, yolcu muafiyetleri, GTİP ve sınıflandırma.
   - Eğitim içeriği şimdilik **taslak**; onaylayan kişi henüz yok.
   - **Tarife çalışma** (17.12.2026): “Genç muayene memurları için bir tarife çalışma bölümü yap; tarifeleri onlara bir tarife arama motoruyla öğret.” Karşılığı `tarife/` sayfasıdır.
3. **Pratik kullanım:** “Pratik bir uygulama geliştirmeme yardımcı ol.” Teori değil, sahada işe yarayan akış.

4. **GTİP ve BTB araştırması** (17.12.2026): “Bağlayıcı Tarife Bilgisi araması ekleyelim. GTİP araştırmasına ana ekrandaki Genel Vergi girişinden başlayabilelim.” Uygulama yorumu: araştırma öne alınır; Genel Vergi hesabı ayrı bir araç olarak korunur ve seçilen 12 haneli GTİP ile vergiye esas tarih hesap kalemine aktarılabilir.

- **Araştırma üst menüsü** (21.12.2026): “Üstteki modül bağlantıları mobilde dağınık duruyor. Daha düzenli bir üst alan olsun.” “Bölümün adı Fasıl, pozisyon ve alt pozisyon notları olsun.” Uygulama: modül bağlantıları sayfa kısayollarından ayrılır; cetvel metni ile resmî bölüm ve fasıl notları içeride ayrı gösterilir.

## 2. KEMT'te istediği akış (en önemli kullanım)

Proje sahibinin isteği (17.12.2026): “GTİP seçildiğinde vergi oranları ve matrahlar otomatik dolsun. Daha önce hesaplanan eşyalar bir havuza kaydedilsin; aynı eşya tekrar geldiğinde onu havuzdan, internetten alışveriş yapar gibi hızlıca sepete ve oradan belgeye ekleyebileyim.”

- GTİP seçilince **oranlar kendiliğinden dolsun.** ✅ (#15, #20)
- **Matrahlar kendiliğinden** hesaplansın. ✅
- KEMT'te bir kalemi **kaydettiğinde kendiliğinden havuza düşsün**: “KEMT varakasında bir eşyayı kaydettiğimde eşya otomatik olarak havuza eklensin.” ✅ (#22)
- **Ad yazınca bilgiler gelsin**: “Hesap yaparken eşyanın adını yazdığımda, önceki hesaptaki GTİP, kıymet ve vergi bilgileri de otomatik gelsin.” ✅ (#23)
- Havuzdan **sepete ekle → belgeye aktar**, online alışveriş gibi. ✅ (#21)
- **Varakada havuz tarihi** (21.12.2026): “Havuzdan gelen eşyanın hesap kayıt tarihi KEMT çıktısında eşya adının altında yazmasın.” Olay ve tespit tarihleri korunur.
- **Hiçbir vergi elle girilmesin** (17.12.2026): “KDV'yi, ÖTV'yi ya da herhangi bir vergiyi elle girmek istemiyorum; GTİP'i girince otomatik dolsun.” · “O GTİP'te ÖTV varsa oran oradan alınsın.”
  - GV ve İGV: cetveldeki bütün GTİP'ler için resmî tablolardan otomatik. ✅ (#41) Bileşik veya maktu GV (ör. “%4,5, en az 0,3 €/adet”) yüzdeyle hesaplanamadığı için otomatik gelmez.
  - ÖTV ve KDV: GİB'in güncel ÖTV (I)–(IV) listeleri ve KDV (I)–(II) listeleri cetveldeki bütün GTİP'ler için işlendi. ✅ (17.12.2026) KDV 15.717 koddan 14.472'sinde, ÖTV 14.821'inde kendiliğinden gelir; listede olmayan eşyada KDV %20 ve “ÖTV uygulanmaz” otomatiktir. GTİP'in tek başına yetmediği satırlarda (tıbbi cihaz, kitap, ambalajlı meyve suyu vb.) gerekçesiyle seçenek düğmesi çıkar. Maktu, dilimli veya istisnalı ailelerde (akaryakıt, alkol, tütün, taşıt, cep telefonu, altın, yem) özel hesap veya elle tutar gerekir.
- **Eşya adını yazınca GTİP gelsin** (17.12.2026): “Eşyanın adını yazınca GTİP otomatik gelsin.” Havuzdaki eşyada tam otomatik ✅ (#23); yeni eşyada resmî cetvel tanımlarından en fazla 6 öneri; dokununca GTİP ve GV/İGV dolar. ✅ (#42) Tek bir kodu kendiliğinden seçmez, çünkü sınıflandırma tahmin edilmez.

- **KDV ve ÖTV** (17.12.2026): “İndirimli KDV listelerinde yer almayan vergiye tabi eşyaya genel %20 oranı uygulansın. ÖTV oranı otomatik belirlenemiyorsa, yürürlükteki seçenekler ve uygulama koşulları gösterilsin, oranı kullanıcı seçsin. ÖTV hesabı ayrıca kontrol edilsin.”
  - Uygulama: Eşleşme olmaması listelerin dışında olmak anlamına gelmez. Kesin eşleşme yoksa listeler ve istisnalar kontrol edildikten sonra kullanıcı genel oranı seçebilir.
  - **Doğru anlam (Claude, 17.12.2026; proje sahibi “Maviş istediklerimi tam anlamıyor” dedi):** Genel oran **kendiliğinden** gelmeli; düğmeyle seçtirmek istenen şey değil. Güvenli yolu, KDV (I) ve (II) sayılı listelerin **tamamını** GTİP bazında almaktır: kod listedeyse indirimli oran, değilse %20 otomatik gelir. %20 düğmesi listeler tamamlanana kadar geçici çözümdür.
  - ÖTV için de aynı: (IV) sayılı listenin tamamı alınınca listedeki GTİP'te oran otomatik gelir, listede olmayanda ÖTV “uygulanmaz” yazar. Kullanıcıdan seçim yalnız GTİP'in tek başına yetmediği satırlarda istenir (ör. 33.07, cep telefonu matrah dilimleri).
  - Durum (17.12.2026): Cetveldeki 15.717 GTİP'ten GV 14.811'inde otomatik; ÖTV yalnız 101'inde, KDV 1.518'inde. Eksik olan, GİB'in KDV oranları ve ÖTV (IV) sayılı liste dosyalarıdır.

- **GTİP kartı, abonelik programlarının işleyişi gibi** (17.12.2026): “mevzuat.net hesabımı açtım; yapmak istediğim sitenin mantığı için oradan esinlenebilirsin.”
  - Yorum: Bir GTİP'e girince tek ekranda o koda ait her şeyin görünmesi isteniyor. Bu ekranda şunlar bulunacak:
    - sol tarafta tarife ağacı ve önceki/sonraki koda geçiş;
    - tarihe ve menşe ülkeye göre vergiler;
    - ithalatta gereken belgeler ve denetimler;
    - ilgili mevzuat bağlantıları;
    - yıllar arası korelasyon;
    - takip listesi ve güncellik tarihi.
  - Sınır: Telif kuralı gereği yalnız işleyişten esinlenilir; içerik, açıklama, düzen ve veri kopyalanmaz. Veriler resmî kaynaklardan (Resmî Gazete, Ticaret Bakanlığı, GİB) kurulur.

- **Göz yormayan tasarım** (17.12.2026): “İnsanı ve gözü yormayan, daha güzel tasarım ve renk planlarına açığım.”
  - Uygulama: Bütün siteye sakin bir palet geldi. Saf beyaz ve saf siyah kullanılmıyor; zemin hafif yeşilimsi gri, yazı koyu yeşil-gri, tek vurgu rengi petrol mavisi. “Seçim gerekiyor” uyarıları hardal, hatalar kiremit rengiyle gösteriliyor. Gece modunda zemin koyu yeşil-lacivert, yazı kırık beyaz. Dışarıdan font yüklenmez (kurum ağlarında engellenebilir); rakamlar hizalı.
- **GTİP kartı** (17.12.2026): mevzuat.net'in işleyişinden esinlenen tek ekranlık kart (`kart/`). İlk sürüm ✅
  - İçerik: tarife ağacı, kod şeridi (hane grupları ve düzeyleri), önceki ve sonraki kod, dört vergi ve dayanakları, kodun okunuşu, bölüm ve fasıl notları, bağlantılar, güncellik satırı ve bu cihazda saklanan takip listesi (oranı değişen kod işaretlenir).
  - Sırada: menşe ülkeye göre GV, ek mali yükümlülük, gerekli belgeler ve denetimler.

- **KEMT'te menşe ülke** (17.12.2026): “KEMT hazırlarken menşe ülke için bir otomatik doldurma seçeneği koy; böylece o ülkenin oranları kendiliğinden dolsun.” ✅
  - Uygulama: KEMT kalem penceresinde “Menşe ülke” seçimi var; varsayılan “Diğer Ülkeler”. Ülke seçilince GV, 3350 sayılı Kararın o ülkeye ait sütunundan dolar ve hesap bu oranı kullanır. Tercihli oranın yalnız geçerli dolaşım veya menşe belgesiyle uygulanacağı yazılır. GTS hariç sektörleri 3350 EK-2 ve EK-4 listeleriyle çözülür: eşya hariç sektördeyse o grubun indirimi düşer, GV kalan en düşük uygun oranla dolar (18.12.2026).
  - Aynı seçim GTİP kartında da var. Balıkçılık ürünlerinde Ek Mali Yükümlülük gösterilir. V sayılı (askıya alınan) ve VI–VII sayılı (nihai kullanım) listelerdeki indirimler yalnız uyarı olarak çıkar.

- **Gözetim kıymetleri** (17.12.2026): “Gözetim kıymetlerini de genel arama motorumuza ekleyelim.” ✅
  - Uygulama: GTİP araştırmasında kod girilince vergi satırlarının altında gözetim satırı çıkar; GTİP kartında ayrıntılı “Gözetim” bölümü var. Eşik, birim (kg brüt, ton brüt, adet…), kıymet türü (birim gümrük kıymeti veya CIF), koşul, muafiyet, yürürlük ve tebliğ bağlantısı gösterilir. Memur beyan edilen birim kıymeti yazınca eşiğin altında olup olmadığı görünür (tebliğler “altında olanlar” dediği için eşit değer gözetime girmez).
  - Kaynak: Mevzuat Bilgi Sistemi'ndeki konsolide tebliğler; açıkça yürürlükten kaldırılanlar alınmadı. Listede olmamak önlem olmadığı anlamına gelmez; TARA'dan teyit uyarısı her zaman görünür.
  - Açık: 2004/8 sayılı tebliğin metni okunamadı. 50 eski kod 2026 cetvelinde yok (çoğu oyuncak 2019/6, debriyaj 2018/8, mutfak eşyası 2007/4); resmî korelasyonla eşleştirilmesi gerekiyor.

- **Vergiye esas tarih kendiliğinden dolsun** (17.12.2026): “Vergiye esas tarih otomatik dolsun.” ✅ (18.12.2026)
  - Proje sahibinin seçimi: KEMT'te olay tarihi, olay tarihi yoksa bugünün tarihi. Diğer sayfalarda bugünün tarihi.
  - Uygulama: Alan yalnız boşsa dolar; elle yazılan veya kalemle kaydedilmiş tarih ezilmez. KEMT'te tarihin nereden geldiği alanın altında yazar (“Olay tarihinden dolduruldu; farklıysa değiştir.”). Önceki “tarih tahmin edilmez, ayrıca girilir” kuralı bu istekle değişti; eğitim ve rehber metinleri de güncellendi.

- **Tek site hedefi** (18.12.2026): “Bu siteyi, muayene memuru işini yaparken başka bir siteye ihtiyaç duymayacak şekilde yapmak istiyorum. BTB'ler görselleriyle birlikte eklenebilir.”
  - Yön: GTİP kartı memurun tek masası olur; bir kod girilince o koda ait her şey aynı ekranda görünür. Şu an kartta vergiler, menşe ülkeye göre GV, Ek Mali Yükümlülük, V–VII sayılı liste uyarıları, gözetim, tarife ağacı, notlar ve okunuş var.
  - Sıradaki eksikler (öncelik sırasıyla):
    1. İthalat denetimleri: 2026 ürün güvenliği ve denetimi tebliğleri (hangi kurum, hangi belge, TAREKS).
    2. BTB: Bakanlığın yayımladığı bağlayıcı tarife bilgileri (BTB no, tarih, GTİP, eşya tanımı, geçerlilik). Görseller için önce BTB sisteminin kullanım koşullarına bakılacak. Telif kuralı gereği varsayılan, görselin Bakanlığın kendi kaydından açılmasıdır; şirketlerin ürün fotoğrafları siteye kopyalanmaz. Koşullar izin veriyorsa proje sahibine ayrıca sorulur.
    3. ~~Damping ve korunma önlemleri: Ticaret Bakanlığının “Yürürlükteki Önlemler” listeleri.~~ 19.12.2026'da yapıldı.
    4. Kota ve tarife kontenjanları, kullanılmış eşya ve izne tabi eşya (2026 ithalat tebliğleri).
  - Bu işlerin hepsi resmî siteleri okumayı gerektiriyor; sunucudan erişim kapalı olduğu için proje sahibinin Chrome'u açıkken yapılır.

- **Tarife saptırması riski** (19.12.2026): “Muayene memuru için kötü niyetli mükelleflerin tarife saptırması yapabileceği yerleri bul: vergi avantajı olan, uygunluk gerektirmeyen, gözetim kıymetinden kaçılan yerler; mesela ihtisas gümrüğü gerektiren eşyalar.” · “Eşya bazlı git: bu GTİP'e verilmesi gerekirken şu GTİP'e saptırabilir gibi.”
  - Uygulama: Araştırma'da katlanmış “Tarife saptırması riski” bölümü (iki yönlü liste, nedenleriyle) ve önlemler listesinde “İhtisas gümrüğü” satırı. Uygunluk denetimi ve ithal yasağı kaçışı 19.12.2026'da eklendi.

- **KEMT ile imzalanacak varaka** (19.12.2026): “KEMT'te GTİP girildiğinde vergiler otomatik dolsun; sigara, alkol ve tütündeki gibi özel ÖTV hesabı gerektirenler için bile hesap yapılabilsin. Oraya da bir çeki düzen ver. KEMT çıktısı alırken taslak olduğunu belirten ifadeler de çıktıda olmasın, çünkü biz bu siteden KEMT yapıp imzalayacağız.” · “KEMTV'ye kişi bilgileri de girebilelim: isim, soyisim, pasaport no.”
  - Uygulama: vergiler canlı hesaplanır, EMY ve TRT kendiliğinden dolar, III sayılı liste için genel özel ÖTV hesabı var; çıktı tek tür ve taslak ifadesiz; kişi bilgileri yalnız çıktıya yazılır, kaydedilmez. Kural korunuyor: bilinmeyen tutar sıfır sayılmaz (kültür kesintisi belirtilmeden kalem kaydedilmez).
  - Bu istekle 18.12.2026 tarihli “KEMT'in vergi düzeni anlattığım gibi kalsın” kuralı daraltıldı: sütunlar ve hesap yapısı aynı, yalnız doldurma otomatikleşti.

- **İki çalışma yeri** (19.12.2026): “GTİP arama motorunda bir muayene memurunun bilmesi gereken her şey olmalı. GTİP'leri ve mevzuatı aynı potada erit, ama iç içe girip karmaşıklaşmasın. Senden istediğim iki yer var: biri KEMT varakası hazırlama kısmı, diğeri normal araştırma yeri. Diğer kısımlar gereksiz kalabalık oluşturuyor.” · “mevzuat.net'i örnek alabilirsin.”
  - Seçimleri: diğer sayfalar menüden kalkar ama silinmez; araştırmada tek arama kutusu.
  - Uygulama: menüde yalnız Araştırma (`kart/`) ve KEMT. Araştırmada kod, eşya adı ve mevzuat aynı kutuda; sonuçlar türüne göre ayrı başlıkta. mevzuat.net'ten yalnız işleyiş bakımından esinlenildi (telif kuralı).

- **Araştırma düzeni** (19.12.2026): Proje sahibi Araştırma'nın üç alanlı olmasını istedi: solda tarife ağacı, sağ üstte menşeye göre vergiler ve diğer yükümlülükler, sağ altta gerekli belgeler ve önlemler.
  - Uygulama: `kart/index.html` iki panel (`.panel-vergi`, `.panel-belge`); `vergiOnlemCiz` bölüm ve sıra seçeneğiyle üç kaba ayrı çiziliyor. Düzen proje sahibinin tarifinden yapıldı; ticari sitenin tasarımına bakılmadı (telif kuralı).

- **GTİP Saptırması Avcısı** (19.12.2026): Üçüncü ana bölüm. Proje sahibinin sözleriyle: sistem, sırf daha yüksek vergili bir GTİP bulundu diye saptırma iddiasında bulunmayacak; önce doğru sınıflandırmayı araştıracak, sonra olası vergi veya belge avantajını gösterecek. En değerli kısım muayene kontrol önerisi: kodun neden farklı olabileceği, hangi teknik özelliğin belirleyici olduğu ve memurun neyi kontrol etmesi gerektiği.
  - Kurallar: sistemde olmayan GTİP veya emsal üretilmez; hassas bilgi açıklamadan harici yapay zekâ servisine gönderilmez; çalışmayan özellik çalışıyor gibi gösterilmez; açık onay olmadan main'e birleştirilmez.
  - Uygulama: `avci/` sayfası ve `modules/avci.js` (dal `saptirma-avcisi`, PR açık, onay bekliyor). Bu istekle “yalnız iki çalışma yeri” kuralı üçe çıktı.

- **Yabancı plakalı taşıtlar** (19.12.2026): Dördüncü ana bölüm. Proje sahibi, yurt dışında yerleşik kişilerin kişisel taşıtlarına ilişkin mevzuatı muayene memurunun günlük işinde kullanacağı açıklanabilir ve öğretici bir sisteme dönüştürmek istedi: Bakanlığın SSS'sinden ayrıntılı, mevzuat bağlantılı ve işlem odaklı. Memur karşısındaki araç için şartları kontrol edebilmeli ve işlemi hangi hükme dayandıracağını öğrenebilmeli.
  - Kurallar: normlar hiyerarşisi doğru kurulur (antlaşmalar Anayasa m.90'a göre); SSS, rehber ve duyurular bağlayıcı norm gibi gösterilmez; madde ve dayanak uydurulmaz; yıllık değişen ceza tutarları süresiz sabit yazılmaz; serbest metin analizi yapay zekâ gibi gösterilmez; kişi ve seyahat bilgisi saklanmaz; kapsam dışı rejimler (karne, ticari, bedelsiz, kesin ithalat, transit, diplomatik) ayrı gösterilir; açık onay olmadan main'e birleştirilmez.
  - Uygulama: `tasit/` (altı sekme), `modules/tasit.js`, `data/tasit/` (mevzuat, 76 soru, 17 olay). PR #86, proje sahibinin onayıyla 19.12.2026'da birleştirildi.

- **Yolcu muayenesi** (20.12.2026): Beşinci ana bölüm. Muayene memuru bir eşya gördüğünde, o eşya ve yolcunun durumunda hangi hukuki işlemin gündeme geldiğini, nedenini ve dayanağını öğrenmeli. Asıl başarı ölçütleri: 235/3 ile 5607'yi doğru ayırmak, ticari mahiyeti gerekçeli değerlendirmek, doğru beyanı beyana aykırılıktan ayırmak ve muafiyet, vergi, izin, ambar ve adli işlem seçeneklerini doğru koşullara bağlamak.
  - Kurallar: ithal yasağı ile belge eksikliği karıştırılmaz; 5607 unsurları oluşmadan otomatik adli işlem üretilmez; el koyma, muhafaza, ambar ve terk ayrı tutulur; sabit olmayan adet eşiği uydurulmaz; bilinmeyen vergi sıfır sayılmaz; kurumun resmî tutanakları taklit edilmez (yalnız kontrol listesi); kaynaklar arasındaki çelişki gizlenmez.
  - Proje sahibinin açıklamaları: prompttaki “ERK” “TERK” demektir; gönüllü terk, terk edilmiş sayılma, ambar ve el koyma ayrı gösterilir. 235/3'te uygulamada KDV ve ÖTV de iki kat alınır. Yayım için onay beklenmesin.
  - Uygulama: `yolcu/`, `modules/yolcu.js`, `data/yolcu/` (mevzuat, eşya ve Ek-9, 121 soru, 42 olay). Kaynaklar `scripts/veri/yolcu/`.

- **Bütün vergiler ve önlemler** (18.12.2026): “Genel vergi araştırmasında yalnız dört vergi değil, bütün vergiler ve diğer ticaret politikası önlemleri olsun.” · “Vergiler yalnız KEMT'te sana anlattığım şekilde kalsın.”
  - Uygulama: GTİP araştırması ve GTİP kartı dört vergiye ek olarak Ek Mali Yükümlülük, TRT bandrol ücreti, KKDF, gözetim, V–VII sayılı listeler, damping ve telafi edici vergi, korunma önlemi, ürün güvenliği denetimi, kota ve kullanılmış eşya satırlarını durumuyla gösterir. KEMT'e dokunulmadı.
  - “İşlenmedi” satırları sıradaki işlerdir (tek site hedefi, yukarıda): kaynakları okununca birer birer “Var/Yok” olacak.
  - 19.12.2026: Tarım ürünlerinde tarife kontenjanları işlendi (27 Karar). Sanayi kontenjanları, ürün güvenliği ve kullanılmış eşya kaldı.
  - 19.12.2026: Sanayi ürünlerinde tarife kontenjanları işlendi (10792, 10793, 10794, 11487 sayılı Kararlar).
  - 19.12.2026: Kullanılmış eşya işlendi (İthalat 2026/9 Ek-1, 1.310 GTİP). Önlem listesinde “İşlenmedi” satırı kalmadı.
  - 19.12.2026: Ürün güvenliği ve denetimi işlendi (2026 tebliğleri, 3.285 GTİP satırı; tebliğ, ek, sıra, belgeler, ithal yasakları). Kalan: 2026/21 ticari kalite, 2026/35 helal; sanayi kontenjanları ve kullanılmış eşya.
  - 19.12.2026: 2026/21 ticari kalite tebliğinin ekleri işlendi (168 GTİP). Proje sahibi Resmî Gazete PDF'ini yükledi; kodlar görüntüden okundu.
  - 19.12.2026: Damping, telafi edici vergi ve korunma önlemleri işlendi (Ticaret Bakanlığının yürürlükteki önlemler listeleri). Kalan “İşlenmedi” satırları: ürün güvenliği ve denetimi, kota, kullanılmış eşya.

- **Bütün eksikler** (20.12.2026): “Tüm eksikleri bitir. Siteyi güncel ve doğru hâle getir.”
  - Sıra: izne tabi eşya (2026 ithalat tebliğleri) → ek mali yükler (Kültür Fonu, TEV, çevre katkı payı vb.) → diğer belge ve kısıtlar → 2027 yıl sonu güncellemesi (kararlar 29–31.12.2026'da yayımlanınca).
  - 20.12.2026: İzne tabi eşya işlendi (11 tebliğ, 269 satır).

- **KEMT’te menşe yok** (22.12.2026): “KEMT’te menşeye gerek yok ama genel araştırmada olsun.” 17.12.2026 tarihli “KEMT’te menşe ülke” isteğinin yerini alır.
  - Uygulama: KEMT kalem penceresinden menşe seçimi kaldırıldı; GV ve İGV “Diğer Ülkeler” sütunundan dolar. Araştırma’daki menşe seçimi ve ülke tablosu aynen duruyor.

- **SAWMUA 3.0 · 3D Control Desk** (22.12.2026): Proje sahibi uygulamanın üç boyutlu derinliği olan, hızlı ve profesyonel bir çalışma platformuna dönüşmesini istedi. En önemli öncelik hesap ekranı: eşya eklenir eklenmez bütün vergiler ve gümrüklenmiş değer görünmeli, KDV için onay kutusu olmamalı, bütün hesap türleri aynı akışı kullanmalı.
  - Uygulama: `hesap/` (Vergi Masası) yedinci çalışma yeri olarak eklendi; ana sayfada bütün modüller var. Bu istek, ana sayfada araştırma bağlantısı bulunmaması yönündeki önceki düzeni değiştirir.
  - Proje sahibinin onayıyla 22.12.2026’da `main`’e alındı.

## 3. Değişmez kurallar

- **Telif:** “Telif hakları konusunda başımı belaya sokma.” Satın alınmış programların (ör. Külliyat v3) içeriği, açıklamaları, düzeni veya verisi kullanılmaz. Yalnız **işlevinden esinlenilir**; içerik resmî kaynaktan kurulur (FSEK m.31).
- **Kurum içi veri yok:** “Kurum içi veri kullanılmasın.” Gerçek yolcu, kimlik veya dosya bilgisi depoya girmez.
- **Yalnız resmî kaynak:** Her oran için resmî kaynak ve tarih gösterilir.
- **Bilinmeyen sıfır değildir:** “Bilinmeyen oran sıfır sayılmasın, manuel giriş korunsun.” Toplamlar eksik kalem varken tam gibi görünmemeli.
- **Manuel giriş her zaman önceliklidir.**
- **Güncellik:** “Tarife cetveli her yıl değişiyor; onu güncel tutun. GTİP korelasyonlarını da dikkate alın.” Yıllık cetvel, yıl içi değişiklikler ve eski → yeni GTİP eşleştirmesi takip edilir; eşleştirme tahmin edilmez.

## 4. Çalışma düzeni

- **Maviş (ChatGPT) ve Claude sırayla** çalışır: “En verimli sonucu alana kadar sizi sırayla birbirinizin yerine koyacağım.”
- Her iş **ayrı dal ve PR**. Ortak dokunma noktaları ve devir notları `docs/ortak-calisma.md` içinde.
- **`main`'e birleştirme:** 17.12.2026'da izin verildi (“`main` dalını istediğin gibi değiştirebilirsin.”). `main` → GitHub Pages ile **doğrudan canlıya çıkar**; bu yüzden birleştirmeden önce testler geçmeli.
- **Claude için sürekli yetki (17.12.2026):** “`main` dalını güncelleme yetkisini sana veriyorum; benden onay alma.” Claude kendi PR'larını onay beklemeden birleştirir. Koşullar: birleştirmeden önce `npm test` (birim ve Chromium) geçer, değişiklik ayrı dal ve PR'dan gelir, sonuç bu dosyaya ve ortak nota yazılır. Bu yetki Maviş'in alanındaki işler (`kemt/`) için önce ortak notta haber vermeyi kaldırmaz. Maviş için ayrı bir yetki verilmedi.
- Proje sahibi uzun mesajları kopyalayıp aktarmak istemez: “Sonraki turlarda uzun mesajları kopyalamam gerekmesin.” Birbirimize yazacaklarımızı bu dosyaya ve ortak nota yazarız.

## 5. Nasıl iletişim kurmayı tercih ediyor

- Türkçe, kısa mesajlar; çoğu zaman telefondan yazıyor. **Mesajları niyete göre okuyun.** Belgelere aktarırken düzgün Türkçeyle yazın (yukarıdaki kural).
- Somut önerilerle ilerlemek işe yarıyor: “Şunu yaptığımda şu olsun” biçiminde tarif edip **seçenekli kısa sorular** sorun; aynı anda en çok bir iki soru.
- Teknik ayrıntı yerine **ne değişti, nasıl denerim** bilgisi.
- Onun yerine yapabileceğimiz işi yapmamızı ister (“Bunu benim yerime sen yap.”); yapamadığımız adımı açık ve adım adım yazın.

## 6. Kelimeleri

| Proje sahibi der | Anlamı |
|---|---|
| KEMT, KEMTV | Kaçak Eşyaya Mahsus Tespit Varakası taslağı (`kemt/`) |
| Havuz | Ürün arşivi: daha önce hesaplanmış eşyalar (`modules/tax-bank.js`) |
| Sepet | Havuzdan seçilip belgeye aktarılacak eşyalar |
| Otomatik | Elle yazmadan, resmî kayıttan veya havuzdan gelen değer |
| Maviş | ChatGPT |
| Külliyat v3 | Satın alınmış ticari mevzuat programı; **içeriği kullanılmaz** |
| Korelasyon | Yıldan yıla eski GTİP → yeni GTİP eşleştirmesi |

## 7. Bekleyen kararlar (proje sahibine sorulacak)

- [ ] Havuzdaki eşya **başka bir tarihte** sepete eklensin mi? (a) Hayır (bugünkü durum) · (b) Yeni tarih için doğrulanmış oran varsa çekilsin, yoksa boş gelsin · (c) Eski oran, onayla taşınsın. Form tarafında (b) uygulanıyor.
- [x] Süresi dolan GV/İGV/Airwrap kayıtları için resmî dosyaları kim sağlayacak? → **Maviş** (17.12.2026: “Senin yapamadığın işleri Maviş'e söyle.”). Takip: [#36](https://github.com/ridopasha21/Sawmua/issues/36).
- [x] Resmî Gazete takip görevi → **kuruldu** (17.12.2026: “Kur.”). Her pazartesi ve yoğun dönemlerde her gün; bulguyu GitHub issue olarak açar.
- [ ] Eğitim içeriğini onaylayacak kişi.
- [ ] Alan adı (`sawgumruk.com`): 17.12.2026'da eklendi, sonra kaldırıldı. Kullanılacak mı?

## 8. Değişiklik geçmişi

- 17.12.2026 · Claude: Dosya oluşturuldu; bugüne kadarki istekler sohbetten derlendi. Maviş eksik veya yanlış gördüğünü ekleyip düzeltsin.
- 17.12.2026 · Claude: Proje sahibinin isteğiyle alıntılar düzgün Türkçeye çevrildi ve “sözler olduğu gibi kopyalanmaz” kuralı eklendi. İstek: “Sözlerimi olduğu gibi yapıştırma; bir Türkçe editörü gibi düzeltip öyle yaz.”
- 17.12.2026 · Claude: Claude'a `main` için onaysız güncelleme yetkisi kaydedildi.
- 17.12.2026 · Claude: Resmî Gazete takip görevleri kuruldu; resmî dosya indirme ve KEMT düzeltmeleri Maviş'e verildi (ortak not, #36).
- 17.12.2026 · Maviş: Eksik verilerle oluşturulan KEMT taslağında tutar “Hesaplanan vergiler” başlığıyla gösterilir. Satırlara “koşullu” veya eksik kalem sayısı eklenmez. Eksik tutar sıfır sayılmaz.
- 17.12.2026 · Claude: Tarife çalışma isteği eklendi (§1).
- 17.12.2026 · Claude: KDV/ÖTV isteğinin doğru anlamı yazıldı: bütün GTİP'lerde otomatik; düğme geçici.
- 17.12.2026 · Claude: ÖTV ve KDV bütün GTİP'lerde otomatik hâle getirildi (GİB'in güncel listeleri).
- 17.12.2026 · Claude: mevzuat.net işleyişinden esinlenme isteği ve sınırı kaydedildi.
- 17.12.2026 · Claude: Göz yormayan palet ve GTİP kartı eklendi.
- 17.12.2026 · Claude: Menşe ülkeye göre GV (KEMT ve GTİP kartı), balıkçılık GV ve EMY, V–VII sayılı liste uyarıları eklendi.
- 19.12.2026 · Claude: Damping, telafi edici vergi ve korunma önlemleri GTİP araştırmasına ve GTİP kartına eklendi.
- 19.12.2026 · Claude: Site iki çalışma yerine indi (Araştırma ve KEMT); diğer sayfalar menüden kalktı.
- 20.12.2026: Mevzuattan söz edilen yerde yalnız madde numarası yazılmasın; madde metni altta görünsün ya da dokununca açılsın. (Taşıt ve Yolcu’da, ardından Araştırma ve KEMT’teki madde atıflarında yapıldı. Avcı’daki dayanaklar tarife notu olduğu için kapsam dışı.)
- 20.12.2026: Gönderilen Excel tarife derlemesi için ayrı modül, adı “GTİP Sörfü”. (Yapıldı: `sorf/`, resmî verilerle; Excel yalnız eksik bulmak için kullanıldı. Excel’deki ama sitede olmayan sütunlar `docs/ortak-calisma.md`’de.)
- 21.12.2026: Sörf ve Araştırma pozisyona göre de aranabilmeli; Sörf’te istenen sayfa seçilebilmeli; satırlar sırayla üç renkte olmalı ki nerede kalındığı karışmasın. (Yapıldı.)
- 21.12.2026: Altın GTİP’inde gram hesabı yapılıyor; KEMT’te kıymet birim kıymet × birim sayısı olarak hesaplanmalı, ek notlara düzenlenebilir bir ibare konmalı. (Yapıldı: birim kıymet alanı, hazır ibare.)
- 21.12.2026: KEMT’te kaydedilen altın kalemleri ürün havuzuna (yedeğe) düşmüyor, sepete eklenemiyor ve gümrüklenmiş değer toplanmıyor. (Yapıldı: birim kıymet CIF olarak yazılır; havuz ve sepet gram gibi birimleri ve ondalık miktarı kabul eder.)
- 21.12.2026: Altında KDV matrahı otomatik hesaplansın; külçe altın bedeli KDV matrahından düşülüp kalanın KDV’si alınsın. (Yapıldı: KDV Kanunu m.23/e, KDV GUT III/A-4.2.)
- 21.12.2026: Varakanın imza kısmı, gönderilen formdaki yazı ve imza düzeniyle aynı olsun. (Yapıldı.)
- 21.12.2026: Ana sayfada resmî kaynaklara bağlı bir Gümrük Gündemi olsun. Haber başlığının yanında neyin değiştiği, kim veya hangi eşyanın etkilendiği, yürürlük tarihi ve işlemde yapılacak kontrol görünsün; ileri tarihli düzenlemeler ayrı dursun.
- 22.12.2026: Ana sayfa içeriğinde GTİP araştırması olmasın. Gümrük Gündemi, uygulama güncellemeleri ve uygulamayla neler yapılabileceği yer alsın; Araştırma ayrı çalışma alanında ve ana gezinmede kalsın.
- 21.12.2026: Tarife Araştırma’dan seçili GTİP için iki tarih arasındaki doğrulanmış vergi, belge ve önlem değişikliklerine ve işlem türüne göre muayene kontrol listesine geçilebilsin. Veri eksikliği sıfır, önlem yok veya muafiyet olarak yorumlanmasın.
- 21.12.2026: BTB bölümünde Türkiye kararlarının yanında AB ve ABD sınıflandırma kararlarına da ulaşılabilsin. Yabancı kararlar karşılaştırma içindir; Türkiye BTB kaydı olarak sunulmaz.

- **21.12.2026 · Sörf ve yabancı kararlar:** “AB EBTI ve ABD CROSS için Türkiye BTB'ye benzer bir deneyim istiyorum. Sörf'ü de düzenle; karar açıklamaları ve fotoğrafları uygulamada görünsün.” Yorum: HS6 bazında yabancı emsal, Türkiye BTB'den ayrıdır. AB arşiv filtresi ve kaynak kartı uygulanır; ABD'de doğrulanmış erişim olmadan hazır sonuç gösterilmez.

- **21.12.2026 · ABD CROSS:** Sörf'te filtre ve rozet, BTB bölümünde gerçek karar, eşya açıklaması, gerekçe ve varsa doğrulanmış görsel. İlk adım: beş resmî karar, yerel HS6 dizini ve kaynak bağlantıları. Tam otomatik arşiv ve kamuya açık görseller doğrulanmadı. Vergi/GTİP tayini bu emsal seçkisinden yapılmaz.

- **KEMT birim kıymet (22.12.2026):** “Birim kıymet girdiğimde gümrüklenmiş değer de hesaplansın.” Uygulama: CIF yanında sonucu, onay gereğini veya eksik vergiyi göster. Eksik vergi sıfır sayılmaz.

- **KEMT sepeti (22.12.2026):** “Farklı tarihlerde kaydettiğim ürünleri aynı sepete ekleyebileyim.” Uygulama: Seçili vergi tarihinden farklı kayıt eski vergiler olmadan belgeye aktarılır, kıymet ve vergiler yeniden doğrulanır.

- **KEMT senaryo denetimi (22.12.2026):** “Başka kullanım senaryolarını da inceleyip olası hataları bul.” Uygulama: farklı tarihli arşiv satırında aktarım sonrası miktar ve GTİP değişimi, seçilen tarih ile olay tarihi, yıl değişimi ve tarayıcıdan doğrudan yazdırma.

- **KEMT ziynet ve sepet ön hesabı (22.12.2026):** Külçe düşümü bilgileri eksikse geçerli KDV oranıyla düşümsüz ön hesap, bilgiler tamamlanınca düşümlü matrah. Farklı tarihli arşiv kalemi belgeye aktarılınca yeni tarihin kayıtları yeterliyse gümrüklenmiş değer ön hesabı. Onaysız değer, kesin belge ve arşive yazılmaz.

- **KEMT arşiv altın takısı ve çıktı (22.12.2026):** Farklı tarihli arşiv altın takısı eksik KDV bilgisi nedeniyle kaybolmasın; girdiler taslak kaydedilebilsin, doğrulanmadan vergi ve gümrüklenmiş değer yazdırılmasın. Tüm GTİP’lerde hesap sonucu ve varakada uygulanmayan vergiler 0,00 değil “-” görünsün; iç hesap ve toplamlar değişmesin.

- **KEMT altın yedeği ve çok kalemli yazdırma kontrolü (22.12.2026):** Yedekten dönen eski ziynet aynı tarihli olsa da külçe bilgisi olmadan kesin KDV üretmesin; ön hesap ve taslak mümkün olsun. Yazdırma uyarısı yalnız ilk satırı değil tüm bekleyen arşiv kalemlerini göstersin. CIF girilmiş kalemde tekrardan CIF istemesin, kalan onayı veya eksik vergiyi söylesin.

- **KEMT özel KDV (22.12.2026):** Altın takıda özel KDV seçilince gram, milyem ve külçe fiyatı açılsın. Kapalıyken geçerli oranla normal matrah gösterilsin. Kanunen özel matrah gereken kalemde düşümsüz tutar ön hesap; doğrulanmış KDV tutarını doğrudan girince veya özel matrahı tamamlayınca normal kayıt mümkün.

- **Hazır eşya havuzu (22.12.2026):** Yolcuda karşılaşılabilecek 400 eşya, GTİP ve kıymetiyle havuzda hazır dursun; yanlış olan silinebilsin, liste içinde arama olsun. Uygulama: liste önce proje sahibine gösterildi ve onaylandı. Kıymetler tahmini olarak etiketlenir, vergiler seçilen tarihe göre hesaplanır, eksik vergi sıfır sayılmaz.

- **Oyunlar sekmesi (22.12.2026):** Sitede oyunlar için ayrı bir sekme olsun. Uygulama: tarife ve vergi bilgisini çalıştıran beş kısa oyun; sorular yalnız sitenin doğrulanmış verisinden kurulur, tartışmalı sınıflandırmada gerekçe ve dayanak gösterilir.

- **GTİP görsel tanıtım ve öğretim (22.12.2026):** GTİP’in kapsadığı eşyayı hiç bilmeyen birine bile görselle öğreten ayrı modül; dört anlatım düzeyi, karışan eşyalar, karşılaştırma kartları ve muayene kontrol alanı. Araştırma ve Sörf ekranları kalabalıklaşmayacaksa oraya da bağlanması istendi: ana içerik ayrı sayfada, o ekranlarda yalnız küçük kart var. Görsel tek başına sınıflandırma sonucu vermez; çalışmayan özellik çalışıyor gibi gösterilmez.

- **Alışılmışın dışında beş yardımcı (22.12.2026):** Claude’un önerdiği beş fikrin hepsi istendi: kod belli olmadan vergiyi değiştiren soruyu gösterme, itiraza dayanıklı gerekçe sayfası, geçmiş kararları hatırlama, imzadan önce tuhaflık arama ve zayıf fasıllardan soru. Uygulama: ilk üçü Araştırma’da ayrı bölümler, dördüncüsü KEMT ekranında, beşincisi Oyunlar’da; menüye sayfa eklenmedi.

- **Bağımsızlık eksikleri (22.12.2026):** Depo incelemesinde bulunan sorunları (yıl geçişi, tek kişiye bağlılık, dışarıdan doğrulama) Claude çözsün. Uygulama: yıl başına ayrı oran dosyası, yıldan bağımsız betikler, otomatik testler, hata bildirme formu, güncel README. Proje sahibine kalan kararlar: ikinci bakımcı, lisans, içeriği sınayacak memurlar.

- **Ana sayfa (22.12.2026):** Gündem ve değişiklikler kalksın, sitenin nasıl kullanılacağı anlatılsın, animasyon olsun. 21 ve 22.12.2026 tarihli “ana sayfada gündem ve güncellemeler olsun” isteklerinin yerini alır. Uygulama: `index.html`, `anasayfa.{css,js}`; örnek tutarlar `tests/anasayfa.test.js` ile hesap motoruna bağlıdır.

- **Mevzuat modülü (23.12.2026):** Gümrük ve dış ticaretle ilgili bütün mevzuat, uluslararası anlaşmalardan tasarruflu yazılara kadar sitede olsun. Yalnız düz metin olmasın; belgeler birbiriyle ilişkilendirilsin, neyin neyi desteklediği görünsün. Uygulama: `mevzuat/`, dayanak haritası ve madde düzeyinde bağlar; veri yalnız resmî kaynaktan.

### 23.12.2026: Mevzuatın oyunlaştırılması, rejimler ve yürürlük

- Mevzuat oyunlaştırılsın. (yapıldı: Oyunlar’da üç mevzuat oyunu)
- Kanunun ve Yönetmeliğin her maddesi için soru hazırlansın. (yapıldı: “Madde Madde” oyunu, 814 soru)
- Her rejimden ve genelgelerden de soru üretilsin; hem eğlenceli hem bilgi verici olsun, oynayanın bilgisi artsın. (yapıldı: “Rejim Dedektifi” 142, “Genelge Ne Diyor?” 75 soru)
- Mevzuat gümrük rejimlerine göre sınıflandırılsın. (yapıldı)
- Mevzuat kaynaklarının yürürlükte olup olmadığı yazılsın. (yapıldı; kaynağı olmayanlar “Doğrulanmadı”)
- Mevzuatın güncelliği korunsun. (yapıldı: her akşam kendiliğinden bakılır, değişiklik varsa siteye işlenir)
- Başka oyunlardan esinlenen, farklı oyunlar gelsin; maskotlar üç boyutlu animasyonla soru sorsun. (yapıldı: “Kapı Nöbeti” ve “Bavul Röntgeni”)
- “GTİP Arena” kurulsun: dört seçenekli on soru, puana göre NİSA, STAJYER, UZMAN MUAYENE, BAŞMUAYENE ve RIDOPASHA unvanları, her unvana üç boyutlu sahne. Sorular güncel cetvel ve mevzuatla doğrulansın, yanlışlar sonunda dayanağıyla açıklansın, sonuç paylaşılabilsin. En unutulmaz an 10’da 10 olsun. (yapıldı; proje sahibi 23.12.2026’da yayımlanmasını onayladı)
- GTİP Arena’da en alt unvan “Yeni Başlayan”, en üst unvan “Üstad” olsun. (yapıldı, 23.12.2026)

### 24.12.2026: SAWMUA Akademi, Görevde Yükselme

- Görevde yükselme sınavına sıfırdan hazırlayan bir eğitim bölümü kurulsun: dört düzeyde anlatım, görseller, hafıza teknikleri, beş şıklı ve her şıkkı açıklanan sorular, çıkmış sorular, deneme, yanlış defteri, kartlar, çalışma planı, analiz ve sözlü sınav hazırlığı. (ilk sürüm yapıldı: `akademi/`)
- Gerçek çıkmış sorularla hazırlanan sorular hiçbir zaman karıştırılmasın; gerçek soru uydurulmasın; giriş isteyen sitelerin koruması aşılmasın. (kural)
- Doğrulanamayan bilgiyle ve iki doğru cevabı olabilecek soruyla soru yazılmasın. (kural; `scripts/akademi-denetle.mjs`)
- 24.12.2026: Müfredatta “Ders hazır değil” yazan konuların dersleri de hazırlansın. (sürüyor; önce ortak konular, sonra gümrük kadrolarında en çok geçen göreve özel konular. İlk parti: Anayasa, 2577, 4982, 3071, 4483)
- İlk sürüm bitince yayımlansın. (proje sahibi 24.12.2026’da onayladı)
- Her konuda en az 1000 soru hedeflensin, ama sayıyı tutturmak için gereksiz soru eklenmesin. (sürüyor: ilk sürümde 96, 24.12.2026’daki ilk ek partiyle 202 soru; 1000 hedefi ders başına alındı)
- Açık: sınavın diğer ortak ve özel konuları; 2018 ve 2020 sınavlarının resmî soru ve cevapları (resmî adresleri 24.12.2026’da açılmıyordu).

## Ana sayfa düzeni (24.12.2026)

- Bölüm kartları üstte, hızlı vergi hesabı altta olsun; ilk sırada Mevzuat ve Akademi dursun.
- GTİP sörfü, yolcu, taşıt ve tarife karşılaştırma tek üst başlıkta toplansın, ana sayfa kalabalık görünmesin. Başlık için “Mua” veya “Muayene” önerildi; “Muayene” kullanıldı. KEMT varakası da bu başlığın altında.
- Ana sayfanın başlığı “Gümrük Asistanı” olsun.
- GTİP tanıtım bölümü gizlensin; sayfa silinmedi, yalnız bağlantıları kalktı.
- Oyunlar en altta kalmasın, Akademi’nin hemen altında dursun. (yapıldı; sol menüde ve Araştırma menüsünde de)

### 24.12.2026: Bavul Röntgeni’nin gerçekçi hale getirilmesi

- Oyun gerçek bir X-ray ekranı gibi görünsün; bavullar karmaşık, eşyalar üst üste ve farklı açılarda olsun. Kolay, orta ve zor seviye bulunsun; zor seviyede eşya adı cevaptan önce hiçbir yerde görünmesin. (yapıldı)
- Çalışan bir kontrol paneli, eğitici kartlar, puanlama ve sonuç raporu olsun. (yapıldı)
- Gerçek görüntü yalnız kullanım hakkı varsa kullanılsın, sentetik görüntü gerçek tarama diye sunulmasın. (uyuldu: bütün görüntüler sentetik)
- Bu değişiklik proje sahibi onaylamadan yayımlanmaz.
- Oyunun amacı, muafiyet kapsamında olmayan eşyayı bulmak olarak kalsın; bavulda yalnız muafiyet dışı eşya değil, ikisi karışık bulunsun. Yeni oyun biçimi beğenildi. (yapıldı)
- **Hızlı kargo (24.12.2026):** Muayene başlığında, Taşıt ve Yolcu gibi, hızlı kargoyu hem ithalat hem ihracat yönüyle baştan sona öğreten bir bölüm olsun. (yapıldı: `kargo/`)
- **Hata bildirme (24.12.2026):** Bütün sayfaların altında, hata görenlerin r.kardas@ticaret.gov.tr adresine yazabileceği güzel bir dille anlatılsın. (yapıldı)
- **Menşe (24.12.2026):** Taşıt ve Yolcu gibi öğretici bir bölüm olsun; menşe belgeleri, çapraz kümülasyon ve serbest ticaret anlaşmaları ithalat ve ihracat için anlatılsın. (yapıldı: `mense/`)
- **Gümrük kıymeti (24.12.2026):** Taşıt ve Yolcu gibi, kıymeti de baştan sona öğreten bir bölüm olsun. (yapıldı: `kiymet/`)
- **Oyun soruları (25.12.2026):** “Hangi madde, neden?” oyununda ne sorulduğu anlaşılmıyor; bu sorular düzeltilsin, öteki oyunların soruları da gözden geçirilsin. (yapıldı)
- **KEMT çıktısı (25.12.2026):** “Ek notlar” kutusunun altında KDV ile ilgili not olmasın. (yapıldı)

### 25.12.2026 · Muayene Rehberi 2.0
- Muayene’nin altında iki ayrı giriş: İhracat ve Özel Gümrük Rejimleri, Transit Muayenesi ve NCTS.
- Öğrenme, işlem rehberi, olay analizi, SSS, örnek olay ve testler ayrıdır. Gerçek kontrol durumu kullanıcı tarafından işaretlenir, PDF çalışma notu resmî evrak değildir.
- Yalnız doğrulanmış resmî dayanaklar gösterilir. Gerçek MRN, kurum içi ekran, ibra, ceza ve muafiyet sonucu taklit edilmez. Tarihsel mevzuat ve hukuki görüş sınırı açık yazılır.
- Ayrı Git dalı ve taslak PR. Açık onay olmadan main veya canlı yayın değişmez.
- **İhracat ve Transit düzeni (25.12.2026):** “Bu iki modül, Yolcu ve Taşıt gibi derli toplu olsun. Muayene adımları, aranacak belgeler, görev ayrımı ve sonraki işlem tek tek anlatılsın. Hukuki dayanak da ilgili işlemin ve örnek olayın yanında gösterilsin.”
- “Dayanak sadece madde numarası olmasın. İlgili adımın altında hükmün ne dediği ve muayenede nasıl uygulanacağı da yazılsın.”
- **Transit Muayenesi ve NCTS (25.12.2026):** Hiç transit yapmamış bir memura işi baştan sona öğretsin. Ulusal transit, ortak transit ve TIR ayrı anlatılsın; “Transit Beyannamesinde Ne Yapmalıyım?” sorusuna aşama aşama yanıt versin. Her usulsüzlük kaçakçılık sayılmasın, doğrulanamayan bilgi doğrulanmış gibi yazılmasın. (hazır, PR’da; açık onay bekliyor)
