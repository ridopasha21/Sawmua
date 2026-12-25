# Muayene Rehberi 2.0

## Kapsam

- **İhracat ve Özel Gümrük Rejimleri:** kesin ihracat, DİR ve taahhüt/teminat akışı, HİR, geçici ihracat, geri gelen eşya, zati eşya ve bedelsiz ihracat, diğer doğrulanan özel işlemler.
- **Transit Muayenesi ve NCTS:** ulusal/ortak transit ve TIR ayrımı, NCTS, hareket, yol, varış ve ibra, teminat, düzensizlik, izinli gönderici/alıcı ve diğer basitleştirmeler.
- İkisi de aynı menü düzenini ve aynı yerel arayüzü kullanır. Öğrenme, örnek olay ve test alanı gerçek işlem rehberinden ayrıdır. Rehber, başlığa ve girilen olgulara göre kontrol noktaları üretir. Kontrol listesi, yetkilinin yaptığı tespitle doldurulur; uygulama bir satırı kendiliğinden onaylamaz.
- PDF, tarayıcının yazdırma özelliğiyle kaydedilen çalışma listesidir. Resmî muayene tutanağı, gümrük beyannamesi, karar veya imzaya hazır belge değildir.

## Hukuki model

| Alan | Ne gösterir? | Ne göstermez? |
|---|---|---|
| `sources` | Belge, madde veya bölüm, kamuya açık resmî bağlantı, kontrol günü ve kapsam | Kontrol gününün tek başına yürürlük başlangıcı veya bitişi olduğu |
| `lessons` | Her işlem için düzeye göre anlatım, elle doğrulanacak adımlar, belgelerin niteliği, rol, risk ve sonraki aşama | Her belgeye erişim yetkisi ya da her idarenin iç ekranının aynı olduğu |
| `cases` | Olguları sınırlı, kurgusal, çözümlü beş seçenekli eğitim vakası | Kurum kaydı, doğrulanmış MRN veya somut bir idari karar |
| `evalRehber` | Tarih ve tür kontrolü, eksik veri ve risk işareti, öncelikli inceleme | Ceza tahakkuku, izin, ihraç/teslim garantisi, otomatik ibra, gümrük vergisi oranı |

Kaynaklar, kanun/uluslararası sözleşme, uygulama düzenlemesi ve teknik dokümanın hukuki rolü gözetilerek okunur. 4 haneli BİLGE rejim kodu, yalnız Bakanlık listesinde görülen örneklerde ilgili konuyu işaretler. Önceki rejim, koşul, izin ve ek kodlar kontrol edilmeden muafiyet sonucuna geçilmez. “D.G.” için doğrulanmış açık anlam olmadığından kısaltma otomatik yorumlanmaz.

Kaynakların incelendiği tarih ile işlem tarihi farklıysa sistem güncel/tarihsel sürüm seçimi yapmaz. Kayıtlar konu kapsamı sağlar. Tarihsel yürürlük, değişiklik ve geçiş hükümleri resmî metinden kontrol edilmelidir. Aksi açıkça belgelenmedikçe bir işlem belirli tarihten itibaren yasak, cezalı veya muaf olarak kodlanmaz.

## Entegrasyon ve sınırlar

- Mevzuat, GTİP, tanıtım, vergi, gümrüklenmiş değer ve TEV araçlarına bağlantılar işlem girdisi taşımadan açılır. Genel hesap, HİR özel vergilendirmesinin otomatik uygulaması değildir.
- Hukuki Güvence ve Yargı Denetimi (#301) henüz yayımlanmamışsa canlıda kırık profil bağlantısı verilmez; mevcut Mevzuat bölümüne yönlendirilir. İhlal kontrolleri yaptırımın kanuni unsur ve delil incelemesinin yerine geçmez. Bu sürüm her ceza senaryosu için bağımsız tam metin içtihat arşivi üretmez.
- Öğretici adım şemaları gerçek BİLGE/NCTS ekranı değildir. Gerçek MRN, GRN, teminat ve işlem kaydı sorgulanmaz veya paylaşılmaz. Ekranlar, teknik faz ve uygulama tarihi ayrı ele alınır.
- Kurum içi formlar ve gerçek dosyalar kullanılmaz. Serbest girdi URL’ye, yazdırma çıktısına veya harici sistemlere geçirilmez. Kullanıcıdan kimlik, gerçek işlem numarası ya da gizli belge istenmez.

### NCTS kılavuzu ve kap farkı

Faz-5 yükümlü kılavuzu Kasım 2024 v1.0, bölüm 5–6 varış ve boşaltma işlemlerini açıklar. Kamuya açık memur kılavuzu 2013 BİLGEv2 ekranlarını gösterir ve yalnız tarihsel referans olarak işaretlendi. Kap eksiği/fazlası dersi GY m.239–241 ile GK m.235/5’in kapsamını koşula bağlar. IE044, idarenin muayene sonucu veya ibra değildir.

### İhracat bölümünün içeriği (25.12.2026)

17 ders, 45 olay, 30 soru-cevap, 41 test sorusu. İsteğe bağlı veri alanları: ders için `basliklar`, `sema`, `cizelge`, `detay`; bölüm için `agac`, `karsilastirma`, `sureler`, `ornekBelgeler`, `guvence`, `terimler`, `degisiklik`. `sema` satırının üçüncü değeri 1 ise kutu bir öncekinin seçeneğidir, araya ok konmaz.
