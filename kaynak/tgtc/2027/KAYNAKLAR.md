# 2027 TGTC – 474 vergi hadleri

- 12174 sayılı Cumhurbaşkanı Kararı, RG 30.12.2026 / 33476 (1. Mükerrer), yürürlük 01.01.2027.
- [Ticaret Bakanlığı kararlar sayfası](https://www.ticaret.gov.tr/gumruk-islemleri/mevzuat/cumhurbaskanligi-karari-bkk), [GGM duyurusu](https://ggm.ticaret.gov.tr/duyurular/istatistik-pozisyonlarina-bolunmus-turk-gumruk-tarife-cetveli-karar-sayisi-12174-yayimlanmistir).
- [Özgün RAR Excel dosyası](https://ticaret.gov.tr/data/5dee4b8813b876e93804be6f/2027%20TGTC%20CUMHURBA%C5%9EKANLI%C4%9EI%20%281%29.rar) ve [GGM kopyası](https://ggm.ticaret.gov.tr/data/6b355e57269de112507aa9ff/2027%20TGTC%20CUMHURBA%C5%9EKANLI%C4%9EI%20%281%29.rar) 31.12.2026 TSİ indirildi. İki dosya 2.377.149 bayt ve birebir aynı.
- Özgün dosya: [12174-tgtc-excel.rar](12174-tgtc-excel.rar), SHA-256 `ec1facf9d505d04639eddfffa4177a914b66b838c8ba863faf435f09cea441be`.
- [Resmî Gazete PDF](https://www.resmigazete.gov.tr/eskiler/2026/12/20261230M1-1.pdf), 635 sayfa, 10.799.807 bayt, SHA-256 `c688a34d213c7b87196b38574ad236854e64bd9b8527e32be8c276228976e15a`; PDF kopyası #404 kaynak çalışmasında.
- İlk çalışma sayfası ve yalnız "474 VERGİ HADDİ" sütunu kullanıldı. Örneğin 85. fasıl dosyasındaki ikinci, eski vergi oranları tablosu okunmadı. Fasıl 77 ayrılmıştır; 1–97 (77 hariç) ve 99 toplam 97 veri dosyası. 15.838 farklı 12 haneli GTİP, 15.824 sayısal had, 14 sayısal had bulunmayan fasıl 99 kodu. 189 gerçek %0 kaydı; boş hücreler sıfır değildir.
- 31.12.2026 için #396 ve 11507 düzeltmesiyle kurulan 15.763 geçerli kod kümesi ile karşılaştırma: 154 eklenen, 79 kaldırılan, 15.684 ortak; ortak kodlarda 474 haddi değişmemiştir. Ana dalın 15.768 kaydında 11 Temmuz'da kaldırılmış 5 kod hâlâ bulunduğundan, sadece bu ham kümeye göre 84 kayıp görünür. Bu karşılaştırma korelasyon tablosu değildir.

## Görüntüden karşılaştırılan örnekler

Excel ve PDF'nin aşağıdaki satırları karşılaştırıldı. Tablodaki sayı **kanuni had**, tahakkuk oranı değildir. Diğer satırlar programla aktarılmıştır; bağımsız denetim gereklidir.

| PDF sayfası | GTİP | 474 had (%) |
|---|---|---:|
| 20 | 0201.30.10.00.00, 0201.30.90.00.00 | 250 |
| 71 | 0909.61.00.00.11, 0909.61.00.00.19 | 100 |
| 93 | 1512.11.91.00.11, 1512.11.91.00.19 | 40 |
| 122 | 2008.99.99.00.11, 2008.99.99.00.19 | 75 |
| 268 | 3907.61.10.00.00, 3907.61.90.00.00, 3907.69.10.00.00, 3907.69.90.00.00 | 50 |
| 275 | 3926.90.97.90.24, 3926.90.97.90.25, 3926.90.97.90.26 | 150 |
| 485 | 7602.00.20.00.00, 7602.00.30.00.00, 7602.00.40.00.00 | 10 |
| 501 | 8205.70.00.00.11, 8205.70.00.00.12, 8205.70.00.00.19 | 50 |
| 558 | 8504.40.83.90.21, 8504.40.83.90.22, 8504.40.83.90.23, 8504.40.83.90.24, 8504.40.83.90.29 | 40 |
| 582 | 8703.21.10.10.11, 8703.21.10.10.19, 8703.22.10.10.11, 8703.22.10.10.19 | 75 |

## Yeniden üretim

Python 3, xlrd ve RAR5 için libarchive gereklidir. ZIP desteği korunur.

```sh
python3 scripts/import-vergi-haddi.py kaynak/tgtc/2027/12174-tgtc-excel.rar \
  --yil 2027 --karar 12174 --rg '30.12.2026/33476 (1. Mükerrer)' \
  --url 'https://ggm.ticaret.gov.tr/duyurular/istatistik-pozisyonlarina-bolunmus-turk-gumruk-tarife-cetveli-karar-sayisi-12174-yayimlanmistir' \
  --sha256 ec1facf9d505d04639eddfffa4177a914b66b838c8ba863faf435f09cea441be
```

Çıktı: `data/vergi-haddi-2027.js`. Önceki `data/vergi-haddi-2026.js` ve 11507 değişim tablosu aynen korunur. 2027 İGV karar hükmü ayrıca doğrulanmadıkça %150 çarpanı veya GV+İGV tavanı gösterilmez. Sadece vergi haddi verisi ve bilgi paneli değişir; 2027 tarife ağacı ve fiilî oranlarının hazırlanması #404/#112 ile ayrı iş olup bu PR o dosyaları değiştirmez. #396 ve güncel tarife ağacıyla birleştirme/bağımsız inceleme beklenir.
