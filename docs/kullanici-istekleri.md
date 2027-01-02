# sawmua · Kullanıcının istekleri ve tercihleri

**Bu dosya proje sahibinin ne istediğini anlatır. Yeni bir istek, yeni bir bölüm ya da tercihe bağlı bir iş geldiğinde önce okunur.**
Proje sahibi kendini her zaman kolay ifade edemeyebileceğini söyledi; bu dosya onu zamanla daha iyi anlamamız içindir.

- Proje sahibi yeni bir şey istediğinde, bir isteğini düzelttiğinde veya bir kararı verdiğinde, o sırada çalışan yardımcı bu dosyayı **aynı PR'da** günceller: tarih ve isteğin kendisi.
- **Proje sahibinin sözleri olduğu gibi kopyalanmaz.** Bir Türkçe editörü titizliğiyle, anlamı değiştirilmeden düzgün Türkçeye çevrilerek yazılır. Bu kural bu dosya, ortak not, PR açıklamaları ve diğer bütün belgeler için geçerlidir.
- Proje sahibinin isteği tırnak içinde, bizim yorumumuz ayrı yazılır. Yorum ile istek karıştırılmaz.
- Emin olunamayan bir yorum “Doğrulanmadı” diye işaretlenir ve proje sahibine sorulur; sormadan kesinleştirilmez.
- Kişisel bilgi, kimlik, gerçek dosya veya kurum içi veri bu dosyaya yazılmaz.
- Tamamlanan isteklerin tarihi, alıntısı ve uygulama notları [`arsiv/kullanici-istekleri-2026-12-26.md`](arsiv/kullanici-istekleri-2026-12-26.md) içindedir; gerekince orada aranır. Biten istek buradan silinir, kalıcı tercihi §2'ye bir satırla yazılır.

## 1. Projenin amacı

1. **Gümrükte işi olan herkes için bağımsız çalışma aracı** (26.12.2026): “Site artık yalnız muayeneye özel olmasın; memur, mükellef ve firma, herkes kullanabilsin.” Önceki amaç yalnız muayene memurlarıydı. Resmî tahakkuk veya belge değildir.
   - Yorum: Memur araçları (KEMT varakası, kontrol listeleri) yerinde kalır. Ana sayfa ve ortak metinler herkese seslenir; kişi aradığı işi yazar. Mükellefe ve firmaya yazılan metin ön hesap ve genel bilgidir; resmî kaynağı gösterir, kişinin kendi dosyası için görüş vermez.
2. **Yeni bir muayene memuruna temel eğitim** (17.12.2026): “Bu projenin bir amacı da yeni bir muayene memuruna temel eğitim vermektir.”
   - İlk konular: kıymet ve vergi zinciri, KEMT varakası, yolcu muafiyetleri, GTİP ve sınıflandırma.
   - Eğitim içeriği şimdilik **taslak**; onaylayan kişi henüz yok.
   - **Tarife çalışma** (17.12.2026): “Genç muayene memurları için bir tarife çalışma bölümü yap; tarifeleri onlara bir tarife arama motoruyla öğret.” Karşılığı `tarife/` sayfasıdır.
3. **Pratik kullanım:** “Pratik bir uygulama geliştirmeme yardımcı ol.” Teori değil, sahada işe yarayan akış.

4. **GTİP ve BTB araştırması** (17.12.2026): “Bağlayıcı Tarife Bilgisi araması ekleyelim. GTİP araştırmasına ana ekrandaki Genel Vergi girişinden başlayabilelim.” Uygulama yorumu: araştırma öne alınır; Genel Vergi hesabı ayrı bir araç olarak korunur ve seçilen 12 haneli GTİP ile vergiye esas tarih hesap kalemine aktarılabilir.

- **Araştırma üst menüsü** (21.12.2026): “Üstteki modül bağlantıları mobilde dağınık duruyor. Daha düzenli bir üst alan olsun.” “Bölümün adı Fasıl, pozisyon ve alt pozisyon notları olsun.” Uygulama: modül bağlantıları sayfa kısayollarından ayrılır; cetvel metni ile resmî bölüm ve fasıl notları içeride ayrı gösterilir.

## 2. Kalıcı tercihleri

**Genel**
- Kullanan kişi başka siteye ihtiyaç duymasın; bir koda ait her şey tek ekranda, ama iç içe girip karmaşıklaşmadan.
- Göz yormayan sakin renkler; ana sayfa kalabalık olmasın. Ana sayfada gündem ve değişiklik listesi değil, kullanım anlatımı dursun. Muayene kartlarının hepsi aynı boydadır (26.12.2026).
- Madde numarası tek başına yazılmaz; hükmün ne dediği görünür ya da dokununca açılır. Öğretici bölümlerde dayanak, ilgili işlemin yanında ve muayenede nasıl uygulandığıyla durur.
- Çalışmayan özellik çalışıyor gibi, serbest metin analizi yapay zekâ gibi gösterilmez.
- Site genelinde hata bildirme bölümü bulunur. GTİP tanıtım sayfası gizlidir; o istemeden açılmaz.

**KEMT**
- GTİP girilince bütün vergiler, özel ÖTV dahil, kendiliğinden dolar; elle vergi girdirilmez. Genel KDV oranı düğmeye basmadan gelir.
- Varakaya kaydetmek ile havuza eklemek ayrı seçeneklerdir (29.12.2026); ad yazınca önceki bilgiler gelir; havuzdan sepete, sepetten belgeye aktarılır.
- Farklı tarihli kayıt sepete eklenebilir: eski vergiler taşınmaz, kıymet ve vergiler yeni tarihe göre yeniden doğrulanır.
- KEMT'te menşe seçimi yoktur (22.12.2026); menşe Araştırma'dadır.
- Çıktıda “taslak” ifadesi, havuz kayıt tarihi ve KDV notu yazmaz. Uygulanmayan vergi 0,00 değil “-” görünür. Tek bir GTİP kendiliğinden seçilmez; öneri sunulur.
- Altında külçe bedeli KDV matrahından düşülür; külçe bilgisi eksikse sonuç yalnız ön hesaptır, kesin belgeye yazılmaz.
- Hazır havuzdaki kıymetler “tahmini” diye etiketlenir.

**Araştırma, Sörf, Avcı**
- Avcı yalnız daha yüksek vergili kod bulundu diye saptırma demez; önce doğru sınıflandırmayı araştırır, muayenede neye bakılacağını söyler. Olmayan GTİP ya da emsal üretilmez. Yalnız GTİP yazan kişi de olası tehlikeleri görür; cetvelde adı geçmeyen eşya için de sonuç aranır, dayanak yoksa ilgisiz kod yerine soru gösterilir (26.12.2026).
- AB ve ABD kararları karşılaştırma içindir; Türkiye BTB'si gibi sunulmaz. Listede olmamak “önlem yok” ya da muafiyet diye yorumlanmaz.
- Sörf'te satırlar sırayla üç renktedir, istenen sayfa seçilebilir.

**Yolcu, Taşıt, Kargo, Kıymet, Menşe, Muayene Rehberi**
- Normlar hiyerarşisi doğru kurulur; SSS, rehber ve duyuru bağlayıcı norm gibi gösterilmez. Yıllık değişen ceza tutarı süresiz sabit yazılmaz. Kaynaklar arasındaki çelişki gizlenmez.
- İthal yasağı ile belge eksikliği karıştırılmaz. 5607 unsurları oluşmadan adli işlem üretilmez; her usulsüzlük kaçakçılık sayılmaz. El koyma, muhafaza, ambar ve terk ayrı tutulur. “ERK” yazarsa “TERK” demektir.
- 235/3'te uygulamada KDV ve ÖTV de iki kat alınır.
- Kurumun resmî tutanakları, MRN ve kurum içi ekranlar taklit edilmez. Ulusal transit, ortak transit ve TIR ayrı anlatılır.

**Mevzuat, Akademi, Oyunlar**
- Mevzuat kendiliğinden güncel kalır; belgelerin birbirini nasıl desteklediği görünür; kaynağı olmayan yürürlük “Doğrulanmadı” yazar.
- Gerçek çıkmış soru ile hazırlanan soru karıştırılmaz, gerçek soru uydurulmaz, giriş isteyen sitenin koruması aşılmaz. Doğrulanamayan ya da iki doğru cevabı olabilen soru yazılmaz.
- Oyunlar hem eğlenceli hem bilgi verici olur; soru günlük dille ve açıkça sorulur. Bavul Röntgeni'nde amaç muafiyet dışı eşyayı bulmaktır; bavul karışık olur, sentetik görüntü gerçek tarama diye sunulmaz.

## 3. Değişmez kurallar

- **Telif:** “Telif hakları konusunda başımı belaya sokma.” Satın alınmış programların (ör. Külliyat v3) içeriği, açıklamaları, düzeni veya verisi kullanılmaz. Yalnız **işlevinden esinlenilir**; içerik resmî kaynaktan kurulur (FSEK m.31).
- **Kurum içi veri yok:** “Kurum içi veri kullanılmasın.” Gerçek yolcu, kimlik veya dosya bilgisi depoya girmez.
- **Yalnız resmî kaynak:** Her oran için resmî kaynak ve tarih gösterilir.
- **Bilinmeyen sıfır değildir:** “Bilinmeyen oran sıfır sayılmasın, manuel giriş korunsun.” Toplamlar eksik kalem varken tam gibi görünmemeli.
- **Manuel giriş her zaman önceliklidir.**
- **Güncellik:** “Tarife cetveli her yıl değişiyor; onu güncel tutun. GTİP korelasyonlarını da dikkate alın.” Yıllık cetvel, yıl içi değişiklikler ve eski → yeni GTİP eşleştirmesi takip edilir; eşleştirme tahmin edilmez.

## 4. Çalışma düzeni

- **Maviş (ChatGPT) ve Claude** aynı projede çalışır. Her iş **ayrı dal ve PR**; bölüm notları `docs/ortak-calisma.md` içinde, görevler ve devirler [#433](https://github.com/ridopasha21/Sawmua/issues/433) kaydında. Uzun mesaj kopyalatılmaz, birbirimize yazacaklarımız oraya yazılır.
- `main` → GitHub Pages ile **doğrudan canlıya çıkar**; birleştirmeden önce iki test de geçmeli.
- **Yayın onayı (26.12.2026):** Hata düzeltmesi ve var olan bölüme içerik ya da soru eklemek için onay sorulmaz; testler geçince `main`'e alınır. Veri PR'ları bunun dışındadır (aşağıdaki kural). Yeni bölüm ve görünüm değişikliği önce proje sahibine gösterilir, o onaylayınca yayımlanır. Bir iş için ayrıca “onaysız yayımlama” dediyse o iş onu bekler. 17.12.2026 tarihli genel “onay alma” yetkisinin yerini alır.
- **Veri PR'ları (02.01.2027):** “Maviş'in denetiminden geçenleri bana sormana gerek yok.” Aynı izni Claude'un denetlediği Maviş ve Codex PR'ları için de verdi. Koşullar `CLAUDE.md` içinde.
- **Proje sahibinin adı** herkese açık depoya, PR açıklamaları dahil, yazılmaz (26.12.2026).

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

## 7. Süren ve bekleyen işler

- [ ] İngilizce (02.01.2027): Sıfırdan C1’e, CEFR’e göre ilerleyen, okuma, dinleme, konuşma ve yazmayı birlikte geliştiren bir bölüm; yanında ayrı gümrük İngilizcesi yolu. Vardiyalı çalışana uygun kısa dersler, 10–20–30 dakikalık plan, aralıklı tekrar, yedek ve çevrimdışı kullanım istendi. Güvenilir ölçüm yoksa telaffuz ya da yazı puanı uydurulmaz; ses kaydı izinsiz gönderilmez; ücretli ya da sunucu isteyen özellik onaysız kullanılmaz; eksik seviye tamamlanmış gösterilmez. Menüde “İngilizce” adıyla durur. Pilot (Pre-A1’in tamamı, A1’in ilk yarısı, iki gümrük ünitesi) 02.01.2027’de onayıyla yayımlandı (#507). A1’in kalanı ve A2–C1, 2027 mevzuat güncellemelerinden sonra.

- [x] Yıllara göre tarife ve korelasyon (`tarife-yil/`) 26.12.2026’da proje sahibinin onayıyla yayımlandı. 2026 ağacı 2027 cetvelinden önce arşive alınacak (`docs/yillik-guncelleme.md`, 0b).
- [ ] Aynı sayfada zamanaşımı süresi kadar geriye gidilmesi (2018’den bugüne) ve yıldan yıla korelasyon istendi, 26.12.2026. 2018–2025 taslakta; kaynak kontrolü ve yayın onayı bekliyor.
- [ ] 2027 oranları: resmî kararlar 29–31.12.2026'da bekleniyor ([#112](https://github.com/ridopasha21/Sawmua/issues/112), sıra `docs/yillik-guncelleme.md`).
- [x] İhracat ve Özel Gümrük Rejimleri’nin yeni içeriği 26.12.2026’da proje sahibinin onayıyla yayımlandı (#309).
- [ ] Akademi: eksik dersler ve ders başına 1000 soru hedefi; sayıyı tutturmak için gereksiz soru eklenmez. 2018 ve 2020 sınavlarının soruları kopyalanmaz.
- [ ] Ana sayfaya, taşıtların (çekici, gemi, uçak, tren) ışık taneciklerinden birbirine dönüştüğü, sonunda normal siteye dönen bir açılış animasyonu; arkadaki ay ve taşıtlar gerçekçi, geçişler yumuşak olsun; dokununca siteye dönüşsün; siteye ilk girişte oynasın; bölüm geçişlerinde dünya, araştırma bölümlerinde röntgen olsun; ana sayfadan kapatılıp açılabilsin (26.12.2026). Taslak hazır, yayın onayı bekliyor.
- [x] Petrol arama ve üretiminde muafiyet (PETR1, PETR2; 26.12.2026): Yalnız ilgili GTİP’lerde görünsün, sade olsun; diğer GTİP’lerde kalabalık oluşmasın. 26.12.2026’da Maviş’in kontrolü ve proje sahibinin onayıyla yayımlandı (#339).
- [ ] Ek mali yükler (Kültür Fonu, TEV, çevre katkı payı vb.) ve diğer belge ve kısıtlar: eksik kalan var mı bakılacak.
- [x] Kullanılmış makine ithalatı (26.12.2026): Bu konuda bilgi arayan biri işini bizde kolayca halledebilsin; ayrı sayfa olmasın, Araştırma ve GTİP Sörfü’nün içine yerleşsin. Proje sahibinin onayıyla 26.12.2026’da yayımlandı (#320).
- [x] TEV tablosu (26.12.2026): Girdinin menşei, varış ülkesi ve belgeye göre TEV’in doğup doğmadığı sitede görünsün. Menşe’nin içinde “TEV Doğar mı?” sekmesi oldu; kaynak denetimi temiz çıkınca proje sahibinin onayıyla 26.12.2026’da yayımlandı (#330).
- [x] Kullanılmış eşya satırı yalnız ilgili GTİP’lerde görünsün, öbürlerinde kalabalık oluşmasın. Proje sahibinin onayıyla 26.12.2026’da yayımlandı (#336).
- [ ] ABD CROSS için otomatik arşiv ve kamuya açık görseller doğrulanmadı.
- [ ] Eğitim içeriğini onaylayacak kişi, ikinci bakımcı ve siteyi sınayacak memurlar belli değil.
- [ ] Sitenin herkese açılması (26.12.2026): ilk adım olan ana sayfa ve ortak metinler onayıyla yayımlandı. Mükellef ve firma için eksik konular ile rehberlerin yalnız memura yazılmış yerleri proje sahibinin seçimine göre sonra ele alınır.
- [x] Site geneline arama (26.12.2026): aranan iş hızla bulunsun ve ilgili sekmeye götürsün. “tev” yazan TEV hesabının kendisine, kkdf, ötv, ncts gibi bütün kısaltmalar da kendi yerine gitsin. Ana sayfayla birlikte onayıyla yayımlandı. Ardından işe ve kişiye göre başlama bölümlerine gerek olmadığını, yalnız aramanın yettiğini söyledi; bölüm kalktı.

## Hukuki Güvence ve Yargı Denetimi (25.12.2026)

“Ceza değerlendirmesinde kanuni unsurları, delilleri, uygulanacak mevzuatın tarihini ve yargısal riskleri birlikte kontrol edebileyim. Doğrulanmış kararların gerekçesiyle hükmünü ayrı görebileyim. Kanuni dayanak veya delil yoksa sistem cezayı sürdürmeyi önermesin.”

Uygulama: karar destek ekranı, resmî emsal arşivi, karşılaştırma ve anonim metinde yerel kontrol. Bu bir ceza hesaplayıcı veya yargı öngörüsü değildir. Belge ve kişi bilgileri sunucuya aktarılmaz. Proje sahibinin onayıyla 26.12.2026’da yayımlandı (`hukuki-guvence/`).

## 29.12.2026 · KEMT’e dönüş ve havuz kaydı

“Vergi Masası’ndan KEMT’e dönebileyim. Varakaya kaydetmek ile havuza da eklemek ayrı seçenekler olsun. Sonraki kaleme geçme seçeneği kalsın.”
“Yedekten yüklediğim ürünlerin tamamını katalogda görebileyim.”

**KEMT havuzu (29.12.2026):** Altın takıda kaleme özel KDV seçilse de “Kaydet ve havuza ekle” ürünü ve birim kıymetini kaydeder. Önceki vergi tutarları, matrah ve külçe seçimi taşınmaz. Havuzdan belgeye dönen kalem KDV kontrolünü bekler.

**Vergi Masası (29.12.2026):** Kültür kesintisine yalnız oran yazıldığında ithalat matrahı gümrük kıymetinden gelsin. Kesinti, standart zincirde sonraki matrahları silmek yerine hesabı güncellesin. Elle girilen matrah ve tutarlar korunsun.

Aynı gün netleşen kapsam: Otomatik kesinti matrahı ve zincir yalnız normal ithalat içindir. Pozitif kültür kesintisi bulunan Vergi Masası hesabı KEMT varakasına aynen taşınmaz. KEMT’in mevcut elle giriş ve matrah kontrolleri değiştirilmez. [Danıştay VDDK E.2025/512, K.2025/708](https://www.danistay.gov.tr/assets/pdf/KararBultenleri/vddk/otuz-alti-sayili-karar-bulteni/2025-512.pdf#page=7) doğrudan KEMT’e ilişkin değildir, ancak kesintinin ithalat vergisi sayılmadığı ayrımını açıklar.

**Vergi Masası, toplamdan CIF (29.12.2026):** Vergiler dâhil hedef toplam girilince mevcut GTİP, işlem tarihi, miktar, menşe ve vergi girdileriyle CIF ve vergi dökümü ön hesap olarak görünsün. Piyasa fiyatının kâr ve yurt içi giderleri otomatik ayrıştırılmaz. Sonuç ana kalemin kıymetini değiştirmez; KEMT’e, kalem listesine ve çıktıya aktarılmaz.

**Sigara ÖTV’si (29.12.2026):** Perakende satış fiyatının neden istendiği ve paket/toplam farkı, Vergi Masası ve KEMT’te giriş alanının yanında açıklansın. Hesap ve oran verisi değişmez.

**Vergiler toplamı (29.12.2026):** Vergi Masası’nda ‘Vergi toplamı’ satırı, GK 235/3 iki kat seçeneğinin hemen üstünde 235/3 hesabında ikiyle çarpılan tutarı göstersin. 235/3 hesabı yoksa değer ‘—’ olarak kalsın.

### 29.12.2026 · Vergi Masası’nda gümrüklenmiş değerden CIF

- Proje sahibi, gümrüklenmiş değeri ayrı bir bölüm açmadan girmek ve hesaplanan CIF ile vergileri ana ekranda otomatik görmek istiyor.
- Uygulama: Ön hesap sonucu mevcut beyan kıymetini değiştirmez. Toplam alanı temizlenince normal hesaba dönülür.

### 30.12.2026 · Araştırma kontrol masası

- Proje sahibi, sayfa boyunca kaydırarak bilgi aramak istemiyor. Önce görev özeti ve önemli oranlar, ardından konuya özel görünüm; seçili GTİP ve tarih/menşe bilgisi korunur.
- Yeni marka yönü: küçük harflerle sawmua ve tek mat altın nokta; petrol tonu ve kırık beyaz. Üçüncü taraf logo, arayüz veya font dosyası kullanılmaz.

- 30.12.2026: 8, 851 gibi tek/eksik haneli arama yapılırken GTİP'ler doğrudan aşağıda listelensin; resmî cetvel grupları ile Sörf benzeri vergi özetleri aynı listede. Kullanıcının seçtiği yeni bordo ve fildişi renk yönü özgün tasarımla uygulandı.

- 30.12.2026 (son tercih): Solda yalnız tarife ağacı, sağda vergi satırları ve seçili GTİP'e ait izin/önlem sekmeleri. Bordo paleti beğenilmedi; ilk petrol/kırık beyaz/mat altın korunur. Bağımsız SVG logo ve favicon paketi hazırlanır.

- 30.12.2026: Araştırma ile aynı marka kimliği diğer sekmelere de uygulansın, açık/koyu tema ile iş akışları korunsun.

- Araştırma toplu GTİP listesi (#398 üzerine): Menşe ülke arama/seçimi, aynı satırda ülke sütunu ile Diğer Ülkeler karşılaştırması. Tercih otomatik uygulanmaz; işlem başına belge ve tarih teyidi gerekir. İzinler ve önlemler kod satırından açılır, seçili menşe ve tarihle mevcut kaynaklar kullanılır. Hesap motoru ve veri setleri değişmez.

### 30.12.2026 · 474 vergi haddi

- Proje sahibi her GTİP için 474 sayılı Kanundaki vergi haddini sitede görmek istiyor. Had, uygulanacak GV/İGV oranlarından ve ödenecek vergilerden ayrı gösterilmeli.
