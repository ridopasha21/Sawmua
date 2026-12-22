# SAWMUA 3.0 · Denetim ve tasarım notu (22.12.2026)

Dal: `gelistirme/sawmua-3-kontrol-masasi`. Yayımlanmadı; `main` için proje sahibinin açık onayı gerekir.

## Denetim bulguları

| Önem | Bulgu | Durum |
|---|---|---|
| Yüksek | Genel vergi (`vergi/`), alkol/tütün (`alkol-tutun/`), altın (KEMT penceresi) ve 235/3 (`yolcu/`) ayrı ekranlarda, ayrı kurallarla çalışıyordu; aynı eşya birden çok kez giriliyordu | Çözüldü: `hesap/` |
| Yüksek | Gümrüklenmiş değer için pencere açma, “Hesapla”, vergilerin tamamı onayı ve aktarma gerekiyordu | Çözüldü: masada canlı sonuç, tek düğmeyle ekleme |
| Yüksek | **KEMT’te menşe ülke seçilince GV ülke sütunundan, İGV ise “Diğer Ülkeler”den geliyor.** Örnek: 8516.32.00.00.11, Almanya, 11.000 TL: GV %0, İGV %30. Aynı kodda 3351 Ek-1 ülke sütunu (Araştırma’nın gösterdiği) İGV %0 | Masa doğru sütunu kullanır (14.084,40 TL). KEMT’te **değiştirilmedi**, karar bekliyor |
| Orta | Genel vergi sayfası yenilenince kalemler siliniyordu | Çözüldü: masada kalemler sekmede saklanır |
| Orta | KEMT’te ilk ekran uzun Excel bölümüydü; eşya tablosu ve “Kalem ekle” telefonda birkaç ekran aşağıdaydı | Çözüldü: tablo başa alındı |
| Orta | KEMT kalem penceresinde sonuç ve kaydet düğmeleri formun sonundaydı | Çözüldü: kaydırırken görünür |
| Orta | Telefonda alt menüde yedi küçük düğme (yaklaşık 10 px yazı) | Çözüldü: beş düğme ve “Tümü” |
| Düşük | Boş uyarı kutuları renkli şerit olarak görünüyordu | Çözüldü |
| Bilgi | Otomatik oranlar 31.12.2026’ya kadar doğrulandı. 1.1.2027 için oranlar kendiliğinden gelmez | Bekleniyor (yıl sonu güncellemesi) |

## Vergi Masası (`hesap/`)

- Hesabı `kemt/calculate.js` yapar; o dosya değişmedi. `modules/hesap-motoru.js` girdiyi hazırlar, her verginin kaynağını (Otomatik, Menşe, Seçim, Elle, Yok, Eksik) ve eksik bilgiyi bildirir.
- “Hesapla” düğmesi yoktur; sonuç her tuşta yenilenir. Elle yazılan KDV onay istemeden hesaba girer ve “Elle” etiketi alır.
- Altı ana verginin tamamı belirli ve esas CIF ise gümrüklenmiş değer yazılır. Biri bile eksikse değer “—” kalır, neyin eksik olduğu yazılır.
- Dipnotla gelen EMY (çay, binek otomobil gibi) sıfır sayılmaz; tutar veya açıkça 0 istenir.
- Altında külçe düşümü eksikse KDV ön hesaptır. “Düşümsüz, matrahı doğruladım” KEMT’teki mevcut kullanıcı seçiminin karşılığıdır.
- 235/3 toplamı `modules/yolcu.js` → `ikiKat` ile bulunur. EMY, TRT, kültür kesintisi ve diğer yükümlülük bu toplama girmez, ekranda yazılır.
- “KEMT varakasına aktar” yalnız tamamlanmış kalemleri belgeye ekler; var olan KEMT satırlarına dokunmaz. Olay tarihi doldurulmaz.
- Oran bulunamayan tarih veya kodda önceki yılın oranı taşınmaz.

## Görsel dil: 3D Control Desk

- Belirteçler `panel.css` içinde; bütün sayfalar aynı katman, tuş ve oyuk alan stilini kullanır. Dış yazı tipi veya kütüphane yok.
- Vergi kulesi (`hesap/kule.js`): CIF’in üzerine matrah sırasıyla dizilen izometrik SVG. Yükseklikler tutarla orantılıdır. Rakamlar animasyonlu sayılmaz; hep gerçek değer yazılır.
- `prefers-reduced-motion` açıkken hareket yoktur. Dokunmatikte hover’a bağlı işlev yoktur.

## Ölçümler

- Birim testleri 373/373 (15’i yeni). Tarayıcı testleri: tam koşuda 111/116; kalan 5 test (4 Sörf, 1 Yolcu) 5 saniyelik beklemeyi aştı, 25 saniye beklemeyle hepsi geçti. Sörf’te aynı türden hatalar değişiklikten önce de vardı (106/109).
- 320–1920 px arasında yatay taşma yok.
- 6 kat yavaşlatılmış işlemcide bir tuşun hesabı ve çizimi ortanca 57 ms, en çok 75 ms.

## Açık kararlar (proje sahibi)

1. KEMT’te menşe seçilince İGV de ülke sütunundan gelsin mi? İmzalanan belgeyi etkiler.
2. `vergi/` ve `alkol-tutun/` duruyor (Excel’den toplu hesap, çay EMY’si ve yolcu miktar sınırı için). Masaya taşınıp kaldırılsın mı?
