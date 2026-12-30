# 2027 Türk Gümrük Tarife Cetveli – kaynak ve ön denetim

## Kaynak

- 12174 sayılı Cumhurbaşkanı Kararı, Resmî Gazete 30.12.2026 / 33476 (Mükerrer); yürürlük 01.01.2027; 10781 sayılı Karar yürürlükten kaldırılıyor.
- [Ticaret Bakanlığı kararlar sayfası](https://www.ticaret.gov.tr/gumruk-islemleri/mevzuat/cumhurbaskanligi-karari-bkk) → [kararın özgün eki](https://www.resmigazete.gov.tr/eskiler/2026/12/20261230M1-1.pdf)
- İndirilen dosya: [12174 sayılı Karar ve ekli cetvel](2026-12-30-12174-tgtc.pdf), 635 PDF sayfası, 10.799.807 bayt.
- SHA-256: `c688a34d213c7b87196b38574ad236854e64bd9b8527e32be8c276228976e15a`.
- Git blob: `c7fd3c60769e96c482580d11d93297cd34c93478`; indirilen dosyanın yerel git hash'iyle aynıdır.
- Son kontrol: 30.12.2026. Bakanlık kararın PDF bağlantısını yayımlamış, Excel ZIP bağlantısı görünmüyor. PDF tabloları taranmış görüntü; metin çıkarımında satırlar yok. 2026 tarife ağacı ve arama indeksindeki 12 haneli kod kümeleri birebir aynı (15.768 kod, main `a49d572`).

## Ön denetim (kesin fark tablosu değildir)

Taranan PDF'nin 2–635. sayfalarında OCR yalnız kod sütununda çalıştırıldı. 14.935 farklı 12 haneli dizinin 14.583'ü 2026 kodlarıyla örtüştü; 352 yeni gibi görünen dizi ve OCR'da bulunamayan 1.185 eski kod var. **Bu sayılar eklenen/kaldırılan GTİP sayıları değildir.** Örneğin s.26'daki 0210.19 yağsız OCR'da 0210.49 olarak yanlış okunabilir. Kesin veri kaynağı görüntü veya resmi Excel'dir. `ocr-denetim.json` yalnız denetim kuyruğudur; site bu dosyayı okuyamaz ve hesapta kullanılmamalıdır.

Aşağıda 19 grupta toplam **58** yeni 12 haneli kod, PDF görüntüsü üzerinden ayrıca okunmuş ve 2026 yıl sonu kod kümesinde bulunmadığı kontrol edilmiştir. 2026 sütunu incelenen eski kodları gösterir; bir resmî korelasyon tablosu değildir. Bazı eski “diğerleri” kodları 2027'de devam etmektedir.

| PDF sayfası | Konu | İncelenen 2026 kodları | 2027 cetvelinde görülen yeni kodlar |
| --- | --- | --- | --- |
| 20 | Taze/soğutulmuş kemiksiz büyükbaş eti | 0201.30.00.00.00 | 0201.30.10.00.00, 0201.30.90.00.00 |
| 71 | Ezilmemiş veya öğütülmemiş anason tohumu ve diğerleri | 0909.61.00.00.00 | 0909.61.00.00.11, 0909.61.00.00.19 |
| 93 | Ham ayçiçeği tohumu yağı: degum ve diğerleri | 1512.11.91.00.00 | 1512.11.91.00.11, 1512.11.91.00.19 |
| 122 | Salamura asma yaprakları ve diğerleri | 2008.99.99.00.00 | 2008.99.99.00.11, 2008.99.99.00.19 |
| 268 | PET: viskoziteye göre her iki grupta pul/diğer ayrımı | 3907.61.00.00.00, 3907.69.00.00.00 | 3907.61.10.00.00, 3907.61.90.00.00, 3907.69.10.00.00, 3907.69.90.00.00 |
| 275 | Plastik cep telefonu/bilgisayar kılıfları, emzik askıları, kulak manşonları/tıkaçları; diğer kod devam ediyor | 3926.90.97.90.29 | 3926.90.97.90.24, 3926.90.97.90.25, 3926.90.97.90.26 |
| 281 | Kauçuk sıcak su torbaları, burun aspiratörleri ve diş kaşıyıcılar; diğer kod devam ediyor | 4014.90.00.00.19 | 4014.90.00.00.13, 4014.90.00.00.14, 4014.90.00.00.15 |
| 296 | Kabuklar; üretim döküntüleri, artıklar, kusurlular ve kalıntılar | 4401.49.10.00.00 | 4401.49.20.00.00, 4401.49.30.00.00 |
| 297 | Meşe ve belirtilen kayında kerestelik tomruk/diğer ayrımı | 4403.91.00.00.00, 4403.93.00.00.00 | 4403.91.10.00.00, 4403.91.90.00.00, 4403.93.10.00.00, 4403.93.90.00.00 |
| 485 | Alüminyum döküntü/hurdaları: üretim, kullanılmış kutu/tekerlek, parçalanmış ve diğer sınıflar | 7602.00.11.00.00, 7602.00.19.00.00, 7602.00.90.00.00 | 7602.00.20.00.00, 7602.00.30.00.00, 7602.00.40.00.00, 7602.00.50.00.00, 7602.00.60.00.00, 7602.00.70.00.00, 7602.00.80.00.00 |
| 501 | Mengeneler, işkenceler ve diğerleri | 8205.70.00.00.00 | 8205.70.00.00.11, 8205.70.00.00.12, 8205.70.00.00.19 |
| 558 | Redresör türü elektrikli araç şarj istasyonları: güç aralıkları; diğerleri | 8504.40.83.90.12, 8504.40.83.90.19 | 8504.40.83.90.21, 8504.40.83.90.22, 8504.40.83.90.23, 8504.40.83.90.24, 8504.40.83.90.29 |
| 558 | MPPT işlevli invertörler: 20 kW sınırı | 8504.40.84.90.00 | 8504.40.84.90.11, 8504.40.84.90.19 |
| 558 | Diğer statik konvertörlerde elektrikli araç şarj istasyonu ayrımı | 8504.40.95.90.12 | 8504.40.95.90.13, 8504.40.95.90.14 |
| 559 | Daimi metal mıknatıslar: neodimyum/praseodimyum, samaryum ve diğerleri | 8505.11.10.00.00, 8505.11.90.00.00 | 8505.11.20.00.00, 8505.11.30.00.00, 8505.11.80.00.00 |
| 560 | Diğer ev tipi elektromekanik cihazlar: evaporatif soğutucular ve diğerleri | 8509.80.00.00.00 | 8509.80.00.00.12, 8509.80.00.00.18 |
| 582 | Yeni benzinli binek otomobilleri, ilk iki hacim grubunda MHEV/diğer ayrımı | 8703.21.10.10.00, 8703.22.10.10.00 | 8703.21.10.10.11, 8703.21.10.10.19, 8703.22.10.10.11, 8703.22.10.10.19 |
| 582 | Yeni benzinli binek otomobilleri, 1500–2000 cm³ aralığında MHEV/diğer ayrımı | 8703.23.19.11.00, 8703.23.19.12.00 | 8703.23.19.11.11, 8703.23.19.11.19, 8703.23.19.12.11, 8703.23.19.12.19 |
| 583 | Yeni benzinli binek otomobilleri, 3000 cm³ üzeri MHEV/diğer ayrımı | 8703.24.10.10.00 | 8703.24.10.10.11, 8703.24.10.10.19 |

## Üretime geçiş

1. #282 (vergi dönemi arşivi) ile koordineli yürüt; aynı arşiv işi tekrarlanmasın. Tarife ağacı ayrıca `node scripts/tarife-yili.mjs arsivle 2026` ile arşive alınmalı; 2026 yılı ve önceki yıllar Tarife Yılları seçicisinde korunmalı.
2. Resmî Excel ZIP yayımlanınca kaynağı ve SHA-256'yı ekle; `docs/yillik-guncelleme.md` sırasıyla indeks, fasıl/bölüm notları, birimler, ağaç, ve 2026 → 2027 fark dosyasını üret. OCR adaylarını yalnız çapraz kontrol için kullan.
3. Resmî korelasyon yayımlanmadıkça otomatik önerileri resmî eşleştirme olarak sunma. 474 vergi haddi sütununu fiilî GV oranı olarak kullanma.
4. 2027 GV/İGV, ÖTV/KDV, izin ve önlemler resmî kaynakları gelmeden etkinleştirilmez. 2026 tarihli işlemler 2026 döneminden çalışmaya devam eder.
5. Tam veri seti, 97 fasıl, eşya tanımları, ölçü birimleri, fasıl/bölüm notları ve yıl geçişi testleri doğrulanıp iki ayrı kişi denetimi ve proje sahibi onayı alınmadan canlıya çıkmaz.

İlgili takip: #112. Bu kaynak PR'ı canlı tarife veya vergi motoruna veri eklemez.
