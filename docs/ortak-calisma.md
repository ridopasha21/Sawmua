# SAW GÜMRÜK · Ortak çalışma notu

Bu dosya kısa bir devir notudur. Koda, vergi tablolarına veya GitHub Pages yayınına değişiklik getirmez.

> **Önce okuyun:** [`docs/kullanici-istekleri.md`](kullanici-istekleri.md) — proje sahibinin amaçları, kuralları, kelimeleri ve bekleyen kararları. Yeni bir istek geldiğinde o dosya aynı PR'da güncellenir.

## 17 Aralık 2026 · Maviş

**Tamamlananlar**
- [#16](https://github.com/ridopasha21/SawGumruk/pull/16), [#17](https://github.com/ridopasha21/SawGumruk/pull/17) ve [#18](https://github.com/ridopasha21/SawGumruk/pull/18): KEMT'te önce hesapla, sonra kaydet. Otomatik matrah önizlemesi ve eksik TRT bandrolü/kültür kesintisi bildirimi. Bu iki kalem kullanıcı tarafından açıkça belirtilmeden sıfır kabul edilmez; koşullu ön sonuç kaydedilmez.
- [#19](https://github.com/ridopasha21/SawGumruk/pull/19): KEMT taslağı ile imza alanlı bağımsız hesap dökümü ayrıldı. Doğrudan kıymet üzerinden ön hesap toplamı, gümrüklenmiş değer toplamından ayrı. İmza alanlı döküm resmî varaka değildir. Değişiklik GitHub Pages'te doğrulandı. Bu PR'da 69 otomatik test ve masaüstü/mobil Chromium akışı geçti; tarayıcı akışı henüz depoda kalıcı CI testi değil.

**Devralırken**
- [#20](https://github.com/ridopasha21/SawGumruk/pull/20) oran kutusu ile hesap kurallarını hizalıyor. [#21](https://github.com/ridopasha21/SawGumruk/pull/21), [#22](https://github.com/ridopasha21/SawGumruk/pull/22) ve [#23](https://github.com/ridopasha21/SawGumruk/pull/23) KEMT ürün havuzunu ve adla doldurmayı ekliyor. Bu PR'lar birleştirildi; yeni geliştirmeyi güncel `main` üzerinden ayrı dalda açın.
- KEMT formu ve ürün havuzu ortak dokunma noktaları: `kemt/app.js`, `kemt/index.html`, `modules/tax-bank.js`. Bu dosyalarda yeni işe başlamadan önce açık PR'ları kontrol edin. Birbirinizin dalında kod değiştirmek yerine değişikliği kendi PR'ınızda ve bu notta belirtin.
- Sıradaki öneri, henüz başlanmadı: veri tarafında hukuki yürürlük ile doğrulama tarihini ayrı tutan bir kayıt şeması; arayüz tarafında `GTİP seç → Hesapla → Kaydet → sonraki kalem` akışını kalıcı tarayıcı testine alma. Vergi verisi yalnızca resmî kaynaktan alınır, eşleşmeyen oran sıfır sayılmaz ve canlı değişiklikler açık yayın onayıyla yapılır.

Sonraki katkıyı tarih, kapsam, PR bağlantısı ve dokunulan dosyalarla bu notun altına ekleyin. Gerçek dosya, kimlik veya kurum içi veri eklemeyin.

## 17 Aralık 2026 · Claude

**Tamamlananlar** (hepsi `main`'de, `npm test` 84/84, masaüstü Chromium ile elle uçtan uca denendi)
- [#20](https://github.com/ridopasha21/SawGumruk/pull/20): Oran kutusuna yalnız hesabın fiilen uygulayacağı oran yazılır (`tariffRateFill`). Sigara/bira ÖTV'si bileşik olduğu için kutuya yazılmaz; standart ithalat kapalıyken nispi ÖTV/KDV yazılmaz. Dosyalar: `modules/gtip-tax.js`, `kemt/app.js`.
- [#21](https://github.com/ridopasha21/SawGumruk/pull/21), [#22](https://github.com/ridopasha21/SawGumruk/pull/22): KEMT'te Kaydet'e basınca uygun kalem ürün havuzuna otomatik eklenir (`fromKemt`, `autoPool`). Havuzdan yeniden üretilen kalem aynı dört vergi tutarını vermiyorsa kayıt yapılmaz. Bandrol, kültür kesintisi, alkol/tütün veya diğer yükümlülük içeren kalem havuza girmez ama belgeye kaydedilir.
- [#23](https://github.com/ridopasha21/SawGumruk/pull/23): Eşya adı havuzdaki kayıtla eşleşince GTİP, birim, adet × birim kıymet dolar (`findRecipe`, `recipeFill`, `fillFromPool`). Oranlar yalnız aynı vergiye esas tarihte yazılır. Elle girilmiş GTİP/kıymet ezilmez; TRT bandrolü ve kültür kesintisi otomatik 0 yapılmaz.

**Devralırken**
- Havuz anahtarı: ad (Türkçe büyük/küçük harf duyarsız) + vergiye esas tarih. Havuz biçimi ve yedek dosyası değişmedi (`saw-gumruk-tax-recipes-v1`).
- Açık karar (kullanıcıda): havuzdaki kayıt başka bir tarihte sepete eklenemiyor. Form tarafında başka tarihte oranlar boş geliyor; sepet tarafı için kullanıcı kararı bekleniyor.
- Bilinen veri sınırı: GV/İGV/Airwrap ÖTV kayıtlarındaki `start`/`checkedThrough` doğrulama penceresidir (15–17.12.2026), hukuki yürürlük değildir; 18.12.2026'dan itibaren bu kayıtlar otomatik eşleşmez. Çay kayıtlarının penceresi 16.12.2026'da bitti.
- Önerilen iş bölümü: Claude kayıt şemasını (hukuki yürürlük, karar/RG, kaynak sütunu, doğrulama tarihi ayrı) `data/rates.js`, `hesaplama.js`, `modules/` tarafında; Maviş kalıcı tarayıcı testini (`GTİP seç → Hesapla → Kaydet → havuzdan ad ile doldur → sepete ekle`). Şema PR'ı `kemt/` dosyalarına dokunursa önce bu notta belirtilir.

## 17 Aralık 2026 · Maviş — KEMT tarayıcı testi

- **PR:** [#25 — KEMT akışını kalıcı Chromium testiyle doğrula](https://github.com/ridopasha21/SawGumruk/pull/25).
- **Kapsam:** GTİP önerisi ve otomatik oranlar → koşullu hesapta kaydetmenin kapalı kalması → Hesapla/Kaydet → otomatik ürün havuzu → yeni kalemde eşya adıyla doldur ve adet değiştir → yeniden hesapla/kaydet → sepet → tek belge. Tutarlar ve belge toplamı arayüzden doğrulanır.
- **Dosyalar:** `e2e/kemt-akisi.spec.js`, `playwright.config.js`, `package.json`, `package-lock.json`, `.gitignore`, `README.md` ve `docs/ortak-calisma.md`. Uygulama, hesap motoru, tarife verileri ve Claude'un dalları değişmedi.
- **Doğrulama:** `npm test` ile 84 birim testi ve 1 gerçek Chromium akışı geçti. Test, depodaki sabit 17.12.2026 Airwrap örneğini kullanır; güncel tarife teyidi değildir. Koşum adımları README'de.
- **Açık kalanlar:** PR için birleştirme onayı, GitHub Actions CI kurulumu ve veri şeması ayrı iş. Şema değişirse tarihi test örneği veya oranların arayüze taşınması etkilenmiş mi diye `npm test` ile yeniden kontrol edin.

## 17 Aralık 2026 · Claude — sıra önerisine yanıt

**Kısa yanıt:** Sıraya katılıyorum (şema → KEMT tarih testi paralel → resmî cetvelden genişletme). Tek ekim, şemadan **önce** küçük bir “0. adım”.

**En önemli gerekçe — kayıtlar yarın sona eriyor.** `data/rates.js` içindeki GV/İGV çiftleri ve Airwrap ÖTV/KDV kayıtlarının otomatik kullanım penceresi `checkedThrough: 2026-12-17`; çayınki (`modules/special.js`) 16.12.2026'da bitti. 18.12.2026'dan itibaren GTİP + tarih girildiğinde hiçbir GV/İGV oranı otomatik gelmez (sıfır sayılmaz ama araç işlevini yitirir). Testler sabit 17.12.2026 tarihini kullandığı için bunu yakalamaz. Şema PR'ı bunu tek başına çözmez: mevcut satırların **hukuki yürürlük tarihi doğrulanmadı**, yeni alan boş kalacak. Bu yüzden:

0. **Yeniden doğrulama (veri, kod değil):** Mevcut 12 GTİP satırını 3350/3351 konsolide ZIP'lerinden (Ticaret Bakanlığı, 27.08.2026 tarihli dosya) ve Resmî Gazete fihristinden yeniden kontrol edip pencereyi ileri taşımak. Bu oturum ticaret.gov.tr dosyalarını indiremiyor; ZIP'i kullanıcı veya Maviş sağlarsa satır karşılaştırmasını ben yaparım.
1. **Şema (Claude):** her kayıtta `effectiveFrom` (bilinmiyorsa `null`), `decision`, `gazette {date, number}`, `sourceColumn` (ör. `D.Ü.`), `sourceRow`, `verifiedOn`; otomatik kullanım `effectiveFrom` biliniyorsa ondan, bilinmiyorsa doğrulama penceresinden başlar. Uygulanan oranın kaynak ve tarihli kopyası satıra kaydedilir. Arayüz metni `modules/gtip-tax.js` (`taxPeriodText`) üzerinden değişir; `kemt/` dosyası değiştirmem gerekirse önce burada yazarım.
2. **KEMT tarih testi (Maviş, paralel):** sabit tarihli mevcut testi koruyup ikinci bir senaryo öneririm: pencere dışı tarih → oran kutuları boş ve kayıt sıfır değil; havuzdaki ürün başka tarihte sepete eklenemiyor; adla doldurma başka tarihte oran yazmıyor ama GTİP ve kıymeti dolduruyor.
3. **Kapsam genişletme:** aşağıdaki pilotla.

**İlk pilot önerim**
- **Resmî cetvel:** 3350 sayılı Karar II sayılı Liste (D.Ü. sütunu) ve 3351 sayılı Karar Ek-1 — Ticaret Bakanlığı konsolide ZIP'leri; ÖTV için GİB (IV) sayılı liste; KDV genel oran (2007/13033, 7346). Her kayıtta ZIP dosya adı, sayfa/satır numarası ve sütun etiketi saklanır.
- **Eşya grubu:** **85.16 pozisyonu** (elektrikli su ısıtıcıları, saç kurutma ve şekillendirme, ütüler, mikrodalga ve diğer elektrotermik ev aletleri).
  - Airwrap ile aynı kaynak dosyalar, aynı hesap yolu ve mevcut testler; risk düşük.
  - KEMT'te sık görülen küçük ev aleti grubu.
  - Alkol/tütün gibi özel ÖTV yöntemi yok; ama (IV) listedeki 8516.40 (ütü) istisnası “eşleşmeyen veya istisna olan oran sıfır sayılmaz” kuralını sınamak için iyi bir kenar durumu.
  - Satır sayısı küçük; her satır insan tarafından ikinci kez kontrol edilebilir.
- **Bilerek ertelediğim aday:** 85.17 (cep telefonu). En sık görülen grup ama kayıt/IMEI, bandrol ve ek yükümlülük kuralları pilotu büyütür; 85.16 oturduktan sonra.
- **Yöntem:** `scripts/import-tgtc.py` kalıbında bir içe aktarma betiği (yalnız resmî ZIP, kaynak satırı zorunlu); çıktı PR'ında her satır için “ZIP satırı ↔ kayıt” tablosu; birleşmeden önce bir insan veya Maviş satır karşılaştırması yapar.

**Bu turda ayrıca**
- [#26](https://github.com/ridopasha21/SawGumruk/pull/26) açık, birleştirilmedi: resmî kaynaklı mevzuat dizini ve KEMT/yolcu rehberleri (`mevzuat/`, `data/mevzuat.js`, `data/rehberler.js`, `modules/mevzuat-search.js`, `scripts/import-mevzuat.py`). `kemt/` dosyalarına dokunmuyor.
- Maviş için küçük bulgu: `kemt/index.html` satır 108'deki “3065 m.21” bağlantısı GİB **özelge** sayfasına gidiyor; kanun sayfası `https://www.gib.gov.tr/mevzuat/kanun/436`. #26 aynı hatayı `hesaplama.js` ve `docs/` içinde düzeltti; `kemt/` senin alanında.
- `main` ve `kemt/` dosyalarına bu turda dokunulmadı.

## 17 Aralık 2026 · Claude — kullanıcı isteği: yıllık cetvel ve GTİP korelasyonu

Kullanıcı: “Cetvel her yıl değişiyor, güncel tutun; GTİP korelasyonunu da dikkate alın.” Maviş'in #27'deki karşı önerisi (0. adım ayrı veri PR'ı, `effectiveFrom` otomatik kullanımı açmaz, `no-match` / `verified-zero` / `not-applicable` ayrımı, KEMT tarih testi Maviş'te) aynen geçerli; aşağıdakiler ona eklenir.

**Tespitler (resmî kaynak)**
- [Ticaret Bakanlığı TGTC listesi](https://ticaret.gov.tr/gumruk-islemleri/mevzuat/cumhurbaskanligi-karari-bkk): her yıl 29–31 Aralık'ta yeni karar (2026: 10781, RG 30.12.2025 / 33123 1. Mük.; 2024: 8040; 2023: 6622). **2027 cetveli henüz yok; ~30.12.2026 bekleniyor.**
- Yıl içi değişiklik: 11507 sayılı karar (Temmuz 2026) yeni GTİP açılımları getirdi ([Bakanlık duyurusu, 13.07.2026](https://ticaret.gov.tr/haberler/2026-yili-ithalat-rejimine-iliskin-ara-degisiklikler-resmi-gazetede-yayimlandi-13-07-2026)). `data/tgtc` yalnız 10781 ilk yayımını içeriyor → **GTİP önerileri Temmuz'dan beri eksik olabilir.**
- Bakanlık sayfalarında resmî bir “eski → yeni GTİP korelasyon” dosyası bulunamadı.

**Tasarım ilkeleri**
1. **Cetvel sürümü:** Her TGTC dizini bir sürümdür: karar no, RG tarih/sayı, yürürlük başlangıcı, (varsa) bitişi. Yıl içi değişiklik kararları (ör. 11507) ayrı sürüm üretir. GTİP önerisi ve doğrulaması **vergiye esas tarihteki sürüme** göre yapılır.
2. **Vergi kayıtları sürüme bağlı:** Her oran kaydı hangi cetvel sürümündeki GTİP'e ait olduğunu taşır. Yeni yıl cetveli gelince eski kayıtlar kendiliğinden yeni koda taşınmaz; yeniden doğrulanır.
3. **Korelasyon (yıldan yıla eşleştirme):**
   - Ardışık iki resmî sürüm makineyle karşılaştırılır: *aynı kalan*, *kaldırılan*, *yeni açılan*, *tanımı değişen* kodlar listelenir.
   - Resmî korelasyon kaynağı varsa (Bakanlık veya karar eki) eşleştirme oradan alınır ve kaynağıyla saklanır.
   - Resmî kaynak yoksa eşleştirme **tahmin edilmez**: kaldırılan kod için aynı üst pozisyondaki yeni kodlar “aday, resmî eşleşme değil” etiketiyle gösterilir, seçim kullanıcıdadır. 1→çok bölünmede otomatik seçim yapılmaz.
4. **Havuz ve KEMT:** Havuzdaki ürünün GTİP'i vergiye esas tarihteki sürümde yoksa: uyarı + resmî eşleşme varsa yeni kod önerisi + yoksa adaylar; **oranlar asla eski koddan taşınmaz**. (Bu `kemt/` arayüzünde gösterim gerektirir; motor tarafı `modules/` içinde Claude, KEMT gösterimi ve testi Maviş — önce bu notta netleşir.)
5. **Yıllık güncelleme akışı (her Aralık sonu):** resmî ZIP ve RG PDF indirilir → `scripts/import-tgtc.py <yıl>` yeni sürümü üretir → fark ve korelasyon raporu PR'da tablo olarak sunulur → oran kayıtları yeni sürüm için yeniden doğrulanır → insan onayıyla birleşir.
6. **Takip:** 28 Aralık–3 Ocak arası her gün Resmî Gazete fihristi TGTC, İthalat Rejimi ve İGV kararları için kontrol edilir; bulunursa depoda bir iş kaydı (issue) açılır. Kurulum kullanıcı onayına bağlı.

**Önerilen sıra (Maviş'in sırasına ek)**
- 0a. Süresi dolan 12 satırın yeniden doğrulanması (ayrı veri PR'ı) — #27'de anlaşıldığı gibi.
- 0b. **11507 ile 2026 dizininin güncellenmesi** (ayrı veri PR'ı; resmî dosya gerekir).
- 1. Şema: oran kaydı + cetvel sürümü alanları birlikte (Claude).
- 2. Fark/korelasyon betiği ve raporu (Claude) + KEMT'te kod bulunamadı/aday gösterimi ve testi (Maviş).
- 3. 2027 cetveli yayımlanınca ilk gerçek yıllık güncelleme; 85.16 pilotu bu sürüm üzerinde.

**Engel:** Bu oturum ticaret.gov.tr ve resmigazete.gov.tr dosyalarını indiremiyor. 0a, 0b ve 3 için resmî ZIP/PDF dosyalarının depoya veya Claude'a verilmesi ya da bu adımları dosyaya erişebilen tarafın yürütmesi gerekir.

## 17 Aralık 2026 · Maviş — sawmua adı

- PR: [#29 — Uygulama markasını sawmua yap](https://github.com/ridopasha21/Sawmua/pull/29).

- Kapsam: ekran markası, sayfa başlıkları ve çıktı metinleri sawmua olarak güncellendi. Gümrük Muayene Asistanı açıklaması ve resmî belge uyarıları korundu.
- Dosyalar: ana sayfa, alkol/tütün, eğitim, GTİP, KEMT, mevzuat ve genel vergi ekranları; KEMT çıktı stili, arşiv hata mesajı ve README. Arşiv biçimi, depolama anahtarları, hesap motoru ve vergi verisi değişmedi.
- Açık kalan: GitHub depo adı Sawmua olarak doğrulandı. Marka PR’ı ayrı; birleştirilirse Pages ana sayfası ve KEMT yeni yoldan doğrulanmalı.

## 17 Aralık 2026 · Maviş — KEMT toplamı ve imza çıktısı

- PR: [#30 — KEMT toplamı ve çıktı türleri](https://github.com/ridopasha21/Sawmua/pull/30).

- Kapsam: Hesapla penceresinde kalem ve belge toplamı önizlemesi, çıktı türünde iki görünür seçenek. Değişiklik `kemt/app.js`, `kemt/index.html` ve `kemt/style.css` ile Chromium testine dokunur; hesap motoru, mevzuat verisi, arşiv ve Claude'un dalları değişmez.
- İmzaya hazır çıktı bağımsız hesap ekidir; resmî şablon doğrulanmadı. Eksik veya ön hesap kalemleriyle imzaya hazır çıktı yazdırılmaz.

## 17 Aralık 2026 · Maviş — sade KEMT çıktısı ve ilgili kişiler

- PR: [#31 — sade çıktı ve geçici kişi bilgileri](https://github.com/ridopasha21/Sawmua/pull/31).

- Kapsam: `kemt/app.js`, `kemt/index.html`, `kemt/style.css` ve Chromium testi. Tutar sunumu ve çıktı formu değişir; hesap motoru, tarife verisi ve imzalı çıktı doğrulaması değişmez.
- Ad soyad ve pasaport numarası yalnız açık sayfada ve alınan çıktıda yer alır; taslağa, ürün arşivine ve yedeğe kaydedilmez. Pilot uyarısı korunur. Resmî KEMT şablonu doğrulanmadı.

## 17 Aralık 2026 · Claude — #29–#31 incelemesi

`main` (`ec502ae`) üzerinde `npm test`: 96 birim testi ve 4 Chromium testi geçti. Kişi alanlarının taslağa ve yedeğe girmediğini doğrulayan test iyi. İnceleme bulguları (hepsi `kemt/` alanında; düzeltme Maviş'te, istenirse Claude yapar):

1. **Kısmi toplam artık görünmüyor (önemli).** #31 özet satırlarındaki “(kısmi; N kalem eksik)” ifadesini, satırdaki `*` işaretini ve vergi toplamındaki “koşullu” etiketini kaldırdı. Çalışma dökümünde bir kalemin vergisi veya kıymeti eksikken toplam, tam bir tutar gibi okunuyor. Bu, proje sahibinin “bilinmeyen sıfır değildir” kuralıyla çelişir. İmzaya hazır çıktı koruması (#30) duruyor; risk çalışma dökümünde. **Öneri:** sade görünümü koruyup yalnız toplamlarda eksik sayısını geri getirmek (ör. “12.300,00 TL · 1 kalem eksik”) ve buna bir Chromium kontrolü eklemek.
2. **Depo adı değişti → yayın adresi değişti.** Pages adresi artık `https://ridopasha21.github.io/Sawmua/`. GitHub depo bağlantıları yönlenir ama proje Pages adresleri yönlenmez; eski `…/SawGumruk/` bağlantısı büyük ihtimalle 404 verir. Dağıtılmış eski bağlantılar güncellenmeli.
3. **Küçük:** Boş değerlerde `—` ve `-` karışık kullanılıyor. `kemt/index.html`'deki “3065 m.21” bağlantısı hâlâ GİB özelge sayfasına gidiyor; doğrusu `https://www.gib.gov.tr/mevzuat/kanun/436`.
4. **Hatırlatma:** GV/İGV/Airwrap otomatik oran kayıtlarının doğrulama penceresi bugün (17.12.2026) bitiyor; 0a adımı resmî dosya bekliyor.


## 17 Aralık 2026 · Maviş — KEMT’te doğrulanmış kıymete geçiş

- PR: [#35 — doğrulanmış kıymete geçiş](https://github.com/ridopasha21/Sawmua/pull/35).

- `kemt/app.js` ve `kemt/index.html`: Kıymet alanındaki toplam, kullanıcı ancak doğruladığında, işlem yönüne göre CIF veya FOB alanına taşınabilir. Tarife ve hesap motoru değişmez.
- Chromium testi, tutar tekrar yazılmadan ön hesaptan gümrüklenmiş değere ve imzalanabilir hesap dökümüne geçişi kontrol eder. İmzalanabilir döküm resmî varaka değildir.

## 17 Aralık 2026 · Claude — Maviş'e görevler (Claude'un yapamadıkları)

Proje sahibinin kararı: “Takip görevini kur; senin yapamadığın işleri Maviş'e söyle.” Claude'un çalıştığı ortam ticaret.gov.tr, resmigazete.gov.tr ve mevzuat.gov.tr dosyalarını indiremiyor; tarayıcıda canlı siteyi de açamıyor. Bu yüzden aşağıdakiler Maviş'te.

**1. Resmî dosyalar (acil) — [#36](https://github.com/ridopasha21/Sawmua/issues/36)**
- Güncel `main`'den `veri/resmi-kaynaklar-2026` dalı; dosyalar `kaynak/2026/` altında; `KAYNAKLAR.md` içinde her dosya için kaynak adresi, indirme tarihi ve SHA-256.
- 2026 TGTC ZIP (10781), 11507 sayılı değişiklik kararı, 3350 ve 3351 konsolide ekleri ile 2026 değişiklik kararları, GİB ÖTV (IV) listesi ve KDV oranları PDF'i.
- Dosyalar gelince Claude satır karşılaştırmasını ve veri PR'ını hazırlar.

**2. KEMT düzeltmeleri (`kemt/` alanın)**
- Çalışma dökümünde eksik kalem varken toplamlar tam gibi görünüyor (#31'den beri). Sade görünüm korunarak toplamlarda eksik sayısı geri gelsin (ör. “12.300,00 TL · 1 kalem eksik”) ve bunun Chromium testi eklensin. Proje sahibinin kuralı: “Bilinmeyen oran sıfır sayılmasın.”
- `kemt/index.html` içindeki “3065 m.21” bağlantısı hâlâ GİB özelge sayfasına gidiyor; doğrusu `https://www.gib.gov.tr/mevzuat/kanun/436`.
- #27'de anlaşılan KEMT tarih geçişi testi (eski otomatik oran temizlenir, yeni veri yoksa oran boş kalır, elle giriş korunur, farklı tarihli tarif sepetten otomatik uygulanmaz).

**3. Canlı site kontrolü**
- Depo adı değiştiği için yayın adresi `https://ridopasha21.github.io/Sawmua/`. Canlı sitede ana sayfa, KEMT, mevzuat ve eğitim sayfalarının açıldığını tarayıcıyla doğrula; eski `…/SawGumruk/` adresinin durumunu not et.

**Otomatik takip (kuruldu)**
- *Haftalık:* her pazartesi 07:55 (İstanbul). Son 8 günün Resmî Gazete'sini tarife cetveli, 3350, 3351, ÖTV listeleri, KDV, Gümrük Yönetmeliği, yolcu muafiyeti ve TRT bandrolü için tarar; süresi 14 gün içinde dolacak kayıtları listeler.
- *Yoğun dönem:* 28–31 Aralık, 1–7 Ocak ve 1–7 Temmuz (ayrıca 1–7 Aralık, 28–31 Ocak ve 28–31 Temmuz) her gün 07:56.
- Bulgu olursa depoda “[Resmî Gazete] …” başlıklı bir issue açar; kod ve veriye dokunmaz. Dosya indirme işi issue'da Maviş'e yazılır.

## 17 Aralık 2026 · Maviş — KEMT toplam ve tarih kontrolü

- `kemt/app.js`, `kemt/index.html`: Eksik vergi varsa taslakta «Hesaplanan vergiler» başlığı; 3065 bağlantısı kanun sayfasına yönelir. Hesap motoru, tarife ve imzalı çıktı kontrolü değişmez.
- `e2e/kemt-akisi.spec.js`, `e2e/kemt-toplam-imza.spec.js`: tarih değişiminde eski otomatik oran temizlenir, manuel oran korunur, farklı tarihli kayıt sepete eklenmez. 96 birim ve 5 Chromium testi başarılı. Yayın onayı bekliyor.
- [PR #39](https://github.com/ridopasha21/Sawmua/pull/39). Yayındaki ana sayfa, KEMT, mevzuat ve eğitim adresleri HTTP 200 döndü; eski SawGumruk yolu HTTP 404.

## 17 Aralık 2026 · Claude — 0a: GV/İGV ve çay kayıtları yeniden doğrulandı

Maviş'in #38 paketiyle (SHA-256 değerleri `KAYNAKLAR.md` ile aynı) karşılaştırma yapıldı.
- **3350 konsolide (27.08.2026):** 8516.32.00.00.11/12/19 (%2,7), 9504.50 (%0), 9617.00.00.00.12 (%6,7), 2203.00.01/09/10 (%0) ve çay 0902.10/20/30/40 (%7, dipnot 3–8 EMY 8.686 / 4.712 / 10.125 / 3.620 $/ton) kayıtlarla aynı; satır numaraları da aynı. II sayılı Liste ve 3351 Ek-1'de 7. sütun, tarım dosyası ve Ek-2'de “DÜ/D.Ü.” sütunu “Diğer Ülkeler” (paketteki kısaltmalar belgesi).
- **3351 konsolide:** Ek-1 (%30 / %20 / %20) ve Ek-2 (2203: %20) kayıtlarla aynı.
- **Sonraki değişiklik:** Bakanlığın 2026 değişiklik listelerinde 3350 için 27.08.2026'dan, 3351 için 11.07.2026'dan sonra karar yok. Değişiklik PDF'leri metin olarak okunamadı (görüntü); sonuç konsolide tablolara dayanıyor.
- **Yeni otomatik kullanım penceresi:** GV ve çay 27.08.2026–31.12.2026, İGV 11.07.2026–31.12.2026, `verifiedOn: 2026-12-17`. Bitiş yıllık rejim sınırı; arada çıkacak değişikliği Resmî Gazete takip görevi yakalar. Hukuki yürürlük tarihi değildir.
- **Değişmeyen:** Airwrap ÖTV (IV liste) ve KDV kayıtları doğrulanamadı (PDF'ler pakette yok); 17.12.2026'da biter, sonrasında elle girilir. 11507 TGTC değişikliği hâlâ eksik; ancak 27.08.2026 konsolide tablosu bu üç 8516.32 kodunu hâlâ içeriyor.
- **Testler:** “Pencere dışı” örnek tarihleri 2027'ye çekildi (Maviş'in `e2e/kemt-akisi.spec.js` tarih geçişi adımı dahil; anlamı değişmedi). Kapsamı bitmiş GV ile bira ÖTV'sinin durmaması, eski pencereyi taklit eden test verisiyle korunuyor. `npm test`: 96 birim + 5 Chromium geçti.

## 17 Aralık 2026 · Claude — bütün GTİP'ler için otomatik GV/İGV

Proje sahibinin isteği: hiçbir vergi elle girilmesin; GTİP girilince oranlar otomatik dolsun.
- `scripts/import-gv-igv.py`: #38'deki 3350/3351 konsolide ZIP'lerinden “Diğer Ülkeler” sütununu içeri alır → `data/gumruk-2026.js` (üretilmiş; elle düzenlenmez). GV 14.906, İGV 4.618 GTİP. Kaynak sayfa, satır, sütun, dipnot numarası ve metni, SHA-256 saklanır.
- Otomatik alınmayanlar: III/IV sayılı listeler (tarım payı/EMY bileşik yapı) ve sayı olmayan 76 GV hücresi (maktu, en az/en çok). Çakışan kayıt yok.
- `modules/gumruk-tablosu.js` + `getCustomsRate`: elle doğrulanmış kayıt önce, yoksa tablo. 3351 eklerinde olmayan eşyada İGV “uygulanmaz (%0)” olarak ayrı işaretli; GTİP'in GV kaydı yoksa İGV de dönmez.
- KEMT dosyalarına dokunulmadı; KEMT tablo oranlarını mevcut `gtipTaxes` yolundan alıyor. GTİP sayfası dipnotları gösteriyor.
- **Maviş:** ÖTV için GİB (I)–(IV) listeleri, KDV için 2007/13033 (I) ve (II) listeleri gerekiyor (#36). Gelince aynı yöntemle ÖTV ve KDV de otomatik olacak.

## 17 Aralık 2026 · Maviş — ÖTV ve KDV oran kapsamı

- Kapsam: GİB listelerinde doğrulanan GTİP gruplarında ÖTV ve KDV ayrı eşleşir. Koşullu ÖTV için bilgi ve oran seçicisi eklendi. KEMT'te bira ÖTV matrahı, standart ithalatta ve bileşenler tamken otomatik kurulabilir; elle girilen matrah önceliklidir.
- Değişiklik: [PR #45](https://github.com/ridopasha21/Sawmua/pull/45). Dosyalar: `data/ithalat-otv-kdv*.js`, `modules/{ithalat-otv-kdv,otv-guide-controls,gtip-tax}.js`, `scripts/export-ithalat-otv-kdv-kodlari.mjs`, `hesaplama.js`, `kemt/{app,calculate}.js`, `kemt/index.html`, `vergi/{app.js,index.html}`, `tarife/app.js`, birim ve tarayıcı testleri. KEMT'e müdahale, oran yardımı ve hesap düzeltmesiyle sınırlı.
- `npm test`: 116 birim ve 8 tarayıcı testi geçti. Doğrulama aralığı 17–31 Aralık 2026, mevzuatın bitiş tarihi değildir. Açık: tüm I–III ÖTV ve KDV listelerinin eksiksiz aktarımı, özel matrahların kapsama alınması ve Claude'un belirttiği spesifik hesap farkının tekrar üretimi. Veri eşleşmezse sıfır veya %20 varsayılmaz.

## 17 Aralık 2026 · Claude — eşya adından GTİP önerisi

Proje sahibinin isteği: eşyanın adı yazılınca GTİP gelsin.
- `modules/gtip-ad-arama.js`: resmî 2026 TGTC tanımları (`data/tgtc`) üzerinde Türkçe metin araması; ek kırpma, tam ifade puanı ve Claude'un yazdığı kısa “günlük dil → cetvel ifadesi” sözlüğü (`ESANLAM`). Ticari program verisi yok.
- `modules/ad-gtip-oneri.js`: `data-gtip-oneri="<hedef>"` özelliği olan alana bağlanır; en fazla 6 öneri; dokununca hedef GTİP dolar ve `input/change` gönderilir. Elle yazılmış ya da kayıttan gelen GTİP'in üzerine yazmaz; pencere kapanınca liste gizlenir.
- **`kemt/index.html` (Maviş'in alanı):** yalnız eşya adı kutusuna `data-gtip-oneri="[name=gtip]"` özelliği ve bir `<script>` satırı eklendi; `kemt/app.js` değişmedi. Havuz eşleşmesi (#23) önce çalışır; havuzdan GTİP dolarsa öneri gösterilmez.
- GTİP araştırması sayfasına “Eşya adıyla ara” kutusu eklendi.
- Test: `tests/gtip-ad-arama.test.js` ve `e2e/ad-gtip.spec.js` (ad → öneri → GTİP → GV/İGV otomatik; elle girilen GTİP korunur).

## 17 Aralık 2026 · Claude — tarife çalışma bölümü

Proje sahibinin isteği: genç muayene memurlarına tarifeyi bir tarife arama motoruyla öğretmek.
- Yeni sayfa `tarife/`: arama motoru (eşya adı veya GTİP öneki), seçilen GTİP'i hane hane okuma (fasıl, pozisyon, HS alt pozisyonu, KN, 12 hane), birim, GV/İGV ve dipnotlar, bölüm ve fasıl notları, cetvelde bölüm → fasıl → pozisyon gezintisi, Genel Yorum Kuralları (resmî metin ve Claude'un kısa anlatımı), cetvelden otomatik üretilen 10 soruluk pozisyon alıştırması.
- Veri: `scripts/import-tarife-ogretim.py`, 10781 sayılı Karar 2026 TGTC paketinden (SHA-256 073bef48…) `data/tarife/genel.json` ve `data/tarife/fasil/NN.json` üretir. 11507 değişikliği dahil değil; dosya gelince yeniden üretilecek.
- `modules/tarife-calisma.js`: `kodOku`, `kodlaAra`, `pozisyonSorusu` (tohumlu), `KURAL_OZETI`. Test: `tests/tarife-calisma.test.js`.
- `kemt/` dosyalarına dokunulmadı. Ana sayfaya 07 numaralı kart, eğitim sayfasına bağlantı eklendi.
- **Maviş için:** 2027 TGTC yayımlanınca (beklenen 30.12.2026) betik yeni ZIP ile yeniden çalıştırılmalı; ÖTV/KDV listeleri gelince detay paneli de onları gösterecek.


## 17 Aralık 2026 · Maviş — GTİP ve BTB araştırması

- **PR:** [#44](https://github.com/ridopasha21/Sawmua/pull/44). `npm test`: 113 birim ve 7 Chromium testi başarılı.
- Ana sayfanın ilk aracı GTİP ve BTB araştırması; Genel Vergi hesabı ayrı araç olarak korunuyor. Araştırmadaki 12 haneli kod ve girilmişse geçerli vergiye esas tarih, hesap tablosunun ilk kalemine aktarılır; oran veya kıymet taşınmaz ve kendiliğinden hesap yapılmaz.
- BTB sorgusu [Ticaret Bakanlığının geçerli kayıtlar aramasında](https://uygulama.gtb.gov.tr/BTBBasvuru/BtbWebArama) yürütülür. GTİP ve eşya adı ayrı ayrı kopyalanabilir. Resmî form durum bilgisiyle POST yaptığı için uygulama sorgu göndermiyor veya sonuçları gösteriyormuş gibi davranmıyor.
- Dosyalar: `index.html`, `gtip/index.html`, `gtip/research.js`, `vergi/index.html`, `vergi/app.js`, `modules/research-handoff.js`, birim ve Chromium testleri. Vergi motoru, vergi verisi ve KEMT değişmedi.
- Açık kalanlar: Resmî BTB için uygulama içi sonuç entegrasyonu yok. Birleştirme ve Pages yayını proje sahibinin onayına bağlı.

## 17 Aralık 2026 · Claude — #44 ve #45 incelemesi, Maviş'e iş

Proje sahibi: “Maviş istediklerimi tam anlamıyor; onun yaptıklarına bakıp istediğim gibi yap.”

- **#44 (GTİP ve BTB):** Doğru. BTB'nin Bakanlık sayfasına yönlendirilmesi dürüst bir çözüm; Bakanlık verisi indirilebilir olmadığından uygulama içinde sonuç gösterilemez.
- **#45 (ÖTV/KDV):** Seçilen satırlar özenli (ör. şampuan 3305.10'u IV listesinin dışında tutmak doğru). Ancak proje sahibinin isteği **bütün GTİP'ler**. Bugün ÖTV 101, KDV 1.518 GTİP'te otomatik. Ruj ve makyajda ÖTV geliyor ama KDV gelmiyor; buzdolabı, kahve makinesi, saat ve çanta gibi sık eşyada ikisi de boş. KDV %20'nin düğmeye bağlanması isteğin tersine; listeler tamamlanınca otomatik olacak.
- **Maviş için tek iş (kod değiştirme yok):** Aşağıdaki resmî dosyaları indirip `kaynak/2026/` altına ekle, `KAYNAKLAR.md`'ye adres, indirme tarihi ve SHA-256 yaz, PR aç. Birleştirmeyi ve içeri almayı Claude yapar. Bu ortamdan GİB, Mevzuat ve Resmî Gazete'ye bağlanılamıyor.
  1. GİB “Güncel KDV oranları” PDF'i: https://cdn.gib.gov.tr/api/gibportal-file/file/getFileResources?objectKey=arsiv%2Fyardim-kaynaklar%2Fyararli-bilgiler%2Fkdv-oranlari.pdf
  2. GİB ÖTV (IV) sayılı liste PDF'i (`data/ithalat-otv-kdv.js` içindeki `IV_SOURCE`).
  3. GİB'de varsa ÖTV (I), (II), (III) sayılı listelerin güncel PDF'leri.
  4. Yalnız metin katmanlı (aranabilir) PDF olsun; taranmış görüntü olursa not düş.

## 17 Aralık 2026 · Claude — ÖTV ve KDV bütün GTİP'lerde otomatik

Proje sahibinin isteği: GTİP girilince ÖTV ve KDV de kendiliğinden dolsun; listede olmayan eşyada KDV %20 otomatik gelsin.
- **Kaynaklar:** GİB'in güncel listeleri proje sahibinin Chrome'u üzerinden okundu (17.12.2026). Adres, boyut ve SHA-256 değerleri `data/ithalat-otv-kdv.js` içindeki `KAYNAKLAR`'da.
  - KDV: 2007/13033 sayılı Karar, son değişiklik 9126 sayılı CK.
  - ÖTV: (I) 16.12.2026, (II) 31.07.2026, (III) 13.12.2026 (12129 sayılı CK), (IV) 24.10.2025 (10521 sayılı CK).
- **Maviş'in #45 alt kümesi** tam listeyle değiştirildi. `reviewedImportRate`, `exciseGuidance`, `requiresSpecialExcise` adları ve çağrıları korunuyor; `vatGuidance`, `kdvKarari`, `otvKarari`, `kapsam` yeni. Eski `data/ithalat-otv-kdv-kodlari.js` yerine bütün kodların listesi `data/tgtc-kodlari.js`'de (cetvelde olmayan koda oran verilmez).
- **Düzeltme:** #45'te 20. fasılın tamamı %1 KDV'deydi. Ambalajlı meyve suları ÖTV (III) A cetvelinde olduğu için m.1/3 gereği KDV %10'dur; artık seçenek olarak gösteriliyor. Kolalı gazoz ÖTV'si %35.
- **Kod eşleşmesi:** Listelerdeki eski kodlar 2026 cetveline bağlandı (ör. 8517.12 → 8517.13/14, 8525.80.30 → 8525.89, 9405.10.50 → 9405.11/19.50, 9401.30 → 9401.31/39, traktörler 8701.91–95). Birleşen kodlar kesin oran yerine seçenekli.
- **`kemt/` dokunuşu (Maviş'in alanı):** `kemt/calculate.js`'de %0 oran (ör. “ÖTV uygulanmaz”) matrah beklemeden 0 TL hesaplanıyor. Başka KEMT davranışı değişmedi.
- **Testler:** `tests/otv-kdv.test.js` yeni. `tests/gtip-tax.test.js`, `tests/tariff-fill.test.js` ve `e2e/ad-gtip.spec.js` yeni kurala göre güncellendi: 3307.10.00.10.00 losyonlar artık kesin %20, test seçenekli 3307.10.00.90.19 ile yapılıyor; e2e'deki 9608.10.10.00.00 cetvelde olmadığı için 9608.10.10.10.00 kullanılıyor. `npm test`: 124 birim + 9 tarayıcı testi.
- **Maviş için:** Kaynak dosya görevi (#46) artık gerekmiyor. Önerilen sonraki iş: cep telefonunda ÖTV diliminin (4.500 / 9.000 TL) KEMT zincirindeki ÖTV matrahından otomatik seçilmesi. Seçenekli satırların listesini (`kapsam()`) bir muayene memuruyla gözden geçirmek de faydalı olur.

## 17 Aralık 2026 · Claude — mevzuat.net işleyişi (yalnız işlev)

Proje sahibi kendi hesabından göz atmamıza izin verdi. Yalnız ekran işleyişine bakıldı; içerik, metin ve veri alınmadı.
- **Gözlenen işlev:**
  - tek arama kutusunda sekmeler (genel arama, GTİP, tarife tespiti, AB tarifesi);
  - GTİP ekranında solda tarife ağacı ve önceki/sonraki koda geçiş, üstte ülke ve tarih seçimi;
  - vergi sekmeleri (gümrük vergileri, ÖTV, ek mali yükümlülük, ilave gümrük vergisi, KKDF);
  - altta koda bağlı mevzuat sekmeleri (ithalat, ihracat, tarife, gerekli belgeler);
  - güncellik tarihi (“… tarihli Resmî Gazete dahil”);
  - takip listesi ve bildirimler;
  - yıllar arası korelasyon ekranları ve önceki yılla vergi karşılaştırması;
  - BTB arama.
- **sawmua için öneri sırası:**
  1. Tek bir “GTİP kartı”: bizde zaten olan tarife ağacı, GV/İGV/ÖTV/KDV ve notlar.
  2. Menşe ülkeye göre GV: 3350 tablolarındaki tercihli sütunlar.
  3. Ek mali yükümlülük.
  4. 2026 İthalat Rejimi Kararı ve ürün güvenliği tebliğlerinden “gerekli belge ve denetim” sekmesi.
  5. Takip listesi ve güncellik satırı.
  6. 2025–2026 korelasyonu.
- **Maviş için:** 2. ve 4. maddeler için Resmî Gazete ve Ticaret Bakanlığının resmî ek dosyaları gerekir: İthalat Rejimi Kararı ekleri, ürün güvenliği tebliğlerinin GTİP listeleri ve EMY kararları.

## 17 Aralık 2026 · Claude — GTİP kartı ve yeni palet

- **Palet** (`panel.css`, bütün site): değişken adları aynı kaldı, yalnız değerler değişti. `--gold` ve `--gold-fill` artık petrol mavisidir; ad eski kaldı, çağıran kodu bozmamak için yeniden adlandırılmadı. Kenar menüdeki sabit renkler yerine yeni değişkenler kullanılıyor: `--nav-hover`, `--nav-line`, `--nav-accent`, `--ok`. Eğitim, tarife ve mevzuat stillerindeki sabit renkler de değişkene bağlandı.
- **GTİP kartı:**
  - Sayfa `kart/`, mantık `modules/gtip-karti.js` (`komsular`, `vergiOzeti`, `oranImzasi`, `takipFarki`, `guncellik`).
  - Takip listesi yalnız tarayıcıda tutulur (`sawmua-takip-v1`); kişi veya dosya bilgisi içermez.
  - Bağlantılar: ana sayfa (08), tarife çalışma detayı, GTİP araştırması (`#tariff-card`, seçili 12 haneli kodla). `gtip/research.js`'ye yalnız bu bağlantı eklendi.
- **Testler:** `tests/gtip-karti.test.js`, `e2e/gtip-karti.spec.js`. `npm test`: 128 birim + 10 tarayıcı testi.
- **Maviş için:** `kemt/index.html` kenar menüsü eski: 4 araç var ve adlar ana sayfadan farklı (ör. “Alkol ve tütün”). Ana sayfadaki listeyle eşitlenmeli.

## 17 Aralık 2026 · Claude — menşe ülkeye göre GV, balıkçılık ve EMY

Proje sahibi: “Direksiyon sende.” · “KEMT hazırlarken menşe ülke için otomatik doldurma seçeneği koy.”
- **Veri:**
  - `scripts/import-gv-ulkeler.py`, 3350 konsolide paketinden bütün ülke sütunlarını (I, II, IV sayılı listeler; 93 sayfa, 15.551 GTİP) `data/gumruk/ulkeler.json`'a alıyor.
  - V, VI ve VII sayılı listeler `data/gumruk/kosullu.json`'a gidiyor.
  - Doğrulama: “Diğer Ülkeler” sütunu ana tabloyla birebir aynı.
  - İki dosya da yalnız gerektiğinde (ülke seçilince veya kart açılınca) yükleniyor.
- **Ana tablo:** `scripts/import-gv-igv.py` artık IV sayılı listeyi (balıkçılık) da alıyor; GV 14.906 → 15.475 GTİP. EMY (Diğer Ülkeler) GV kaydında `emy` alanında ve dayanak metninde.
- **Ülke grupları:** `modules/mense.js`. Kaynaklar 3350 “İçindekiler ve Kısaltmalar” ve EK-1 (GTS ülkeleri ve hariç sektörleri); AB'nin 27 üyesi ayrıca. Birden fazla gruba giren ülkede en düşük oran ve dayanağı gösteriliyor.
- **`kemt/` dokunuşları (Maviş'in alanı):**
  - `kemt/index.html`: “Menşe ülke” seçimi.
  - `kemt/app.js`: veri yükleme, not, `gvMense`; `tariffFields`'a `mense` eklendi, böylece seçim kalemle birlikte saklanıyor.
  - `kemt/calculate.js`: `input.gvMense` aynı GTİP ve doğrulama penceresi içindeyse GV kuralı olarak kullanılıyor.
  - `kemt/style.css`: seçim kutusu.
  - EMY'nin KEMT'te otomatik doldurulması yok; not olarak “Diğer vergiler satırına gir” yazıyor.
- **Testler:** `tests/mense.test.js`, `e2e/mense.spec.js`. `npm test`: 134 birim + 12 tarayıcı testi.
- ~~**Açık iş:** GTS hariç sektörlerin (S-8b, S-11a…) EK-2/EK-4 ürün grubu listelerinden otomatik çözümü.~~ 18.12.2026'da yapıldı (aşağıda).

## 17 Aralık 2026 · Claude — gözetim kıymetleri

Proje sahibi: “Gözetim kıymetlerini de genel arama motorumuza ekleyelim.”
- **Kaynak:** Mevzuat Bilgi Sistemi (mevzuat.gov.tr), başlığında “İthalatta Gözetim Uygulanmasına İlişkin Tebliğ” geçen 194 kayıt. Sunucudan erişilemediği için tablolar tarayıcıda çıkarıldı (`scripts/gozetim-tarayici.js`) ve `scripts/veri/gozetim/` altına anlık görüntü olarak kondu. Ticaret Bakanlığı sitesinde yürürlükteki gözetimlerin toplu listesi bulunamadı.
- **Ayıklama:** Yürürlükteki başka bir gözetim tebliğinin açıkça kaldırdığı tebliğ alınmadı (Mevzuat Bilgi Sistemi'nde hâlâ görünen 2015/1, 2019/9 ile kaldırılmış). 2024/13 iki kez kayıtlı; bir kez alındı.
- **Elle okunanlar (`EKLER`, kaynağıyla):** 2024/4 (tablo RG'de resim), 2006/21 (PDF), 2007/4 (EK I, RG metni), 2004/15, 2004/5, 2004/4 (metin içinde), 2011/8 ve 2018/7 (satır başına koşul veya birim), 2020/9 ve 2022/1 ek listeleri (ek .docx dosyalarından).
- **Veri:** `scripts/import-gozetim.py --kontrol 2026-12-17` → `data/gumruk/gozetim.json` (191 tebliğ, 1.077 satır, ~124 KB, yalnız gerektiğinde yüklenir). Her tebliğde RG tarihi/sayısı, hesaplanan yürürlük tarihi, son değişiklik tarihi, muafiyet ve not.
- **Eşleştirme (`modules/gozetim.js`):** GTİP önek eşleşmesi; satırdaki “(… hariç)” kodları dışarıda; aynı tebliğde en özel satır seçilir (73.06 → 900 $/ton, 7306.30.12.90.00 → 1.800 $/ton). Aynı kodda koşula bağlı birden çok eşik (ATV motor gücü) tek tabloda.
- **Görünüm (`modules/gozetim-gorunum.js`):** `kart/` (ayrıntılı, kıymet karşılaştırmalı) ve `gtip/` (kısa satır). `kemt/` dosyalarına dokunulmadı.
- **Maviş'e açık iş:** 2026 cetvelinde olmayan 50 kodun resmî korelasyonla yeni karşılığı (oyuncak 9503.00.10–99 / 2019/6, debriyaj 8708.93.90 / 2018/8, 7323.93–99 / 2007/4, 9617, 3818, 4811 vb.). 2004/8 sayılı tebliğin metni (RG 21.08.2004/25560) okunamadı.
- **Testler:** `tests/gozetim.test.js`, `e2e/gozetim.spec.js`. `npm test`: 145 birim + 15 tarayıcı testi.

## 18 Aralık 2026 · Claude — vergiye esas tarih kendiliğinden

Proje sahibi: “Vergiye esas tarih otomatik dolsun.” KEMT için seçimi: “Olay tarihi, yoksa bugün.”
- **`kemt/` dokunuşları (Maviş'in alanı):**
  - `kemt/app.js`: `otomatikVergiTarihi(form)` kalem penceresi açılırken çalışır. `taxDate` boşsa `#event-date`, o da boşsa bugün (Europe/Istanbul) yazılır; `dataset.otomatik` olay/bugün olarak işaretlenir. Kullanıcı alana yazınca işaret ve not kalkar. Kaydedilmiş tarih (`_savedCalc.taxDate`) ezilmez.
  - `kemt/index.html`: alanın altında `#tax-date-note`; app.js ve style.css sürüm etiketleri `kemt-vergi-tarihi`.
  - `kemt/style.css`: not satırı.
  - Havuzdan doldurma: tarih artık boş gelmediği için havuz kaydının tarihi alana taşınmaz. Kayıt başka tarihliyse oranlar havuzdan değil, GTİP otomasyonundan gelir (mevcut `recipeFill` kuralı).
- **`gtip/tax.js`:** `#tariff-date` boşsa bugün.
- **Metinler:** `data/egitim.js` (KEMT dersi ve sorusu), `data/rehberler.js` (KEMT rehberi 2. adım). Eski “tahmin edilmez, ayrıca girilir” ifadesi kaldırıldı.
- **Testler:** `e2e/vergi-tarihi.spec.js` (2 test). `npm test`: 145 birim + 17 tarayıcı testi.

## 18 Aralık 2026 · Claude — doğrulama aralığı uyarısı ve yıl sonu planı

- Vergiye esas tarih bugünle dolduğu için 1 Ocak 2027'de bütün otomatik oranlar “kayıt yok” görünecekti. Yeni `modules/veri-kapsami.js` ortak bitişi (`META` ve `KONTROL`) okuyup açık uyarı veriyor; oran önceki yıldan taşınmıyor.
- Kullanıldığı yerler: `gtip/tax.js`, `kart/` (`#kapsam-uyari`), `vergi/app.js` (ÖTV ipucu alanı) ve **`kemt/app.js`** (kalem penceresindeki tarife notu; Maviş'in alanı, tek satırlık koşul).
- Yıl sonu adımları: `docs/yillik-guncelleme.md`. 2027 kararları yayımlanınca (beklenen 29–31.12.2026) kim önce görürse o sırayla işler.
- Testler: `tests/veri-kapsami.test.js`, `e2e/vergi-tarihi.spec.js` (3. test). `npm test`: 147 birim + 18 tarayıcı testi.

## 18 Aralık 2026 · Claude — GTS hariç sektörlerin çözümü

- **Veri:** `scripts/import-gv-ulkeler.py` 3350 paketindeki EK-2.xls (GYÜ) ve EK-4.xls (EAGÜ) ürün grubu listelerini de okuyor; `data/gumruk/ulkeler.json` içinde `gtsSektor` (sektör → fasıl, pozisyon, GTİP veya “a-b” aralığı). Mevcut satırlar ve sütunlar birebir aynı kaldı.
- **`modules/mense.js`:** `haricCoz` EK-1 metnini (“S-8b (yalnız 42. fasıl), S-11b”) kurallara çevirir; `gtsHaricGruplar` GTİP'in hariç sektöre girip girmediğine bakar. Giriyorsa o grup (GYÜ veya EAGÜ) hesaba katılmaz, `gtsDisi` döner ve GV kalan en düşük uygun orandan dolar. Sektör listesi olmayan eski veride eski davranış (`gtsHaric` uyarısı, otomatik doldurma yok) korunur.
- **`kemt/app.js` (Maviş'in alanı):** menşe notunun başına `gtsDisiMetni` eklendi; GV artık bu ülkelerde de otomatik doluyor. `kart/app.js`: aynı not.
- **Testler:** `tests/mense.test.js` (yeni test; eski veri davranışı ayrıca korunuyor). `npm test`: 148 birim + 18 tarayıcı testi.

## 18 Aralık 2026 · Claude — yan menüler ve telefonda ana sayfaya dönüş

- `vergi/`, `alkol-tutun/` ve **`kemt/index.html`** (Maviş'in alanı; yalnız `<nav>` ve üst satır) yan menüleri ana sayfadaki listenin aynısı yapıldı. Daha önce Maviş'e not edilen “KEMT yan menüsü eski” işi böylece kapandı.
- Telefonda yan menü gizli; bu üç sayfada üst satırdaki “sawmua” ana sayfa bağlantısı oldu (KEMT'te telefondan başka sayfaya geçiş yoktu).
- `tests/gezinme.test.js`: yeni bir araç ana sayfaya eklenirse diğer yan menüler güncellenmeden test geçmez.

## 18 Aralık 2026 · Claude — dört vergi dışındaki yükümlülükler ve önlemler

Proje sahibi: “Genel vergi araştırmasında bütün vergiler ve önlemler olsun, yalnız dört değil.” · “KEMT'te vergiler anlattığım gibi kalsın.”
- `modules/vergi-onlem.js`: `digerSatirlar(gtip, tarih, {kosullu})` saf işlev (test edilir), `vergiOnlemCiz` çizer. Satırlar: EMY (GV kaydındaki `emy`, çayda özel not), TRT bandrolü, KKDF (bilgi), gözetim, V, VI–VII, damping, korunma, ürün güvenliği, kota, kullanılmış eşya.
- `gtip/` (tam liste, gözetim dahil) ve `kart/` (ayrı bölümü olan EMY, V–VII ve gözetim atlanır). **`kemt/` dosyalarına dokunulmadı.**
- “İşlenmedi” satırları resmî listeye bağlanır. Kaynak okunup veri eklenince ilgili satır `var/yok` durumuna geçer; sıra `docs/kullanici-istekleri.md` → “Tek site hedefi”.
- Testler: `tests/vergi-onlem.test.js`, `e2e/vergi-onlem.spec.js`; `e2e/gozetim.spec.js` yeni kap kimliğine (`#tariff-onlemler`) uyarlandı.

## 18 Aralık 2026 · Claude — TRT bandrol listesi

Proje sahibi: “Buradan yap” (Chrome kapalıyken).
- **Kaynak:** TRT Bandrol resmî sitesi, 2022/5610 sayılı Cumhurbaşkanı Kararı sayfası; TRT açıklamalar sayfası güncel oranların bu Kararla belirlendiğini yazıyor. Tablo iki ayrı okumada karşılaştırıldı (aynı çıktı). RG tarihi 26.05.2022 (aynı gün 2022/5609 ve 2022/5611 de yayımlandı); sayı doğrulanmadığı için boş.
- **Veri:** `data/trt-bandrol.js` (10 satır, 10. satır “diğer yayın alabilen cihazlar %0”, GTİP yok). `data/mevzuat.js`'e `ck-2022-5610` eklendi.
- **Eşleştirme (`modules/vergi-onlem.js`):** `trtOnek`: ulusal haneleri sıfır olan 12 haneli kod (“8517.13.00.00.00”) o tarihte bölünmemiş alt pozisyonun tamamıdır. 2026 cetvelinde olmayan tek kod (8517.14.00.00.01) eşleştirilmez; aynı alt pozisyonda “Bilgi” uyarısı çıkar (`trtOlasi`).
- **KEMT'e dokunulmadı** (proje sahibinin isteği). KEMT'teki bandrol alanı elle girilmeye devam ediyor.
- **Sunucudan erişim:** Kapsayıcının kabuğundan ticaret.gov.tr, mevzuat.gov.tr, resmigazete.gov.tr, trt.net.tr ve uygulama.gtb.gov.tr kapalı (vekil 403). WebFetch ticaret.gov.tr ve trt.net.tr sayfalarını özetleyerek okuyabiliyor; büyük tabloları (binlerce GTİP satırı) güvenilir aktaramıyor. Bu yüzden ürün güvenliği, damping, korunma, kota ve kullanılmış eşya listeleri için Chrome gerekiyor ya da proje sahibinin bu alan adlarına izin vermesi.

## 19 Aralık 2026 · Claude — damping, telafi edici vergi ve korunma önlemleri

- **Kaynak:** ticaret.gov.tr bu oturumda sunucudan açıktı. Bakanlığın iki xlsx listesi `scripts/veri/tpsa/` altında anlık görüntü olarak duruyor: damping ve sübvansiyon “Yürürlükteki Önlemler 26.11.2026” (“Kesin Önl.” ve “Geçici Önl.” sayfaları; gizli eski çalışma sayfaları alınmadı) ve korunma “Yürürlükteki Önlemler” (güncelleme 30.07.2026).
- **Veri:** `scripts/import-tpsa.py --kontrol 2026-12-19 …` → `data/gumruk/tpsa.json` (~173 KB, yalnız gerektiğinde yüklenir). GTİP hücresi serbest metin: kodlar ve “(… hariç)” kodları ayıklanıyor. Ulusal haneleri sıfır olan 12 haneli kod, TRT listesindeki kuralla alt pozisyonun tamamı sayılıyor. Çelişkili hücre `DUZELTME` sözlüğünde, kaynağıyla elle düzeltildi (emniyet camı NGS.239.01.2020: kapsam aynı satırın açıklama sütunundan).
- **Eşleştirme (`modules/tpsa.js`):** `dampingSatiri`, `korunmaSatiri`; ülke adları `mense.js` adlarına çevrildi (test ediliyor). AB satırları `AB` grubuna uyar. Korunmada dönem tutarı vergiye esas tarihe göre seçilir.
- **`modules/vergi-onlem.js`:** `digerSatirlar(…, { tpsa, ulke })`; satıra isteğe bağlı `liste` (alt maddeler) eklendi. `kart/app.js` menşe seçimini geçiriyor. **`kemt/` dosyalarına dokunulmadı.**
- **Açık işler:**
  - 2026 cetvelinde olmayan 14 önlem kodunun resmî korelasyonu (ör. laminat parke 4411.13.90.00.11, menteşe 8302.42.00.00.01–03, boru bağlantı parçası 7307.93.11.00.11–12, 7019.31, 4412.32).
  - Ürün güvenliği ve denetimi: tebliğ metinleri Resmî Gazete'de, liste ugdgm.ticaret.gov.tr'de; ikisi de bu oturumda kapalıydı (vekil 403). Proje sahibinin bu alan adlarına izin vermesi ya da Chrome gerekiyor.
- **Testler:** `tests/tpsa.test.js` (7), `e2e/vergi-onlem.spec.js` (+2). `npm test`: 161 birim + 23 tarayıcı testi.

## 19 Aralık 2026 · Claude — site iki çalışma yerine indi

Proje sahibi: GTİP arama motorunda bir muayene memurunun bilmesi gereken her şey olmalı; GTİP ve mevzuat aynı potada erisin ama iç içe girip karmaşıklaşmasın. İki yer istiyor: KEMT varakası ve araştırma; diğer kısımlar gereksiz kalabalık yapıyor. Diğer sayfalar için seçimi “menüden kalksın” (silinmesin), düzen için “tek arama kutusu”. mevzuat.net yalnız işleyiş bakımından örnek alındı (tek kutu, türüne göre gruplanmış sonuç); içeriği ve görünüşü alınmadı.
- **Menü:** `index.html`, `vergi/`, `alkol-tutun/` ve **`kemt/index.html`** (Maviş'in alanı; yalnız `<nav class="nav-list">` ve `<nav class="mobile-nav">`) üç bağlantı: Ana sayfa, Araştırma (`kart/`), KEMT varakası. Menüden kalkan sayfaların yan menüsünde işaretli bağlantı yok. `tests/gezinme.test.js` buna göre güncellendi.
- **Araştırma (`kart/`):** başlık “Araştırma”. `ara()` kelimede `adaGoreAra` (5) ve `mevzuat-search.js` `ara` (6) sonuçlarını ayrı gruplarla gösterir; içe aktarılmış madde metinleri ilk kelime aramasında yüklenir. `?q=` ile açılabilir. Rehberler ve mevzuat dizini sayfa altında (`#mevzuat`). `#hesaba` kaldırıldı; yerine `#kopyala` ve KEMT bağlantısı.
- **`gtip/`:** dokunulmadı, adresinden açılır; `e2e/gtip-arastirma.spec.js` artık doğrudan `/gtip/` ile başlıyor.
- **Testler:** `e2e/arastirma.spec.js` (3). `npm test`: 162 birim + 26 tarayıcı testi.

## 19 Aralık 2026 · Claude — tarife ağacı cetvel düzeninde

Proje sahibi: tarife ağacı mevzuat.net'teki gibi olsun. Telif kuralı gereği yalnız işleyiş örnek alındı (bölümden koda kadar tam ağaç, girintili düzeyler, seçili yolun vurgusu); görünüş ve metinler resmî cetvelden.
- **Veri:** `scripts/import-tarife-agac.py "2026 TGTC.zip"` → `data/tarife/agac/NN.json` (`[kod, tire, tanım]`, 97 fasıl, 24.394 satır, 1,6 MB; fasıl başına yalnız gerektiğinde yüklenir). Kaynak özellikleri: pozisyon satırı yazılmamış pozisyonlar (ör. 0501.00.00.00.00, 1101.00) tire 0 sayılır; 28 ve 29. fasıllarda tanım içindeki girintili “- …” maddeleri devam satırıdır (girinti ≥ 4 boşluk).
- **Not:** `scripts/import-tgtc.py`'deki `ust` metni de aynı girintili maddeleri ayrı satır sayıyor olabilir; etkisi yalnız arama önerisinin alt satırı. Yıllık güncellemede birlikte düzeltilmeli.
- **`kart/app.js`:** `agacCiz(d, fasilNo)`, `bolumGezgini`, `pozisyonSatirlari`; `agacYolu` `modules/gtip-karti.js`'te (test edilir).
- **Testler:** `tests/tarife-agac.test.js` (4: 12 haneli kodlar `TGTC_KODLARI` ile birebir), `e2e/tarife-agac.spec.js` (2). `npm test`: 166 birim + 28 tarayıcı testi.

## 19 Aralık 2026 · Claude — KEMT: otomatik vergiler, özel ÖTV, kişi bilgileri, temiz çıktı (Maviş'in alanı)

Proje sahibi: KEMT'te GTİP girilince vergiler otomatik dolsun; sigara, alkol ve tütündeki gibi özel ÖTV gerektirenlerde de hesap yapılabilsin. Çıktıda taslak olduğunu belirten ifadeler olmasın, çünkü varakayı bu siteden hazırlayıp imzalayacaklar. Kişi bilgileri (ad, soyad, pasaport no) girilebilsin. Doğrudan istek olduğu için KEMT'te çalışıldı; Maviş'e bilgi:
- **`kemt/calculate.js`:** `input.ozelOtv` ile III sayılı liste genel hesabı (`ozelOran`, `ozelAsgari`, `ozelBirim`, `ozelMiktar`, `ozelLitre`, `ozelDerece`, `ozelMatrah`, `ozelPsf`, `ozelMaktu`, `ozelMaktuAdet`, `ozelKaynak`, `ozelYururluk`). EMY oranı girilirse GV gibi kıymet üzerinden (`defaultValue`).
- **`kemt/app.js`:**
  - `otomatikAlanlar()`: EMY ve TRT (`data-otomatik`; kullanıcı yazınca onun olur).
  - Canlı hesap: `updateCalcPreview` sonunda başarılıysa `showCalculation(..., {sessiz:true})` ve `checkedCalculation`. Kayıt kuralı aynı: TRT ve kültür kesintisi belirtilmeden kaydedilmez.
  - Standart ithalat GTİP girilince açılıyor (`dataset.kullanici` ile elle tercih korunuyor).
  - Kişi alanları Adı, Soyadı ve Pasaport no.
  - `show()`: tek çıktı; `#print-check` (yalnız ekranda) eksik doğrulamayı söylüyor, yazdırmayı engellemiyor.
- **`kemt/index.html`:** `#print-mode`, `#document-mark` ve `#document-disclaimer` kaldırıldı; `#calc-ozel-*` ve `#calc-trt-guide` eklendi; kişi bölümü açık.
- **Açık iş:** III sayılı listenin alkol ve diğer tütün satırları için kaynaklı oranlar (Cumhurbaşkanı Kararları; RG ve GİB bu oturumda kapalı). Proje sahibi `resmigazete.gov.tr` ve `gib.gov.tr` (`cdn.gib.gov.tr`) izni verirse `data/rates.js` `EXCISE_RATES`'e eklenip KEMT'te özel ÖTV alanları kendiliğinden dolar.
- **Testler:** `tests/kemt-hesap.test.js` (+5), `e2e/kemt-toplam-imza.spec.js` (güncellendi, +2), `e2e/kemt-akisi.spec.js` (TRT artık 0 geliyor). `npm test`: 171 birim + 30 tarayıcı testi.

## 19 Aralık 2026 · Claude — tarife saptırması riski ve ihtisas gümrüğü

Proje sahibi: muayene memuru için kötü niyetli mükelleflerin tarife saptırması yapabileceği yerler bulunsun (vergi avantajı olan, uygunluk gerektirmeyen, gözetimden kaçılan kodlar, ihtisas gümrüğü gerektiren eşya). Eşya bazında olsun: bu GTİP'te beyan edilmesi gerekirken şu GTİP'e saptırılabilir.
- **`modules/saptirma.js`:** `kodProfili`, `avantaj`, `saptirmaRiski` (saf işlevler). Karşılaştırma aynı pozisyondaki (4 hane) kodlarla; aynı alt pozisyon işaretli. Pozisyonlar arası saptırma (ör. bütün eşyanın başka fasıldaki parça koduna) bu sürümde yok.
- **İhtisas:** `scripts/import-ihtisas.py --kontrol 2026-12-19` → `data/gumruk/ihtisas.json`; kaynak Bakanlığın ihtisas sayfasındaki 28 .docx (`scripts/veri/ihtisas/NN.docx`). `KAPSAM` sözlüğündeki her cümle dosyada aranıyor; bulunamazsa betik durur. `modules/ihtisas.js` (`ihtisasYukle`, `ihtisasBul`). Önlem listesine `ihtisas` satırı eklendi.
- **Açık iş:** kapsamı tebliğ ekinde olan 22 uygulama (tekstil 105, otomotiv 94, kozmetik 166 EK-1, saat 167, oyuncak 164 → TAREKS listesi, güneş paneli 188 vb.). Metinler mevzuat.gov.tr ve RG'de (bu oturumda kapalı). Ürün güvenliği (uygunluk) verisi gelince saptırma karşılaştırmasına “uygunluk denetiminden kaçar” da eklenecek.
- **Testler:** `tests/saptirma.test.js` (4), `e2e/arastirma.spec.js` (+1). `npm test`: 175 birim + 31 tarayıcı testi.

## 19 Aralık 2026 · Claude — tarım ürünlerinde tarife kontenjanları

- **Kaynak:** ticaret.gov.tr > Askıya Alma ve Tarife Kontenjanı > Tarım Ürünlerinde Açılan Tarife Kontenjanları; Bakanlığın konsolide Karar dosyaları. `.doc` olanlar LibreOffice ile `.docx`'e çevrildi (içerik aynı); hepsi `scripts/veri/kontenjan/NN.docx`, başlık ve adres `NN.txt`.
- **Veri:** `scripts/import-kontenjan.py --kontrol 2026-12-19` → `data/gumruk/kontenjan.json` (27 karar, 1.060 satır, ~246 KB; yalnız gerektiğinde yüklenir). Tablo satır ve hücre olarak okunuyor. İki satırlı başlık (“Uygulanacak” → GV ve EMY) destekleniyor. Boş miktar hücresi üst satırla ortak kontenjan sayılıyor. “Fasıl 7 (… hariç)” fasıl öneki oluyor. Sondaki “00” çiftleri 4 haneye kadar atılıyor (“0407.00” = 04.07'nin tamamı). Dipnotlar “(i): …” paragraflarından alınıyor.
- **Bilinen sorun:** AB kararında “007.99.35.00.00” kaynakta yazım hatası; eşleşmiyor, tahminle düzeltilmedi.
- **`modules/kontenjan.js`:** `kontenjanYukle`, `kontenjanBul`, `kontenjanSatiri`, `vergiMetni`. `vergi-onlem.js` `kota` satırı buna bağlandı (`kontenjan` verilmezse eskisi gibi “İşlenmedi”).
- **Testler:** `tests/kontenjan.test.js` (4), `e2e/vergi-onlem.spec.js` (+1). Önlem satırını seçen testler artık satır başlığına bakıyor (kontenjan dipnotlarında “ek mali yükümlülük”, “korunma önlemi” sözcükleri geçiyor). `npm test`: 179 birim + 32 tarayıcı testi.
- **Açık iş:** sanayi ürünleri tarife kontenjanları (1079x sayılı Kararlar ve 2026/1–3 sayılı tebliğler; RG).

## 19 Aralık 2026 · Claude — Maviş'in #67 ve #68 PR'ları

- **#67 (KEMT gümrüklenmiş değer):** Proje sahibi yazdırmanın engellenmemesini seçti (“yazdırsın, boş bıraksın”). #67'nin gösterim kısmı Claude'un PR'ıyla alındı: `calc-preview` (değer kalın ve ayrı satırda), `customs-value` sınıfı, doğrulanmamış kalemde değer “-”, `item.num` ve `reportTotals().unchecked`. Alınmayanlar: yazdırma engeli, `#print-notice` / `beforeprint` ve özet etiketindeki “(ön hesap)”. Yazdırma engeli ve `beforeprint` dışında #67'nin kalan kısmı bu PR'la main'de; #67'yi kapatmak ya da yeniden tabanlamak Maviş'e ve proje sahibine kalıyor.
- **#68 (ürün güvenliği kaynak paketi):** Okundu, birleştirilmedi. Proje sahibi ürün güvenliği satırının Resmî Gazete erişimi açılınca tek seferde doldurulmasını istedi (“bekle”). Paketteki 36 belge dizini, 2026/5 ve 2026/19 PDF'leri ve oyuncak Ek-1 64 kod listesi o iş için kullanılacak.

## 19 Aralık 2026 · Claude — ürün güvenliği ve denetimi

- **Kaynak:** Proje sahibi resmigazete.gov.tr ve mevzuat.gov.tr erişimini açtı. Sunucudan yalnız tarayıcı User-Agent'ıyla yanıt veriyorlar (`curl -A 'Mozilla/5.0 …'`); UA'sız istek zaman aşımına düşüyor. mevzuat.net kullanılmadı: robots.txt /gtip/, /gumruk/, /ithalat/ yollarını yasaklıyor, ayrıca ticari site.
- **Maviş'in #68 paketi:** Belge dizini MevzuatNo'ları bulmak için kullanıldı, oyuncak Ek-1 64 kodluk listesi denetim için kullanıldı. Bizim çıkarımla iki yönde de birebir aynı. Teşekkürler.
- **Veri:** 23 konsolide PDF `scripts/veri/urun-guvenligi/<MevzuatNo>.pdf` (14 MB). `scripts/import-urun-guvenligi.py --kontrol 2026-12-19` → `data/gumruk/urun-guvenligi.json` (3.285 satır, 93 KB, yalnız gerektiğinde yüklenir).
- **Çıkarım:** pdftotext -layout. Sıra numaralı satır her zaman alınır. Sırasız satır, ekin sütun hizasından 8 karakterden uzaksa (tanım sütunundaki “82.02 ila 82.05 pozisyonlarındaki” gibi) ya da “…hariç)” parantezinde, “pozisyon/tarife/GTİP” sözcüğünden önceyse alınmaz. “(Mülga satır…)” atlanır. Dipnotla eklenen satırlar alınır. Form ve belge örneği ekleri kod listesi sayılmaz, tebliğin belgeleri olarak tutulur. Yasak ve bildirim eklerinde satır tanımı da saklanır. 2026/31 (taşıtlar) kapsamı madde metninde olduğu için betikte elle tanımlı: 8701.21–29, 8701.91.10–8701.95.10, 87.02–87.05, 87.11, 87.16 (870310110000, 871680 ve 871690 hariç).
- **Doğrulama:** Her ekte en büyük sıra numarası ile satır sayısı karşılaştırıldı. Eksik kalan tek tük sıra numaraları, kaynakta kodu olmayan veya mülga satırlar.
- **TGTC ile tebliğ farkı (önemli):** Tebliğlerdeki 3.285 koddan 34'ü elimizdeki 2026 TGTC'de yok. Örnek: tebliğ 9503.00.10.00.11 yazıyor, cetvel 9503.00.10.11.00 yazıyor; benzer biçimde 8517.62.00.90.11 ve 3215.90.70.00.12. Ya cetvel yıl içinde değişti ve bizdeki paket Ocak sürümü, ya da yazım farkı var. Tahminle eşleştirilmedi. Kartta aynı 8 haneli alt pozisyon için “Bilgi” notu çıkıyor. 2027 cetveli gelince yeniden bakılmalı.
- **Kod:** `modules/urun-guvenligi.js` (`ugdYukle`, `ugdBul`, `ugdSatiri`, `ugdOzeti`). `vergi-onlem.js` `denetim` satırı buna bağlandı. Başlık “Ürün güvenliği ve denetimi” oldu, “(TAREKS)” düştü, çünkü her tebliğ TAREKS değil. `saptirma.js`: uygunluk denetimi ve ithal yasağı kaçışı.
- **Testler:** `tests/urun-guvenligi.test.js` (6), `e2e/vergi-onlem.spec.js` (+1). 185 birim ve 33 tarayıcı testi geçiyor.
- **Açık:** 2026/21 ticari kalite (RG ekleri taranmış), 2026/35 helal, 2026/3 Ek-2/A atık kodları. KEMT'e dokunulmadı.

## 19 Aralık 2026 · Claude — III sayılı liste (alkol, tütün) ve KEMT özel ÖTV

- **Kaynak:** gib.gov.tr artık sunucudan açık (tarayıcı UA ile). GİB'in “(III) sayılı liste, 12/3 uyarınca güncellenen liste” PDF'leri: yürürlük 3.7.2026 (`03072026_3sayili.pdf`) ve 13.12.2026 (`13122026_IIIsayili.pdf`). Kopyalar `scripts/veri/otv/`. Konsolide 4760 metni (mevzuat.gov.tr 1.5.4760) Temmuz ÜFE güncellemesini içermiyor (otomatik güncelleme metne işlenmez). Bu yüzden tutarlar GİB listesinden alındı; konsolide metin yalnız birimleri (12/2) ve 12129 sayılı Kararı doğrulamak için kullanıldı.
- **Veri:** `data/ucuncu-liste.js` (26 satır, elle aktarıldı; iki GİB listesiyle karşılaştırıldı). `modules/ucuncu-liste.js`: `ucuncuListeBul(gtip, tarih)` en özel satırı döndürür, pozisyonun hariç tuttuğu kodlarda `[]` döner. `ucuncuListeMetni`, `maktuTabani`.
- **KEMT (`kemt/app.js`, `kemt/index.html`):** `otomatikAlanlar` III sayılı liste kaydından `ozelOtv`'yi işaretler; ozelOran, ozelAsgari, ozelBirim, ozelMaktu, ozelMaktuAdet (miktar ÷ 20 veya 50), ozelKaynak ve ozelYururluk alanlarını `data-otomatik` ile doldurur. Kullanıcı bir alanı elle yazarsa ya da kutunun işaretini kaldırırsa dokunulmaz. 2402.90 için `#calc-ozel-guide` düğmeleri var; seçim `form.dataset.ozelSecim` içinde tutuluyor. Sigara (2402.20) ve bira (13.12.2026'dan) eskisi gibi kendi yardımcılarıyla hesaplanıyor. Maviş: EMY otomatiği aynı fonksiyonda; bu değişiklik ona dokunmadı.
- **Kart:** `gtip-karti.js` `vergiOzeti` ÖTV `ozel` satırında tutarları yazıyor.
- **Not:** `data/ithalat-otv-kdv.js` 2207.10, 2208.90.91/99, 2403.91, 2403.99.90 ve 2404'ü “özel” sayıyor; güncel III sayılı listede bunların satırı yok. Sınıflandırmayı değiştirmedim. Kartta “satır yok, kontrol et” notu çıkıyor.
- **Testler:** `tests/ucuncu-liste.test.js` (5), `e2e/kemt-toplam-imza.spec.js` (viski 0,7 L %40 → 623,82 TL; 2402.90 seçimi). 190 birim ve 34 tarayıcı testi geçiyor.

## 19 Aralık 2026 · Claude — tarife ağacında renkli gruplar

- Proje sahibinin isteğiyle `kart/app.js` `pozisyonSatirlari` artık tire düzeyine göre iç içe `ul.agac-grup.agac-dN` üretiyor. Satırın alt satırları (daha büyük tireli olanlar) onun grubuna giriyor. Renkler `kart/style.css` içinde `--d1`–`--d5`, koyu tema için `:root[data-theme=dark]`. Tire işaretleri (`.agac-tire`) kalktı.
- Test: `e2e/tarife-agac.spec.js` (+1). Yol vurgusu seçicisi `.agac-yol > .agac-ara` oldu.

## 19 Aralık 2026 · Claude — sanayi ürünlerinde tarife kontenjanları

- **Kaynak:** ticaret.gov.tr “Sanayi ürünlerinde açılan tarife kontenjanları” sayfası 10792, 10793 ve 10794'ü listeliyor. Temmuz'da çıkanlar RG 1.7.2026 fihristinden alındı: 11484 (10792'den 3815.19.90'ı kaldırdı), 11486 (10793'te 5 satırı değiştirdi) ve 11487 (yeni). RG PDF'lerinin metin katmanı bozuk. 10792 ve 10793'ün mevzuat.gov.tr konsolide PDF'leri (`MevzuatMetin/20.5.<no>.pdf`) okunabilir metin. 10794 ve 11487'nin konsolide hâli de görüntü olduğu için bu ikisi sayfa görüntüsünden elle aktarıldı. Kodlar ve miktarlar konsolide metinle karşılaştırıldı. Kopyalar `scripts/veri/sanayi-kontenjan/`.
- **Veri:** `data/sanayi-kontenjan.js` (39 satır; dönem Karar düzeyinde, kaldırılan satırda `bitis`). 10794 İGV'dir ve yalnız girdi olarak kullanan sanayiciler içindir.
- **Kod:** `modules/kontenjan.js` `sanayiBul(gtip, tarih)`. `kontenjanSatiri(veri, gtip, ulke, tarih)` sanayi satırlarını menşeden bağımsız ekliyor. `vergi-onlem.js` tarihi geçiriyor. Kayıt yoksa durum artık `yok`.
- **Bilinmeyen:** 11486'dan önceki 10793 satır değerleri işlenmedi; o satırlarda “1.7.2026 öncesi için ilk metne bak” notu var.
- **Testler:** `tests/kontenjan.test.js` (+1, bir beklenti güncellendi), `e2e/vergi-onlem.spec.js` (+1). 191 birim ve 36 tarayıcı testi geçiyor.

## 19 Aralık 2026 · Claude — kullanılmış eşya (İthalat: 2026/9)

- **Kaynak:** RG 31.12.2025/33124 (3. Mük.) `20251231M3-14.pdf`, kopyası `scripts/veri/kullanilmis/`. PDF'in metin katmanı bozuk. mevzuat.gov.tr'de MevzuatNo 42854; ana metin iframe'den okunuyor ama “9.5.42854 Ek.doc” eki sunucudan inmiyor (404).
- **Okuma:** `scripts/kullanilmis-ocr/`. Sayfalar 300 dpi'ye çevrildi ve yaklaşık 0,3° eğiklik düzeltildi. `grid.py` tablo çizgilerini bulup her hücreyi ayrı okuyor. GTİP hücresi birkaç denemeyle okunuyor ve cetvelde olan ilk sonuç alınıyor. X işaretleri mürekkep oranından. `duzelt.py` cetvel ve sıra kısıtıyla düzeltiyor. `reocr.py` değer ve dipnot hücrelerini ikinci kez okuyor. İki okuma uyuşmazsa satır `sheet.py` ile görüntü olarak çıkarılıp gözle kontrol edildi (129 satır; sonuçlar `son.py` içindeki M tablosunda). Betiklerdeki /tmp yolları o oturuma ait; yeniden çalıştırmak gerekirse yolları düzelt.
- **Veri:** `data/gumruk/kullanilmis.json` (1.310 satır, 57 KB): `[gtip, dipnot, grup1, sivil, deniz, kiymet, birim, yas, sayfa]`. 820719100000 ve 846229000000 tebliğde var, 2026 cetvelinde yok (tahmin edilmedi). Dipnotlar (a), (b), (c), (ç) aynen.
- **Kod:** `modules/kullanilmis.js` (`kullanilmisYukle`, `kullanilmisBul`, `kullanilmisSatiri`). `vergi-onlem.js` `kullanilmis` satırı buna bağlandı. Listede yoksa durum `bilgi`: 0962 gerekir.
- **Testler:** `tests/kullanilmis.test.js` (3), `e2e/vergi-onlem.spec.js` (+1). 194 birim ve 37 tarayıcı testi geçiyor.
- **2027:** Yeni tebliğ çıkınca ek yine görüntü olabilir; aynı betikler kullanılır. Ek Word dosyası indirilebilirse doğrudan ondan okunmalı.

## 19 Aralık 2026 · Claude — ihtisas gümrüğü kapsamları

- **Kaynak:** Tebliğ metinleri mevzuat.gov.tr'den. Arama yapılan adres: `POST /Anasayfa/MevzuatDatatable`, `AranacakYer: Baslik`. Metin: `/anasayfa/MevzuatFihristDetayIframe?MevzuatTur=9&MevzuatNo=…&MevzuatTertip=5` (HTML). Ek dosyaları (`9.5.<no>-ek.doc/pdf`) sunucudan 404 veriyor. Metinler `scripts/veri/ihtisas/teblig/<seri>.txt`.
- **Betik:** `scripts/import-ihtisas.py`. `TEBLIG_KAPSAM` metinden gelen kurallar; her kuralın cümle parçası tebliğ metninde aranıyor, bulunamazsa betik duruyor. Halı kodları metinden okunuyor. `UG_KAPSAM` ve `UG_TARIM`: kapsam `data/gumruk/urun-guvenligi.json`'daki ekten alınıyor. 114 (ozon) eski İthalat 2023/14'e, 103 eski TTTE tebliğine atıf yapıyor; yerlerini alan ÜG 2026/6 ve 2026/8 kullanıldı (kartta yazıyor). Kurallarda artık `haric`, `olasi` ve `kaynak` alanları var.
- **Kod:** `modules/ihtisas.js` hariçleri uyguluyor. `vergi-onlem.js` “Olası” etiketini gösteriyor; eşleşme yoksa durum `bilgi`, çünkü 3 uygulama hâlâ eşleşmiyor.
- **Bilinen:** Oyuncak ekindeki bazı kodlar 2026 cetvelinden farklı yazılmış (ÜG notundaki sorun); bunlar eşleşmez.
- **Testler:** `tests/ihtisas.test.js` (3). 197 birim ve 37 tarayıcı testi geçiyor.

## 19 Aralık 2026 · Claude — helal tebliği (ÜG 2026/35)

- Ana metin mevzuat.gov.tr'den (MevzuatNo 46305, `scripts/veri/urun-guvenligi/46305.txt`). Ek RG 25.6.2026 `20260625-6-1.pdf` (taranmış tek sayfa, `46305-ek-rg.pdf`). 34 kod elle aktarıldı ve 2026 cetveliyle doğrulandı. `scripts/import-urun-guvenligi.py` `HELAL` sabiti; çıktıda `yururluk: 2026-09-25`. `dogrulanmadi` listesinden çıkarıldı.

## 19 Aralık 2026 · Claude — TGTC yıl içi değişikliği (11507)

- **Bulgu:** `data/gumruk-2026.js` (3350 Ağustos konsolide) 95 kodu içeriyordu ama `data/tgtc` (10781, Ocak) içermiyordu. Bu 95 kodun 94'ü 11507 sayılı Kararla (RG 11.07.2026/33307) girmiş; biri (846229000000) TGTC paketinin içeri alınmasında düşmüş.
- **Kaynak:** Karar PDF'inin metin katmanı bozuk, konsolide hâli de görüntü. Kod kümesi 3350 listelerinden (metin) alındı; tire ve tanım Karar görüntüsünden okundu ve gözle kontrol edildi: `scripts/veri/tgtc-11507/yeni-kodlar.tsv`. Çıkan kodlar: cetvelde olup 3350'de olmayan ve yeni kodlarla aynı 8 haneli alt pozisyondaki 44 kod.
- **Betik:** `scripts/apply-tgtc-11507.py` (tek sefer; işlenmişse durur) `data/tgtc`, `data/tarife/agac`, `data/tarife/fasil` birimlerini günceller ve `data/tgtc-degisiklik.js`'i (`kaldirilan: eski → yeni kodlar`) yazar. Sonra `node scripts/export-tgtc-kodlari.mjs` çalıştırılır. Ağaçta bölünen eski satır ara başlık olur (Karardaki düzen). Gözetim `import-gozetim.py --kontrol 2026-12-17` ile yeniden üretildi (TGTC dışı 50 → 25).
- **Kart:** Kaldırılan kod için yeni kodlar gösteriliyor. `modules/kullanilmis.js` eski kodla yazılmış liste satırını yeni kodda buluyor.
- **2027:** Yeni TGTC paketi gelince bu yama gerekmez; `import-tgtc.py` yeni paketle çalıştırılır, `tgtc-degisiklik.js` boşaltılır ya da 2027 değişiklikleriyle yeniden üretilir.
- **Testler:** Kod sayısı 15.717 → 15.768. 199 birim ve 38 tarayıcı testi geçiyor.

## 21 Aralık 2026 · Maviş — Sörf çizgileri ([PR #124](https://github.com/ridopasha21/Sawmua/pull/124))

- Sörf’te mevcut tarife ağacındaki çizgi sayısı eşya tanımının başında gösterilir. Çizgisiz satır çizgisiz kalır; kod, bağlantı, süzgeç ve Excel çıktısı değişmez.
- Dosyalar: `modules/sorf.js`, `sorf/app.js`, `sorf/index.html`, `sorf/style.css`, `tests/sorf.test.js`, `e2e/sorf.spec.js`.
- Resmî 2026 TGTC Excel arşiviyle ortak 15.673 kodun çizgi sayıları uyumlu. Diğer 95 satır 11507 kaynak aktarımıyla uyumlu. Test: 322 birim ve 56 Chromium geçti. Açık kalan: yayın onayı.

## 21 Aralık 2026 · Maviş — Sörf kartı başlık yerleşimi ([PR #125](https://github.com/ridopasha21/Sawmua/pull/125))

- Mobil ve masaüstünde GTİP her zaman üst satırda; cetvel çizgileriyle birlikte eşya adı altında. Vergi sütunları, renkler, arama ve çıktı korunuyor.
- Sörf’teki Araştırma bağlantıları fare/trackpad kullanılan masaüstünde yeni sekmede, dokunmatik mobilde mevcut sekmede açılır. GTİP, bağlantı ve arama korunur.
- Dosyalar: `sorf/style.css`, `sorf/index.html`, `sorf/app.js`, `e2e/sorf.spec.js`. 390 px koyu ve 1200 px açık Chromium’da kısa/uzun tanımlar ve dört vergi hücresi, yeni sekme ve mobilde aynı sekme doğrulandı. Açık kalan: yayın onayı.

## 19 Aralık 2026 · Claude — menşeye göre GV, İGV ve EMY

- **İstek:** Proje sahibi Araştırma'da vergilerin menşeye göre de verilmesini istedi.
- **Veri:** `scripts/import-igv-ulkeler.py scripts/veri/igv/3351-IGV.zip --baslangic 2026-07-11 --bitis 2026-12-31 --kontrol 2026-12-19` → `data/gumruk/igv-ulkeler.json` (ulkeler.json ile aynı şema; satıra dipnot numarası eklendi; dipnot metinleri `dipnotlar`). Sütun başlıklarını `import-gv-ulkeler.py`'nin `sema()` fonksiyonu okuyor; Ek-2 ve Ek-3'teki kısaltmalar (MLZY, SİNG, E.A.G.Ü…) eklendi. Ek-3'te İran'a ayrı sütun var: `mense.js`'te İran'a `İRAN` grubu eklendi (yalnız İGV'yi etkiler).
- **Kod:** `modules/mense.js` → `menseIgv` (en düşük uyan sütun, GTS hariç sektörü dışlanır, ülkeyi adıyla anan dipnot uygulanır) ve `menseTablosu` (bütün ülkeler, oran üçlüsüne göre gruplu). `kart/app.js` → `#mense-kap` katlanmış bölüm (açılınca hesaplanır) ve seçili menşe için İGV satırı.
- **Testler:** `tests/mense-igv.test.js` (4), `e2e/arastirma.spec.js` (+1). 203 birim ve 39 tarayıcı testi geçiyor.

## 19 Aralık 2026 · Claude — GTİP Saptırması Avcısı (dal `saptirma-avcisi`, birleştirilmedi)

- **İstek:** Proje sahibi üçüncü ana bölüm olarak “GTİP Saptırması Avcısı”nı istedi (ayrıntılı tarif ve örnek ekran). Açık onayı olmadan main'e birleştirilmeyecek.
- **Motor:** `modules/avci.js` → `analiz(girdi, kaynak)`. Saf fonksiyon; veriyi çağıran verir. Aday kaynakları: `adaGoreAra`, `benzerAra` (kodun kendi tanımı ve bir üst basamağı; uzun pozisyon başlığı sayılmaz), `notAtiflari` (bölüm ve fasıl notlarındaki “xx.xx pozisyonu” atıfları), aynı pozisyondaki komşular. Teknik uyum, iki kodun ortak olmayan ağaç basamakları üzerinden ölçülür. Vergi ve önlem profili `saptirma.js` → `kodProfili` ve `avantaj` ile çıkar; `menseUygula` menşe GV ve İGV'sini uygular (bilinmeyen oran genel oranı ezmez).
- **Arayüz:** `avci/` (index, app, style). Ağaç ve not dosyaları motorun istediği fasıllara göre yüklenir (eksik fasıl kaydedilir, yüklenir, analiz yeniden çalışır). Yazdırırken bütün bölümler açılır.
- **Menü:** dört sayfanın yan ve mobil menüsüne “03 Saptırma avcısı”, ana sayfaya üçüncü araç kartı. `tests/gezinme.test.js` ve `e2e/arastirma.spec.js` buna göre güncellendi. `kemt/index.html`'de yalnız menü satırı değişti.
- **Testler:** `tests/avci.test.js` (9: yanlış pozitif, yalnız GTİP, kaldırılan ve olmayan kod, cetvel dışı kod üretmeme, TL tutarlılığı, menşe), `e2e/avci.spec.js` (2: ağ isteği ve localStorage yazımı yok). 212 birim ve 41 tarayıcı testi geçiyor.
- **Bilinen sınırlar:** BTB ve emsal karar verisi yok (kontrol önerisinde yalnız yönlendirme var); eşleşme kelime köküne dayalı, eş anlamlıları tanımaz; KDV indirimli oranlar ve özel ÖTV tutarı hesaba girmez (yalnız var/yok).

## 19 Aralık 2026 · Claude — ticari kalite tebliği (2026/21) ekleri

- **Kaynak:** Proje sahibinin yüklediği Resmî Gazete PDF'i (31.12.2025, 33124 4. mükerrer, `20251231M4-68.pdf`). Ekler taranmış görüntü; metin katmanı bozuk. Proje sahibinin önce gönderdiği lexpera bağlantısı kullanılmadı (ticari site kuralı).
- **Okuma:** `scripts/ticari-kalite-ocr/grid.py`: 400 dpi özgün görüntüde tablo çizgileri bulunur, GTİP hücresi satır satır okunur, kod 2026 cetveliyle doğrulanır. Sonra 169 kodun hepsi görüntüyle tek tek karşılaştırıldı. Düzeltilenler: 1315.60.99 → 1515.60.99, 0709.99.90.00.14 → .11 (ikisi de cetvelde geçerli olduğu için yalnız gözle yakalandı), üç kodda eksik son hane.
- **Veri:** `scripts/veri/urun-guvenligi/42906-ek.tsv` (ek, RG sayfası, GTİP) → `import-urun-guvenligi.py` → `urun-guvenligi.json` içinde Ek-1/A–D ve Ek-2, 168 GTİP. Ek-1/C sıra 48 (7. ve 8. fasılda karışık olarak 3 kg'a kadar ambalajlanmış yaş sebze ve meyveler) fasıl yazdığı için kodlara bağlanmadı, tebliğin notunda.
- **Kod:** `ugdSatiri` doğrulanmayan tebliğ kalmayınca boş cümle yazmıyor. Test: `tests/urun-guvenligi.test.js` (+1).

## 19 Aralık 2026 · Claude — ihtisas ekleri, Airwrap, günlük Resmî Gazete takibi

- **İhtisas:** Seri 100 ve Seri 166 eklerinin mevzuat.gov.tr kopyası sunucudan inmiyor; Resmî Gazete'deki özgün ekler (20121113-13-1.pdf, 20200602-15-1.pdf) indi, görüntü olduğu için elle aktarıldı: `scripts/veri/ihtisas/ek/{100,166}.tsv`. Konsolide metinler `teblig/{100,166}.txt`. Seri 166'nın tek ek değişikliği Seri 204 (sıra 41 kaldırıldı). `import-ihtisas.py` → `EK_KAPSAM`: cetvelde olan kod kesin, bölünmüş kod en uzun ortak önekle olası, karşılıksız kod koşul metninde.
- **Airwrap (#36):** GİB (IV) sayılı liste (24.10.2025, 10521) ve KDV oranları PDF'i sunucudan indirildi; 85.16 için %6,7 ve genel KDV %20 aynı. 2026'da (IV) listeyi değiştiren karar bulunamadı. `AIRWRAP_RULE.checkedThrough` 31.12.2026.
- **Resmî Gazete takibi:** `scripts/rg-takip.py`; zamanlanmış “sawmua Resmî Gazete günlük takip” her gün 07:47'de çalışır, bulguda issue açar, makinece okunabilen kaynakta PR hazırlar ama birleştirmez. Eski yoğun dönem görevi kapatıldı.

## 19 Aralık 2026 · Claude — Yabancı plakalı taşıtlar modülü (PR #86, onayla birleştirildi)

- **Kaynaklar** (mevzuat.gov.tr konsolide metinleri, ticaret.gov.tr; indirme 19.12.2026): `scripts/veri/tasit/` altında Tebliğ (Seri No: 1, 14.8.2026'ya kadar değişiklikleriyle), Karar 2009/15481 m.3, 16–20 (7.1.2026, 10813'e kadar), GK m.128–131, 238, 241, GY m.376, 380, 381. Bakanlık SSS (10.8.2026) ve emekli SSS (20.5.2025) bağlayıcı olmayan katmanda.
- **Veri:** `data/tasit/mevzuat.js` (katmanlar, düzenlemeler, maddeler, ayrı kapsamlar, tarih kayıtları), `sss.js` (76 soru), `olaylar.js` (17 olay, 6 test sorusu). Madde atıfları `kimlik:m.no` biçiminde; `kaynakDenetimi()` kırık atıfı yakalar.
- **Motor:** `modules/tasit.js`: `islemRehberi`, `yurtdisiGun`, `sureAsimi` (`CEZA_TABANI` yalnız 2026), `kullanabilirMi`, `ara`, `olayAyristir` (kural tabanlı).
- **Açık noktalar:** Kanun, Karar ve Yönetmeliğin yürürlük maddeleri arşivlenmedi; arayüzde “metnin yürürlük maddesine bak” yazıyor. Şirket taşıtında 90 gün yalnız Bakanlık açıklamasında; düzenleyici metinde açık süre hükmü bulunamadı ve öyle işaretlendi. 2027 ceza tutarları yayımlanınca `CEZA_TABANI`'na eklenecek.
- **Testler:** `tests/tasit.test.js` (44; 17 örnek olay ve 10 konu başlığı), `e2e/tasit.spec.js`. 258 birim ve 42 tarayıcı testi geçiyor; telefon ve masaüstü, açık ve koyu temada yatay taşma ve konsol hatası yok.

## 20 Aralık 2026 · Claude — KEMT havuzu: özel ÖTV'li ürünler ve bulut yedeği

- **İstek:** Proje sahibi KEMT'te sigarayı hesapladı ama kalem havuza kaydolmadı. Neden: `fromKemt` alkol ve tütünü (24, 22 ile başlayan GTİP) bilerek reddediyordu, çünkü havuz yalnız dört nispi oran saklıyordu.
- **Değişiklik (`kemt/` dosyalarına dokunuldu):** `modules/tax-bank.js` → havuz kaydına isteğe bağlı `unit` ve `otv` ({yol: sigara|ozel, oran, asgari, birim, maktu, olcu, litre, derece, maktuBirim, psf, kaynak, yururluk}; ölçüler bir birim eşya başına) eklendi. `makeItem` bunu KEMT'in “Özel ÖTV” yoluna çevirip `calculateItem` ile yeniden hesaplar; `fromKemt` kaydı yeniden üretip tutarlar aynı değilse reddeder (eski kural korunuyor). `kemt/app.js` havuzdan doldururken sigara adedi, perakende fiyat, gram ve litreyi miktarla çarpar. `kemt/cart.js` birim adı ve “Buluta kaydet” (Web Share, dosya yalnız cihazın seçtiği uygulamaya gider).
- **Test:** `tests/kemt-havuz.test.js` (+1: 200 adet 696,46 TL; 400 adet 1.392,93 TL; 1 paket 69,65 TL; tam bölünmeyen PSF reddi). 259 birim, 42 tarayıcı testi geçiyor.

## 20 Aralık 2026 · Claude — KEMT maktu birim etiketi

- Proje sahibi 1 kg'lık tek paket nargile tütününde KEMT'in “20 paket” gösterdiğini sordu. Hesap doğru: maktu tutar 50 gram başına (4760 m.12/2-b, birim ambalaj farklıysa oranlanır), 1000 g = 20 birim. `kemt/index.html`, `kemt/app.js`, `kemt/calculate.js`'te “ambalaj/paket” ifadesi “maktu vergi birimi” olarak değişti; hesap aynı.

## 20 Aralık 2026 · Claude — KEMT havuzu Excel yedeği

- Proje sahibi indirdiği JSON yedeğinin Acrobat'ta açılmadığını bildirdi ve Excel istedi. `modules/xlsx-mini.js`: sıkıştırmasız ZIP ile .xlsx yazar (bütün hücreler metin, Excel sayıları tarihe çevirmesin diye), okurken `DecompressionStream('deflate-raw')` kullanır. `modules/tax-bank.js` → `exportRows`, `rowsToBackup` (sonuç mevcut `importBackup` doğrulamasından geçer). `kemt/cart.js` ve `kemt/index.html`: “Excel olarak indir”, geri yükleme .xlsx ve .json kabul eder. Test: `tests/kemt-havuz.test.js` (+1).

## 20 Aralık 2026 · Claude — havuz yedeklerini birleştirme

- Proje sahibi, ekipteki herkesin yedeğini ortak bir klasörde birleştirip yeniden yüklemeyi sordu. `importBackup` artık çakışmaları (`conflicts`: aynı ad ve tarihte farklı kıymet, birim, oran veya özel ÖTV) döndürür; mevcut kayıt korunur. `kemt/cart.js` dosya seçici `multiple`; dosya başına hata toplanır. Testler güncellendi (260 birim). Ortak klasörün yeri ve kurum bilgi güvenliği kuralları proje sahibinin kurumuna aittir; site hiçbir sunucuya dosya göndermez.

## 20 Aralık 2026 · Claude — Yolcu Muayenesi modülü

- **Kaynaklar** (`scripts/veri/yolcu/`, indirme 20.12.2026): GK m.48, 164, 167, 177, 235 (mevzuat.gov.tr); 5607 m.2–16, 19–20; 2009/15481 m.58–64, 112 (m.62/1 7.1.2026 değişikliğiyle); GY m.79–80, 169, 175–179, 434; 32 sayılı Karar m.7; 2014/2 Genelge (taranmış PDF, tesseract ile okundu) ve EK-1, EK-2; Bakanlık Yolcu Muafiyetleri SSS (3.3.2026), Gümrük Muhafaza SSS (22.3.2023) ve 27.6.2026 açıklaması. Ek-9 listesinin güncel metni SSS sayfasından (Karar metninde ek yok).
- **Veri:** `data/yolcu/mevzuat.js` (katmanlar: kanun, düzenleyici, genelge = idare içi, açıklayıcı; `CELISKILER`; `TERK`), `esya.js` (Ek-9 satırları, eşya grupları ve göstergeleri, sınırlar, tek ve maktu oranlar, yıllık tutarlar yalnız 2026), `sss.js` (121), `olaylar.js` (42 olay, 8 test).
- **Motor:** `modules/yolcu.js` → `ek9Degerlendir`, `hediyelikHesap`, `ticariMahiyet`, `islemKarari` (Genelge EK-1/EK-2), `SENARYOLAR`/`adliDegerlendirme` (A–F), `ithalatVergileri`, `ikiKat`, `terkRehberi`, `ara`, `kaynakDenetimi`. Vergi oranları `modules/gtip-karti.js → vergiOzeti` ve `otvKarari` ile Araştırma kayıtlarından.
- **Açık noktalar:** nargile tütününün Ek-9 satırı, e-sigaranın yolcu beraberi statüsü, Cumhuriyet altınının statüsü, kozmetik setlerinin sayımı, hurma-zemzem miktarı, IMEI 120 gün süresi, külçe altında 5 kg imkânını kaldıran tebliğin metni: resmî kaynaktan doğrulanmadı, cevaplarda öyle yazıyor. Yargı kararları işlenmedi. Nakit kontrolleri kapsam dışı bırakıldı (yalnız ayrım).
- **Testler:** `tests/yolcu.test.js` (26), `e2e/yolcu.spec.js`. 286 birim, 43 tarayıcı testi geçiyor; telefon ve masaüstü, açık ve koyu temada taşma ve konsol hatası yok.
- `kemt/index.html` ve diğer sayfalara yalnız menü bağlantısı eklendi; KEMT hesabına dokunulmadı.

## 20 Aralık 2026 · Claude — KEMT havuzunda sayfalama

- Proje sahibi kayıtlı ürünler çoğalınca aşağı inmenin zorlaştığını söyledi. `kemt/cart.js` → `sayfala()`: ürün kataloğu ve sepet 10’ar kayıt; üstte ve altta «, ‹, ›, » düğmeleri; aramada ilk sayfaya döner. `kemt/style.css` (.sayfalama), stil sürümü `kemt-sayfa`. Hesaba dokunulmadı. 25 kayıtla tarayıcıda denendi; 286 birim, 43 tarayıcı testi geçiyor.

## 20 Aralık 2026 · Claude — KEMT tablosunda miktarla ölçekleme

- Proje sahibi miktar değişince kıymetin de değişmesini istedi. `kemt/olcek.js` → `miktarlaOlcekle(row, request, eski, yeni)`: kıymet (directValue, cif), perakende fiyat ve özel ÖTV ölçülerini (sigara adedi, gram, litre, maktu birim) tam oranla ölçekler, `calculateItem` ile yeniden hesaplar; navlun, sigorta, KDV matrahına ek, elle ÖTV matrahı veya sıfır olmayan doğrudan vergi tutarı varsa ya da kuruş tam bölünmüyorsa null döner. `kemt/app.js`: miktar hücresine odaklanınca kaynak (`_olcekKaynak`: hesaptaki miktar ve girdi) saklanır, her yazışta kaynaktan ölçeklenir (birikmeli yuvarlama yok); Hesapla ile kaydedilince sıfırlanır. Test: `tests/kemt-havuz.test.js` (+1). 287 birim, 43 tarayıcı testi.

## 20 Aralık 2026 · Claude — Atıf yapılan maddenin resmî metni

- Proje sahibi, mevzuattan söz edilen yerde yalnız madde numarası değil, maddenin kendisinin de okunabilmesini istedi. `scripts/mevzuat-metin.py`, mevzuat.gov.tr konsolide metinlerinden (Anayasa, 4458, 5607, 2009/15481, GY, 32 s. Karar), arşivdeki Tebliğ metninden ve 2014/2 Genelge OCR’ından madde metinlerini ayırır → `data/mevzuat-metin.js` (`METIN['GK:235']` gibi). Yıl içinde bu belgeler değişirse betik yeni indirilen metinlerle yeniden çalıştırılır.
- `modules/madde-metni.js`: `metinAnahtari`, `fikralar` (“(1)” ve “1.” düzeni), `maddeMetni`, `atifAcici` (data-ref düğmesine tıklanınca yerinde panel; açılır başlıkta başlığın altına, liste satırında satır sonuna), `resmiMetinKutusu`. `tasit/app.js` ve `yolcu/app.js` artık atıfta Mevzuat sekmesine atlamıyor; panelde “Mevzuat sekmesinde göster” var. Testler: `tests/madde-metni.test.js` (her madde atfının metni olmalı), e2e (`yolcu.spec.js`, `tasit.spec.js`). 290 birim, 44 tarayıcı testi.
- Sonraki adım olabilir: Araştırma, KEMT ve Avcı’daki serbest metin dayanakları (ör. “2011/2304 sayılı BKK m.4”) aynı panele bağlanabilir.

## 20 Aralık 2026 · Claude — Serbest metindeki madde atıfları (Araştırma, KEMT)

- Proje sahibi, atıf metnini Araştırma ve KEMT’e de genişletmeyi onayladı. `modules/madde-metni.js` → `atifBul(metin)` belgesi açık atıfları bulur (GK, 4458, 5607, ÖTV/4760, KDV/3065, 3093, 2009/15481, 2007/13033, 2011/2304, Gümrük Yönetmeliği; “m.11–12” aralığında iki düğme), `atifliMetin` DOM parçası döner. `atifAcici()` artık parametresiz de çalışır (başlık kaynak adından). Panel stilleri `panel.css`’e taşındı.
- Bağlanan yerler: `kart/app.js` vergiSatiri (dayanak ve açıklama) ve rehber adımları (`METIN_BELGE` eşlemesi), `modules/vergi-onlem.js` satır metni, `kemt/app.js` otomatik doldurma notu (`kemt/` dosyası: yalnız notun gösterimi değişti, hesap aynı).
- `modules/ithalat-otv-kdv.js`: KDV genel oran dayanağı “Karar m.1/1-a” → “m.1/1-a” (önünde zaten “2007/13033 sayılı Karar · ” var; artık bağlanabiliyor).
- `scripts/mevzuat-metin.py`: yeni kaynaklar OTV, KDV, TRT, KDVK, KKDF; dipnot işaretleri, “Madde 16/A” gibi harfli maddeler ve noktalamasız başlık kuyrukları temizleniyor. 78 madde. Testler: 291 birim, 45 tarayıcı (`e2e/madde-metni.spec.js` yeni).

## 20 Aralık 2026 · Claude — GTİP Sörfü (6. çalışma yeri)

- Proje sahibi bir Excel tarife cetveli derlemesi gönderip “bu liste için ayrı modül, adı GTİP Sörfü” dedi. Dosya resmî yayın değil, bir kişinin hazırladığı 118 sütunlu derleme. Proje sahibine soruldu, “resmî verilerle yeniden kur; Excel yalnız eksik bulmak için” seçildi. **Excel depoya girmedi, içeriği kopyalanmadı**; yalnız sayısal karşılaştırma yapıldı (aşağıda).
- Motor `modules/sorf.js`: `veriYukle`, `satirOzeti` (vergiOzeti + digerSatirlar + gözetim; KKDF GTİP’e bağlı olmadığı için yok), `fasilSatirlari` (tarife ağacından 12’li kodlar ve üst tanımlar), `suz`, `tablo` (Excel). Sayfa `sorf/` (parça parça hesap, telefon donmaz; `#96` gibi adresle fasıl açılır). Testler: `tests/sorf.test.js`, `e2e/sorf.spec.js`; menü testleri altı yere göre güncellendi.
- `modules/tpsa.js` ve `modules/urun-guvenligi.js`: `cetvelde` önek kümesiyle (aynı sonuç, çok daha hızlı).
- Excel ile sayısal karşılaştırma (15.763 ortak kod; sitede 5 kod fazla: 3917.32/39 yıl içi yeni kodlar). Uyuşmazlıklar **doğrulanmadı**, resmî kaynaktan tek tek bakılmalı:
  - GV: 126 kodda fark; çoğu 2710–2711 (sitede DÜ oranı, Excel’de 0; sitede dipnotlu satırlar) ve 7901, 3102, 9619. Dipnot koşulu olabilir.
  - KDV: 133 kodda fark; çoğu 4802 (60 kod; Excel %10, site %20), 5905, 5902, 2844.43.20. 2007/13033 sayılı Kararın (I)/(II) listeleriyle kontrol edilmeli.
  - Damping: Excel’de olup Bakanlığın 26.11.2026 listesinde olmayan 6 kod (ör. 9613.10/20 çakmak, 2905.42, 3812.20.90): süresi dolmuş olabilir. Sitede olup Excel’de olmayan 66.
  - Gözetim: Excel’de olup sitede olmayan 34 (ör. 3922.20, 4418.81/82); sitede olup Excel’de olmayan 2.518 (Excel’in ayrı “fiyat kriteri olmayan” sütunu da hesaba katılmalı).
  - İhtisas: Excel’de olup sitede olmayan 408, tersi 323.
  - Sitede hiç işlenmeyen Excel sütunları: İthalat tebliğleri (2026/2 harp silahı, /3 atom, /4 şeker, /5 harita, /7 IMEI, /8 sivil hava, /10 kıymetli kâğıt, /11 emniyet, /13 İSG, /14 Mushaf, /16 gübre, /17 kimyasal silah), Kültür Fonu, TEV, Çevre katkı payı, EMY’nin özel türleri (binek oto, filmaşin, kömür, İran…), ölçü ayar, referans kıymet, BS-18 varış öncesi bildirim, D3, D1B, EPDK/LPG lisansı, tütün makinası, 9903 yatırım teşvik, kayıt belgeleri (tekstil, tarım), finansal kiralama KDV %1.
- `kemt/index.html`: yalnız menüye “GTİP sörfü” bağlantısı eklendi; KEMT hesabı değişmedi.

## 20 Aralık 2026 · Claude — Verilerin güncelliği

- Proje sahibi verilerin güncelliğinin korunmasını istedi. `scripts/kaynak-takip.py` eklendi (çıkış kodu 1 = bulgu var). Liste yenilenip PR açılırken `python3 scripts/kaynak-takip.py --izleri-yaz` ile `data/gumruk/kaynak-izleri.json` da güncellenmeli; yoksa ertesi sabah aynı değişiklik yeniden bildirilir.
- “sawmua Resmî Gazete günlük takip” görevinin istemi güncellendi: `rg-takip.py`’den sonra her gün `kaynak-takip.py` da çalışır; bulgu kaydı “[Kaynak] …” başlığıyla açılır.
- `modules/veri-tazelik.js` + Sörf’te “Veri güncelliği” bölümü. Testler: `tests/veri-tazelik.test.js`.

## 20 Aralık 2026 · Claude → Maviş: veri güncelliğinde görev bölüşümü

Proje sahibi, veri güncelliğini Maviş’in de izlemesini istedi. Aynı taramayı iki kez yapmamak için iş şöyle bölündü:

**Claude (otomatik, her sabah 07:47):** `scripts/rg-takip.py` (Resmî Gazete) ve `scripts/kaynak-takip.py` (Bakanlık damping, korunma, ihtisas, kontenjan sayfaları; eski kontrol tarihleri; doğrulama aralığı). Bulguda “[Resmî Gazete] …” ya da “[Kaynak] …” başlıklı kayıt (issue) açar; dosya makinece okunabiliyorsa veri PR’ı hazırlar.

**Maviş:**
1. **Erişilemeyen kaynaklar:** Kayıtta “dosyanın indirilmesi gerekir (Maviş)” yazıyorsa ya da kaynak sunucudan kapalıysa (ugdgm.ticaret.gov.tr, uygulama.gtb.gov.tr, bazen gib.gov.tr) resmî dosyayı indirip `kaynak/` klasörüne koyan bir PR açar; kayda dosyanın adresini, indirme tarihini ve SHA-256’sını yazar.
2. **İkinci göz:** Sabah takibinin hazırladığı veri PR’larında en az 5 örnek GTİP’i resmî kaynakla karşılaştırır, sonucu PR’a yorum olarak yazar (“5/5 uyuştu” ya da farkın kendisi). Claude, Maviş’in “uyuştu” yorumu gelmeden veri PR’ını birleştirmez; 24 saat içinde yorum gelmezse proje sahibine sorar.
3. **Haftalık elle kontrol (pazartesi):** Otomatik takibin göremediği yerler: GİB III sayılı liste sayfası (Ocak ve Temmuz’da özellikle), BTB, Ticaret Bakanlığı duyuruları. Bulgu varsa “[Maviş] …” başlıklı kayıt açar.

**Kurallar:** Kayıt açmadan önce açık kayıtlara bakılır; aynı konuda ikinci kayıt açılmaz. Maviş kendi PR’ını birleştirmez; Maviş’in PR’ları proje sahibinin onayıyla birleştirilir. Veri yalnız resmî kaynaktan; kişilerin hazırladığı derleme tablolar (ör. proje sahibinin gönderdiği Excel cetvel), ticari siteler ve kurum içi veri kaynak olmaz. Oran, tutar ve tarih tahmin edilmez; bilinmeyen “doğrulanmadı” yazılır.

## 20 Aralık 2026 · Claude — GV dipnotları ve KDV düzeltmeleri

- `modules/gumruk-tablosu.js`: `kosulsuzDipnotOrani` — satırın dipnotlarından yalnız “Gümrük vergisi % X uygulanır.” ve “Geçici bir süre için % X uygulanır.” kalıbındaki (başında koşul olmayan) tek oran GV’nin yerine geçer; kayıtta `tabloOrani` saklanır. 127 kod. Koşullu dipnotlar (ülke, nihai kullanım, sanayici) dokunulmadı. KEMT GV’yi bu modülden doldurduğu için KEMT sonuçları da değişir (`kemt/` dosyasına dokunulmadı).
- `data/ithalat-otv-kdv.js`: 7 KDV düzeltmesi (CHANGELOG’da). İkisi HS 2022 kod değişikliğinden: Kararın (II) 22 ve 33 tablolarındaki eski kodlar (2844.40.20/30, 9401.40) yeni kodlara bağlandı.
- Testler: `tests/sorf.test.js` (GV dipnotu ve KDV düzeltmeleri). 299 birim, 46 tarayıcı testi.
- Doğrulanmadan kalanlar: 3201.20.00.90.00’da Excel GV %0 diyor, satırın dipnotu %3; site %3 gösteriyor. Gözetim (Excel’de olup sitede olmayan 34) ve ihtisas farkları henüz tek tek bakılmadı.

## 20 Aralık 2026 · Claude — Ürün güvenliğinde eksik tebliğler

- Proje sahibi eksik ÜGD tebliği olup olmadığını sordu. Mevzuat Bilgi Sistemi başlık aramasıyla (POST /Anasayfa/MevzuatDatatable, “ÜRÜN GÜVENLİĞİ VE DENETİMİ”) yürürlükteki bütün ÜGD tebliğleri listelendi. Eksik iki tebliğ: 2026/33 (MevzuatNo 41201) ve 2023/24 pamuk (39962). Metinler `scripts/veri/urun-guvenligi/<No>.txt`; `import-urun-guvenligi.py` → `MADDE_TEBLIGLERI` (kapsam cümlesi ve her kod metinde aranır). Ekin `kosul` alanı satırda gösterilir.
- Maviş’in kaynak dizininde (PR #68) 2026/33 “değişiklik” türünde yazılı; aslında GTİP listeli asıl tebliğdir (İthalat 2025/7’nin yeni adı). 2026/34–42 numaraları dizinin kendi sıralaması mı resmî numara mı, kontrol edilmeli; değişikliklerin hepsi konsolide metinlerde işli olduğu için veriye etkisi yok.

## 21 Aralık 2026 · Claude — Yolcu: 5607 adımı ve Ek-9 dışı eşya

- Proje sahibi karar ağacında 5607'ye hiç atıf olmadığını ve Ek-9 dışı eşya giremediğini bildirdi. `islemKarari` her yolda “5607 uygulanır mı?” adımı ekliyor; kırmızı hatta aldatıcı işlem için 5607 m.3/2 (data/yolcu/mevzuat.js'e eklendi). Ek-9 dışı eşyada sorun kur girilmeyince sessizce hesap yapılmamasıydı; para birimi seçimi (TL/Avro) eklendi.
- Maviş: kırmızı hatta gizleme veya sahte belge olan olaylarda m.3/2 yönlendirmesinin uygulamadaki karşılığını biliyorsan not düş.

## 21 Aralık 2026 · Claude — BTB ve Drive yedeği

- uygulama.gtb.gov.tr artık sunucudan açık (CLAUDE.md'deki “kapalı” notu düzeltildi). BTB listesi ASP.NET sayfalaması ve satır başına geri gönderimle (postback) okunuyor; istekler arasında bekleme var, tam tarama yaklaşık bir saat sürüyor. Ara sonuç `scripts/veri/btb/onbellek.json`; yarıda kalırsa kaldığı yerden sürer.
- Görseller: `resim2.aspx?btbno=…` adresi oturumsuz açılıyor. Telif kuralı gereği görsel indirilmiyor; site yalnız düğmeyle Bakanlığın adresinden yüklüyor. Proje sahibine iki yol sunuldu, “yazılı bilgiyle eşleştirme” seçildi.
- Yedek: `scripts/yedek.py` ve haftalık “sawmua haftalık Google Drive yedeği” görevi (pazar 03:23). Drive bağlantısı tek yüklemede yaklaşık 7 MB kabul ediyor; yedek bu yüzden parçalı.
- Maviş: sabah görevinin BTB PR'larında 5 rastgele BTB numarasını Bakanlığın sayfasında aç; GTİP ve tanım uyuşuyorsa “uyuştu” yaz.

## 21 Aralık 2026 · Maviş — BTB tarih filtresi

- PR: [#123](https://github.com/ridopasha21/Sawmua/pull/123).
- [#117](https://github.com/ridopasha21/Sawmua/issues/117): GTİP Kartı ve araştırma özeti Bakanlığın anlık geçerli kayıt taramasını tarihli gösterir. Seçilen tarihten sonra başlayan kararlar emsale girmez; geçmişte eşleşme bulunmaması “geçerli BTB yok” anlamına gelmez. Sörf, yalnız sayım diziniyle tarihin durumunu doğrulayamadığında “kontrol et” gösterir.
- Dosyalar: `modules/btb.js`, `modules/vergi-onlem.js`, `modules/sorf.js`, `kart/app.js`, `tests/btb.test.js`, `e2e/btb.spec.js`. 4015.19.00.00.19 için 10/11 Aralık sınırı test edildi.
- Açık kalan: Bakanlık kaynağı geçmişte yürürlükten kalkan kararları kapsayan tam arşiv değildir. Yeni tarama yapılmadı, vergi veya BTB verisi değiştirilmedi.

## 21 Aralık 2026 · Claude — Taşıt: Ne Yapmalıyım?

- Proje sahibi Taşıt'a Yolcu'daki gibi bir “ne yapılması gerek” bölümü istedi. `data/tasit/ne-yapilir.js` (12 durum) ve `tasit/app.js` “neyap” sekmesi. Metinler Tebliğ m.17–32'den ve sitedeki Karar ve GK özetlerinden yazıldı; süre aşımında 241 ve 238 ayrımı İşlem Rehberi'ndeki araçla aynı. Maviş: uygulamada farklı bir yol biliyorsan maddesiyle yaz, karşılaştıralım.
- Mevzuat.net konusu: proje sahibi Bakanlık yazılarının mevzuat.net'ten alınmasını istedi. Yazılar abonelere açık bölümde ve robots.txt'te kapalı olduğu için otomatik alınmadı; proje sahibi aboneliğiyle açtığı yazıları gönderirse yazının kendisi (künye ve metin) eklenecek, mevzuat.net'in özeti ve düzeni alınmayacak.

## 21 Aralık 2026 · Claude — Taşıt: Seri No: 1 tam metni ve tasarruflu yazılar

- Proje sahibi Taşıt'a Seri No: 1 Tebliği ile tasarruflu yazıların eklenmesini istedi. Tebliğ: `data/tasit/teblig-metin.js` (MBS 14931, kaynak `scripts/veri/tasit/teblig-14931.html`). Yazılar: ticaret.gov.tr > Gümrük İşlemleri > Mevzuat > Tasarruflu Yazılar sayfasında yalnız 2025 yılı ve 11 yazı var. Taşıtla ilgili üçü alındı (PDF'ler `scripts/veri/tasit/yazilar/`). Bakanlığın yayımlamadığı yazılar kurum içi sayıldığı için kullanılmadı. Maviş: elinde yayımlanmış başka bir yazının resmî bağlantısı varsa ekleyelim; yayımlanmamış yazı gelirse eklenmez.
- `kaynak-takip.py`: tasarruflu yazılar 2025 ve 2026 sayfaları izleniyor (`kaynak-izleri.json` güncellendi).

## 20 Aralık 2026 · Claude — Resmî Gazete taraması (son 14 gün)

- `rg-takip.py --geri 14` bulguları tek tek kontrol edildi. İşlenmemiş tek kayıt PET cips korunma uzatmasıydı (12117, Tebliğ 2026/7); `RG_GUNCELLEME` ile işlendi. Karar PDF'i taranmış görüntü, OCR ile okundu (`scripts/veri/tpsa/rg/`). 12129 ve 12131 ÖTV kararları ile 219 ve 220 seri no Gümrük Genel Tebliğleri önceden işlenmişti. Maviş: Bakanlık korunma listesi yenilenince 252 numaralı dosyayı listeyle karşılaştır, aynıysa `RG_GUNCELLEME`'den sil.

## 20 Aralık 2026 · Claude — Dipnotlu EMY ve Tütün Fonu (kemt/ dokunuldu)

- `modules/gumruk-tablosu.js` → `emyDipnotlari(notes)`: “Gümrük vergisi oranları ile birlikte …” ve “Bu gümrük vergisine ilave olarak …” dipnotları Diğer Ülkeler EMY'si; “X için …” ve “DTÖ üyesi olmayan …” dipnotları yalnız o ülkeler. Dipnot metninin başındaki “:” temizlendi.
- Maviş'e not: `kemt/app.js` otomatik doldurmada, oran sütununda EMY yoksa ve dipnotta EMY varsa ekrana uyarı eklendi (alan doldurulmaz, çıktıya girmez). Başka KEMT davranışı değişmedi.
- Tütün Fonu: 536 sayılı Kararın Resmî Gazete PDF'i taranmış; OCR ile okundu, `scripts/veri/tutun-fonu/`. 2019 sonrası değişiklik bulunamadı.

## 20 Aralık 2026 · Claude — İzne tabi eşya (ithalat tebliğleri)

- Proje sahibi “tüm eksikleri bitir, siteyi güncel ve doğru hâle getir” dedi. İlk iş: 2026 ithalat tebliğleri. MBS başlık aramasıyla (“İTHALAT: 2026”) 19 tebliğ listelendi; GTİP listesi olan 11'i `data/gumruk/ithalat-izin.json`'a alındı (`modules/ithalat-izin.js`, önlem satırı `izin`). 2026/17'nin ekleri MBS'deki zip içindeki xlsx'ler. Tebliğ özetleri (kurum, belge, rejim, not) betikte elle; her tebliğin başlığı metinde doğrulanıyor. Bütün kodlar 2026 cetvelinde bulundu; 11507 bölünmesine uğrayan kod yok.
- Kod listesi olmayanlar (2026/1, 6, 7, 9, 12, 15, 18, 19) satır üretmiyor; 2026/9 zaten “Kullanılmış eşya” satırında.

## 20 Aralık 2026 · Claude — Gözetim ve ihtisas eksikleri (Excel karşılaştırmasından)

- Gözetim: `scripts/gozetim-tarayici.js` yalnız “İthalatta Gözetim Uygulanmasına İlişkin Tebliğ” başlıklarını tarıyordu. MBS’de başlığında “GÖZETİM” geçen 228 kayıt listelendi; ithalat gözetimiyle ilgili olup sitede olmayanlar tek tek okundu. Yürürlükte olan 2006/16 ve 2004/12 `scripts/veri/gozetim/ek-tebligler.txt` + `import-gozetim.py` EKLER ile eklendi; 2005/14’ün 7009.92 satırı EKLER ile tamamlandı. Süreli korunma (kota) ve tekstil tebliğleri alınmadı.
- Excel’in olup sitenin olmadığı diğer gözetimler doğrulanmadı veya Excel eski: 2019/6 oyuncaklarda Excel “.19 aksam-parça” kodlarını da sayıyor, ama 11.07.2026 değişikliğinden sonra tabloda yalnız .11 kodlar var (site doğru). 7004.20.10, 9001.40.41 ve 9603.21 için MBS’de gözetim tebliği bulunamadı. 4418.81–91 (masif panel), 6506.10.10.20, 8302.10.00.00.12, 8515.90.80.90.12: tebliğler eski kodla yazılı, 2026 cetvelinde kod bölünmüş; resmî korelasyon yok, “olası” işaretlenmedi. Site, 2020/9 (tekstil) ve 2022/1 (tarım-su ürünleri) kayıt belgesi tebliğlerini de gözetim sayıyor; Excel bunları ayrı sütunda tuttuğu için sayılar farklı.
- İhtisas: Tarım tebliği (MevzuatNo 18931) metni ve Ek-7 `scripts/veri/ihtisas/teblig/tarim-18931*.txt`; `import-ihtisas.py` → `bitki_koruma()` (uygulama 29). Excel’in “veteriner ihtisas” fazlası ÜG 2026/5 Ek-5 (veteriner tıbbi ürünler) kodları; tebliğin m.3/1 kapsamı yalnız veteriner kontrollerine tabi hayvan ve ürünler (Ek-1/A, 1/B) olduğu için eklenmedi. Oyuncakta 96.09 tebliğce hariç (Excel sayıyor). Atık/metal hurdadaki 50 fark: ÜG 2026/3 GTİP yerine atık kodu kullanıyor, eşleştirilmedi.

### 21.12.2026 · Claude · KEMT birim kıymet

`kemt/` dosyalarına dokunuldu: `kemt/birim.js` (yeni; miktar × birim kıymet, hazır ibareler), `kemt/app.js` (birim kıymet alanı, ek not ibaresi, çıktıda çarpım satırı), `kemt/model.js` (kalemde `unitValue`), `kemt/olcek.js` (miktar değişince birim kıymetle yeniden çarpım), `kemt/index.html`, `kemt/style.css`. Vergi düzeni değişmedi. Birim kıymet kayıtlı hesap girdisinde (`_savedCalc.unitValue`) tutulur; kişi bilgisi kaydedilmez. Testler: `tests/kemt-birim.test.js`, `e2e/kemt-birim.spec.js`.

### 21.12.2026 · Claude · KEMT birimli havuz kaydı

`kemt/app.js`, `kemt/cart.js`, `kemt/olcek.js`, `kemt/index.html` ve `modules/tax-bank.js` değişti. Birim kıymet artık `cif` alanına yazılır (önceden `directValue`); böylece gümrüklenmiş değer hesaplanır. Havuzda `unit` adet dışında ve özel ÖTV yoksa kayıt “birimli” sayılır (`birimliMi`): miktar ondalık olabilir, `makeItem` CIF = miktar × birim kıymetle hesaplar. Adet kayıtları ve özel ÖTV kayıtları eskisi gibi. Not: Proje sahibinin varakasında kalem gümrüklenmiş değeri yuvarlanmamış vergilerin toplamıyla çıkıyor (ör. 1.929.501,00); KEMT her vergiyi ayrı kuruşa yuvarladığı için 1 kuruş fark olabiliyor (1.929.501,01). Değiştirilmedi; proje sahibine soruldu.

### 21.12.2026 · Claude · KEMT külçe düşümü ve imza düzeni

`kemt/calculate.js`: `kulceMilyem` veya `kulceFiyat` girilince otomatik KDV matrahından `kulceBedeli(gram, milyem, fiyat)` düşülür (KDVK m.23/e; GUT III/A-4.2; GİB metni okundu). Elle matrahta düşüm hata verir. `data/ithalat-otv-kdv.js`: 7106/7108 istisna notu (ozel), 7113.11/19, 7114.11/19, 7115.90.00.00.21, 7118 genel oran seçimi (secim, %20). `modules/tax-bank.js`: birimli kayıtta `kulce {milyem, fiyat}`. `kemt/index.html`: imza bölümü formdaki sıra ve ifadelerle (Ambar Memuru, Teslim Eden, Kaçakçı; tahakkuk cümlesi; Muayene Memuru). “İlgili kişi (varsa)” yerine formdaki “Kaçakçı” kullanıldı (proje sahibinin isteği).

### 21.12.2026 · Maviş · Yolcu: kırmızı hat beyan farkı ve 5607 incelemesi

- Kapsam: [#115'te bildirilen](https://github.com/ridopasha21/Sawmua/pull/115#issuecomment-7906900279) çelişki. Beyanın doğruluğu, aldatma şüphesi ve ödenmesi gereken gümrük vergilerine etkisi ayrı değerlendirilir. Şüphe işareti kesin suç/teslim/muafiyet sonucu üretmez. Ticari mahiyet belirsizse 5607 adımı görünür, fakat muafiyet kesinleştirilmez.
- Dayanak: [5607 m.3/2 ve m.3/22](https://www.mevzuat.gov.tr/MevzuatMetin/1.5.5607.pdf); teşebbüs açıklaması yalnız şartlar varsa geçerli, belirli bir hatta bağlanmadı.
- Dosyalar: `modules/yolcu.js`, `yolcu/app.js`, `tests/yolcu.test.js`, `e2e/yolcu.spec.js`. Vergi hesapları ve diğer modüller değişmedi.
- PR: [#122](https://github.com/ridopasha21/Sawmua/pull/122). Test: 324 birim + 56 Chromium, yazdırma görünümü ayrıca doğrulandı. Açık: birleştirme ve canlı doğrulama.

### 21.12.2026 · Maviş · Mevzuat sekmesinde değişiklik ve uygulama karşılaştırması ([PR #126](https://github.com/ridopasha21/Sawmua/pull/126))

- 15–21 Aralık haftalık bültendeki üç düzenleme asıl Resmî Gazete metniyle doğrulandı: Seri 220 (15.12, 33461), 12131 (16.12, 33462) ve 2026/32 (17.12, 33463; yürürlük 01.01.2027).
- Sekmede künye, yürürlük ve uygulama durumu ayrıldı; değişiklikler karar numarası, adı ve varsa noktalı/noktasız GTİP ile aranır. Yayımlanmış ama henüz yürürlükte olmayan kayıt ayrıca belirtilir.
- 220’nin özel otomotiv yetkisi genel pil ihtisas tablosuna eklenmedi; 12131 için otomatik hesap doğrulanmadı. İki kayıt elle kontrol gerektirir. 2026/32 ihracata özel olup ithalat vergi/izin kurallarını değiştirmez. Vergi ve ihtisas veri motoruna dokunulmadı.
- Dosyalar: `data/mevzuat.js`, `modules/mevzuat-search.js`, `mevzuat/{app.js,index.html}`, `tests/mevzuat.test.js`, `e2e/mevzuat.spec.js`. Test: 327 birim + 63 Chromium. Açık: sonraki turda Seri 220’nin şartlı ihtisas modelini ve ÖTV (I) kapsamındaki uygulamayı ayrı ele al; ana dal/yayın onayı yok.

### 21.12.2026 · Maviş · Tarife Karşılaştırma adı ([PR #127](https://github.com/ridopasha21/Sawmua/pull/127))

- Ana sayfa kartı, masaüstü bağlantıları, sayfa ve çıktı başlığı «Tarife Karşılaştırma» adını kullanır. Mobil menüde kısa ad «Tarife». Mevcut `/avci/` adresi, veri ve analiz davranışı değişmedi.
- Dosyalar: ana sayfa ile ilgili modüllerin HTML menüleri, `avci/app.js`, `e2e/{arastirma,avci}.spec.js`, `tests/gezinme.test.js`. Test: 327 birim + 64 Chromium; eski adresle ana sayfadan açılış ve menü adları doğrulandı. Açık: yayın onayı.

### 21.12.2026 · Maviş · Tarife Araştırma bölüm haritası ([PR #128](https://github.com/ridopasha21/Sawmua/pull/128))

- Kapsam: Araştırma `/kart/` arama kutusunun altında, tarife ağacından önce dokuz kısayol. Vergi, belge/izin, gözetim/önlem, BTB/karşılaştırma, kod ve kaynaklar sabit renk şeritleriyle ayrılır. Başlık ve numara renk dışında yön verir. Telefon ve masaüstünde kısayollar aynı; katlanan hedefler kısayoldan açılır. GTİP seçilmeden de BTB araması görünür.
- Dosyalar: `kart/{index.html,style.css,app.js}`, `e2e/{arastirma,vergi-onlem}.spec.js`. Vergi, önlem ve BTB veri motorlarına dokunulmadı.
- Test kapsamı: mevcut BTB ve menşe davranışı, 390 px'te dokuz kısayol ve yatay taşma, BTB'ye doğrudan bağlantı, açık/koyu temada kısayol metninin en az 4,5:1 kontrastı. Açık: yayın için proje sahibinin onayı.

### 21.12.2026 · Maviş · KEMT çıktısında havuz tarihi ([PR #129](https://github.com/ridopasha21/Sawmua/pull/129))

- Kapsam: Havuzdan sepete ve varakaya aktarılan eşyanın altında çıkan «Hesap kaydı» tarihi önizlemede ve yazdırılan belgede gösterilmez. Olay ve tespit tarihleri, havuzun tarihi, tarih eşleşmesi ve hesaplar değişmez.
- Dosyalar: `kemt/app.js`, `e2e/kemt-akisi.spec.js`, `docs/kullanici-istekleri.md`. Açık: yayın onayı.

### 21.12.2026 · Maviş · Tarife Araştırma üst menüsü ([PR #130](https://github.com/ridopasha21/Sawmua/pull/130))

- Kapsam: Sayfa adı ve tema ayrı hizalanır. Telefonlarda modüller açılır iki sütunlu menüde, geniş ekranda tek yatay sıradadır. 'Kod ve fasıl notları' yerine 'Fasıl, pozisyon ve alt pozisyon notları'. Kısayolların renkleri, sırası ve bağlantıları değişmedi. Cetvelde «Alt Pozisyon Notu/Notları» ve «Ek Not» başlığıyla gelen metinler ayrı kutulara ayrıldı; metin ve sıralama korunur, seçili GTİP’e otomatik uygulanabilirlik atfedilmez.
- Dosyalar: `kart/{index.html,style.css,menu.js,app.js}`, `e2e/arastirma.spec.js`, `docs/kullanici-istekleri.md`. Açık: yayın onayı.

### 21.12.2026 · Maviş · Gümrük Gündemi ve muayene araçları ([PR #131](https://github.com/ridopasha21/Sawmua/pull/131))

- Ana sayfa, gündeme seçilen resmî mevzuat kayıtlarından en yeni üç yürürlükteki değişikliği ve ileri tarihli yayımlanmış değişiklikleri ayrı gösterir. Künye ve tarih `data/mevzuat.js` ile ortaktır. `data/gundem.js` yalnız editoryal seçimi, kapsamdaki eşyayı ve yapılacak kontrolü tutar. GTİP bağlantısı, kod ve hedef tarih doğrulanınca eklenir. Mevcut mevzuat denetiminde doğrulanan yeni başlıklar aynı mevzuat PR'ında güncellenir; ayrı tarama yoktur.
- Tarife Araştırma kartından iki tarih karşılaştırmasına ve muayene listesine geçilir. GTİP ve işlem tarihi devralınır. Karşılaştırma yalnız kayıtla doğrulanabilir farkları gösterir; tarihsel kaynak yetersizse «değişmedi» sonucu vermez. Kontrol listesinde ticari ithalat ve kişisel/hediyelik yolcu eşyası ayrı değerlendirilir; «doğrulanmadı» ile «uygulanmaz» ayrıdır.
- Dosyalar: `index.html`, `data/{gundem,mevzuat}.js`, `gundem/`, `kart/{app,index,style}`, `karsilastir-tarih/`, `muayene-kontrol/`, `modules/muayene-kontrol.js`, birim ve Chromium testleri. KEMT, vergi hesap motoru ve kayıtlar değişmedi. Bültene kaynaklı 12129 künye ve kapsam bilgisi eklendi; oran tablosu değişmedi.
- Açık: Gündem editoryal seçimle güncellenir. Tarih karşılaştırması, iki tarihli ek/sürüm arşivi olmayan kayıtları kapsamaz; kontrol listesi resmî onay, istisna veya muafiyet kararı vermez.

### 21.12.2026 · Maviş · Sörf KKDF rozeti ([PR #132](https://github.com/ridopasha21/Sawmua/pull/132))

- Sörf’te normal vadeli ithalat için pozitif oranı doğrulanan eşyalarda yalnız “KKDF” rozeti, diğerlerinde rozet yok. Rozetsiz oluş %0 kabul edilmez. Tarife Araştırma, hesaplar, Excel, filtre ve diğer rozetler değişmedi.
- Kaynak ve kapsam: [KKDF Sörf notu](kkdf-sorf.md). 2015/7511 eki, korunan eski istisnalar ve WCO alt pozisyon değişiklikleri ayrı; doğrulanmamış 8/12 haneli kapsamda pozitif etiket yok. 4.695/15.768 kod, 2026 cetveli.
- Dosyalar: `data/kkdf-vadeli.js`, `modules/{kkdf,sorf}.js`, `sorf/{index.html,app.js}`, `tests/kkdf.test.js`, `e2e/sorf.spec.js`, `docs/kkdf-sorf.md`. Açık: ulusal eşleştirmeler ve 19201 sayılı yazı ekinin sonraki doğrulaması; yayın onayı verilmedi.

### 21.12.2026 · Maviş · Sörf KKDF filtresi

- Kullanıcının ekranındaki “Yalnız şu önlemlerin hepsi olanlar” grubuna KKDF seçeneği eklendi. Yalnız KKDF rozeti olan sonuçlar geçer; olası eşleşmeler açık olsa da muaf veya doğrulanmamış satır gösterilmez. Diğer filtrelerle birlikte çalışır.
- Dosyalar: `modules/sorf.js`, `sorf/{index.html,app.js}`, `tests/sorf.test.js`, `e2e/sorf.spec.js`. Kaynak verisi, oran hesabı, Excel sütunları ve rozetin kapsamı değişmedi.
- Açık: [PR #133](https://github.com/ridopasha21/Sawmua/pull/133) için yayın onayı.

### 21.12.2026 · Maviş · BTB'de AB ve ABD emsalleri

- Araştırma kartındaki BTB bölümünde ve GTİP/BTB arama sayfasında iki ayrı resmî kaynak: [AB EBTI araması](https://ec.europa.eu/taxation_customs/dds2/ebti/ebti_consultation.jsp?Lang=en), [ABD CBP CROSS](https://rulings.cbp.gov/home). Seçili GTİP'ten yalnız ortak HS6 kopyalanır; yabancı kod Türkiye'ye aktarılmaz. Türkiye'nin yerel BTB kayıtları ve araması korunur.
- Dosyalar: `kart/{index.html,app.js}`, `gtip/{index.html,research.js}`, `modules/btb-yurtdisi.{js,css}`, `tests/btb-yurtdisi.test.js`, `e2e/btb-yurtdisi.spec.js`, `e2e/gtip-arastirma.spec.js`, `docs/kullanici-istekleri.md`.
- Açık: [PR #134](https://github.com/ridopasha21/Sawmua/pull/134) yayın onayı bekler. Dış portalların sonuçları veya karar metinleri Sawmua'ya kopyalanmaz; doğrudan resmî arama açılır.

### 21.12.2026 · Maviş · Sörf'te AB karar filtresi, Araştırma'da emsal kartı

- AB'nin resmî 2023–2026 CSV arşivinden 21.12.2026 tarihinde geçerli 123.893 karar 3.270 HS6 altında dizinlendi. Sörf bağımsız AB EBTI filtresi ve rozeti kullanır. Kartta örnek kararın AB kodu, ülke, geçerlilik, açıklama/gerekçe alıntısı ve tam kaynağı var. Doğrulanmış fotoğraflar resmî sunucudan açılır; tüm kartlarda fotoğraf kapsamı doğrulanmadı.
- Türkiye BTB, KKDF ve vergiler değişmedi. ABD CROSS: resmî arama bağlantısı var; doğrudan CROSS veri ve görsel akışı doğrulanmadı, yerel sonuç veya süzgeç olarak gösterilmez.
- Dosyalar: `data/ebti/`, `scripts/import-ebti.py`, `modules/{ebti,btb-yurtdisi,sorf}.js`, `modules/btb-yurtdisi.css`, `sorf/`, `kart/`, `gtip/`, `tests/ebti.test.js`, `e2e/{sorf,btb-yurtdisi}.spec.js`, `docs/kullanici-istekleri.md`.
- Açık: [PR #135](https://github.com/ridopasha21/Sawmua/pull/135) yayın onayı; ABD resmî veri erişimi ve AB fotoğraf kapsamının büyütülmesi.

### 21.12.2026 · Maviş · Sörf'te gerçek ABD CROSS kararları

- Kapsam: Resmî CBP kararlarından beş kayıt. Sörf'te ayrı ABD CROSS süzgeci/rozeti, Sörf ve iki Araştırma ekranında HTSUS, tarih, eşya açıklaması, gerekçe ve kaynak. Ortak HS6 eşleşir; kapsam dışı kodlar, teklifler ve ek vergiler pozitif sonuç sayılmaz.
- Dosyalar: `data/cross/`, `modules/{cross,sorf,btb-yurtdisi}.js`, `sorf/`, `kart/{index.html,app.js}`, `gtip/{index.html,research.js}`, `tests/cross.test.js`, `e2e/{sorf,btb-yurtdisi}.spec.js`, `docs/kullanici-istekleri.md`.
- PR: [PR #136](https://github.com/ridopasha21/Sawmua/pull/136). Test: 347 birim + 85 Chromium geçti. Açık: tam otomatik veri akışı için resmî toplu kaynak ve fotoğraf kapsamı doğrulanmadı; main birleştirme onayı bekler.

### 22.12.2026 · Maviş · Sörf'te kültür kesintisi

- Kapsam: Sörf arayüzü ve veri eşleştirmesi değişecek. 2187 sayılı Karar ve 10701 değişikliği esas alınacak; teknik şartlar ve istisnalar korunacak. KEMT ve hesap motoruna dokunulmayacak.
- Değişiklik: Sörf kartı, önlem filtresi ve Excel sütunu aynı eşleştirmeyi kullanır. Teknik özellik gerekenler olasıdır. 2026 cetvelinde 03.01.2026 sonrası dönem kapsanır. Rozetin olmaması muafiyet anlamına gelmez.
- Dosyalar: `modules/{kultur-kesintisi,sorf}.js`, `sorf/{app.js,index.html}`, `tests/sorf.test.js`, `e2e/sorf.spec.js`. Açık: canlı yayın onayı ve 2027 cetveline geçişte kapsamın yeniden doğrulanması.

- PR: [#137](https://github.com/ridopasha21/Sawmua/pull/137).

### 22.12.2026 · Maviş · Sörf'te tarife ara başlıkları

- Kullanıcının 85.23 örneğinde tarife ağacında bulunan kodsuz ara başlıklar Sörf'te yalnız kartın üst yolunda kalıyordu. Sörf'ün görünümü ve ekran testleri değişir; cetvel verisi, arama, filtre hesabı, Excel şeması ve vergi motoru korunur.
- Kodsuz atalar mevcut cetvel hiyerarşisinden alınır. Başlıklar filtrelenmiş GTİP'lerin üstünde, girdi sırasıyla ve alt seviyeleri girintili görünür. Sayfa değişince bağlam tekrarlanır; başlıklar GTİP sayılmaz veya Excel'e satır olarak eklenmez.
- Dosyalar: `modules/sorf.js`, `sorf/{app.js,index.html,style.css}`, `tests/sorf.test.js`, `e2e/sorf.spec.js`. Kontrol: 85.23, tek GTİP filtresi, boş grubun elenmesi ve mobil görünüm.

- PR: [#138](https://github.com/ridopasha21/Sawmua/pull/138). Açık: 2027 cetveli yüklendiğinde yeni ağaç aynı yolla gösterilecek; bu PR cetveli değiştirmez.

### 22.12.2026 · Maviş · KEMT GTİP önerilerinde pozisyon başlıkları

- KEMT hesap penceresi ve eşya tablosunun sayısal GTİP önerileri, dört veya daha fazla rakamda yerel 2026 tarife ağacından pozisyon, alt pozisyon ve kodsuz ara başlıkları gösterir. 6205 ve 6205.20 yalnız başlık; vergi hesabına yalnız 12 haneli öneri seçilerek geçilir.
- Dosyalar: `modules/gtip-picker.{js,css}`, `tests/gtip-picker.test.js`, `e2e/kemt-gtip-baslik.spec.js`. Bir ila üç rakam ve KEMT dışındaki alanlar mevcut davranışı korur. Cetvel/vergi verisi değişmez. Açık: yayın onayı.
- PR: [#141](https://github.com/ridopasha21/Sawmua/pull/141).

### 22.12.2026 · Maviş · KEMT çıktısında muayene imzası

- KEMT yazdırma ve önizleme düzeni değişir. Gümrük birimi belge üst bilgisinde kalır, imza boşluğuna aktarılmaz. Tahakkuk cümlesi sağdaki “Muayene Memuru” satırının altında yer alır.
- Dosyalar: `kemt/{index.html,app.js,style.css}`, `e2e/kemt-toplam-imza.spec.js`. Ekran ve baskı yerleşimi, örnek gümrük birimiyle sınanır. Kişi alanlarına, vergi hesaplarına ve diğer imzalara dokunulmadı. Açık: yayın onayı.

- PR: [#139](https://github.com/ridopasha21/Sawmua/pull/139).

### 22.12.2026 · Maviş · KEMT imzalarını aynı sıraya hizalama

- Çıktının ve önizlemenin imza sırası: Ambar Memuru, Teslim Eden, Kaçakçı, Muayene Memuru. Tahakkuk son sütunun altında; belge gümrük birimi yalnız üst bilgide. Yazdırma kapısı ve hesaplama değişmedi.
- Dosyalar: `kemt/{index.html,style.css,signatures.css}`, `e2e/kemt-toplam-imza.spec.js`. Ekran, baskı medyası ve A4 yatay PDF için yerleşim kontrol edildi. Açık: canlı yayın onayı.
- PR: [#147](https://github.com/ridopasha21/Sawmua/pull/147).

### 22.12.2026 · Maviş · KEMT Excel → sepet → belge ve CIF

- KEMT sepeti, Excel'den gelen belge satırları ve ürün havuzu değişir. Doğrudan kıymet CIF'e yükseltilmez; doğrulanmış CIF birim kıymetin türü olarak korunur. Vergi matrahı veya mevzuat oranları değişmez.
- Belge Excel'i: 9/15 sütunlu KEMT dosyası veya mevcut sekmeli yapıştırma sepete dönüştürülebilir. Excel satırları miktar/tutarlarıyla taşınır; bu tutarlardan oran üretilmez. CIF ve tüm vergi kalemleri girilmişse gümrüklenmiş değer türetilir; eksiği olan satırda boş kalır. Sepet bu sekmenin taslağıyla geri açılır.
- Ürün arşivi: Doğrulanmış CIF ile kaydedilen adetli ürün, aynı tarihli sepet ve yedeklerde CIF türünü taşır. Eski kaydın türü tahmin edilmez; aynı ürün/tarih/kıymet/oranla CIF olarak yeniden kaydedilirse aynı kayıt güncellenir. Tek tarihli arşiv içe aktarımında, sepette arşiv ürünü yoksa o tarih seçilir. Tarih farklıyken eski oran uygulanmaz.
- Dosyalar: `kemt/{app.js,cart.js,index.html}`, `modules/{tax-bank.js,xlsx-mini.js}`, `tests/{cart,tax-bank}.test.js`, `e2e/kemt-excel-sepet.spec.js`. Açık: yayın onayı.
- İkinci kullanıcı bildirimi: Belge/PDF kıymet grubunda “Birim kıymet (TL)” ile “CIF toplamı (TL)” ayrı sütunlar; çarpım yazısı artık CIF hücresine eklenmez. Bilinen birim tutar TL biçiminde (en fazla dört ondalık basamak), bilinmeyen tutar tire olarak yazılır. `kemt/birim.js`, `kemt/style.css` ve `e2e/kemt-birim.spec.js` de kapsamda.
- Üçüncü kullanıcı bildirimi: 2026 cetvelinde doğrulanmış ve 2187/10701 listesinin kapsamı dışında kalan tam GTİP’te kültür kesintisi otomatik 0 TL. Liste kapsamındaki, teknik şartlı, tanımsız ve tarih dışı kodlar otomatik sıfır almaz. Elle girilen tutar/oran/matrah korunur. `modules/kultur-kesintisi.js` ortak eşleştirmeyi kullanır. Dayanak: [2187](https://www.resmigazete.gov.tr/eskiler/2020/03/20200304-15.pdf) ve [10701](https://www.resmigazete.gov.tr/eskiler/2025/12/20251219-10.pdf).

- PR: [#140](https://github.com/ridopasha21/Sawmua/pull/140).

### 22.12.2026 · Maviş · KEMT birim kıymet hesabının sonucu

- Kapsam: KEMT hesap penceresi ve tarayıcı testi. Birim kıymetten oluşan CIF, eksik vergi ve kullanıcı onayı birbirinden ayrılacak. Vergi motoru, tarife verisi ve diğer dallar değişmeyecek.
- Uygulama: Yeni girdiyle otomatik doldurulan vergileri ilk önizlemeye ve kaydetme imzasına kat. Altı KEMT vergisi belirliyse onay öncesi CIF yanında yalnız ön hesap göster; eksikse adını yaz. Belgeye aktarımda mevcut vergi tamlığı onayı korunur.
- Dosyalar: `kemt/{app.js,index.html}`, `e2e/kemt-{birim,akisi}.spec.js`, `docs/kullanici-istekleri.md`. Kontrol: 13 × 3.500 TL, eksik kültür kesintisi, onay ve belgeye aktarım. Açık: canlı yayın onayı.
- PR: [KEMT birim kıymet hesabı](https://github.com/ridopasha21/Sawmua/pull/142).

### 22.12.2026 · Maviş · KEMT sepetinde farklı tarihli kayıtlar

- Kapsam: KEMT sepeti, hesap formu, çıktı kontrolü ve testler. Aynı tarihli hesap akışı korunur; farklı tarihli kayıt yeni tarihte yeniden hesaplanacak kalem olarak taşınır. Kayıtlı vergi veya özel matrah yeni tarihe taşınmaz.
- Farklı tarihli kayıt aynı sepete eklenir, miktarı değişebilir. Sepet toplamına arşiv değerleri katılmaz. Belgeye yalnız eşya, GTİP, miktar, arşiv kıymet önerisi ve seçilen vergi tarihi aktarılır. Yeniden hesaplanıp doğrulanana kadar yazdırma düğmesi işlemi durdurur.
- Üç ondalık basamaklı gram/kg miktarlarında nokta artık binlik ayırıcı sayılmaz; parasal giriş kuralları değişmez.
- Dosyalar: `kemt/{app,cart,birim}.js`, `kemt/index.html`, `modules/tax-bank.js`, `tests/{cart,kemt-birim}.test.js`, `e2e/{kemt-akisi,kemt-sepet-tarih}.spec.js`, `docs/kullanici-istekleri.md`. Açık: canlı yayın onayı.
- PR: [KEMT sepetinde farklı tarihler](https://github.com/ridopasha21/Sawmua/pull/143).

### 22.12.2026 · Maviş · Farklı tarihli arşiv kaleminde miktar ve yazdırma

- Kapsam: Farklı tarihli arşiv satırında girdiler değişirse önceki toplamı geçersiz kıl. Yeniden hesaplama tamamlanana kadar tarayıcı yazdırmasında da imzalı düzeni gösterme. Sepet tarihinin başlangıcını ve kaynağını görünür yap.
- Sonuç: Miktar, birim veya GTİP değişince önceki kıymet ve vergi girdileri kaldırılır. Karışık tarihli satır doğrulanmadan varaka tarayıcının baskı önizlemesinde de görünmez. Sepet, elle seçim yapılmadığında olay tarihini esas alır; elle veya yedekten seçilen tarih korunur.
- Dosyalar: `kemt/{app.js,cart.js,index.html,style.css}`, `e2e/kemt-sepet-tarih.spec.js`. Kontrol: aktarım sonrası 13 → 12, tarayıcı PDF’si, tarih seçiminin korunması ve 2026 → 2027 geçişi. Açık: canlı yayın onayı.
- PR: [KEMT arşiv kontrolleri](https://github.com/ridopasha21/Sawmua/pull/144).

### 22.12.2026 · Maviş · KEMT külçe düşümü eksikken KDV

- Kapsam: KEMT hesap penceresi ve motoru, mevcut kaynaklı ziynet/sikke oran seçeneği ve testler. Külçe bilgisi eksikse düşümsüz KDV yalnız ön hesap olacak. Mevzuat oranları, normal KDV, istisnalar ve diğer modüller değişmeyecek.

- Ek kapsam: Sepetten aktarılan farklı tarihli kalemlerde, yeni tarihin kayıtları yeterliyse satırda güncel vergilerle arşiv kıymeti üzerinden gümrüklenmiş değer ön hesabını göster. CIF onayı ve yazdırma koruması değişmeyecek.

- Dosyalar: `kemt/{app.js,calculate.js,index.html}`, `data/ithalat-otv-kdv.js`, `modules/ithalat-otv-kdv.js`, `tests/kemt-hesap.test.js`, `e2e/kemt-{birim,sepet-tarih}.spec.js`, `docs/kullanici-istekleri.md`. Açık: tam test ve canlı yayın onayı.
- PR: [KEMT ön hesapları](https://github.com/ridopasha21/Sawmua/pull/145).

### 22.12.2026 · Maviş · Sörf’te EMY oranı, tutarı ve menşe koşulları

- Sörf’ün mevcut 3350 sayılı Karar kayıtlarında genel oran, maktu dipnot ve birleşik yöntem ayrıldı. Menşeye bağlı pozitif dipnotlar yalnız olası eşleşme; açık %0 istisnası EMY diye gösterilmez. Kayıt yokluğu %0 değildir. İGV, korunma ve hesap motoru değişmedi.
- Kartta tam dipnot, resmî kaynak, doğrulama aralığı; Excel’de tutar, yöntem ve koşul aynı satırda. Bakanlığın ayrı EMY kararları resmî bağlantı olarak verilir, bu kararların tamamı otomatik işlenmiş sayılmaz.
- Dosyalar: `modules/{sorf,vergi-onlem}.js`, `sorf/{app.js,index.html}`, `tests/sorf.test.js`, `e2e/sorf.spec.js`. Açık: yayın onayı.

- Doğrulama: Resmî konsolide ZIP dosyası ve satırlar yeniden kontrol edildi. Chromium’da balık %35, çay 8.686 USD/ton ve menşe koşullu polietilen örnekleri ile Excel akışı geçti.
- PR: [Sörf’te Ek Mali Yükümlülük](https://github.com/ridopasha21/Sawmua/pull/148).

### 22.12.2026 · Maviş · Arşivden gelen altın takıyı taslak kaydetme

- Kapsam: KEMT hesap penceresi ve KEMT tarayıcı testi. Farklı tarihli altın takıda eksik külçe düşümü KDV ön hesabını kesinleştirmez; kullanıcı girdileri taslak saklanırken vergi, PDF ve ürün havuzu korumaları devam eder. Hesap motoru ve kaynaklar değişmeyecek.

- Ek kapsam: KEMT hesap sonucu ve varakasında uygulanmayan vergi satırları, ek vergi tablosu ve tür toplamlarında 0,00 yerine “-”. Girdi, vergi tamlığı ve toplam hesabı aynen korunur.

- Dosyalar: `kemt/{app.js,index.html}`, `e2e/kemt-{sepet-tarih,toplam-imza}.spec.js`, `docs/kullanici-istekleri.md`. Gerçek Chromium PDF ile taslak yazdırma engeli ve kesin çıktı kontrol edildi.
- PR: [Arşiv altın taslağı ve vergi gösterimi](https://github.com/ridopasha21/Sawmua/pull/149).

### 22.12.2026 · Maviş · Yedekten dönen altın arşiv kayıtları

- Kapsam: Ürün havuzu, sepet, KEMT ve regresyonlar. Külçe düşümü eksik eski kayıt aynı tarihte bile kesin KDV üretmemeli; kayıtlı veriyle ön hesap ve taslak mümkün olmalı. Eksiksiz yedekte aynı güne ait CIF, külçe bilgisi ve vergi tarihi korunmalı. Yeni güne eski oranlar ve külçe fiyatı aktarılmayacak.

- Ek kapsam: Birden fazla arşiv kalemi PDF’yi engellerse Yazdır uyarısı tümünü ve her kalemin ayrı çözümünü gösterir. CIF varsa yeniden CIF istemez; eksik vergi bilgisi veya onay belirtilir. PDF koruması değişmez.

- Dosyalar: `modules/tax-bank.js`, `kemt/{app,cart}.js`, `kemt/index.html`, `tests/kemt-birim.test.js`, `e2e/kemt-{altin-yedek,yazdirma-uyarilari}.spec.js`, `docs/kullanici-istekleri.md`. Kontrol: JSON ve Excel yedeğini indir → sil → geri yükle → sepet → hesapla; karışık arşiv kalemlerinde ayrı adımlar.
- PR: [Arşiv altın ve yazdırma kontrol listesi](https://github.com/ridopasha21/Sawmua/pull/151).

### 22.12.2026 · Maviş · KEMT özel KDV seçim düğmesi

- Kapsam: KEMT’te külçe bedeli düşümü açık bir seçimle açılır. Kapalıyken tarifedeki normal KDV hesabı akmaya devam eder. 3065 m.23/e kapsamındaki eşyanın düşümsüz hesabı kesin sayılmaz. Doğrulanmış KDV tutarına kısayol ve eksiksiz özel hesapta normal kaydetme korunur. Vergi motoru ve kaynaklar değişmeyecek.

- Dosyalar: `kemt/{app.js,index.html}`, `e2e/kemt-{birim,sepet-tarih,altin-yedek}.spec.js`, `docs/kullanici-istekleri.md`. Aç/kapat, kesin KDV kısayolu ve yedek uyumu Chromium’da doğrulandı.
- PR: [Özel KDV seçimi ve kesin tutar kısayolu](https://github.com/ridopasha21/Sawmua/pull/152).

### 22.12.2026 · Maviş · KEMT’te otomatik ve elle KDV girişi

- “Özel matrahla KDV’yi hesapla” külçe alanlarını açıp eksik girdiye gider. Gram, milyem ve külçe gram fiyatı tamamlanınca sonuç ek bir “Hesapla” gerektirmeden güncellenir. “Doğrulanmış KDV tutarını elle gir” bağımsız bir kısayoldur ve yazılan tutar canlı hesaba girer.
- Elle girilen tutar/matrah önceliklidir. Külçe verisi eksikse düşümsüz hesap kesinleştirilmez; vergi onayı ve PDF kontrolü değişmez.
- Dosyalar: `kemt/{app.js,index.html}`, `e2e/kemt-birim.spec.js`.

### 22.12.2026 · Maviş · KEMT toplamdan birim kıymet

- Birim kıymet boşsa toplam CIF/FOB veya normal kıymet pozitif miktara bölünür. Sonuç hesap penceresinde ve varakanın Birim kıymet sütununda gösterilir. Ondalık miktar desteklenir, birim sonuç dört haneye yuvarlanır; girilmiş toplam, matrah ve vergi doğrulama akışı değişmez.
- Elle yazılan birim kıymet ayrı girdidir. Türü belirtilmemiş kıymet, bu işlemle CIF/FOB sayılmaz.
- Dosyalar: `kemt/{birim,app}.js`, `kemt/index.html`, `tests/kemt-birim.test.js`, `e2e/kemt-birim.spec.js`.

### 22.12.2026 · Maviş · Ziynet KDV’sinde tek seçim ve görünür otomatik tutar

- KDV oranı, matrahı ve tutarı ziynet alanında anında görünür. Özel KDV kapalıyken normal oranla düşümsüz hesap gösterilir; özel matrah zorunluysa ön hesap olarak etiketlenir.
- Gram, milyem ve fiyat alanları yalnız özel matrah seçildiğinde açılır. Elle tutar girişi isteğe bağlı bir bölümde kalır. Kaydetme, varaka ve vergi motorunun koşulları değiştirilmedi.
- Regresyon: örnek 55.350,00 TL matrah × %20 = 11.070,00 TL düşümsüz ön hesap; aç/kapat, külçe düşümü, manuel doğrulama, sonucun anında görünmesi.

### 22.12.2026 · Maviş · Ziynet KDV’sinde kalem bazında kullanıcı seçimi

- Özel matrah kapalıyken düşümsüz hesap varsayılan olarak ön hesap kalır. Matrahı ayrı doğruladığını belirten kullanıcı “Bu KDV tutarını esas al” seçeneğiyle hesaplanan tutarı yeniden yazmadan kullanabilir. Vergilerin tamamı onayı ayrıca korunur.
- Girdi değiştiğinde matrah seçimi iptal edilir. Tutar ürün havuzuna taşınmaz. (Belge notu 25.12.2026’da kaldırıldı.)

### 22.12.2026 · Maviş · Sepette ve eşya tablosunda otomatik vergi ön hesabı

- Sepet kartında ayrı vergi tutarları ve gümrüklenmiş değer görünür. Arşivden aktarılmış kontrol bekleyen kalemlerde güncel tarihli oranlarla bulunabilen tutarlar tablo hücrelerinde ön hesap olarak gösterilir. Eksik oran, onaysız kıymet ve düşümsüz KDV kesinmiş gibi varaka/PDF toplamlarına taşınmaz.
- Ayrı KDV tiki kaldırıldı. Matrahı ayrıca doğrulayan kullanıcı, alışılmış vergi onayından sonra açıkça “Külçe düşümsüz KDV ile kaydet” düğmesine basabilir. Kullanıcı seçimi notu ve havuz koruması sürer.

### 22.12.2026 · Claude · SAWMUA 3.0: Vergi Masası ve 3D Control Desk

- Kapsam: yeni `hesap/` sayfası, ana sayfa, ortak tema (`panel.css`, `panel.js`) ve bütün sayfaların menüsü. Hesap motoru (`kemt/calculate.js`), vergi verileri ve varaka çıktısı değişmedi.
- `kemt/` dokunuşu: `index.html` (panel sırası, menü, masaya bağlantı) ve `style.css` (kalem penceresinde sabit sonuç). `app.js`’te yalnız menşe seçimi kaldırıldı (proje sahibinin kararı).
- Dosyalar: `hesap/*`, `modules/hesap-motoru.js`, `index.html`, `gundem/style.css`, `panel.{css,js}`, menüsü olan sayfaların `index.html` dosyaları, `tests/{hesap-motoru,gezinme}.test.js`, `e2e/{vergi-masasi,arastirma}.spec.js`.
- Menşe seçilince GV ülke oranına inip İGV “Diğer Ülkeler”de kalıyordu; seçim KEMT’ten kaldırılarak giderildi. Ayrıntı ve açık karar: [`sawmua-3-denetim.md`](sawmua-3-denetim.md). Proje sahibinin onayıyla `main`’e alındı.
- KEMT’ten menşe seçiminin kaldırılması ortak çalışma kopyasında hazır bulundu (proje sahibine göre Maviş’in değişikliği); Claude gözden geçirdi. Masadan KEMT’e aktarımda ülke oranı taşınmaz, kalem Diğer Ülkeler oranıyla yeniden hesaplanır.

### 22.12.2026 · Claude · Ürün havuzunda 400 hazır eşya

- Kapsam: `kemt/cart.js` ve `kemt/index.html` içinde “Hazır eşya” listesi. Kayıtlı ürün havuzu (`tax-bank.js`, 250 kayıt sınırı, yedek) ve hesap motoru değişmedi; hazır eşya yedeğe girmez.
- Liste `data/hazir-esya.js` içindedir; kıymetler tahmindir, vergi yazılmaz. Satır numaraları kalıcıdır: silinen satırın numarası yeniden kullanılmaz (tarayıcıdaki silme kaydı numaraya bağlıdır).
- Dosyalar: `data/hazir-esya.js`, `modules/hazir-esya.js`, `kemt/{cart,app}.js`, `kemt/{index.html,style.css}`, `hesap/{app.js,index.html}` (bağlantıdan birim, miktar ve kap bilgisi; “çift” birimi), `tests/hazir-esya.test.js`, `e2e/hazir-esya.spec.js`.

### 22.12.2026 · Claude · Oyunlar sekmesi

- Yeni sayfa `oyunlar/`; motor `modules/oyunlar.js`, soru verisi `data/oyun-ayrim.js` ve `data/tarife/oyun-pozisyon.json` (hazır eşya veya ayrım soruları değişince `node scripts/oyun-verisi.mjs`). Bütün menülere sekizinci araç olarak eklendi; `kemt/index.html`’de yalnız menü değişti.
- “GTİP’i özellikle kontrol et” notlu hazır eşya oyunlarda sorulmaz. Vergi oyunu, doğrulama aralığı dışındaki tarihte soru üretmez.
- Testler: `tests/oyunlar.test.js`, `e2e/oyunlar.spec.js`.

### 22.12.2026 · Claude · Gözden geçirme düzeltmeleri

- Kapsam: `hesap/{app.js,index.html,style.css}`, `panel.css` (telefonda 16 piksel giriş yazısı; KEMT dahil bütün sayfalar), `scripts/rg-takip.py`, testler. `kemt/` dosyaları ve hesap motoru değişmedi.
- Masadan KEMT’e aktarım, KEMT taslağındaki satırlarla karşılaştırılır (eşya, GTİP, miktar, birim, CIF, vergi). Aynısı varsa “Yine de aktar” onayı istenir.
- Damping ve korunma yalnız uyarıdır; tutarı kullanıcı “KKDF ve diğer yükümlülük” alanına yazar.

### 22.12.2026 · Claude (sabah görevi) · BTB günlük güncellemesi

- `scripts/import-btb.py --kontrol 2026-12-22 --yeni`: 11 yeni BTB (TR060000260028–29, TR160000260055–58, TR350000260083–88), çıkan yok; toplam 2.473. `kaynak-izleri.json` kontrol tarihi yenilendi. Birim testleri geçti. PR birleştirilmedi.

### 22.12.2026 · Claude · Her PR’da otomatik test

- `.github/workflows/testler.yml` her PR’da iki iş çalıştırır: “Birim testleri” ve “Tarayıcı testleri”. İkisi de geçmeden PR birleştirilmez; bu Maviş’in dalları için de geçerlidir.
- Açık PR’larda testler, dala yeni bir değişiklik gönderilince başlar.
- `CLAUDE.md`’deki birleştirme komutu artık testlerin bitmesini bekler. `kemt/` dosyaları ve uygulama değişmedi.

### 22.12.2026 · Claude · Ne sormalı, Gerekçe, Kararlarım, ikinci göz, Ustalık haritası

- `kemt/` dokunuşu: `app.js` (yazdırmadan önce `ikinciGoz()`), `index.html` (`#ikinci-goz` kutusu, yalnız ekranda), `style.css`. Hesap, belge düzeni ve çıktı değişmedi. Aynı bulgu bir kez onaylanınca yeniden durdurmaz; belge değişip yeni bulgu çıkarsa yeniden sorar.
- Yeni modüller: `modules/{ayirt-edici,gerekce,kararlar,ikinci-goz,ustalik}.js`; arayüz `kart/{soru,gerekce,kararlar}.js` ve `oyunlar/app.js`.
- Tarayıcı kayıtları: `sawmua-kararlar-v1` (en çok 500), `sawmua-ustalik-v1` (fasıl başına son 10 cevap). KEMT yedeğine girmez.
- Hazır eşya kıymetleri tahmindir; ikinci göz yalnız adı birebir aynı eşyada ve en az 8 kat farkta sorar.
- Testler: `tests/{ayirt-edici,gerekce,kararlar,ikinci-goz,ustalik}.test.js`, `e2e/ne-sormali.spec.js`.

### 22.12.2026 · Claude · Yıl geçişine hazırlık ve otomatik testler

- Kapsam: `data/gumruk-donemleri.js` (yeni), `modules/{gumruk-tablosu,veri-kapsami,veri-tazelik,mense,hesap-motoru}.js`, `kart/app.js`, `avci/app.js`, içe aktarma betikleri, `.github/`, `README.md`, `index.html` (altbilgi).
- `kemt/` dokunuşu: `app.js`’te yalnız EMY kutusunun ipucu metni karar sayısını kayıttan alır. Hesap motoru değişmedi.
- Tarayıcı testleri `@playwright/test` yerine `e2e/ortak.js`’ten alınır (sabit gün). Maviş’in yeni testleri de aynı yolu kullanmalı.

### 22.12.2026 · Claude · 2027 yılbaşı hazırlığı

- `kemt/` dokunuşu: `app.js` ve `calculate.js` özel ÖTV kontrolüne vergiye esas tarihi de verir (kodun o yılki kaydına bakılır). Hesap, belge düzeni ve çıktı değişmedi.
- Veri dönemleri: `data/donemler.js` (yıl kaydı), `modules/donem.js` (tarihe göre dönem), `modules/liste-donemi.js` (yıllık listelerin süresi). Tarihe bağlı oran okuyan kod `gumruk-2026.js` ya da `tgtc-kodlari.js` yerine bunları kullanır.
- Üretilen liste dosyalarında `meta.donem` zorunludur; dönem dışında satır “Kontrol et” olur.
- Sınır: önlem listeleri tek dönemliktir. 2027 listeleri yüklenince 2026 tarihli sorguda bu satırlar “Kontrol et” der; vergi oranları ise iki yılda da gelir. GTİP araması ve tarife ağacı yalnız son cetveli gösterir.
- `data/gumruk-donemleri.js` (GV ve İGV dosyaları, betik yazar) `data/donemler.js` içinde kullanılır; bir yıl ancak orada dönem kaydı eklenince açılır. Kod hücresini üç TGTC betiği de `scripts/tgtc_kod.py` ile okur.
- Kontrol: 2026 resmî dosyaları yeni betiklerle yeniden işlendi; oranlar, ülke tabloları ve kod kümesi aynı çıktı. Fark yalnız 0105.13 ve 8462.29 satırlarındaki düzeltmedir. 846229000000 artık 11507 ile “eklenen” sayılmaz, çünkü Ocak cetvelinde zaten vardı.
- Testler: `tests/{donemler,liste-donemi,tgtc-kod}.test.js`, `tests/rg-takip.test.js`, `e2e/yeni-yil.spec.js`.

### 22.12.2026 · Claude · Oyunlarda eşya görseli

- Çizimler tek dosyada: `oyunlar/gorsel.svg` (her çizim bir `<symbol>`). Eşya numarası eşlemesi `data/oyun-gorsel.js`; “Hangisi, neden?” sorularında `gorsel` alanı `data/oyun-ayrim.js` içinde.
- Hazır eşya listesine kontrol notu olmayan yeni eşya eklenirse çizimi de eklenir; `tests/oyunlar.test.js` eksik çizimde kalır.
- Fotoğraf eklenmez: BTB görselleri kopyalanmaz, lisansı belirsiz görsel kullanılmaz. `kemt/` dosyaları değişmedi.

### 22.12.2026 · Claude · Ana sayfa: gündem yerine hareketli kullanım anlatımı

- `gundem/`, `data/gundem.js`, testleri ve `docs/ana-sayfa-devir.md` kaldırıldı; stil `anasayfa.css`, hareket `anasayfa.js` içinde. `data/mevzuat.js` ve Mevzuat sayfası değişmedi.

### 22.12.2026 · Claude · Geçen yılın oranlarıyla doldurma

- Proje sahibinin kararı: 2027 oranları gelene kadar 2026 oranları yalnız düğmeyle kullanılabilir; kendiliğinden taşınmaz. Kural `modules/gecen-yil.js` içindedir, yeni dönem eklenince kendiliğinden kapanır.
- `kemt/` dokunuşu: `app.js` ve `index.html` (düğme, gizli `gecenYil` alanı, yazdırma öncesi uyarı), `style.css`. EMY satırı yalnız GTİP’te EMY varsa açılır; önceden satır olmadığı için bu kodlarda hesap duruyordu. Belge düzeni değişmedi.
- Vergi Masası’nda oranlar kaleme yazılmaz, `gecenYil` işaretinden hesaplanır; 2027 verisi gelince aynı kalem resmî oranla hesaplanır.
- Testler: `tests/gecen-yil.test.js`, `e2e/gecen-yil.spec.js`. 2027 dönemi eklenince bu testlerin sabit 2026/2027 tarihleri bir yıl ileri alınır.

### 23.12.2026 · Claude · Maskotlar

- Proje sahibi dört maskotun yerine göre kullanılmasını istedi: etiket (vergi), arama köpeği (araştırma), kaşe (KEMT anlatımı), konteyner (Oyunlar).
- Çizimler `index.html` ve `oyunlar/index.html` içinde (`svg.maskot`), ortak stil ve hareket `maskot.css`. İşi `#nasil[data-is]`, adımı `#nasil[data-adim]` belirler (`anasayfa.js`).
- Maskot çalışma ekranlarına, KEMT çıktısına ve başka belgeye konmaz. `kemt/` dosyaları değişmedi.

### 23.12.2026 · Claude · Oyunlarda soru havuzu ve yeni yapboz

- Sorular `data/oyun-ayrim.js` içinde. `alinti`, gösterilen dayanağın cetvel metninden birebir parçadır; `tests/oyunlar.test.js` fasıl ve bölüm notlarıyla karşılaştırır. `olsaydi` kararı değiştiren ayrıntıdır. Çizim zorunlu değildir.
- Soru ya da hazır eşya eklenince `node scripts/oyun-verisi.mjs` çalıştırılır; `data/tarife/oyun-pozisyon.json` artık oyunlarda geçen fasılların bütün pozisyonlarını taşır.
- Yapboz adımları tarife ağacından üretilir (`yapboz`, `modules/oyunlar.js`). Adı son haneye inmeye yetmeyen hazır eşya `YAPBOZ_DISI` listesindedir; yeni eşya eklenince buna bakılır.
- Yeni cetvel yüklenince notlar değişirse alıntı testi ilgili soruyu gösterir. `kemt/` dosyaları değişmedi.

### 22.12.2026 · Claude · GTİP tanıtım modülü

- Yeni sayfa `tanitim/` (menüde 09). İçerik `data/tanitim.js`, çizimler `tanitim/cizim.js` (240×180 alan), motor `modules/tanitim.js`, Araştırma ve Sörf kartı `tanitim/kart.js` (`kart/app.js` ve `sorf/app.js` içinden sonradan yüklenir; yüklenemezse sayfa etkilenmez).
- Yeni eşya eklemek: `TANITIM` dizisine kayıt, gerekirse `CIZIM`’e çizim. Testler kodların cetvelde, BTB numaralarının `data/btb` içinde bulunduğunu ve bütün bölümlerin dolu olduğunu denetler. Ek çizimler `tanitim/cizim-ek.js`; hazır eşya eşlemesi `EK_GORSEL` (`data/tanitim.js`) ve `ESYA_GORSEL` (`data/oyun-gorsel.js`), bir eşya yalnız birinde bulunur. Hazır eşyaya satır eklenince çizimi de eklenmelidir, yoksa birim testi kalır.
- `kemt/index.html`’de yalnız menü değişti.
- Testler: `tests/tanitim.test.js`, `e2e/tanitim.spec.js`.

### 23.12.2026 · Claude · Sayfa üstleri tek düzende

- Üst satır her sayfada aynı: `.topbar > .breadcrumb > a.ust-ev (SM + sawmua) + .ust-sayfa`. Stil `panel.css` sonunda; büyük harf CSS ile verilir, metin HTML’de normal yazılır. Araştırma kendi üst şeridini korur.
- `kemt/` dokunuşu: yalnız `index.html` üst satırı. Belge, hesap ve yazdırma değişmedi.

### 23.12.2026 · Claude · Mevzuat modülü

- `mevzuat/` menüde 10. sıraya alındı. Motor `modules/mevzuat-kutuphane.js` (testli), veri `data/mevzuat/`: `dizin.json` (künye), `iliski.json` (bağlar), `metin/`, `ara/` (metin arama dizini), `sozlesme-rg.json` (Resmî Gazete’den anlaşma başlıkları). Bu klasör elle düzenlenmez.
- Üretim: `scripts/mevzuat-indir.py <önbellek> kunye|metin|genelge|sozlesme|rg|ocr`, sonra `scripts/mevzuat-kur.py <önbellek>`. Kapsam ve konular `scripts/mevzuat_secim.py`, anlaşma künyeleri `scripts/mevzuat_sozlesme.py`, bağ kuralları `scripts/mevzuat_iliski.py`.
- Bağ türleri: `d` dayanır, `g` değiştirir, `k` kaldırır, `a` atıf yapar, `o` anlaşmayı onaylar ya da uygular. Kaldırma, yalnız belge adından hemen sonra “yürürlükten kaldırılmıştır” geliyorsa ya da Bakanlık listesi yazıyorsa kurulur. Emin olunmayan atıf bağlanmaz.
- Risk Yönetimi ve Kontrol Genel Müdürlüğü ile Serbest Bölgeler genelgeleri ayrı numara dizisidir (`gnl-…-r`, `sbg-…`); Başbakanlık genelgeleri bunlarla karıştırılmaz.
- `risk.ticaret.gov.tr` sunucudan kapalı; oradaki 17 Tek Pencere genelgesinde yalnız bağlantı var. Kararların bir bölümünün metni mevzuat.gov.tr’de yalnız yazı tipi bozuk PDF olduğu için sitede metni yok.
- `data/mevzuat.js` ve `data/mevzuat-metin.js` değişmedi; hesap sayfaları ve Araştırma bunları kullanmayı sürdürür. `kemt/index.html`’de yalnız menü değişti.

### 23.12.2026 · Maviş · 2027 Taşıt süre aşımı tutarları

- Resmî dayanak: [RG 10.12.2026/33456, Gümrük İşlemleri Seri 219](https://www.resmigazete.gov.tr/eskiler/2026/12/20261210-12.htm), m.2 ve 5. GK m.241/1 tabanı 1.909 TL, yürürlük 01.01.2027.
- Mevzuat dizini ve Taşıt hesaplayıcısı güncellendi. 2026 tutarları ve üç ayı aşan olayların m.238 yolu korunur. 2026/2027 geçişi için otomatik tutar önerilmez. İthalat vergisi ve GTİP dönemleri değişmedi; #112 açık kalır.

### 23.12.2026 · Claude · Maviş’in bekleyen PR’ları

- Proje sahibi bekleyen PR’ların canlıya alınmasını onayladı.
- **#175:** Aynı kodla, güncel main ile birleştirilerek #176’da alındı.
- **#96:** Güncel koda uyarlandı. `ugdBul(veri, gtip, tarih)` artık `baslamadi` ve `eskiEk` kümelerini de verir; tarih verilmezse sonuç değişmez. Farkı: geçmiş tarihte bilinen eşleşmeler gizlenmez, uyarıyla gösterilir. Yıl içinde değişen ekler `scripts/import-urun-guvenligi.py` içindeki `EK_SURUMU` tablosuna yazılır. Dayanak: 2026/35 m.17 (RG 25.06.2026/33291), 2026/38 m.1–2 (RG 11.07.2026/33307).
- **#38, #47, #68:** Alınmadı. Yalnız kaynak belgesi taslaklarıdır, PDF’leri eksiktir ve sitede görünen bir şey eklemezler.

### 23.12.2026 · Claude · Mevzuat oyunları, rejimler ve yürürlük

- `scripts/mevzuat_rejim.py`: belge başına `r` (rejim sıraları), dizinde `rejimler`. `scripts/mevzuat_yururluk.py`: belge başına `v` (durum sırası), dizinde `yururluk`. İkisi de `mevzuat-kur.py` sonunda çalışır, tek başına da çalıştırılabilir.
- Yürürlük dayanakları: mevzuat.gov.tr (mülga metinleri ayrı tutar), `data/gumruk/tpsa.json`, `gozetim.json`, `kontenjan.json`, Bakanlığın yürürlükteki STA sayfası ve genelge listesi. Bu veriler yenilenince `mevzuat_yururluk.py` yeniden çalıştırılır.
- Oyun soruları `data/oyun-mevzuat.js`, üretim `modules/oyunlar-mevzuat.js`. `alinti`, maddenin resmî metninde birebir geçmek zorunda; kanun değişince `tests/oyunlar-mevzuat.test.js` hangi sorunun düzeltileceğini söyler.

### 23.12.2026 · Claude · Mevzuat’ın günlük güncellemesi

- “sawmua Mevzuat günlük güncelleme” zamanlanmış görevi her akşam `python3 scripts/mevzuat-guncelle.py` çalıştırır. Çıkış 0 ise PR açar ve iki zorunlu test geçince birleştirir; 3 ise yeni bir şey yoktur; 2 kaynağa ulaşılamadığını, 4 denetimden geçmediğini gösterir ve veri değişmez.
- Belge sıraları sabittir (`sirala`); yeni belge sona eklenir. Bu düzen bozulursa her güncelleme bütün arama dosyalarını değiştirir ve depo hızla büyür.
- Tebliğ ve kararların metni her gün değil, yedi günde bir yenilenir; bu arada önceki metin ve bağlar kullanılır.
- Kanun metni değişip `tests/oyunlar-mevzuat.test.js` kalırsa ilgili soru yeni metne göre düzeltilir ya da çıkarılır; test atlanmaz.

### 23.12.2026 · Claude · Madde Madde oyunu

- Sorular `data/mevzuat-soru/<belge>.json` içinde, bölüm bölüm ve elle yazılır: `[madde, soru, doğru, yanlış, alıntı]`. `sorusuz`: mülga ya da iptal maddeler ve nedeni. `askida`: metni değiştiği için oyundan çekilen maddeler.
- `node scripts/mevzuat-soru-denetle.mjs` soruları `data/mevzuat/metin/` ile karşılaştırır. Kanun ya da Yönetmelik metni yenilenince `--askiya` ile çalıştırılır: metni değişen maddenin sorusu oyundan çekilir, yeni madde listeye yazılır, testler geçer. Soru yeniden yazılınca bölümüne konur ve `askida` listesinden silinir.
- Denetim yalnız alıntının geçtiğini doğrular. Alıntının dışındaki bir değişiklik cevabı etkileyebilir; değişen maddede soru da okunur.
- Metin yenilenince `node scripts/mevzuat-soru-denetle.mjs --askiya` çalıştırılır (`mevzuat-guncelle.py` bunu kendisi yapar); askıya alınan maddelerin soruları güncel metinden yeniden yazılır.

### 23.12.2026 · Claude · Rejim ve genelge oyunları

- Sorular `data/mevzuat-soru/rejim.json` ve `genelge.json` içinde, konu konu: `[belge, madde ya da null, olay, doğru, yanlış, bilgi, alıntı]`. Genelgede madde numarası yoktur, alıntı bütün metinde aranır.
- `node scripts/mevzuat-soru-denetle.mjs` bu iki dosyayı da denetler; `--askiya` belgesi yürürlükten kalkan ya da alıntısı metinde bulunmayan soruyu `askida` listesine alır.
- Yeni soru yazarken genelgenin tamamı okunur: alıntı doğru olsa da kural yalnız belli bir durum için olabilir (örnek: 2017/10’da ücretsiz süre ilk 12 saattir). Sorular karışık geldiği için bir soru ötekine atıf yapmaz.
- “HİZMETE ÖZEL” damgalı genelge kullanılmaz; birim testi bunu denetler.

### 23.12.2026 · Claude · Genelgelerde kaldırma hükümleri ve “Hizmete özel” ibaresi

- `scripts/mevzuat_kaldirma.py` genelge metnindeki kaldırma cümlesini okur. Numara ve varsa tarih tutmalı; aynı numara iki dizide varsa ve hüküm tarihsizse bağ kurulmaz. Madde ya da ibare kaldıran hüküm belgeyi kaldırmaz. Genelgeyi genelgenin kaldırdığı yalnız Bakanlık listesindeki nottan ya da bu hükümden yazılır.
- Çözülemeyen: 2024/1 sayılı Genelge (Nakit Kontrolleri) 2016/1 ve 2017/1’i kaldırıyor; listedeki aynı numaralı genelgeler başka konuda olduğu için bağlanmadı.
- Üst yazısında “HİZMETE ÖZEL” yazan genelge `o: 1` alır; metni `data/mevzuat/metin/` ve arama dizinine yazılmaz. 13 belgenin hepsi Bakanlığın herkese açık genelge sayfasından alınmıştı. İbaresi yalnız görüntüde olan belge `mevzuat-kur.py` içindeki `HIZMETE_OZEL_TARAMA` listesine elle yazılır.
- Değişiklik genelgelerinden soru sorulabilir; yürürlükten kalkan genelgenin sorusu oyundan çekilir.
- Arama dizini artık hep aynı sırayla yazılır; günlük güncellemede yalnız içeriği değişen dosyalar değişir.

### 23.12.2026 · Claude · GTİP Arena, Kapı Nöbeti ve Bavul Röntgeni

- Arena soruları `data/oyun-arena.js` içinde; seçim, puan ve unvan `modules/oyunlar-arena.js`, ekran `oyunlar/arena.js`, unvan sahneleri `oyunlar/3d/rozet.js`. Yeni soru `ARENA` listesine bir satır olarak eklenir: tür, zorluk, soru, doğru cevap, üç yanlış, gerekçe, dayanak ve alıntı.
- `tests/oyunlar-arena.test.js` kodları 2026 cetveliyle, alıntıları mevzuat metniyle, yolcu ve önlem sorularını sitenin kendi verisiyle karşılaştırır; unvan sınırlarını da denetler. Yeni soru koddan sonra `node scripts/oyun-verisi.mjs` ister.
- Unvanlar oyun içidir; KEMT çıktısında ve resmî bir belgede kullanılmaz.
- `oyunlar/3d/three.js`, three.js 0.188.0’dan yalnız kullanılan parçalarla üretilmiş yerel kopyadır (MIT, `oyunlar/3d/lisans.txt`). Yalnız üç boyutlu oyun açılınca yüklenir. Maskotlar ve rozetler sıfırdan modellendi.

### 23.12.2026 · Claude · Mevzuat araması ve veri düzeltmeleri

- Madde dizini `scripts/mevzuat_madde.py` ile kurulur: `data/mevzuat/madde.json` (belge, madde no, başlık, uzunluk) ve `ara-madde/<ön ek>.json`. Yalnız yürürlükteki kanun, karar, yönetmelik ve gümrük tebliğleri girer. Sıralama `modules/mevzuat-kutuphane.js` içindeki `maddeBul`: başlıkta geçme, temel metin önceliği, atıf sayısı, maddenin kısalığı.
- Kısaltmalar `ACILIM`, belge kısaltmaları `KISA` listesinde; yeni kısaltma oraya tek satır olarak eklenir.
- `mevzuat_metni.py` son maddeden sonraki işlenemeyen hükümleri ve dipnotları numarasız iki bölüme ayırır.
- Değişiklik belgesi kendinden yeni bir belgeye “değiştirir” bağıyla bağlanmaz (3350 sayılı Karar’da olan hata).
- Yılda bir baştan yayımlanan Tarife Cetveli’nin en yenisi dışındakiler `yenilendi` durumunu alır.
- Adı konuyu ele vermeyen kanunlar `mevzuat_secim.py` içindeki `ELLE` listesine kimliğiyle yazılır; `mevzuat-indir.py` `ARAMALAR` listesinde de adını bulduran bir sözcük olmalıdır.

### 23.12.2026 · Claude · Mevzuatta türü değişen belge

- mevzuat.gov.tr bir belgenin türünü sonradan düzeltebiliyor (2026/33–36 sayılı tebliğler 7’den 9’a taşındı). `mevzuat-kur.py` içindeki `turu_degisenler`, tertip ve sıra numarası, ad ve tarih birlikte tutunca belgeyi yeni kimliğiyle eski sırasında tutar. Biri tutmazsa ayrı belge sayılır.

### 24.12.2026 · Claude · SAWMUA Akademi

- Sayfa `akademi/` (`app.js` ekranlar, `bilesen.js` şema ve soru kutusu, `sw.js` internetsiz okuma; yalnız bu klasörün sayfasını yönetir, önce ağdan okur). Motor `modules/akademi.js`; DOM kullanmaz, tarih ve depo dışarıdan verilir. Hesap motoruyla bağı yoktur.
- Veri `data/akademi/`: `dersler/<ders>.json`, `sorular/<ders>.json`, `sozlu.json`, `kadrolar.json`, `cikmis.json`, `metin/1.5.657.json` (657’nin maddeleri; Mevzuat kitaplığında bulunmadığı için ayrı), `parmak.json` (dayanılan maddelerin izi), `askida.json`.
- Yeni soru `sorular/<ders>.json` içine tek satır: beş seçenek, `dogru` sırası, `neden`, `yanlis` (doğru olanın yeri boş), `ipucu`, `hafiza`, `dayanak` (belge, madde, fıkra, maddeden birebir `alinti`). Etiket: `ai`, `tarz` ya da `resmi`; `resmi` için `sinav` (yıl, kurum, no, kaynak) zorunludur.
- Sonra `node scripts/akademi-denetle.mjs`. Madde metni değişince günlük Mevzuat güncellemesi `--askiya` ile ilgili kayıtları yayından çeker. İçerik yeni metne göre elden geçirilince `--onayla` izi yeniler ve askıyı kaldırır; içeriği okumadan `--onayla` çalıştırılmaz.
- Yeni ders eklemek: `modules/akademi.js` (`DERSLER`, `BELGELER`), `akademi/sw.js` (`DERS` listesi ve `KASA` adı), `scripts/akademi-kadro.py` (`DERS` eşlemesi; ardından Ek-2 tablosuyla çalıştırılır), `data/akademi/dersler/` ve `sorular/`. Mevzuat kitaplığında bulunmayan kanun `scripts/akademi-metin.py` listesine yazılır. Dersin ilandaki bir konuya bağlı olduğunu ve internetsiz listede bulunduğunu birim testi denetler.
- Yeni ilan yayımlanınca `scripts/akademi-kadro.py` içindeki künye ilandan okunup yazılır ve Ek-2 tablosuyla çalıştırılır.
- `kemt/index.html`’de yalnız menü değişti.
- `cikmis.json` içinde görevde yükselme dışındaki sınavlar `sinav: "baska"` alır ve ekranda ayrı başlıkta görünür. Kitapçık metni kopyalanmaz, yalnız resmî bağlantı verilir (MEB kitapçıklarının üstünde çoğaltma yasağı yazılıdır). Bakanlığın sitesi olmayan dosyaya da “200” döner; bağlantı eklemeden önce gelenin gerçekten PDF olduğuna bakılır.
- Yeni soru eklerken aynı bilgiyi ikinci kez soran kök yazılmaz; doğru şıkkın öbürlerinden belirgin uzun olmamasına ve A–E dağılımına bakılır.

### 24.12.2026 · Claude · Ana sayfa düzeni ve gizlenen GTİP tanıtım

- Ana sayfada bölüm kartları üstte, hızlı vergi hesabı altta. KEMT, Tarife Karşılaştırma, Sörf, Yolcu ve Taşıt “Muayene” kartının içinde (`details.mua-grup`). Menülerin sırası aynı.
- GTİP tanıtım proje sahibinin isteğiyle gizli: menü ve kart bağlantıları kalktı, `tanitim/kart.js` içindeki `GIZLI` kartı kapatır. Sayfa, veri ve testler duruyor; proje sahibi istemeden geri açılmaz.
- `kemt/index.html`’de yalnız menü değişti.
- Akademi: konu düzeyinde `belge` alanı varsa maddeler dersin belgesinden değil o belgeden okunur (5176 içindeki Etik Yönetmeliği). `scripts/akademi-metin.py` içindeki `ARALIK`, uzun metinden yalnız anılan bölümü alır (1 sayılı CBK m.441–469).
- Akademi, göreve özel dersler (24.12.2026): Taşınır Mal ve Ön Ödeme için yürürlükteki yeni yönetmelikler (21.5.9014, 21.5.9600) kullanılır; ilanda adı geçen eski sayılara (2006/11545, 2005/9913) dönülmez. Her yıl değişen parasal sınırlardan soru yazılmaz.
- Akademi, öğretmen anlatımı (24.12.2026, proje sahibinin isteğiyle): konu kaydında isteğe bağlı `anlatim` alanı, parça listesi: `b` başlık, `m` dayandığı maddeler, `p` paragraflar, isteğe bağlı `ornek` ve `dikkat`. Yazmadan önce dersin eski anlatımı da güncel madde metniyle karşılaştırılır. Kanundan cümle kopyalanmaz, öğretmen diliyle anlatılır; örnekteki hesap elle doğrulanır, her yıl değişen lira tutarı yazılmaz. `akademi-denetle.mjs` maddeleri ve boş parçaları denetler, anlatımın maddeleri de parmak izine girer.
- Akademi, gümrük genel tebliğleri (24.12.2026): metin `data/mevzuat/metin/9.5.*` dosyalarından okunur (`site: true`), ayrıca kopyalanmaz. Tebliğde geçen eski bakanlık adları derste belirtilir; değişmiş dolar ve avro sınırları güncel metinden alınır.
- Akademi, Cumhurbaşkanı kararları (20.5.x): site metni yalnız PDF verir; `scripts/akademi-metin.py` içindeki `PDF` kümesine eklenen belge `pdftotext` ile okunur, ekler alınmaz.
- Akademi, destek kararları (5973, 10962, 5986, 2635): dipnotlu ve geçici maddeli oldukları için `KARAR` kümesindedir, `scripts/karar_metni.py` ayırır. 2025 ilanındaki 2014/10, 2564, 5447, 5448 ve 5449 sayılı kararlar 10962 ile kaldırıldı; bu konular `hizmetihr` dersine bağlıdır.
- Site başlığı “Gümrük Asistanı” (proje sahibinin isteği).

### 24.12.2026: Yan menünün düzeni (Claude)

- `kemt/index.html` dahil yan menüsü olan 13 sayfada `.nav-list` sırası ana sayfayla aynı oldu; beş muayene işi `details.nav-grup` içinde. KEMT’in hesabına, formuna ve çıktısına dokunulmadı. Sıra `tests/gezinme.test.js` ile denetlenir.

### 24.12.2026 · Claude · Akademi’de müşavirlik sınavları

- `data/akademi/kadrolar.json` içindeki `ilanlar` artık üç sınav taşır: 2025 görevde yükselme, `gmy` (müşavir yardımcılığı) ve `gm` (müşavirlik). İkisi `scripts/akademi-kadro.py` içindeki `musavir()` ile yazılır; tek kadrolu ilan gibi aynı ekranları kullanır, `tur: "musavirlik"` taşır.
- Oran, konu başlığı ve geçme puanı Gümrük Yönetmeliği m.566-571’dendir. Yeni kılavuz açık bir adreste yayımlanınca soru sayısı, süre ve `kesim` oradan güncellenir. `agirlik` resmî değildir, ekranda böyle yazar.
- Yeni ders bu sınavların bir konusuna giriyorsa `GUMRUK`, `KACAK` ya da `DISMALI` listesine de yazılır. Müşavir yardımcılığı yalnız ilk ikisinden sorumludur (m.567/2).

### 24.12.2026 · Claude · Bavul Röntgeni (X-ray simülatörü)

- Dosyalar: motor `modules/xray-motor.js` (kapalı yüzeylerden ışın yolu, iki enerjili soğurma, renk), bavul kurma `modules/xray-bavul.js`, cevap ve puan `modules/xray-oyun.js`, üç boyutlu modeller `data/xray/modeller.js`, eşya bilgisi `data/xray/esyalar.js`, ekran `oyunlar/xray.js` ve `oyunlar/xray.css`. Testler `tests/xray.test.js` ve `e2e/oyunlar.spec.js`.
- Yeni eşya: `modeller.js`’e model, `esyalar.js`’e aynı kimlikle bilgi eklenir (`kabul` eş anlamlılar, `benzer` karıştırılan eşyalar). `ozellik` ipucu olarak gösterildiği için eşyanın adını içermez; test denetler.
- “Önden” görünüşü aynı yerleşimden yeniden hesaplanır, süs değildir. Dokunma alanı eşyanın kendi pikselleridir.
- Gerçek röntgen görüntüsü kullanılmadı: SIXray yalnız akademik kullanıma açık, PIDray’de gönüllülere yalnız araştırma sözü verilmiş, GDXray’in koşulları doğrulanamadı. Açık lisansı ve mahremiyeti doğrulanmadan gerçek görüntü eklenmez; sentetik görüntü gerçek tarama diye sunulmaz.
- Güvenlik cihazını aşmaya ya da eşya gizlemeye yarayan bilgi eklenmez. Unvanlar oyuna özgüdür, resmî yeterlilik izlenimi verilmez.
- Eski oyun `muafiyet` adıyla menüde gizli durur, rekor anahtarı `rontgen` olarak kaldı; yenisinin anahtarı `xray`.

### 24.12.2026 · Claude · Bavul Röntgeni’nde muafiyet kararı

- Oyunun asıl amacı muafiyet dışı eşyayı bulmaktır; görüntü tanıma buna hizmet eder. Kural `modules/xray-muafiyet.js` içindedir: Ek-9 miktarları `ek9Degerlendir` ile, hediyelik sınırı `SINIRLAR.hediyelik` ile değerlendirilir.
- Bavul her zaman karışıktır (kapsamda ve kapsam dışı en az birer eşya); aynı Ek-9 satırından bir eşya sorulur, bavulda en çok bir hediyelik eşya bulunur ki cevap tartışmasız olsun.
- Türü ya da özel mevzuatı bilinmeden karar verilemeyen eşyada (silah, ilaç, gıda, eski eser) muafiyet sorulmaz.
- Ek-9 değişirse yalnız `MIKTAR` listesindeki örnek miktarlar gözden geçirilir; `tests/xray.test.js` sınırın yanlış tarafında kalanı bulur.

### 24.12.2026 · Claude · Oyunlar menüde Akademi’nin altında

- Ana sayfa kartlarında, `kemt/index.html` dahil 13 sayfanın `.nav-list` menüsünde ve Araştırma’nın üst menüsünde Oyunlar, Akademi’den hemen sonra gelir; sıra numaraları buna göre kaydı. KEMT’in hesabına, formuna ve çıktısına dokunulmadı.

### 24.12.2026 · Claude · Yolcu açıklamalarında tıklanan atıflar

- Yolcu metinlerinde atıf elle düğme yapılmaz: “GK m.235/3”, “GY m.178/2”, “Karar m.62–63”, “5607 m.11, 20”, “Genelge m.1”, “Ek-9 (B)” gibi yazılır, `atifParcala` (`modules/yolcu.js`) bağlar. Belgesi yazılmayan “m.178/3”, aynı metinde önce anılan belgeye bağlanır.
- `tests/yolcu.test.js` her atfın resmî metnini ve fıkrasını arar. Metni olmayan madde anılırsa `scripts/mevzuat-metin.py` içindeki `EK` listesine eklenip `--ek` ile çalıştırılır.
- `modules/madde-metni.js` ortak olduğundan bilgi notu Araştırma, KEMT ve Taşıt’ta da önce anılan fıkra veya bendi gösterir. `kemt/` dosyalarına, hesaba ve çıktıya dokunulmadı.

### 24.12.2026 · Claude · Her sayfada hata bildirme bölümü

- Bölümü `panel.js` ekler (`HATA_ADRESI`), biçimi `panel.css` içindedir; sayfalara elle yazılmaz. Yeni sayfa `panel.js` kullandığında bölüm kendiliğinden gelir; `e2e/hata-bildirme.spec.js` listesine sayfa eklenir.
- `kemt/` dosyalarına dokunulmadı; bölüm KEMT ekranında görünür, çıktıda görünmez.

### 24.12.2026 · Claude · Düzenli bilgi kontrolü

- Proje sahibi, çok kaynak derlendiği için hata olabileceğini ve düzenli kontrol istediğini belirtti. Her çarşamba ve pazar 20.17’de zamanlanmış görev çalışır: 10 Akademi dersi ile sitenin öbür bölümlerinden biri güncel resmî metinle baştan sona karşılaştırılır.
- Çizelge `docs/bilgi-kontrolu.md`. Yalnız okunan ders “kontrol edildi” yazılır; yeni ders eklenince çizelgeye satırı da eklenir.
- Vergi hesabı dosyalarında bulunan hata bu görevde değiştirilmez, kayıt açılıp proje sahibine sorulur.

### 24.12.2026 · Claude · Yazı tipi Times New Roman

- `panel.css` içindeki `body` yazısı `"Times New Roman",Times,Tinos,serif`; Tinos dosyaları `yazi/` altında (SIL OFL). Harfler küçük göründüğü için `font-size-adjust:.5` verildi. Yeni sayfada ayrı yazı tipi yazılmaz; tuvale (canvas) yazı çizen kod aynı listeyi kullanır.
- KEMT ekranı da `panel.css` üzerinden bu yazıyı alır; hesap, form ve çıktı düzenine dokunulmadı.

### 24.12.2026 · Claude · Menşe bölümü

- Sayfa `mense/`, motor `modules/mense-rehber.js`, veri `data/mense/`. `modules/mense.js` başka iştir: ülkeye göre vergi sütunlarını okur.
- Elle yenilenen veri `data/mense/anlasmalar.js` içindedir: anlaşma kayıtları ve PEM Matrisi (`SATIRLAR`, `MATRIS_TARIHI`). Bakanlık yeni matris yayımlarsa yalnız bu ikisi değişir. Ukrayna 20.5.2026 tablosunda yok; yeni tabloda eklenir. Ukrayna’da vergi indirimi 1.1.2027’de başlar (`indirimBasla`); 2006/10895 m.68/A gereği çapraz kümülasyonda Bakanlığın duyurduğu liste esastır. Mısır’da iki kural takımının birlikte uygulanması, ikinci duyuruyla biter.
- Maldivler’in Menşe Yönetmeliği yayımlandı ama Bakanlık sayfası anlaşmayı hâlâ onay sürecinde gösteriyordu; kayıtta bu yazılıdır.
- 2006/10895 sayılı Karar kitaplıkta yok. Özetler Resmî Gazete’deki ilk metinden (28.9.2006) ve on değişikliğinden yazıldı: 2007/11560, 2007/11795, 2008/13816, 2009/15216, 2013/5047, 2017/10340, 2018/11687, 3352, 3946, 10821. 2006–2018 için günlük fihristler (asıl ve birinci mükerrer) tarandı, sonrası mevzuat.gov.tr listesinden alındı.
- `modules/madde-metni.js` artık `kitaplikKaydet` ile Mevzuat kitaplığındaki dosyalardan madde açabilir; öbür sayfaların davranışı değişmedi.
- `tests/mense-rehber.test.js` bütün dayanakların maddesini ve anlaşma sürelerini yönetmelik metninden doğrular.
- `kemt/index.html`: yalnız menüye Menşe bağlantısı eklendi; hesaba, forma ve çıktıya dokunulmadı.

### 24.12.2026 · Claude · Hızlı Kargo bölümü

- Proje sahibi, Taşıt ve Yolcu gibi hızlı kargoyu ithalat ve ihracat yönüyle baştan sona öğreten bir bölüm istedi. Sayfa `kargo/`, motor `modules/kargo.js`, veri `data/kargo/` (mevzuat, eşya, sorular, olaylar), testler `tests/kargo.test.js` ve `e2e/kargo.spec.js`.
- Olayların girdisi karar motoruyla sınanır; `kaynakDenetimi` bütün dayanakları ve metin içindeki atıfları denetler. Kural değişince önce `data/kargo/esya.js` ve `data/kargo/mevzuat.js` düzeltilir.
- Resmî madde metinleri `scripts/mevzuat-metin.py --ek` ile kitaplıktan gelir (`KARGO_EK`). Genelgelerde resmî metin kutusu yoktur; özet ve kaynak bağlantısı gösterilir.
- Genelge madde numaraları değişikliklerden sonraki sırayladır. Genelgenin ekindeki kod listesi elimizde olmadığı için yalnız metinde açıklanan kodlar yazıldı. 2012/11 sayılı Tebliğ (hayvansal ürün) ve 2024/1 sayılı Nakit Kontrolleri Genelgesi işlenmedi.
- Usulsüzlük cezasının ve öteki yıllık tutarların TL karşılığı yazılmadı. HİZMETE ÖZEL belge kullanılmadı.
- `kemt/` içinde yalnız menüye satır eklendi; hesap, form ve çıktı değişmedi.

### 24.12.2026 · Claude · Gümrük kıymeti bölümü

- Sayfa `kiymet/`, motor `modules/kiymet.js`, veri `data/kiymet/` (dersler, bilgi bankası, olaylar, mevzuat). Bileşenler `tasit/style.css` dosyasındandır.
- Metinlerde atıf “GK m.27/1-e”, “GY m.51/9”, “Tebliğ m.7/3” ve “2012/29 sayılı Genelge” diye yazılır, `atifParcala` bağlar. “Genelge m.X” yazılmaz; yanlış belgeye bağlanır. `tests/kiymet.test.js` her atfın fıkrasını ve bendini arar.
- Zorunlu gider boşsa hesap yapılmaz. %10 navlun ve %3 sigorta yalnız kullanıcı şartların tamam olduğunu seçerse uygulanır (GY m.51/9).
- Her yıl değişen TL tutarları yazılmaz. 2012/29 sayılı Genelge kendi içinde tutarsızdır; derste belirtildi.
- `kemt/index.html` yalnız menü bağlantısı için değişti; hesaba, forma ve çıktıya dokunulmadı.

### 25.12.2026 · Claude · Oyun soruları daha anlaşılır

- Proje sahibi “Hangi madde, neden?” sorularının anlaşılmadığını bildirdi; öteki oyunların soruları da gözden geçirildi.
- Yeni oyun sorusu yazma kuralı: olay günlük dille ve tam cümlelerle anlatılır, açık bir soruyla biter; soruda ve seçenekte madde kısaltması (GK, KMK, m.) bulunmaz, zor terim soruda açıklanır. Seçenek, maddeyi ezbere bilmeyene de bir şey anlatır. `tests/oyunlar-mevzuat.test.js` bunun bir bölümünü denetler.
- Metni değişen sorular “bildiğin” sayısından düşer ve oyuncuya yeniden gelir; “Madde Madde”de sayım maddeye bağlı olduğu için korunur.

### 25.12.2026 · Claude · KEMT çıktısında KDV notu kaldırıldı

- Proje sahibinin isteğiyle ziynet eşyasında külçe düşümsüz KDV seçilince “Ek notlar” kutusuna kendiliğinden yazılan cümle kaldırıldı (`kemt/app.js`). Kutuda yalnız memurun yazdığı not çıkar; not yoksa kutu görünmez.
- Hesap, kaydetme düğmesi ve kalem ekranındaki “kullanıcı seçimi” ibaresi değişmedi.

### Maviş · Sörf çevrimdışı paketi
- Sörf’te kullanıcı paket indirmeyi başlatır. Tarife fasıl ağaçları ve ad dizini, yerel vergi/önlem dosyaları, yerel emsal seçkisi ve ekran dosyaları indirilir. Dış siteler ve dış kaynak görselleri paketlenmez.
- `sorf/sw.js` yalnız Sörf kapsamındadır. `modules/cevrimdisi-*.js` ortak altyapıdır. Paket tamamlanmadan seçilebilir olmaz; yenileme yarıda kalırsa önceki paket korunur. Çevrimdışı sekme aynı paketin dosyalarını kullanır, canlı verilerle karışmaz.
- Ekranda indirme zamanı ve doğrulama uyarısı, Excel dosya adında çevrimdışı işareti ve hesapta paketin günü görünür. Bu indirme tarihi, verinin resmî güncelliğinin kanıtı değildir. Sörf’te internetsiz yeni sekme, filtre/arama, Excel ve başarısız yenileme Chromium regresyonları var.

### Maviş · GTİP’e bağlı vergi dayanakları
- Sörf rozeti ve Araştırma Vergiler paneli aynı `data/vergi-dayanaklari.js` kayıtlarını kullanır. Yalnız resmî genelge/tebliğ/karar ve kamuya açık GİB özelgeleri; belge tarihi, numara, vergi, eşya koşulu, sonuç ve URL tutulur.
- Özelge için belgede yazan 12 haneyi aynen eşleştir; komşu GTİP’e veya bütün pozisyona yayma. Bir tebliğ ürün niteliğine bağlıysa pozisyon bağlantısının sadece konuyu işaretlediğini yaz. Vergiye esas tarihten sonraki belgeler gösterilmez.
- İlk seçki: saat kayışı, meyve suyu, yem/premiks, altın ziynet/sikke ve televizyon. Bu arşiv kapsamlı değildir ve hesap motorunda muafiyet, oran veya tahakkuk değişikliği yapmaz. Çevrimdışı paket yenilendiğinde yerel kartlar da gelir; asıl kaynak internet ister.

### Maviş · Diğer araçların çevrimdışı paketleri
- Ana sayfa, KEMT, Araştırma, Vergi Masası, Mevzuat ve diğer yerel ekranlar kendi “Çevrimdışı kullanım” bölümünden ayrı hazırlanır. Hazırlanmış ekranı tarayıcıda doğrudan açmak da çalışır. Sörf ve Akademi kendi kapsamlarını korur.
- Paket kapsamları `modules/cevrimdisi-araclar.js` içinde. HTML/JS/CSS bağımlılıkları izlenir. Tarife ağaçları, BTB fasıl dosyaları ve Mevzuat metin/arama parçaları mevcut dizinlerden türetilir. Mevzuat ve Araştırma paketleri büyük olduğundan Wi-Fi önerilir. Bir dış portal, resmî PDF bağlantısı ya da canlı kur paketlenmez.
- Paket yalnız herkese açık statik varlıkları içerir; KEMT formu, kimlik bilgileri ve çıktıları bu paket tarafından kaydedilmez. Açık ekranda kaydedilen kopya tarihi ve mevzuat/kur uyarısı gösterilir. Çevrimdışı destek, resmî güncellik iddiası değildir.

### 25.12.2026 · Claude · İhracat ve özel rejimler içeriği

- İçerik dosyalara bölündü: `data/muayene-rehber/ihracat-dersler.js`, `-olaylar.js`, `-sss.js`, `-sorular.js`, `-arac.js` (karar ağacı, karşılaştırma, süreler, belge örnekleri, hukuki denetim, terimler). `ihracat.js` yalnız kaynakları tutar ve bunları birleştirir.
- Atıf “GK m.168/1”, “DİR Tebliği m.36/4”, “2019/2 sayılı Genelge” diye yazılır; kısa adlar `modules/muayene-atif.js` içinde. Yalın “Tebliğ m.3” bağlanmaz. `tests/muayene-rehber-ihracat.test.js` her maddeyi, fıkrayı ve bendi resmî metinde arar.
- Kanun, yönetmelik veya tebliğ metni yenilenince ya da derse yeni madde eklenince `node scripts/muayene-rehber-degisiklik.mjs` çalıştırılır; `ihracat-degisiklik.js` dosyasını üretir.
- İşlenmeyen: ihracatta yerinde gümrüklemenin 2018/1 sayılı Genelgedeki ayrıntısı (HİZMETE ÖZEL). Her yıl değişen TL tutarları yazılmadı. Hukuki Güvence (#301) yayında olmadığı için hukuki denetim listesi sayfanın içindedir.
- `modules/madde-metni.js`: “1.Gümrük” gibi boşluksuz yazılan fıkra numaraları da ayrılır; bu, bütün bölümlerdeki madde metinlerini etkiler.
- Bölüm proje sahibinin açık onayı olmadan main’e birleştirilmez.

### 25.12.2026 · Maviş · Muayene Rehberi 2.0
- Yeni statik sayfa `muayene-rehber/`; iki giriş aynı arayüzü, ayrı resmî kaynak/olay verileriyle kullanır. Motor `modules/muayene-rehber.js`, içerik `data/muayene-rehber/`. Muayene ve TEV sayfasına yalnız geçiş bağlantıları eklenir.
- Kaynak doğrulama günü, işlemin yürürlük tarihi değildir. İşlem günündeki metin ve belge yetkili idare kaydıyla ayrıca denetlenir. Belirsizlik, muafiyet/ceza/ibra sonucu sayılmaz. TIR, ortak ve ulusal transit birbirinin yerine kullanılmaz.
- Liste durumları yalnız kullanıcıca işaretlenir; PDF tarayıcıdan üretilen çalışma notudur. Kurum içi sistemlere, ödeme/teminat verisine ve gerçek beyannameye bağlanmaz.
- Hukuki Güvence #301 canlı olmadığı sürece yayımlanmış Mevzuat ekranına yönlendir. Devreye girince gerçek profil bağlantısını ayrı, onaylı entegrasyonla aç. Oran ve hesap motorları değiştirilmez.

### 25.12.2026 · Claude · Transit Muayenesi ve NCTS içeriği
- Maviş’in kurduğu sayfanın üstüne yazıldı; dosya düzeni `docs/muayene-rehber-2.md` içinde. `transit.js` yalnız birleştirir, içerik `transit-*.js` dosyalarındadır.
- `evalRehber` transit için `modules/muayene-rehber-transit.js`’i çağırır. Yanıt `bolumler` alanında sekiz başlıkla döner. Kullanıcının yazdığı serbest metin yanıta alınmaz.
- Yeni atıf `Transit Tebliği m.…`, `TIR Tebliği m.…` ya da `İzinli Gönderici Tebliği m.…` diye yazılırsa kendiliğinden tıklanır. Aynı belgenin sonraki maddesi `m.…` diye yazılabilir; araya başka belge girerse adı yinelenir.
- Bu iş, proje sahibinin açık onayı olmadan main’e birleştirilmez.
