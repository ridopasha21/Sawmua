# SAWMUA açılış filmi

## Tek planda liman yolculuğu

Kamera çekiciyi üç çeyrek açıdan izler. Karayolu köprüsünün dışından alçalınca gemi görünür. Kamera suya yaklaştıkça öndeki yük treni gemiyi geçer. Ardından lokomotifin tavan çizgisinden bir kargo uçağı yükselir. Uçak kadrajı sağdan terk ederken yörünge ufku ve mevcut SAWMUA yazı logosu belirir. Açılışta slogan yoktur. Memur, mükellef, müşavir, firma ve yolculara seslenen açıklama ana sayfada kalır.

Karayolu köprüsü ile demiryolu viyadüğü birbirine paralel iki yapıdır. Eksenleri 23 metre aralıklıdır. Yol denizden 26 metre, raylar 7,55 metre yüksektedir. Geminin rotası viyadüğün 73 metre açığındadır. Bunlar sanal sahnenin ölçüleridir.

| Film saati | Görüntü |
| --- | --- |
| 0,00–1,90 sn | Çekici köprüden geçer. Kamera kirişin altından limana bakar. |
| 1,90–4,88 sn | Netlik gemiden lokomotife geçer. Geminin baş feneri ve lokomotifin üst farı aynı görüş çizgisinde buluşur. |
| 4,88–6,15 sn | Kamera trenle birlikte ilerler. Viyadük ve tren gemiyi örter. |
| 6,15–7,95 sn | Uçak lokomotifin arkasından yükselir. Kamera bakışını yukarı çevirir. |
| 7,95–9,50 sn | Yazı logosu görüntüye girer. Video bittiğinde sayfa etkileşime açılır. |
| 9,50–10,05 sn | Açılış katmanı 550 ms içinde sayfaya karışır. |

İki kadrajın her birinde saniyede 30 kare, toplam 285 kare vardır. Kamera konumu ve yönü doğal kübik eğriyle hesaplanır. Geçişlerde aynı perspektif ve derinlik tamponunu paylaşan en fazla iki taşıt çizilir. Tekerlerin açısı gidilen yolun yarıçapa bölünmesiyle hesaplanır. Alan derinliğini nesnelerin uzaklığı, hareket bulanıklığını ise kamera ve taşıtların pozlama aralığındaki göreli hareketi belirler.

## Oynatıcı ve sınırlar

- İlk kararı `index.html` verir. Site içinden dönüş, geri düğmesi, sayfa içi hedef ve çevrimdışı bağlantıda film başlamaz. Açılış modülü bir saniyede gelmezse ya da beklerken sayfayla etkileşime geçilirse kapak kalkar.
- `anasayfa.js` ve `modules/animasyon.js` mevcut anahtarı ve `sawmua-animasyon` tercihini kullanır. Anahtarın kapalı olması veya cihazda hareketin azaltılmış olması filmi yükletmez. Açık bir kullanıcı tercihi cihaz varsayılanından önceliklidir.
- `anasayfa-yolculuk.js` genişlik/yükseklik oranı 1,22'nin altındayken dikey, diğer durumlarda yatay filmi seçer. Her gösterimde bir dosya istenir (normal VP9 veya hafif H.264). WebGL, Web Worker ve sayfa metnini resme çevirme işlemi gerekmez.
- Veri tasarrufu açıkken kısa logo gösterilir. Yavaş bağlantı, en çok 2 GB bellek, en çok iki mantıksal işlemci, VP9 desteğinin olmaması veya bellek bilgisini vermeyen dokunmatik tarayıcıda destekleniyorsa daha hafif H.264 sürümü seçilir. Her iki biçim de desteklenmiyorsa kısa logo gösterilir.
- Otomatik oynatma engellenirse, medya açılamazsa veya medya zamanı 5 saniye boyunca ilerlemezse kısa logo devreye girer. Kısa tamponlamalar ve düşen kareler kendi başlarına filmi kesmez; mutlak oynatıcı sınırı 22 saniyedir. Arka plana geçmek de oynatmayı sonlandırır.

## Kaynak ve kullanım hakları

| Varlık | Kaynak ve kullanım |
| --- | --- |
| Çekici, gemi, uçak, tren ve 40 ayaklık konteyner | Projenin `modules/yolculuk.js` içindeki özgün ölçülü ağları. Bu sürümde kokpit camları, gövdeye oturan kargo kapağı, çekici kabini, jantlar, çamurluklar, gemi güvertesi, lokomotif ve tekerlek takımları güncellendi. |
| Ay | Depodaki `ay.webp`, projenin `scripts/ay-dokusu.py` betiğiyle üretilmiş sentetik krater dokusu. |
| Gökyüzü, bulut, kent, deniz, asfalt, ray, yörünge, ışık ve kaplamalar | `scripts/acilis/` içinde bu çalışma için yazılmış işlemsel çizimler. Hazır film, fotoğraf, model veya doku paketi kullanılmadı. |
| Tam yazı logosu ve kare | Mevcut [marka kimliği](../assets/marka/KIMLIK.md) ve `assets/marka/logo-koyu.svg`. Liberation Sans Bold glifleri [SIL Open Font License 1.1](https://github.com/liberationfonts/liberation-fonts) kapsamında vektörleştirilmiş. Siteye font eklenmedi. |
| Yatay ve dikey WebM ve MP4 | Yukarıdaki proje varlıklarından üretilen sessiz VP9 videoları ve bunlardan üretilen sessiz H.264 sürümleri. Müzik veya ses kaydı yok. Yeni bir üçüncü taraf görsel lisansı ya da hizmet aboneliği gerekmiyor. |

Projenin kendi çizimleri ve marka için üçüncü kişilere ek kullanım izni tanımlanmadı. Karşılaştırma videosunun başlıklarında Liberation Sans kullanıldı. Kullanıcının sağladığı kısa video yalnızca hareket ve kompozisyon eşleşmesini incelemek için izlendi. Referanstan hiçbir görüntü veya ses alınmadı. Font veya kodlayıcı uygulama dağıtılmıyor.

## Yeniden üretim

Normal site yayını için derleme gerekmez. Yalnızca filmi değiştirmek gerektiğinde Linux üzerinde Node.js, C++17 ve OpenMP destekli g++, Inkscape, ImageMagick ve libvpx-vp9 ve libx264 içeren FFmpeg ile depo kökünden çalıştırın. Çalışma dizini boş olmalı. Betik iki WebM ve iki hafif MP4 dosyasını yeniler.

```sh
bash scripts/acilis/uret.sh "$(mktemp -d)"
```

1. `modeller.mjs` gövde, teker merkezi, normal ve malzeme verilerini metre ölçeğinde dışarı verir. `gok.cpp` uzak atmosferi hesaplar.
2. `film.cpp` perspektif izdüşümü, derinlik testi, temas gölgeleri, yüzey yansımaları, teker dönüşü ve ışık saçılmasını işler. Tekrar eden desenler araç üzerinde sabit kalır. Yol, köprü ışıkları ve raylar dünya koordinatlarında sabittir.
3. `uret.sh` geniş kadrajı 1600 × 900, dikey kadrajı 800 × 1600 pikselde çizer. Lanczos ile küçültüp yerel VP9 dosyalarını üretir. Logo video içine gömülmez. Son karelerde desteklenen tarayıcılarda `requestVideoFrameCallback` ile medya zamanı izlenir. Süre değişirse `anasayfa-yolculuk.js` içindeki `FINAL` ve `e2e/yolculuk.spec.js` içindeki süre kontrolleri de güncellenmelidir.

## Mobil oynatma düzeltmesi (31.12.2026)

Açılış içeriği ve zaman çizelgesi değişmedi. FFprobe ile iki hafif MP4'te 9,5 saniye, 30 kare/sn ve 285 kare doğrulandı: dikey 400 × 800, 777.622 B; yatay 720 × 404, 948.219 B. Masaüstü ve güçlü cihazlarda aynı WebM korunur. Aşağıdaki eski performans ölçümleri #406 sürümünün referansıdır; yeni fiziksel cihaz ölçümü değildir.

## Performans ve doğrulama

Linux üzerinde Chromium 156.0.8078.79 ve Playwright ile yerel HTTP üzerinden ölçüldü. Her profilde 3 tam oynatma ve 3 atlama denemesi yapıldı. Her denemede yeni bir tarayıcı bağlamı ve gerçek zaman kullanıldı. Servis çalışanları devre dışıydı. Oynatma sırasında ekran kaydı yapılmadı.

| Ölçüm | Masaüstü | Mobil emülasyon |
| --- | ---: | ---: |
| Görünüm ve cihaz piksel oranı | 1440 × 900 · 1× | 390 × 844 · 2× |
| Video boyutları | 1280 × 720 | 640 × 1280 |
| WebM dosyası | 3.541.443 B | 2.307.459 B |
| Tam oynatmada alınan video verisi | 3.541.443 B | 2.307.459 B |
| Gezinme başlangıcından ilk kare bildirimine | 444,4 ms | 436,9 ms |
| Gezinme başlangıcından oynatma olayına | 575,8 ms | 472,1 ms |
| Oynatmadan ana sayfayla etkileşime | 9,48 sn | 9,48 sn |
| Oynatmadan katmanın kaldırılmasına | 10,06 sn | 10,06 sn |
| Gezinme başlangıcından katmanın kaldırılmasına | 10,55 sn | 10,53 sn |
| Düşen kare / toplam kare | 9 / 855 (%1,05) | 2 / 855 (%0,23) |
| Oynatma başladıktan sonra bekleme olayı | 0 | 0 |
| Geç düğmesine basılmasından etkileşime | 2,0 ms | 4,8 ms |
| Geç düğmesine basılmasından katmanın kaldırılmasına | 152,7 ms | 155,2 ms |
| Kapalı tercih veya azaltılmış hareket ile video | 0 B | 0 B |
| Kapalı tercih veya azaltılmış hareket ile açılış betiği | 0 B | 0 B |
| Kısa sürümde video | 0 B | 0 B |
| Kısa sürümde açılış betiği | 4.915 B | 4.915 B |
| Her iki durumda da ana sayfayla ortak SVG | 3.033 B | 3.033 B |

Süreler ortanca değerlerdir. Kareler ve bekleme olayları tam oynatmaların toplamıdır. İlk kare için tarayıcının ilk `requestVideoFrameCallback` bildirimi, kare kaybı için `getVideoPlaybackQuality` kullanıldı. Geç düğmesindeki süre, `pointerdown` olayından katmanın işaretçi olaylarını ana sayfaya bıraktığı ana kadar ölçüldü. Görüntünün kaybolması daha sonra tamamlanır.

Bayt değerleri tarayıcının Chrome DevTools Protocol üzerinden bildirdiği HTTP yanıt gövdelerini kapsar. HTTP başlıkları dahil değildir. Animasyonun kapalı olması, hareketin azaltılması, 2 GB bellek, iki mantıksal çekirdek, veri tasarrufu ve 3G sınıfı her profilde birer kez sınandı. Son dört koşul tarayıcıya bildirilen değerlerle taklit edildi. Bu eski ölçümde kısa sürüm yalnızca mevcut logoyu gösteriyordu; düşük donanım ve yavaş bağlantıda güncel oynatıcı hafif filmi tercih eder.

Tam oynatmada bağlantı sınıfı 4G olarak sabitlendi. Tarayıcıda ek ağ veya işlemci yavaşlatması uygulanmadı. Mobil profil dokunmatik ekranı, ekran ölçülerini ve piksel oranını taklit eder. Bu değerler mobil şebeke performansını veya fiziksel iOS, Android ve eski bilgisayarlardaki oynatma hızını ölçmez.

## Kontroller

- `npm run test:unit` ile 913 birim testi geçti.
- `CHROMIUM_EXECUTABLE=/usr/bin/chromium bash scripts/e2e.sh yolculuk --workers=1` ile 13 tarayıcı testi geçti. Otomatik kapanış, odak, dokunma, klavye, animasyon tercihi, hareket azaltma, oynatılamayan video, düşük bellek ve veri tasarrufu sınandı.
- İki WebM dosyasının 570 karesinde ardışık zaman damgaları arasındaki fark 33 veya 34 ms. FFmpeg sahne değişim puanı yatayda en çok 0,043, dikeyde 0,027 oldu. 0,30 eşiğinde kesme tespit edilmedi. Bu ölçüm, görsel akıcılık değerlendirmesinin yalnızca bir parçasıdır.
- Sayfa kayıtları gerçek oynatıcıda, kare zamanları sabit adımlarla ilerletilerek alındı. Logo iki kadrajda da yaklaşık 8. saniyede görünmeye başladı. 9,50 saniye sonra sayfa etkileşime açıldı. Karşılaştırmada iki kayıt eş zamanlı olarak normal hızda başlar. Yeni sürüm bittikten sonra eski sürüm tamamlanana kadar yeni ana sayfa karesi sabit kalır.
