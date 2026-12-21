# ABD CBP CROSS karar seçkisi

İlk kontrol: **21.12.2026**. Sawmua, kararları yalnız bu dosyadaki ve
`kararlar.json` içindeki resmî CBP kaynaklarına dayanarak gösterir.
Bu bir tam CROSS dökümü veya otomatik senkronizasyon değildir.

| Karar | Hükümdeki HTSUS | Doğrulama kaynağı |
| --- | --- | --- |
| H157778 | 8516.32.0040 | [CBP, Vol. 49 No. 43, nihai karar](https://www.cbp.gov/sites/default/files/documents/Vol_49_No_43_Title.pdf#page=55). [Vol. 49 No. 44, ayrıca yayımlanan bildirim](https://www.cbp.gov/sites/default/files/documents/Vol_49_No_44_Title.pdf#page=3). Eski 8516.40 kodu eşleşme değildir. |
| H332598 | 7318.15.5056 | [CBP, Vol. 59 No. 2, nihai karar](https://www.cbp.gov/sites/default/files/2025-01/vol_59_no_2_complete.pdf#page=44). Önceki öneri ayrı bir karar değildir. |
| N346237 | 6913.90.5000 | [CBP CROSS karar metni](https://rulings.cbp.gov/ruling/n346237) |
| N358427 | 8414.51.9090 | [CBP karar PDF’i](https://rulings.cbp.gov/api/getdoc/ny/2026/N358427.pdf#page=1) |
| N360842 | 9505.10.2500 | [CBP CROSS karar metni](https://rulings.cbp.gov/ruling/N360842) |

## Veri güncelleme

1. [Customs Bulletin and Decisions](https://www.cbp.gov/trade/rulings/bulletin-decisions) veya resmî CROSS'tan asıl metni aç. Teklifleri değil, **nihai hükmü** incele. Karar tarihi ile duyuru/yürürlük tarihini karıştırma. Kararın kaldırılması/değiştirilmesi varsa ilgili satırı çıkar veya yeni nihai hükümle değiştir.
2. Karar numarası, karar tarihi, ürünün asıl HTSUS kodu, Türkçe ürün tanımı ve gerekçe özeti, doğrudan resmî adres ile bir satır ekle. Birden fazla nihai kodda her ürün/kod için ayrı gerekçe kullan. Sadece tartışılan kodları ve Chapter 99 ek vergi kodlarını eşleşme listesine alma.
3. Görselden bahsedilmesi, görselin herkese açık olduğu anlamına gelmez. Doğrulanmış resmî görsel yoksa fotoğraf gösterme. Bu seçkide görsel doğrulanmadı.
4. `npm test` çalıştır ve ayrı veri PR'ı aç. JS değişikliği gerekmez. UI ortak HS6 ile eşleştirir, Türk GTİP'i belirlemez; emsalden sonuç çıkarmadan önce teknik özellik ve sonraki değişiklik kontrol edilir.

CROSS portalı bu çalışma ortamında doğrudan 403 döndürdü. Resmî bülten
tam CROSS arşivi değildir. [Data.gov katalog kaydı](https://catalog.data.gov/dataset/customs-rulings-online-search-system-cross)
indirilebilir tam veri dosyası olarak doğrulanmadı, CROSS aramasına yönlendiriyor.
Tam otomasyon için CBP'den belgelenmiş bir toplu indirme/akış veya resmî
veri dosyası gerekiyor. Bu PR doğrudan CROSS isteği, proxy veya oturum
bilgisi kullanmaz. PDF'ler bu depoya kopyalanmadı.
