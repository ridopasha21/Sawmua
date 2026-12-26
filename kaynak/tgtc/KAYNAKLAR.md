# Türk Gümrük Tarife Cetveli · 2018–2025 kaynak arşivi

Bu klasör yalnız resmî kaynaktaki özgün dosyaları içerir. Ticaret Bakanlığının yayımladığı Excel paketleri önceliklidir. Bu paketler bilgi amaçlıdır; hukuki dayanak Resmî Gazete’dir. ZIP ve PDF baytları değiştirilmedi. 2019 PDF’si ardışık ikili parçalar hâlinde tutulur. Uygulama verisi üretilmedi. Tablodaki SHA-256 dosyanın özgün baytlarına aittir; Git’in blob kimliği (SHA-1) farklı bir özettir.

## Yıllık cetveller

| Yıl | Karar · Resmî Gazete tarihi / sayısı | Dosya | Özgün indirme adresi | İndirme (TSİ) | SHA-256 | Durum |
| --- | --- | --- | --- | --- | --- | --- |
| 2018 | 2017/11170 · 31.12.2017 / 30287 (3. mükerrer) | [2017-11170-rg.pdf](2018/2017-11170-rg.pdf) | [Resmî dosya](https://resmigazete.gov.tr/eskiler/2017/12/20171231m3-1.pdf) | 26.12.2026 | `b970e821c9a46db07731ec8ea30c770430d9a6eb46dc14df644845906d4bd703` | Özgün Resmî Gazete PDF’si (655 sayfa). |
| 2019 | 516 · 29.12.2018 / 30640 (mükerrer) | [516-rg.pdf (5 parça)](2019/README.md) | [Resmî dosya](https://resmigazete.gov.tr/eskiler/2018/12/20181229M1-1.pdf) | 26.12.2026 | `f7294d492a43c2e668a40dea00a7030c12cc50f2f8dc53284fc5860461f60585` | Özgün Resmî Gazete PDF’si (655 sayfa, 49.854.463 bayt). Sıralı 5 parça birleştirildiğinde dosya özeti bu satırla eşleşir. |
| 2020 | 1951 · 30.12.2019 / 30994 (1. mükerrer) | [1951-ticaret.zip](2020/1951-ticaret.zip) | [Resmî dosya](https://ticaret.gov.tr/data/5dee4b8813b876e93804be6f/2020%20TGTC%20CUMHURBA%C5%9EKANLI%C4%9EI.zip) | 26.12.2026 | `11f43a1e4010ddd4e8e30ea6997bc5280dedc0f8847f581486a054412c4fea0e` | Ticaret Bakanlığı Excel paketi. |
| 2021 | 3345 · 30.12.2020 / 31350 (1. mükerrer) | [3345-rg.pdf](2021/3345-rg.pdf) | [Resmî dosya](https://www.resmigazete.gov.tr/eskiler/2020/12/20201230M1-1.pdf) | 26.12.2026 | `69f50d1f0b0e2eaea8d7cf542b29fcc958451457643c68c1bc984b811ae67116` | Özgün Resmî Gazete PDF’si (641 sayfa). GitHub’dan geri okunan dosya resmî indirmeyle bayt bayt aynı; Git blob SHA-1: `2b945b432d3a54c261bd4b2868b6ebfd5c85f1d8`. |
| 2022 | 5045 · 30.12.2021 / 31705 (1. mükerrer) | [5045-ticaret.zip](2022/5045-ticaret.zip) | [Resmî dosya](https://ticaret.gov.tr/data/61cf0ec413b8765ea8d727bd/Ek_2022.zip) | 26.12.2026 | `fd3c23ee2ecfab0b28c90373fd34484318b9b113b5f7498804b84228139f5e93` | Bakanlığın bilgi amaçlı ortak paketi. TGTC eki arşivde `2022 TGTC TASLAK.7z` adıyla; İthalat Rejimi ve İGV dosyaları da aynı ZIP’te. Hukuki dayanak [Resmî Gazete nüshası](https://www.resmigazete.gov.tr/eskiler/2021/12/20211230M1-1.pdf). |
| 2023 | 6622 · 30.12.2022 / 32059 (1. mükerrer) | [6622-ticaret.zip](2023/6622-ticaret.zip) | [Resmî dosya](https://ticaret.gov.tr/data/5dee4b8813b876e93804be6f/2023%20TGTC.zip) | 26.12.2026 | `98df893f8c4a80b6c3744f9abdf2ef8300a22164f8865663da5437a054b676b5` | Ticaret Bakanlığı Excel paketi. |
| 2024 | 8040 · 30.12.2023 / 32415 (1. mükerrer) | [8040-ticaret.zip](2024/8040-ticaret.zip) | [Resmî dosya](https://ticaret.gov.tr/data/5dee4b8813b876e93804be6f/2024%20TGTC%20CUMHURBA%C5%9EKANLI%C4%9EI%20-web.zip) | 26.12.2026 | `ebfbc49d6d523eec578a1f45088f80b3e08eda27a6b1d622115f36b8032b352f` | Ticaret Bakanlığı Excel paketi. |
| 2025 | 9376 · 30.12.2024 / 32768 (1. mükerrer) | [9376-ticaret.zip](2025/9376-ticaret.zip) | [Resmî dosya](https://ggm.ticaret.gov.tr/data/6772965513b8761ad08157e9/2025%20TGTC.zip) | 26.12.2026 | `e8cbb970d13fe575be92e93ddda0e9635d3a6fbe73f6595c841f09ce553b3d9d` | Ticaret Bakanlığı Excel paketi. Karar sayısı [Resmî Gazete fihristinden](https://www.resmigazete.gov.tr/eskiler/2024/12/20241230M1.htm) doğrulandı. |

## 2019 PDF’sini birleştirme

Deponun kök dizininde Bash veya Git Bash ile çalıştır. Komut varsa yerel `516-rg.pdf` dosyasının üzerine yazar.

```bash
cd kaynak/tgtc/2019
cat 516-rg.pdf.parca-{01,02,03,04,05} > 516-rg.pdf
printf '%s  %s\n' f7294d492a43c2e668a40dea00a7030c12cc50f2f8dc53284fc5860461f60585 516-rg.pdf | sha256sum -c -
```

`516-rg.pdf: OK` çıktısı, dosyanın tablodaki özgün SHA-256 değeriyle eşleştiğini gösterir. Parça özetleri [2019 kaynak notunda](2019/README.md).

## Cetveli doğrudan değiştiren ara kararlar

| Yıl | Karar · Resmî Gazete tarihi / sayısı | Dosya | Özgün indirme adresi | İndirme (TSİ) | SHA-256 | Durum |
| --- | --- | --- | --- | --- | --- | --- |
| 2020 | 2533 · 13.05.2020 / 31126 | [2533-rg.pdf](2020/2533-rg.pdf) | [Resmî dosya](https://www.resmigazete.gov.tr/eskiler/2020/05/20200513-12.pdf) | 26.12.2026 | `f034dc045d5c8c8f664548058149c6c71a8e8e524448275ba46936677aa3c66a` | 1951 cetveline değişiklik ve İthalat Rejimi Kararına ek karar. |
| 2020 | 2584 · 01.06.2020 / 31142 | [2584-rg.pdf](2020/2584-rg.pdf) | [Resmî dosya](https://resmigazete.gov.tr/eskiler/2020/06/20200601-2.pdf) | 26.12.2026 | `09dec7999d8747f2983feb80950d3e8525be681d57985ee5d7dfd95f881a7764` | 1951 cetveline değişiklik ve İthalat Rejimi Kararına ek karar. |
| 2021 | 3685 · 20.03.2021 / 31429 | [3685-rg.pdf](2021/3685-rg.pdf) | [Resmî dosya](https://resmigazete.gov.tr/eskiler/2021/03/20210320-25.pdf) | 26.12.2026 | `defdd3b0e6719676f8702223dc2d2900814eb49f2d0d85f068d54d3a9f16b0f2` | 3345 cetvelinde değişiklik. |
| 2024 | 9010 · 10.10.2024 / 32688 | [9010-rg.pdf](2024/9010-rg.pdf) | [Resmî dosya](https://resmigazete.gov.tr/eskiler/2024/10/20241010-14.pdf) | 26.12.2026 | `ad0386819727eb831122ca31d03ea4e2b1da794fa3d662a9d37f2fd8e46ac63c` | 8040 cetvelinde 60. fasılda değişiklik. |

Yukarıdaki ara kararlar Resmî Gazete kayıtlarında tespit edilebilen belgelerdir. Başka bir ara karar bulunmadığına dair kesin tespit değildir. Yalnız vergi oranını veya tedbir listesini değiştiren, cetvelin kendisini değiştirmeyen işlemler bu arşivin kapsamında değildir.
