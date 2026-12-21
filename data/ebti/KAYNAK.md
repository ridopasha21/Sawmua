# Avrupa Komisyonu EBTI verisi

- [Resmî kamu araması](https://ec.europa.eu/taxation_customs/dds2/ebti/ebti_consultation.jsp?Lang=en) → “Download All BTIs” ([indirme adresi](https://ec.europa.eu/taxation_customs/dds2/ebti/ebti_export_management.jsp?message=extractFull)).
- **İndirme ve anlık arşiv tarihi:** 21.12.2026 (Türkiye saati). Dört yıllık CSV'nin ZIP CRC kontrolü ve SHA-256 değerleri: [index.json](./index.json). Bu tarih Türkiye tarife ya da vergilerinin yürürlük tarihi değildir.
- Arşivde VALID ve anlık tarihte başlangıç–bitiş aralığına giren kayıtlar karar numarasıyla tekilleştirildi. Ana dizin altı haneli HS başına karar adedini içerir. Fasıl blokları yerel gösterim için kısa alıntılı örnek karar verir; tüm kararların metni taşınmaz. İsim, adres ve gizli alan aktarılmaz. Kaynak CSV'leri depoda yayımlanmaz.
- Görsel dosyaları depoya kopyalanmaz. `fotograf.json` yalnızca resmî karar sayfasından doğrulanmış, resim olarak açılmış resmî küçük görselleri listeler. Görsel eşleştirmesi tüm kararları kapsamaz; tam karar bağlantısı diğer kaynak görsellerini de açar.
- Eşleşme HS6 bazında emsaldir. AB kodu Türkiye GTİP'inin yerine geçmez. Arşivde kayıt çıkmaması karar bulunmadığına veya alınamayacağına kanıt değildir.
- Yenileme: resmî ZIP'ten son dört yıllık CSV'leri çıkar, `python scripts/import-ebti.py YYYY-MM-DD /CSV/DIZINI`, görselleri resmî karar bağlantısından doğrula ve mevcut tests/ebti.test.js kapsam testini çalıştır.
- ABD CROSS bu veri paketine dahil değildir. [CBP'nin kamu araması](https://rulings.cbp.gov/home) ayrı sunulur. Resmî toplu akış ve fotoğraf kaynağı doğrulanmadan ABD verisi bir filtreye bağlanmaz.
