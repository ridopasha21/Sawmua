# Ana sayfanın açılış filmi

## Yolculuk

Tır, gemi, tren ve uçak tek bir liman dünyasında bulunur. Kamera sabit yön, sabit odak uzaklığı ve sabit hızla doğrusal bir yörüngede ilerler. Önce köprüdeki tıra yakın konumdadır; ilerlerken köprü geride kalır, gemi kadraja girer. Kıyıdaki tren ve gökyüzündeki uçak doğal perspektif içinde görünür. Uçak kamerayı geçerek sağdan uzaklaşır. Kamera taşıtlara göre yeniden konumlandırılmaz, aniden yakınlaşmaz veya bakış yönünü değiştirmez. Aynı anda en fazla iki taşıt görünür. Amaç bir yük aktarma zincirini taklit etmek değil, kesintisiz bir kamera hareketidir.

Film 30 kare/sn hızında 300 kare (10 saniye) sürer. Uçak iki kadrajdan da çıktıktan sonra 8,80 saniyede tam vektör yazı logosu açılır. Yeni slogan yoktur; ana sayfanın mevcut açıklaması yerinde kalır. Atlama, hareket azaltma, veri tasarrufu ve hata durumunda kısa logo korumaları devam eder.

## Oynatıcı ve sınırlar

- İlk kararı `index.html` verir. Site içinden dönüş, geri düğmesi, sayfa içi hedef ve çevrimdışı bağlantıda film başlamaz. Açılış modülü bir saniyede gelmezse ya da beklerken sayfayla etkileşime geçilirse kapak kalkar.
- `anasayfa.js` ve `modules/animasyon.js` mevcut anahtarı ve `sawmua-animasyon` tercihini kullanır. Anahtarın kapalı olması veya cihazda hareketin azaltılmış olması filmi yükletmez. Açık bir kullanıcı tercihi cihaz varsayılanından önceliklidir.
- `anasayfa-yolculuk.js` genişlik/yükseklik oranı 1,22'nin altındayken dikey, diğer durumlarda yatay filmi seçer. Her gösterimde bir dosya istenir. WebGL, Web Worker ve sayfa metnini resme çevirme işlemi gerekmez.
- Veri tasarrufu, 3G veya daha yavaş bağlantı, bildirilen bellek en çok 2 GB, en çok iki mantıksal işlemci veya VP9 desteği yoksa video istenmez. Kısa logo gösterilir. Bilgi vermeyen tarayıcılarda gerçek oynatma izlenir.
- Otomatik oynatma engellenirse, medya açılamazsa, ilk kare gecikirse veya ilk 48 kareden itibaren kayıp oranı %40'ı aşarsa kısa logo devreye girer. Başlamış videoda 900 ms süren tamponlama sayfayı açar. Arka plana geçmek de oynatmayı sonlandırır.

## Kaynak ve kullanım hakları

| Varlık | Kaynak ve kullanım |
| --- | --- |
| Çekici, gemi, uçak, tren ve 40 ayaklık konteyner | Projenin `modules/yolculuk.js` içindeki özgün ölçülü ağları. Bu sürümde kokpit, kapalı kargo kapağı, kabin, jant ve çamurluklar güncellendi. |
| Ay | Depodaki `ay.webp`, projenin `scripts/ay-dokusu.py` betiğiyle üretilmiş sentetik krater dokusu. |
| Gökyüzü, bulut, kent, deniz, köprü, ray, ışık ve kaplamalar | `scripts/acilis/` içinde bu çalışma için yazılmış işlemsel çizimler. Hazır film, fotoğraf, model veya doku paketi kullanılmadı. |
| Tam yazı logosu ve kare | Mevcut [marka kimliği](../assets/marka/KIMLIK.md) ve `assets/marka/logo-koyu.svg`. Liberation Sans Bold glifleri [SIL Open Font License 1.1](https://github.com/liberationfonts/liberation-fonts) kapsamında vektörleştirilmiş. Siteye font eklenmedi. |
| Yatay ve dikey WebM | Yukarıdaki proje varlıklarından üretilen sessiz VP9 videoları. Müzik veya ses kaydı yok. Yeni bir üçüncü taraf görsel lisansı ya da hizmet aboneliği gerekmiyor. |

Projenin kendi çizimleri ve marka için üçüncü kişilere ek kullanım izni tanımlanmadı. Karşılaştırma videosunun başlıklarında Liberation Sans kullanıldı. Font veya kodlayıcı uygulama dağıtılmıyor.

## Yeniden üretim

Normal site yayını için derleme gerekmez. Yalnızca filmi değiştirmek gerektiğinde Linux üzerinde Node.js, C++17 ve OpenMP destekli g++, Inkscape, ImageMagick ve libvpx-vp9 içeren FFmpeg ile depo kökünden çalıştırın. Çalışma dizini boş olmalı. Betik her iki WebM dosyasını da yeniler.

```sh
bash scripts/acilis/uret.sh "$(mktemp -d)"
```

1. `modeller.mjs` metre ölçekli gövde, teker merkezi, normal ve malzeme verilerini dışarı verir. `gok.cpp` tek ortak uzak atmosferi hesaplar.
2. `aktarma.cpp` eski `film.cpp` çizicisinin perspektif, derinlik ve son işlem işlevlerini kullanır. Ortak sahnede yol köprüsü, kıyı rayı ve sabit katener, dört ayrı taşıt, su ve aynı dünya koordinatlı gökyüzü çizilir. Tren lokomotif ve iki vagondan oluşan sabit bir kısa dizidir; oynatma sırasında vagon veya araç gizlenmez. Teker dönüşü, gövde kaplamaları, temas gölgesi ve ışık saçılması korunur.
3. `aktarma.cpp` her karede derinlik tamponunda görünen dört taşıtın piksel sayılarını, kamera konumunu, bakış vektörünü ve odak katsayısını kaydeder. `kadraj-kontrol.mjs` en fazla iki taşıtı, doğal geçişi, araçsız finali ve kameranın sabit hızı, yönü ve odak uzaklığını doğrulamadan üretim tamamlanmaz.
4. `uret.sh` yatay 1280 × 720 ve dikey 640 × 1280 sessiz VP9 videolarını 30 kare/sn hızında üretir. Finaldeki logo video içine gömülmez. Süreler değişirse `FINAL` ve süre testini güncelleyin.

## Performans ve doğrulama

Yeni medya 30 fps olarak üretildi. Önceki sürümün performans ölçümleri bu yeni film için geçerli sayılmaz. Fiziksel iPhone/Android ve eski bilgisayar denetimi ayrıca gereklidir. Oynatıcı bir seferde yalnız bir video ister; dosya açılmazsa veya cihaz/bağlantı yetersizse kısa logo gösterilir.

Her iki filmde 300 kare boyunca kamera konumu, bakış vektörü ve odak katsayısı kaydedilir. Üretim ve birim testleri kamera hızındaki kesintileri ve açı/odak değişimlerini reddeder. Görsel değerlendirme ayrıca yapılır.

| Doğrulama | Masaüstü | Mobil |
| --- | ---: | ---: |
| Boyut | 1280 × 720 | 640 × 1280 |
| Video uzunluğu | 10,000 sn | 10,000 sn |
| Kare sayısı / hız | 300 / 30 fps | 300 / 30 fps |
| VP9 dosya boyutu | 3.076.716 bayt | 1.557.372 bayt |
| Her karede en fazla taşıt | 2 | 2 |

| Kadraj | Her iki filmde kareler (dahil) |
| --- | ---: |
| Yalnız tır | 0–33 |
| Tır + gemi | 34–62 |
| Yalnız gemi | 63–104 |
| Gemi + tren | 105–155 |
| Yalnız tren | 156–175 |
| Tren + uçak | 176–235 |
| Yalnız uçak | 236–257 |
| Araçsız final | 258–299 |

Her iki filmde de 8,80 saniyelik logo eşiğinden önce uçak tamamen kadrajdan çıktığı doğrulandı. Tam çözünürlükteki 600 karenin kamera konumu doğrusal, kamera açısı ve odak katsayısı sabit. FFmpeg sahne değişimi taramasında 0,30 eşiğini aşan sert kesme bulunmadı. Yatay ve dikey görüntülerden kare dizileri ayrıca incelendi. Bu ölçümler estetik değerlendirmeyi ikame etmez.

- `npm run test:unit`: 917/917 başarılı; üçüncü araç, aracın yeniden belirmesi, kamera konumu/açısı/odak sıçramaları için olumsuz testler dahil.
- `npx playwright test e2e/yolculuk.spec.js --workers=1`: Chromium ile 14/14 başarılı; yatay ve dikey film süresi, logo finali, atlama ve düşük kaynak korumaları dahil.
- Fiziksel iPhone/Android ve eski donanım ölçümü yapılmadı. Bağımsız görsel inceleme, GitHub CI ve kullanıcı onayı beklenir.
