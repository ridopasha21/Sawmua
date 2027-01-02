# İthalatta KDV · 2027’de açılan ya da tanımı değişen 139 kod

Kontrol: 02.01.2027. Yalnız standart ithalat. Sonuç: 129 kodda oran kendiliğinden gelir, 10 kodda seçilir. 2027 cetvelindeki 15.838/15.838 kodda standart oran (13.891), koşullu yönlendirme (1.584) veya özel durum açıklaması (363) var; **tüm işlemlerin oranı doğrulanmış değildir.** 16.01/16.02’de böcekten ürünün, 2. ve 3. fasılın yeni kodlarında %1 seçeneği dışındaki eşyanın oranı bilinmiyor; 363 özel durumda oran elle girilir.

## Kaynaklar

- [GİB 2007/13033 birleştirilmiş metni](https://cdn.gib.gov.tr/api/gibportal-file/file/getFileResources?objectKey=arsiv%2Fyardim-kaynaklar%2Fyararli-bilgiler%2Fkdv-oranlari.pdf), SHA-256 `8589f10107826271cced2af2ce6ce8c6d938089554fa2edb84cf8e6d56118bcc`: m.1/1-a (s.1), (I) A/12 ve A/16 (s.4), (II) 3, 5, 22, 37 (s.12–16).
- 2027 cetveli: 12174 sayılı Karar, RG 30.12.2026/33476 (1. Mükerrer), [PDF](2026-12-30-12174-tgtc.pdf).
- 2026 cetveli: 10781 sayılı Karar, RG 30.12.2025/33123 (1. Mükerrer), `data/arsiv/2026/tarife`.

## Yöntem

- KDV oranı koda değil, kararın listelerinde adı geçen eşyaya bağlıdır. Listelerde olmayan eşya m.1/1-a gereği genel orandadır. Bu yüzden iki koşul birlikte arandı: kodun 2027’deki tanımı listelerin hiçbir satırına girmiyor ve bağlı olduğu alt pozisyonun 2026’daki bütün kodlarında oran aynı.
- Önceki yılın oranı tek başına dayanak değildir. Resmî 2026–2027 KDV eşleştirme tablosu yoktur; aşağıdaki tablo iki cetvelin tanımlarından kuruldu.
- %20’ler “standart ithalat; özel koşullar hariç” notuyla gelir ve elle değiştirilebilir. Belgeli tıbbi cihaz, finansal kiralama ve kullanılmış taşıt koşulları aynen durur.
- Kod listesi `data/kdv-yeni-kod-2027.js` içinde tek tektir. Listede olmayan yeni kod açılmaz; 2. ve 3. fasıldaki yeni kodlarda %1 seçimi aynen kalır.

## Oranı kendiliğinden gelen 127 kod

|2026 öneki|2026 tanımı|2027 kodu ve tanımı|Oran|
|---|---|---|---:|
|2008.99.99.00|Diğerleri|2008.99.99.00.11 Asma yaprakları (salamura) · 2008.99.99.00.19 Diğerleri|%1|
|3810.10.00.00.12|Metal ve diğer maddelerden meydana gelen lehim ve kaynak pastaları ve tozla|3810.10.00.00.13 Metal ve diğer maddelerden meydana gelen lehim ve kaynak tozları · 3810.10.00.00.14 Metal ve diğer maddelerden meydana gelen lehim ve kaynak pastaları|%20|
|3907.61|78 ml/g veya daha fazla viskozitesi olanlar|3907.61.10.00.00 Pul halinde olanlar · 3907.61.90.00.00 Diğerleri|%20|
|3907.69|Diğerleri|3907.69.10.00.00 Pul halinde olanlar · 3907.69.90.00.00 Diğerleri|%20|
|3916.90.50.00|3 kod|3916.90.50.00.21 Cam elyaf katkılı olanlar · 3916.90.50.00.29 Diğerleri|%20|
|3916.90.90.00|Diğerleri|3916.90.90.00.11 Cam elyaf katkılı olanlar · 3916.90.90.00.19 Diğerleri|%20|
|4009.22.00.90|Diğerleri|4009.22.00.90.11 Sıhhi tesisatlarda kullanılmaya mahsus esnek (fleks) hortumlar · 4009.22.00.90.19 Diğerleri|%20|
|4401.49|2 kod|4401.49.20.00.00 Kabuklar · 4401.49.30.00.00 Üretim döküntüleri, artıklar, kusurlular ve kalıntılar|%20|
|4403.91|Meşe (Quercus spp.)|4403.91.10.00.00 Kerestelik tomruk · 4403.91.90.00.00 Diğerleri|%20|
|4403.93|Kayın (Fagus spp.) en küçük enine kesiti 15 cm veya daha fazla olanlar|4403.93.10.00.00 Kerestelik tomruk · 4403.93.90.00.00 Diğerleri|%20|
|5504.10|2 kod|5504.10.00.00.00 Viskoz ipeğinden olanlar · 5504.90.00.00.13 Liyosel|%10|
|7013.42.00.00|00 C ile 300 0C'ler arasındaki ısıda doğrusal genleşme katsayısı 5x10-6/Kel|7013.42.00.00.11 Biberonlar · 7013.42.00.00.19 Diğerleri|%20|
|7019.90.00.90|Diğerleri|7019.90.00.90.11 Cam elyaf (FRP) çubuklar · 7019.90.00.90.19 Diğerleri|%20|
|7308.40.00.00|İskele kurmaya ve beton kalıplamaya, destek vurmaya veya maden direkleri ya|7308.40.00.00.11 Kalıp Bağlantı Ankraj Gerdirme Mili (Tie Rod) · 7308.40.00.00.19 Diğerleri|%20|
|7308.90|9 kod|7308.90.51.00.00 İzole edilmiş iki oluklu sacdan müteşekkil kaplamalıklar · 7308.90.53.00.00 Boru şeklinde rüzgar türbini çelik monopil temelleri ve bunların bölümleri · 7308.90.58.00.11 İnşaat aksamı · 7308.90.58.00.19 Diğerleri · 7308.90.98.00.10 Turnikeler|%20|
|7323.93.00.00|Paslanmaz çelikten olanlar|7323.93.00.00.11 Matara ve termoslar (96.17 pozisyonundakiler hariç) · 7323.93.00.00.19 Diğerleri|%20|
|8205.70.00.00|Mengeneler, vida mengeneleri ve benzerleri|8205.70.00.00.11 Mengeneler · 8205.70.00.00.12 İşkenceler · 8205.70.00.00.19 Diğerleri|%20|
|8207.40|5 kod|8207.40.10.20.00 Yüksek hız çeliğinden olanlar|%20|
|8207.60|7 kod|8207.60.30.00.12 Yüksek hız çeliğinden · 8207.60.30.00.13 Diğerleri · 8207.60.70.00.12 Yüksek hız çeliğinden · 8207.60.70.00.13 Diğerleri|%20|
|8207.70|11 kod|8207.70.31.00.01 Yüksek hız çeliğinden · 8207.70.31.00.09 Diğerleri · 8207.70.37.00.01 Yüksek hız çeliğinden · 8207.70.37.00.09 Diğerleri|%20|
|8414.10.81|2 kod|8414.10.81.10.00 Sivil hava taşıtlarında kullanılmaya mahsus olanlar · 8414.10.81.90.00 Diğerleri|%20|
|8422.30.00.00|Şişeleri, kutuları, çuvalları veya diğer kapları doldurmaya, kapamaya, mühü|8422.30.00.00.11 Kapsül dolum makinaları · 8422.30.00.00.19 Diğerleri|%20|
|8427.20.11.00|Arazi forkliftleri ve arazi için istiflemeye mahsus diğer yük arabaları|8427.20.11.00.11 Teleskopik yükleyiciler (telehandler) · 8427.20.11.00.19 Diğerleri|%20|
|8449.00.00.10|Makina ve cihazlar|8449.00.00.10.11 Ultrasonik birleştirmeyle dokunmuş/dokunmamış polipropilen mensucattan tekr · 8449.00.00.10.19 Diğerleri|%20|
|8464.10.00.00|Testere makinaları|8464.10.00.00.11 İnce telli blok kesme makinaları · 8464.10.00.00.19 Diğerleri|%20|
|8467.29.5|3 kod|8467.29.51.00.00 Avuç taşlayıcıIar · 8467.29.53.00.00 KayışIı (bant) zımparalar · 8467.29.59.00.00 Diğerleri|%20|
|8477.30|Püskürtme döküm makinaları|8477.30.00.00.00 Şişirme kalıplama makinaları|%20|
|8479.89.97.90|4 kod|8479.89.97.90.14 Tablet basım (tablet pres) makinaları · 8479.89.97.90.15 Turnike (geçiş) sistemleri|%20|
|8481.40.10.00|Demir dökümden veya çelik dökümden olanlar|8481.40.10.00.11 Halkalı kuyu patlama önleyici (Annular BOP) · 8481.40.10.00.19 Diğerleri|%20|
|8481.80.81.00|3 kod|8481.80.81.00.29 Diğerleri|%20|
|8503.00|12 kod|8503.00.30.00.00 Rüzgar türbini nasel montaj grupları · 8503.00.92.10.00 Oyuncaklar için minyatür motor aksam ve parçaları · 8503.00.92.90.11 Stator ve rotor paketleri · 8503.00.92.90.12 Kollektörler · 8503.00.92.90.13 Kare ve dikdörtgenden başka şekilde kesilmiş manyetik saclar · 8503.00.92.90.19 Diğerleri · 8503.00.97.10.00 Oyuncaklar için minyatür motor aksam ve parçaları · 8503.00.97.90.11 Stator ve rotor paketleri · 8503.00.97.90.12 Kollektörler · 8503.00.97.90.13 Kare ve dikdörtgenden başka şekilde kesilmiş manyetik saclar · 8503.00.97.90.19 Diğerleri|%20|
|8504.40.83.90|3 kod|8504.40.83.90.21 120 kW geçmeyenler · 8504.40.83.90.22 120 kW geçen 400 kW geçmeyenler · 8504.40.83.90.23 400 kW geçen 1 MW geçmeyenler · 8504.40.83.90.24 1 MW geçenler · 8504.40.83.90.29 Diğerleri|%20|
|8504.40.84.90|Diğerleri|8504.40.84.90.11 20 kW geçmeyenler · 8504.40.84.90.19 Diğerleri|%20|
|8504.40.95.90|3 kod|8504.40.95.90.13 Üç fazlı, faz başına 1,7 kW’ı geçen çıkış gücüne sahip, otomatik faz dengel · 8504.40.95.90.14 Diğerleri|%20|
|8505.11|2 kod|8505.11.20.00.00 Toplam ağırlık itibarıyla %5 veya daha fazla neodimyum veya praseodimyum iç · 8505.11.30.00.00 Ağırlık itibarıyla %5 veya daha fazla samaryum içerenler · 8505.11.80.00.00 Diğerleri|%20|
|8507.60|8 kod|8507.60.10.00.01 Nominal kapasitesi 2500 mAh veya daha fazla, gerilimi 3.60 veya daha fazla  · 8507.60.10.00.05 Diğerleri · 8507.60.10.00.20 Lityum demir fosfat (LFP) tabanlı olanlar · 8507.60.10.00.29 Diğerleri · 8507.60.10.00.30 Kese (Pouch) olanlar · 8507.60.10.00.40 Diğerleri · 8507.60.90.00.01 Nominal kapasitesi 2500 mAh veya daha fazla, gerilimi 3.60 veya daha fazla  · 8507.60.90.00.05 Diğerleri · 8507.60.90.00.22 Gerilimi 4,9 Volt veya daha fazla olan fakat 400 Voltu geçmeyenler · 8507.60.90.00.23 Gerilimi 400 Voltu geçenler · 8507.60.90.00.29 Diğerleri · 8507.60.90.00.30 Kese (Pouch) olanlar · 8507.60.90.00.40 Diğerleri|%20|
|8536.50.80|5 kod|8536.50.80.00.15 Ev tipi anahtarlar (Hareket algılama özelliği olanlar hariç)|%20|
|8539.90.90.90|2 kod|8539.90.90.90.00 Diğerleri|%20|
|8703.21.10.10|Binek otomobilleri|8703.21.10.10.11 Hafif hibrit (MHEV) olanlar · 8703.21.10.10.19 Diğerleri|%20|
|8703.22.10.10|Binek otomobilleri|8703.22.10.10.11 Hafif hibrit (MHEV) olanlar · 8703.22.10.10.19 Diğerleri|%20|
|8703.23.19.11|Silindir hacmi 1500 cm3' ü geçen fakat 1600 cm3. ü geçmeyenler|8703.23.19.11.11 Hafif hibrit (MHEV) olanlar · 8703.23.19.11.19 Diğerleri|%20|
|8703.23.19.12|Silindir hacmi 1600 cm3' ü geçen fakat 2000 cm3' ü geçmeyenler|8703.23.19.12.11 Hafif hibrit (MHEV) olanlar · 8703.23.19.12.19 Diğerleri|%20|
|8703.23.19.13|Silindir hacmi 2000 cm3' ü geçenler|8703.23.19.13.11 Hafif hibrit (MHEV) olanlar · 8703.23.19.13.19 Diğerleri|%20|
|8703.24.10.10|Binek otomobilleri|8703.24.10.10.11 Hafif hibrit (MHEV) olanlar · 8703.24.10.10.19 Diğerleri|%20|
|9026.10.29.90|Diğerleri|9026.10.29.90.11 Aşırı dolum güvenlik sensörleri · 9026.10.29.90.19 Diğerleri|%20|
|9405.11.90.00|Diğer maddelerden olanlar|9405.11.90.00.11 Adi metallerden olanlar · 9405.11.90.00.19 Diğerleri|%20|
|9405.19.90.00|Diğer maddelerden olanlar|9405.19.90.00.11 Adi metallerden olanlar · 9405.19.90.00.19 Diğerleri|%20|
|9615|5 kod|9615.11.00.00.00 Sertleştirilmiş kauçuktan veya plastik maddelerden olanlar · 9615.19.00.00.00 Diğerleri · 9615.90.00.10.00 Plastik maddelerden olanlar · 9615.90.00.20.00 Demir veya çelikten olanlar · 9615.90.00.90.00 Diğerleri|%20|

- 20. fasılın tamamı (I) A/16’dadır; asma yaprağı aynı 2008.99 alt pozisyonunda kalır.
- 5504: viskoz ve liyosel kesik lifi (II) 3’teki “iplik imali için hazırlanan lifler”dir. Liyosel 2026’da 5504.10.00.00.11’deydi.
- 8477.30, 8467.29.5, 8205.70, 8414.10.81 ve 96.15’te yeni yazım eşyayı listelerdeki bir mala dönüştürmüyor.

## Adı koşulun dışında kalan 2 kod (%20)

|GTİP|Neden|
|---|---|
|3926.90.97.90.25 emzik askıları|2026’da 3926.90.97.90.29’daki koşul boncuk, mensucat esaslı kılıf ve belgeli tıbbi cihaz içindi ((II) 5 ve 22). Askı bunlardan biri değil|
|8509.80.00.00.12 evaporatif soğutucular|2026’da 8509.80.00.00.00’daki koşul elektrikli diş fırçası içindi ((II) 37)|

## Seçime bırakılan 10 kod

|GTİP|Seçenek|
|---|---|
|1601.00.91.00.11, .19; 1601.00.99.00.21, .28; 1602.90.99.00.11, .19|Et, sakatat veya kandan ürün %1 ((I) A/12). Böcekten ürün, listenin dayandığı 2006/11437 cetvelinde doğrulanamadı; oran elle girilir. 2026’daki açıklamayla aynıdır|
|3926.90.97.90.26 kulak manşonu ve tıkacı; 4014.90.00.00.13 sıcak su torbası; 4014.90.00.00.15 diş kaşıyıcı|Yönetmelik kapsamında belgeli tıbbi cihaz %10 ((II) 22), belge yoksa %20|
|8481.80.81.00.21 üç yollu musluk|Aynı. GİB [15.12.2017 tarihli 39044742-130-567637 sayılı özelgede](https://gib.gov.tr/mevzuat/kanun/436/ozelge/32330) “üç yollu infusion musluk” için Sağlık Bakanlığı belgesine göre indirimli ya da genel oran uyguladı. Özelgedeki GTİP 8481.30.99.00.00’dır, bu koda yayılmadı; yalnız belge sorulur|

Özelgeden alıntı (15.12.2017, 39044742-130-567637): “…''üç yollu infusion musluk'' olarak adlandırılan eşyanın ithal ve tesliminde, Sağlık Bakanlığından beşeri tıbbi ürün olarak ruhsat veya ithal izni alınması halinde, … B/18 inci sırası kapsamında % 8 oranında, … alınmamış olması halinde ise genel oranda (% 18) KDV uygulanması gerekmektedir.” O günkü %8 ve %18 bugün %10 ve %20’dir; tıbbi cihazın bugünkü dayanağı (II) 22’dir.
