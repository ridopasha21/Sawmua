# ÖTV (I), (II), (III) sayılı listeler ve liste dışı kodlar · 2027 kontrol kaydı

Kontrol günü: 01.01.2027.

| Kaynak | SHA-256 | Sonuç |
|---|---|---|
| [GİB (I) sayılı liste](https://cdn.gib.gov.tr/api/gibportal-file/file/getFile?objectKey=PAGE/UNIVERSAL/2026/otv16122026_1sayili.pdf) (yürürlük 16.12.2026) | `ac55ef3b3430ab53364a7e5db90d1572aae2fece7abbb68c43e29cf02ca348b2` | Dosya değişmedi |
| [GİB (II) sayılı liste](https://cdn.gib.gov.tr/api/gibportal-file/file/getFileResources?objectKey=arsiv%2Fyardim-kaynaklar%2Fyararli-bilgiler%2Fozel-tuketim-vergisi-oranlari%2F31072026_II_sayili_liste.pdf) (yürürlük 31.07.2026) | `1c4400c64a50a2375860765b4ea522f53029f13dae59ef698d21e8050a534f22` | Dosya değişmedi |
| [GİB (III) sayılı liste](https://cdn.gib.gov.tr/api/gibportal-file/file/getFile?objectKey=PAGE/UNIVERSAL/2026/13122026_IIIsayili.pdf) (yürürlük 13.12.2026) | `39c444f682ccca21177d3464ca031bccde9bc54aaaa7ba594c78606a3b0fdc17` | Dosya değişmedi |
| [12185 sayılı Karar](https://www.resmigazete.gov.tr/eskiler/2026/12/20261231-3.pdf) (RG 31.12.2026/33477) | `0908b868c0e1f3f7088d2ff31275d5755dffa9266361c821bea00f0893983b1e` | (III) B'de sigara ve sayılan tütün: %40, maktu 28,0500 TL; 4.1.2027 |
| [12186 sayılı Karar](https://www.resmigazete.gov.tr/eskiler/2026/12/20261231-4.pdf) (RG 31.12.2026/33477) | `76e6e4d3b4b3b6d2ea7dcebf693cda3efa1bfe993f50802bbba08f3e972930e4` | (I) listede m.12/5 artışı Ocak–Haziran 2027'de uygulanmaz |
| [ÖTV (II) Tebliği değişikliği, Seri No 18](https://www.resmigazete.gov.tr/eskiler/2026/12/20261231M5-11.pdf) (RG 31.12.2026/33477 5. mükerrer) | `4f352d873d95947cb22911539ec960aab5491b890dcadd6b478b1d70f2d61ed2` | En az vergi: 87.03 127.800 TL, L sınıfı 38.300 TL; 1.1.2027 |

## Tarih sınırları

| Eşya | Tutar | Geçerli aralık |
|---|---|---|
| (I) akaryakıt, solvent, madeni yağ | 16.12.2026 tutarları | 30.06.2027'ye kadar |
| (II) taşıtlar | Oranlar aynı, en az vergi yeni | 31.12.2027'ye kadar |
| 2402.20; 2402.90'da sigara; 24.03 genel satırı; 2403.99.10 | %42 + 23,7404 TL | 03.01.2027'ye kadar |
| Aynı eşya | %40 + 28,0500 TL, asgari maktu 2,2953 TL | 04.01–30.06.2027 |
| Alkollü içki, bira, puro, 2403.11, 2403.19.10.00.19, 2403.19.90.00.19, makaron | Temmuz ve Aralık 2026 tutarları | 03.01.2027'ye kadar; sonrası “tutar yok” |
| 20.09 ve 22.02 (yalnız nispi) | Oranlar aynı | 2027 |

- Asgari maktu 2,2953 TL 12185'in tablosunda yok; Karar m.1/2 bu mallarda Ocak–Haziran 2027 güncellemesini kaldırdığı için GİB listesindeki tutar sürer.
- Kanun m.12/3'e göre diğer (III) tutarları Yİ-ÜFE ilan edildiği gün artar. İlanın 4 Ocak'ta olacağı resmî takvimden doğrulanamadı (site kapalı); 3 Ocak pazar olduğu için sınır ilk iş gününden önceye kondu. Yeni tutarlar GİB listesi yayımlanınca yazılacak.
- 2402.90'da 4 Ocak'tan sonra yalnız sigaranın tutarı var. GTİP kartı, Vergi Masası ve KEMT türü yine seçtirir; puro seçilince hesap yapılmaz, tutarın doğrulanmadığı yazar.
- 20.09 ve 22.02'de listenin “yalnız ambalajlanmış olanlar ve/veya toptan teslime konu edilenler” koşulu seçeneklerde yazar.

## Durum sayıları (15.838 kod)

| Durum | Kod |
|---|---|
| Listelerin hiçbirinde yok | 14.665 |
| (I): özel hesap | 279 |
| (II): özel hesap / kesin oran | 229 / 3 |
| (III): özel hesap / seçim / kesin oran / kapsam dışı | 236 / 109 / 4 / 5 |
| (IV) | 304 ([kayıt](otv-iv.md)) |
| Doğrulanmadı, kapalı ((IV) listeden) | 4 |

“Özel hesap” tutarın bulunduğu anlamına gelmez; satırı ya da tarihi olmayan kodda ekran nedenini yazar. Cetvel değişikliği kapsamı değiştirmez (Kanun m.1/2); yeni kodlar tanımlarına göre eşlendi, resmî korelasyon bulunamadı.

## Yeni ve tanımı değişen kodlarda kapsam denetimi

Ölçüt: (1) kodun dörtlü pozisyonu dört listeden birinde geçiyor mu, (2) yerine geçtiği kodun 2026 kararı aynı mı. Eski kod bağı 2027 cetvelinin karşılaştırmasından (`data/tarife/korelasyon/2026-2027.json`) gelir, resmî korelasyon değildir.

| Küme | Sonuç |
|---|---|
| 154 yeni kod | 127 uygulanmaz, 13 seçim, 2 kesin oran, 12 özel hesap |
| 127 “uygulanmaz” kodun 119'u | Dörtlü pozisyon hiçbir listede geçmiyor |
| Kalan 8 kod | Pozisyon listede var, alt kod yok; aşağıda tek tek |
| 36 tanımı değişen kod | Hepsi uygulanmaz; dörtlü pozisyonları hiçbir listede geçmiyor |
| Eski kodunun kararından ayrılan yeni kod | Yok |
| Değişmeyen “uygulanmaz” kodlar | Hepsi 2026 kararıyla aynı; birim testi tek tek karşılaştırır |

| Kod | (IV) listedeki satırlar | Neden dışarıda |
|---|---|---|
| 7013.42.00.00.11, .19 | 7013.10.00.10, 7013.22, 7013.33, 7013.41, 7013.91 | 7013.42 (ısıya dayanıklı cam) listede yok |
| 8422.30.00.00.11, .19 | 8422.11 (evde kullanılan bulaşık makinesi) | 8422.30 dolum ve kapama makineleri |
| 9405.11.90.00.11, .19 ve 9405.19.90.00.11, .19 | Eski 9405.10.50.10.11, kristal avize | Camdan olmayan eşya; kristal avize 9405.11.50 ve 9405.19.50'de |

## Denetimde bakılacaklar

1. 12185'in tablosu ve hariç kodları: 2403.11, 2403.19.10.00.19, 2403.19.90.00.19, 2403.91, 2403.99.90 yeni tutarı almamalı.
2. Seri No 18'in iki tutarı ve 12186'nın kapsadığı dönem.
3. Bölünen 8703.23.19 kodlarının motor hacmi aralığı; hafif hibrit tanımlı yeni 87.03 kodlarında motor gücünün sorulması.
4. Liste dışı örnekler: 8471.30, 6203.42, 0201.30, 2902.50, 3305.10.

## 3824.99 düzeltmesi (02.01.2027)

[GİB (I) sayılı liste, 16.12.2026](https://cdn.gib.gov.tr/api/gibportal-file/file/getFile?objectKey=PAGE/UNIVERSAL/2026/otv16122026_1sayili.pdf) (SHA-256 `ac55ef3b3430ab53364a7e5db90d1572aae2fece7abbb68c43e29cf02ca348b2`) B cetvelinde 38.24’ten tek satır vardır: “3824.99.96.90.68 Diğerleri”, 5,5107 TL/kg. Site 3824.99’un tamamını maktu sayıyordu. 2027’de öbür alt kodlar “uygulanmaz” oldu. 2024–2026 kayıtları ve (I) listenin öbür geniş önekleri 02.01.2027’de denetlendi: [kayıt](otv-i-onek.md).
