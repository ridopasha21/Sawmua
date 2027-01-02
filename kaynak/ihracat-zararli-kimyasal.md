# Bazı Zararlı Kimyasalların İhracatı ve İthalatı Hakkında Yönetmelik (RG 28.01.2023/32087)

[Mevzuat Bilgi Sistemi metni](https://www.mevzuat.gov.tr/mevzuat?MevzuatNo=40050&MevzuatTur=7&MevzuatTertip=5), kontrol 02.01.2027: değişiklik kaydı yok, yürürlükte. İlk metin [RG 28.01.2023, 20230128-1.htm](https://www.resmigazete.gov.tr/eskiler/2023/01/20230128-1.htm). Yürürlük: yayımdan 6 ay sonra (m.25), 28.07.2023.

Ekler:

- [Resmî Gazete, 20230128-1-1.pdf](https://www.resmigazete.gov.tr/eskiler/2023/01/20230128-1-1.pdf) (görüntü, 29 sayfa), SHA-256 `93c20578cfd76443e9d262a88e89c132d6a0624e3e8b6c93b27b1c0743e13855`. Ek-1 s. 1–15, Ek-2 s. 16–21, Ek-6 s. 26–28.
- [MBS, 7.5.40050-ek.docx](https://www.mevzuat.gov.tr/MevzuatMetin/yonetmelik/7.5.40050-Ek.docx) (metin), SHA-256 `31a866106732ec4fdceec5a85fc41fc1a9ccdc37ff23a6b8c88a38e9b01c50c9`. Kodlar buradan makineyle okundu.
- Karşılaştırma: PDF harf tanımayla okundu. 191 farklı koddan 190'ı, 439 CAS numarasından 429'u iki dosyada da bulundu; kalanlarda harf tanıma hatası olabilir, satır satır gözle bakılmadı. CAS numaralarının hepsi kendi kontrol basamağına uyuyor.

## Karta giren

| Ek | Satır | Kart |
|---|---|---|
| Ek-6, m.14 | 31 | `Z1`, yasak |
| Ek-2, m.8, 13, 17 | 50 | `Z2`, bildirim ve ön bildirimli kabul |
| Ek-1, m.8, 17 | 294 | `Z3`, bildirim |

- Ekin kod sütunu CN, HS ve GTİP karışıktır, çoğu 6–8 hanelidir. 12 haneli resmî eşleştirme bulunmadı; kart “Ek’teki kod, eşya kapsamı teyit edilmeli” der. Aynı kodda eski ya da aday kayıt da varsa ayrıca “Doğrulanmadı” satırı yazılır.
- Kod kimyasalı tek başına göstermez; bu yüzden sonuç hep “şartlı”dır, kimyasalın adı ve CAS numarası yazılır.
- **Kodu bugünkü cetvelde olmayanlar “Doğrulanmadı”:** 2842.90.80, 2909.30.38, 2915.90.70, 2917.39.95, 2929.90.00, 2930.90.98, 2931.00.00, 2931.39.90, 3824.90. Bugünkü kod cetveldeki addan bulundu (`zararliEski`). 2930.90.98'deki 32 Ek-1 maddesi yalnız “Diğerleri” satırına (2930.90.95.90.68) bağlandı; tetradifon ayrıca sülfonlara.
- **Ekte bu kodla yazmayan ama cetvelin adıyla andığı eşya “Doğrulanmadı”:** kadmiyum, kurşun ve arsenik bileşikleri; karbofuran (2932.96), PFOS tuzları (2904.35), lindan karışımları (3824.85), kısa zincirli klorlu parafin karışımları (3824.89), tris-aziridinil-fosfinoksit.
- **3808 pozisyonunda** ek kod yazmasa da “Doğrulanmadı” hatırlatması vardır: listedeki kimyasalı içeren, etiketlemeye tabi karışım da bildirime tabidir (m.8/1).

## Ekten farklı aktarılan

- Aynı satırda hem dar hem geniş kod varsa dar olan alındı: bromodifenil eterlerde 2909.30, kısa zincirli klorlu parafinlerde 3824.99.
- Ek-2'deki toz formülasyonun (benomil, karbofuran, tiram) bileşen kodları (2933.99, 2932.99, 2930.30) alınmadı, yalnız 3808 kodları alındı.
- Ek-1'de kodu olmayan 8 madde ile kod yerine CAS yazılmış sikloat koda bağlanmadı; “Koda bağlanamayan maddeler”dedir (`Z0`).

Sınırlar: kategori ve kullanım kısıtı sütunları (BKÜ, BÜ, S; Y, K), ülke kararları (ÖBK genelgesi), Ek-7 transit bildirimi ve ithalat yönü işlenmedi. Ticaret Bakanlığının m.13/2'ye göre belirlediği ayrı bir GTİP listesi aranmadı.

[Aktarım](../data/zararli-kimyasal.js), [ihracat satırı](../data/ihracat-kontrol.js).
