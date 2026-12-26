# SAWMUA: kapsam, yetki ve kesinlik ifadeleri taraması

Esas alınan sürüm: `a963a2be` (25.12.2026). Bu çalışma 22 sayfa girişinin arayüz metnini, ilgili ortak modülleri ve bu bulguların tekrarlandığı eğitim/örnek verilerini kapsayan ilk risk taramasıdır. Bütün tarife kayıtlarının veya her mevzuat cümlesinin ayrı ayrı doğrulandığı anlamına gelmez.

## Doğrulanan ve düzeltilen noktalar

| Ekran | Sorun | Düzeltme ve dayanak |
| --- | --- | --- |
| Hızlı Kargo | Normal detaylı beyan ile operatörün bu beyanı verme yetkisi tek seçenek gibi gösteriliyordu. | [Ayrı PR #302](https://github.com/ridopasha21/Sawmua/pull/302). [Bakanlık SSS soru 3](https://ticaret.gov.tr/gumruk-islemleri/sikca-sorulan-sorular/bireysel/posta-ve-hizli-kargo-muafiyeti) ve [GY m.561](https://www.mevzuat.gov.tr/MevzuatMetin/yonetmelik/7.5.13472.htm). |
| Yolcu, Bilgi Bankası, eğitim ve oyunlar | Yaş belirtilmeden tütün/alkol miktar sınırında sonuç olumlu çıkabiliyordu. Açıklamalar bazı ekranlarda tam 18 yaşı dışarıda bırakacak biçimde okunuyordu. | Eksik yaş sonucu bekletir. [Bakanlık Yolcu SSS soru 6](https://www.ticaret.gov.tr/gumruk-islemleri/sikca-sorulan-sorular/bireysel/yolcu-muafiyetleri) uyarınca 18 yaşın altındakiler yararlanamaz. Aktarılan karar metnine dokunulmadı. |
| Vergi Masası | “Her durumda %0” ifadesi, ÖTV’nin uygulanmamasıyla doğrulanmış kaydın bulunmamasını ayırmıyordu. | İfade eşya, GTİP ve tarihle sınırlandı. Kayıt eksikse sıfır denmez. Vergi oranı ve hesap motoru değişmedi. |
| Araştırma, GTİP Kartı, sınıflandırma kontrolü, tanıtım | BTB’nin kime karşı, hangi işlemde ve neyle sınırlı bağlayıcı olduğu açık değildi. | [GK m.9/2–3](https://www.mevzuat.gov.tr/MevzuatMetin/1.5.4458.htm) ayrımı eklendi. Aynı kod, kelime veya fotoğraf eşleşmesi eşyanın aynı olduğunu kanıtlamaz. |
| Ortak ithalat izni açıklaması | GTİP listesinde bulunmama belge aranmadığı, kamu ithalatı ise istisnasız izin gerektiği izlenimi veriyordu. | Eşya, rejim, kurum kapsamı ve istisnalar ayrı belirtildi. [Ticaret Bakanlığı 2026 tebliğleri](https://ticaret.gov.tr/ithalat/ithalat-mevzuati/ithalat-rejimi-karari-igv-karari-ve-ithalat-tebligleri/4-ithalat-tebligleri-2026-yili), İthalat 2026/5 m.3 ve İthalat 2026/15 m.5. |

## Tarama kapsamı ve sınırlar

- Ana sayfa, tanıtım, Eğitim, Akademi, oyunlar: öğretici kısa hükümlerde yaş, kaynak ve bağlayıcılık ayrımı.
- Yolcu, Kargo, Taşıt, Muayene/TEV, Mevzuat: uygulanır/uygulanabilir, kanuni şart, yetki, kapsam, başvuru ve geçerlilik ifadeleri.
- Araştırma, GTİP Kartı, Sörf, Tarife, tarih karşılaştırması ve sınıflandırma kontrolü: emsal/kesin sonuç ve kayıt yok/uygulanmaz ayrımı.
- Vergi Masası, Hesap, KEMT, Alkol/Tütün, Kıymet ve Menşe: eksik bilgi, otomatik oran, özel matrah, hesap veya belgenin niteliği.
- Birincil kaynakla doğrulanmayan yorum veya yeni oran eklenmedi. Bu PR canlıda olmayan Hukuki Güvence modülünü değiştirmez.
