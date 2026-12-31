# 2027 TGTC kaynak karşılaştırması

31.12.2026 tarihinde 12174 sayılı Kararın [Resmî Gazete nüshası](https://www.resmigazete.gov.tr/eskiler/2026/12/20261230M1-1.pdf) (30.12.2026, 33476, 1. Mükerrer) ile [Ticaret Bakanlığı Excel paketini](https://ticaret.gov.tr/data/5dee4b8813b876e93804be6f/2027%20TGTC%20CUMHURBA%C5%9EKANLI%C4%9EI%20%281%29.rar) karşılaştırdık. Cetvel 01.01.2027 tarihinde yürürlüğe giriyor.

| Dosya | SHA-256 |
|---|---|
| PDF, #404 `a6ff28fd` | `c688a34d213c7b87196b38574ad236854e64bd9b8527e32be8c276228976e15a` |
| RAR, #405 `c1e27b08` | `ec1facf9d505d04639eddfffa4177a914b66b838c8ba863faf435f09cea441be` |
| [11507 sayılı Karar](https://www.resmigazete.gov.tr/eskiler/2026/07/20260711-8.pdf), PDF | `7d2888e92c434b61482bf4bcd0b0793453314d3e6615a1722543cf10ee1a6189` |

## Tam sayım

- Excel'de 97 faslın ilk çalışma sayfalarındaki 15.838 ayrı GTİP ve 474 sütunundaki değerler, #405'teki `data/vergi-haddi-2027.js` ile 15.838/15.838 eşleşti. Kanuni had, fiilen uygulanacak vergi oranını göstermez.
- 15.824 ölçü birimi hücresinin 11.963'ünde tire, 3.861'inde ölçü var. 1.327 hücre, kodun yazıldığı satırdan sonraki bir satırda bulunuyor. Bunların 275'inde ölçü var. Fasıl 99'daki 14 satırın birim ve had hücreleri boş.
- `a2a622b8` sürümündeki 15.768 koddan beşi 11.07.2026 tarihli 11507 sayılı Kararla cetvelden çıktı. PDF s. 8'deki yeni satırlarda **3917.32.00.20.00, 3917.32.00.30.00, 3917.32.00.40.00, 3917.39.00.30.00 ve 3917.39.00.40.00** bulunmuyor. Bu beş kodu 2027'de kaldırılanlara katmamak gerekir.
- Düzeltilmiş 15.763 yıl sonu koduyla karşılaştırınca **154 yeni, 79 kaldırılan ve 15.684 ortak** kod var. Bu sayım kodların birbirinin karşılığı olduğunu kanıtlamaz.

## Görüntüden kontrol edilen 25 yeni GTİP

PDF ve Excel'de kod, tanım, ölçü birimi ve 474 sütunu 25/25 uyuştu. Tablodaki tanımlar kısaltıldı. Excel satırları birden başlar. Birim sütunundaki tire cetveldeki işarettir.

| PDF s. | Fasıl / Excel satırı | GTİP | Tanım özeti | Birim | 474 (%) |
|---|---|---|---|---|---:|
| 268 | 39 / 170–171 | 3907.61.10.00.00, 3907.61.90.00.00 | PET, viskozite en az 78 ml/g, pul halinde olanlar ve diğerleri | - | 50 |
| 268 | 39 / 173–174 | 3907.69.10.00.00, 3907.69.90.00.00 | Diğer PET, pul halinde olanlar ve diğerleri | - | 50 |
| 281 | 40 / 237–239 | 4014.90.00.00.13, 4014.90.00.00.14, 4014.90.00.00.15 | Sıcak su torbaları, burun aspiratörleri, diş kaşıyıcılar | - | 25 |
| 485 | 76 / 16–18 | 7602.00.20.00.00, 7602.00.30.00.00, 7602.00.40.00.00 | Alüminyum üretim döküntü ve hurdaları, kullanılmış içecek kutuları ve tekerlekler | - | 10 |
| 485 | 76 / 20–22 | 7602.00.50.00.00, 7602.00.60.00.00 | Parçalanmış hurdalarda en az %95 alüminyum ve alüminyum fraksiyonunda en fazla %1,5 silisyum koşulu ile diğerleri | - | 10 |
| 485 | 76 / 24–25 | 7602.00.70.00.00, 7602.00.80.00.00 | Diğer hurdalarda alüminyum fraksiyonunda en fazla %1,5 silisyum koşulu ile diğerleri | - | 10 |
| 558 | 85 / 260–263 | 8504.40.83.90.21, 8504.40.83.90.22, 8504.40.83.90.23, 8504.40.83.90.24 | Şarj istasyonlarında 120 kW, 400 kW ve 1 MW eşiklerine göre dört aralık | - | 40 |
| 558 | 85 / 264 | 8504.40.83.90.29 | Diğer redresörler | - | 40 |
| 558 | 85 / 269–270 | 8504.40.84.90.11, 8504.40.84.90.19 | Maksimum güç noktası takibi işlevli invertörlerde 20 kW'ı geçmeyenler ve diğerleri | Adet | 40 |
| 582 | 87 / 111–112 | 8703.21.10.10.11, 8703.21.10.10.19 | 1.000 cm³'ü geçmeyen yeni binek otomobilleri, hafif hibrit ve diğerleri | Adet | 75 |
| 582 | 87 / 124–125 | 8703.22.10.10.11, 8703.22.10.10.19 | 1.000 cm³'ü geçen ve 1.500 cm³'ü geçmeyen yeni binek otomobilleri, hafif hibrit ve diğerleri | Adet | 75 |

## Yeniden üretme

Kaynaklar [özgün karar PDF’i](2026-12-30-12174-tgtc.pdf) ve [Bakanlığın RAR arşivi](../tgtc/2027/12174-tgtc-excel.rar). RAR içindeki 199 XLS dosyasını dizin adları ve içeriklerini koruyarak ZIP biçiminde paketleyin. Genel bilgi dosyasındaki SHA-256 özgün RAR içindir. xlrd ve Node.js gerekir.

1. Geçiş öncesi kopyada yıllık güncelleme rehberinin 0 ve 0b adımları uygulanır. Eski data/tarife/fasil klasörü data/arsiv/2026/tarife/ altına kopyalanır. Ardından node scripts/arsiv-11507-duzelt.mjs çalıştırılır. Arşivdeki GV, İGV ülke tabloları ve ÖTV/KDV dosyası a2a622b8 ile birebir aynı kaldı.
2. Rehberin 1. adımında öğretim verisini üretirken özgün arşivi belirtin.

    python3 scripts/import-tarife-ogretim.py "$ZIP" --arsiv kaynak/tgtc/2027/12174-tgtc-excel.rar --karar 12174 --rg '30.12.2026 / 33476 (1. Mükerrer)' --yururluk 2027-01-01 --url https://www.resmigazete.gov.tr/eskiler/2026/12/20261230M1-1.pdf --not 'Excel paketi, Ticaret Bakanlığı. Uygulanan vergi oranları ayrıca doğrulanır.'

3. data/cetvel.js yürürlüğü belirtir. Yıl içi değişiklikler yeni cetvelde boş başlar. tests/yil-2027.test.js, tests/korelasyon.test.js ve tests/donemler.test.js ile küme farkları, birimler, eski tarihli oranlar ve aktarım sınırları denetlenir.

Kalkan 79 kodun 47’sinde alt açılım, 8’inde aynı tanım ve 23’ünde ortak öneke göre aday bulundu. Birinin karşılığı doğrulanamadı. Ayrıca 36 ortak kodun tanımında veya üst başlığında metin farkı bulundu.
