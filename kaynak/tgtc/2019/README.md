# 2019 Türk Gümrük Tarife Cetveli (516 sayılı Karar)

29.12.2018 tarihli, 30640 sayılı mükerrer [Resmî Gazete’nin özgün PDF’si](https://resmigazete.gov.tr/eskiler/2018/12/20181229M1-1.pdf). Boyut: 49.854.463 bayt. İlk dört dosya 10.000.000’ar bayt, son dosya 9.854.463 bayt. Bunlar PDF sayfa grupları değil, özgün dosyanın ardışık ham baytlarıdır.

## Birleştir ve doğrula

Bu klasörde Bash veya Git Bash ile çalıştır:

```bash
cat 516-rg.pdf.parca-{01,02,03,04,05} > 516-rg.pdf
printf '%s  %s\n' f7294d492a43c2e668a40dea00a7030c12cc50f2f8dc53284fc5860461f60585 516-rg.pdf | sha256sum -c -
```

`516-rg.pdf: OK` çıktısı, birleştirilen dosyanın [kaynak kaydındaki](../KAYNAKLAR.md) SHA-256 ile eşleştiğini gösterir. Komut mevcut `516-rg.pdf` dosyasının üzerine yazar. Birleştirilen PDF’yi depoya ayrıca eklemek gerekmez.

### Parçaların SHA-256 değerleri

```text
21703ce8acbd1dff1b577b072c0572b02ae4ce712fa6730da613dcb6a4de8549  516-rg.pdf.parca-01
4d6142fc24c9b7f1810c0345dbdbde196698442761b5e83f46e6c8798af7948c  516-rg.pdf.parca-02
897c16f0178313ff50a5e1b723fa61a353a7e83fad985040ee934061ca867098  516-rg.pdf.parca-03
7d7f16a5b185144b8e5d09edaa7232b18f24ae40fde04d9ca64d21cc36c1ae4b  516-rg.pdf.parca-04
b4fefba5b1ba243fab7c520e2d6a2a6ad83c40761a9467a5808f915ac1d62f27  516-rg.pdf.parca-05
```
