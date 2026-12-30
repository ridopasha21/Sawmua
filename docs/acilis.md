# Ana sayfanın açılış filmi

## Yolculuk

Bu ikinci sürümde tır, gemi, tren ve uçak tek bir liman dünyasında bulunur. Kamera köprüdeki tırın yanından yükselir, geminin yanına geçer, kıyıdaki treni takip eder ve uçağa doğru yükselir. Aynı sahnede araçlar birlikte görünebilir; su, köprü ve ufuk konumları çekim değişiminde sıfırlanmaz. Kamera konumu, baktığı nokta ve lens değeri ortak teğetli Catmull-Rom eğrileriyle ilerler. Taşıtlar aynı altın marka işaretini paylaşır; sahne temsili bir taşımacılık yolculuğudur, eşyanın havada fiziksel el değiştirdiği bir simülasyon değildir.

Film 30 kare/sn hızında 222 kare (7,40 sn) sürer. Son yükselişte görüntü petrol tonuna yumuşakça döner ve 6,08 saniyede tam vektör yazı logosu açılır. Yeni slogan konulmadı; ana sayfanın gümrük camiasına hitap eden mevcut açıklaması yerinde kalır. Oynatıcının atlama, hareket azaltma, veri tasarrufu ve hata durumunda kısa logo korumaları devam eder.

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
2. `aktarma.cpp` eski `film.cpp` çizicisinin perspektif, derinlik ve son işlem işlevlerini kullanır. Ortak sahnede yol köprüsü, kıyı rayı, dört ayrı taşıt, su ve aynı dünya koordinatlı gökyüzü çizilir. Teker dönüşü, gövde kaplamaları, temas gölgesi ve ışık saçılması korunur.
3. `uret.sh` yatay 1280 × 720 ve dikey 640 × 1280 sessiz VP9 videolarını 30 kare/sn hızında üretir. Finaldeki logo video içine gömülmez. Süreler değişirse `FINAL` ve süre testini güncelleyin.

## Performans ve doğrulama

Yeni medya 30 fps olarak üretildi. Önceki sürümün performans ölçümleri bu yeni film için geçerli sayılmaz. Fiziksel iPhone/Android ve eski bilgisayar denetimi ayrıca gereklidir. Oynatıcı bir seferde yalnız bir video ister; dosya açılmazsa veya cihaz/bağlantı yetersizse kısa logo gösterilir.

Yeni sürümün medya doğrulamaları ve test sonuçları aşağıdaki bölümde raporlanır.

| Doğrulama | Masaüstü | Mobil |
| --- | ---: | ---: |
| Boyut | 1280 × 720 | 640 × 1280 |
| Video uzunluğu | 7,400 sn | 7,400 sn |
| Kare sayısı / hız | 222 / 30 fps | 222 / 30 fps |
| VP9 dosya boyutu | 2.276.080 bayt | 1.244.970 bayt |

- Her iki dosya FFmpeg ile sonuna kadar çözüldü. Yan yana kareler ve nihai logo önizlemeleri kontrol edildi. FFmpeg sahne-değişimi taramasında 0,30 eşiği üzerinde kesme bulunmadı; bu tek başına öznel akıcılık veya kusursuzluk garantisi değildir.
- `npm run test:unit`: 913/913 başarılı.
- `CHROMIUM_EXECUTABLE=<Chromium> npx playwright test e2e/yolculuk.spec.js --workers=1`: son boyutlandırılmış dosyalarla 14/14 başarılı. Her iki yön, tam sürede otomatik kapanma, atlama, hareket tercihi, düşük kaynak ve hata durumları sınandı.
- Güncel Chromium 158 yerel ortamında telefon emülasyonu kullanıldı; gerçek telefon veya eski donanım ölçümü yapılmadı. Geniş GitHub CI ve görsel kullanıcı onayı yayın öncesinde bekleniyor.
