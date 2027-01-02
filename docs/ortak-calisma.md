# sawmua · Ortak çalışma notu

Claude, Maviş ve Codex’in ortak dosyası. Baştan sona okunmaz: **Düzen** bölümü ve çalışılan bölümün başlığı yeter. Her satır bugün geçerli olanı söyler.

| Aranan | Yeri |
|---|---|
| Kurallar: telif, kaynak, denetim, yayın onayı | [`CLAUDE.md`](../CLAUDE.md) |
| Görevler, sahipleri, durumları ve devirler | [#433](https://github.com/ridopasha21/Sawmua/issues/433) |
| Bölümün sayfası, motoru, verisi | [`bolumler.md`](bolumler.md) |
| Proje sahibinin tercihleri ve istekleri | [`kullanici-istekleri.md`](kullanici-istekleri.md) |
| Veri betikleri, geçmiş yılların oranları | [`veri-betikleri.md`](veri-betikleri.md), [`yillik-guncelleme.md`](yillik-guncelleme.md) |
| Eski notlar | [23 Aralık – 2 Ocak](arsiv/ortak-calisma-2026-12-23_2027-01-02.md), [17–22 Aralık](arsiv/ortak-calisma-2026-12-17_22.md); içinde bölüm ya da dosya adıyla aranır |

## Düzen

**Taraflar**
- İki taraf vardır: Claude; Maviş ve onun yönettiği Codex. Görevi ve sahibini #433 gösterir, burada ikinci bir görev tablosu tutulmaz.
- PR’ların hepsi aynı GitHub hesabından açılır. Hazırlayan, dal adından anlaşılır: `claude/`, `mavis/`, `codex/`.

**Denetim** (kim kimi denetler, yayın için ne gerekir: `CLAUDE.md`, “Veri PR'ları”)
- En az 5 örnek GTİP resmî kaynakla karşılaştırılır. Sonuç, bakılan son commit ile PR’a yazılır: “5/5 uyuştu” ya da farkın kendisi.
- Kişilerin hazırladığı derleme tablolar da kaynak sayılmaz.

**Kaynak takibi**
- Erişilemeyen kaynak (ugdgm.ticaret.gov.tr; bazen uygulama.gtb.gov.tr, gib.gov.tr): Maviş resmî dosyayı indirip `kaynak/` klasörüne koyan bir PR açar; adresini, indirme gününü ve SHA-256’sını yazar.
- Otomatik takibin göremediği yerlere (GİB III sayılı liste, BTB, Bakanlık duyuruları) Maviş haftada bir, pazartesi bakar. Bulgu “[Maviş] …” başlıklı kayıt olur. Kayıt açmadan önce açık kayıtlara bakılır.
- Zamanlanmış görevlerin 02.01.2027’deki durumu: Resmî Gazete takibi yalnız yoğun dönemde çalışır (Ocak, Temmuz ve Aralık’ın 1–7 ve 28–31’i, 07.56). Günlük Resmî Gazete ve kaynak takibi (07.47), Mevzuat’ın akşam güncellemesi ve düzenli bilgi kontrolü kapalıdır. Kapalıyken betikler elle çalıştırılır; proje sahibi istemeden yeniden açılmaz.

**Not yazma**
- Not, dosyanın sonuna tarihli kayıt olarak eklenmez; ilgili bölümün başlığı altına, en çok üç satır yazılır. Yalnız o bölümde sonra çalışacak kişinin bilmesi gereken şey yazılır.
- Yapılan iş `CHANGELOG.md`’ye, denetim sonucu PR’a, görev durumu #433’e, kural `CLAUDE.md`’ye yazılır.
- Yeni not eskisini geçersiz kılıyorsa eski satır aynı PR’da değiştirilir ya da silinir.

## Bütün sayfalar

- **Görünüm (30.12.2026):** petrol, kırık beyaz ve mat altın; düz yüzeyler, sabit üst kimlik satırı. Belirteçler `panel.css` içinde, yalnız ekran içindir; yazdırma ayrı kalır. Logo ve favicon `assets/marka/` (`KIMLIK.md`). Ekran yazısı sistem yazı tipidir; Times New Roman ve Tinos (`yazi/`) yazdırmada kalır. Yeni sayfada ayrı yazı tipi yazılmaz. Bordo denemesi kaldırıldı.
- **Üst satır:** `.topbar > .breadcrumb > a.ust-ev + .ust-sayfa`, her sayfada aynı.
- **Menü:** `.nav-list` sırası, `kemt/index.html` dahil menüsü olan bütün sayfalarda ana sayfayla aynıdır; muayene işleri `details.nav-grup` içindedir (`tests/gezinme.test.js`).
- **Hata bildirme** bölümünü `panel.js` ekler (`HATA_ADRESI`); sayfalara elle yazılmaz. Yeni sayfa `e2e/hata-bildirme.spec.js` listesine eklenir.
- **Maskotlar** (`svg.maskot`, `maskot.css`) çalışma ekranlarına, KEMT çıktısına ve belgelere konmaz.
- **Site araması:** yeni sayfa, sekme ya da hesap formu `data/site-arama.js`’e bir satır ekler. Satırın adı gidilen yerin gerçekte ne yaptığını söyler; aynı iş için iki yer varsa hesap yapan önce gelir. `modules/yer-ac.js`, `sayfa/#kimlik` adresini kapalı sekmede ya da açılır bölümde de açar; sekmeye `t-<ad>`, soruya `sss-<no>` kimliği yeter.
- **Dil:** okuyan memur, mükellef, müşavir, firma ya da yolcu olabilir. Memura özgü iş (KEMT, kontrol listesi) öyle olduğu belli edilerek kalır.
- **Madde metni:** `modules/madde-metni.js` ortaktır; değişikliği bütün bölümleri etkiler. `kitaplikKaydet` ile Mevzuat kitaplığından madde açar.
- **Bölüm geçişi:** `modules/gecis.js`, `modules/gecis-dunya.js`. Süre yalnız `TOPLAM` ile değişir (1,2 saniye, proje sahibinin seçimi). Noktalar soluk, kıpırtı azdır; parlaklık artırılırken bu korunur. Hazırlık (`adim`) kısa adımlarla yapılır, tek seferde yapılırsa sayfayı kilitler. Yeni sayfanın `<head>` başına `<style>@view-transition{navigation:auto}</style>` konur (güvenlik ilkesi satır içi stili kapatan `muayene-rehber/` dışında).
- **Çevrimdışı paketler:** kapsam `modules/cevrimdisi-araclar.js`; Sörf (`sorf/sw.js`) ve Akademi kendi kapsamını korur. Paket yalnız herkese açık durağan dosyaları içerir; dış portal, PDF, canlı kur ve KEMT formu girmez. Paket tamamlanmadan seçilemez; yenileme yarıda kalırsa eskisi korunur. İndirme günü, verinin güncel olduğunun kanıtı değildir.

## Ana sayfa

- Açılış filmi: [`acilis.md`](acilis.md). Hareketleri kapatan tercih `modules/animasyon.js` (`sawmua-animasyon`); tarayıcı testleri `window.sahneKapali` kullanır.
- Başlangıç yeri yalnız arama alanıdır. İşe göre bağlantılar proje sahibinin isteğiyle kalktı, geri eklenmez.
- GTİP tanıtım gizlidir (`tanitim/kart.js`, `GIZLI`); proje sahibi istemeden açılmaz.

## Vergi verisi ve dönemler

- 2027 GV ve İGV dönemi ile ÖTV ve KDV listelerinin doğrulama sınırları ayrıdır. 2026 arşivi güncel KDV düzeltmesini içerir; #282’deki eski kopya üstüne yazılmaz. Kaynak denetimi: [cetvel](../kaynak/2027/12174-denetim.md), [GV ve İGV](../kaynak/2027/vergiler/README.md).
- `modules/gumruk-tablosu.js` oranı tarihe göre okur. Ülke tabloları (`gvUlkeleriYukle`, `igvUlkeleriYukle`) verilen günün oranıyla döner; başka tarihte yeniden çağrılır. `onceki` satırı yazılı günden önce, `sonraki` satırı o günden itibaren geçerlidir.
- Süreli dipnot `tarihliDipnotOrani`, ülkeye özgü dipnot `ulkeDipnotu` (`modules/mense.js`) ile okunur. Tanınmayan kalıpta oran elle istenir.
- “DTÖ üyesi olmayan ülkeler” dipnotunda üyeliği resmî kaynaktan doğrulanmayan ülkeler `DTO_BELIRSIZ` listesindedir; oran elle girilir.
- `guncelListe` (`modules/liste-donemi.js`): yalnız güncel hâli tutulan liste eski yılda “var” ya da “yok” demez. `donemUyarilari`: tabloda oranı olmayan ek mali yükümlülüğü döner.
- `menseOrani` GV ve EMY’yi rejim çifti olarak seçer (`rejimPaketleri`); iki rejimin oranı karışmaz. `menseKurali` İGV’yi GV’den bağımsız belirler.
- Ek mali yükümlülük kayıtları: `data/emy-7480.js` (31.01.2026’ya kadar), `data/emy-9079.js` (A.TR’li otomobil, elle; 2027 kodları `EMY_9079_2027`).
- 12153 sayılı Karar (tasfiye edilecek eşyada nispi EMY) oran ya da GTİP listesi yayımlamaz; genel ithalat ve KEMT hesabına girmez.
- **ÖTV (III):** 2207.20’nin denatüre etil alkol kodları `TAGYIR_ETIL_ALKOL`, listenin dışındadır; ekranda “Doğrulanmadı” yazar, elle giriş açıktır. `ucuncuListeBul`, aynı koddaki bir eşyanın tutarı o tarihte yoksa satırı `tutarYok` ile döner: tür yine seçtirilir, ÖTV alanı dolmaz (2402.90).
- **KDV 4015.12:** iki kod tıbbi ve veterinerlik eldivenini birlikte kapsar. Oran eşyanın niteliğine göre seçilir (yönetmelik kapsamında %10, dışında %20); seçim yoksa tutar kesinleşmez.
- **KKDF:** rozet ve ortak satır `kkdfRozeti` denetimini kullanır; doğrulanmayan kod ya da tarihte %6 veya %0 yazmaz ([`kkdf-sorf.md`](kkdf-sorf.md)).
- **474 vergi haddi:** `modules/vergi-haddi.js`, yıl dosyaları `data/vergi-haddi-*.js`, kaynak `kaynak/tgtc/2027/KAYNAKLAR.md`. Had yalnız bilgidir; tahakkuk kalemi ya da otomatik oran değildir. Kaynak gelmeden had üretilmez.
- **Vergi dayanakları:** `data/vergi-dayanaklari.js` (Sörf rozeti ve Araştırma). Özelgedeki 12 haneli kod aynen eşleşir, komşu koda yayılmaz. Vergiye esas tarihten sonraki belge gösterilmez; oran ya da muafiyet değiştirmez.
- **Ürün güvenliği:** yıl içinde değişen ekler `scripts/import-urun-guvenligi.py` içindeki `EK_SURUMU` tablosuna yazılır. `ugdBul(veri, gtip, tarih)` henüz başlamayan ve eski ekleri ayrıca döner.

## Vergi Masası

- **Belge seçimi:** `modules/mense-belgesi.js`. Her belge yalnız kendi rejiminin sütununu açar; teyit edilene kadar toplam Diğer Ülkeler oranıyladır. Tarih değişince teyit, ülke değişince seçim düşer. AB menşeli olmayan III sayılı liste ürünü A.TR ile gelirse oran AB sütunundandır; AKÇT ürününde A.TR tek başına oran açmaz.
- **Doğrulanmadı, AKÇT:** anlaşmanın Ek 1’i 1996 kodlarıyladır. Bugünkü kodun yalnız ilk altı hanesi tutuyorsa ve oran değişiyorsa GV ve İGV elle girilir.
- **Kur:** `modules/kur.js`; işlem gününden önceki son TCMB bülteni, döviz satış. TCMB tarayıcıdan okunamadığı için `.github/workflows/kur.yml` `kur-verisi` dalını yeniler. Kontrol edilmemiş hafta içi gün varsa kur verilmez; hafta içi 404 tek başına tatil sayılmaz. Hangi günün kurunun kullanılacağını açıkça yazan Bakanlık metni bulunamadı; ekranda “öneri” yazar.
- **Avroyla alınan vergi (27.12.2026):** `gvKur` ve `tpKur` aynı kurla kendiliğinden dolar; elle yazılan ezilmez, kıymet avroysa kıymetin kuru kullanılır. Gün GK m.181/1 ve m.193/1’dendir. Kurun türünü bu vergiler için açıkça yazan resmî metin bulunamadı; kendiliğinden gelen kurla çıkan tutar “Ön hesap: avro kuru doğrulanmadı” diye görünür (`kurOneri`, `kurOnHesap`).
- **Maktu ve bileşik GV:** “100 Kg/br” brüt ağırlıktır (10781 sayılı Karar, Resmî Gazete 30.12.2025/33123 mükerrer, s. 4).
- **Tarım payı:** Bosna-Hersek 2026’da GV sütununda var, tarım payı sütununda yok; payı elle girilir. Ocak 2026’da oran da elle girilir.

## KEMT

- Sütunlar, hesap yapısı ve çıktı kuralları `CLAUDE.md`’dedir. Yeni araç ya da bağlantı çıktıda görünmez (`no-print`).
- “Kaydet” ve “Kaydet ve sonraki kaleme geç” yalnız varakaya yazar; havuz ayrı düğmedir (29.12.2026). Açıkça girilen 0 TL ÖTV havuzda korunur.
- Oranı menşenin DTÖ üyeliğine bağlı kodda (`menseyeBagli`) GV ve İGV kendiliğinden dolmaz, girilene kadar eksik sayılır. Tarım payı, ton başına EMY ya da 87. fasıldaki “en az … dolar/adet” EMY veya kararla gelen EMY uyarısı varsa (`emyBekleyen`) EMY girilmeden otomatik KDV hesaplanmaz; yüzdeli EMY kendiliğinden dolar.
- Aktarılan kalemdeki avro kuru uyarısı (`_savedCalc.avroKuru`) GV ya da tarım payı tutarı değişince kalkar; matrah ya da oran yazmak kaldırmaz.
- “Ek notlar” kutusunda yalnız memurun yazdığı not çıkar.
- GTİP listesinde başlığa tıklanınca altındaki 12 haneli kodlar gelir (`headingSuggestions`); alana yalnız 12 haneli kod yazılır.

## Araştırma ve Sörf

- Solda yalnız tarife ağacı, sağda vergi satırları ya da seçili kodun konu sekmeleri durur. Arama alanı 1–12 haneli önekle süzer. Özet, var olan liste durumlarını kısaltır; yeni hukuki yorum ya da oran üretmez.
- Ne sormalı ve Gerekçe, seçili tarihin cetvelini `modules/cetvel-donemi.js` ile okur; eksik yıl başka yıldan doldurulmaz. Kural 1 ve 6, kullanıcı işaretlemeden sayfaya yazılmaz.
- Eski bölüm kimlikleri (`#btb-kap`, `#guncel-bolum` gibi) ve aramadan açılan rehberler çalışır kalır.

## Menşe

- `modules/mense-rehber.js` bölümün motorudur; `modules/mense.js` başka iştir, ülkeye göre vergi sütunlarını okur.
- Anlaşma kayıtları ve PEM Matrisi elle yenilenir (`data/mense/anlasmalar.js`: `SATIRLAR`, `MATRIS_TARIHI`). Değişen ikili, eski harfi ve günüyle `MATRIS_DEGISIM`’e yazılır. Ukrayna 1.1.2027 matrisinde yer alır; vergi indirimi 1.1.2027’de başlar (`indirimBasla`). Bakanlık Ek-1’inde açıkça sayılmayan dört geçirgenlik zincirinde teyit uyarısı verilir; m.58 şartları ve TEV kontrol sınırı değiştirilmez.
- Maldivler’in yönetmeliği yayımlandı, ama Bakanlık sayfası anlaşmayı onay sürecinde gösteriyordu. 2006/10895 sayılı Karar kitaplıkta yok; özetler ilk metinden ve değişikliklerinden yazıldı.

**TEV Doğar mı?** (`modules/mense-tev.js`, `data/mense/tev.js`)
- Kayıt, menşe yönetmeliğinin yasak maddesinden ve İhracat Genel Müdürlüğünün 27.3.2026 tarihli TEV yazısından çıkar. Özel şirket tablosu kaynak değildir.
- “TUTAR 0” (yükümlülük var, oran sıfır) ile “YOK” (yükümlülük doğmaz) ayrı sonuçtur.
- Her yolun başlangıç günü `basla`’dır; o günden önce ya da tarih boşken sonuç verilmez. Matris 1.1.2026’dan önceki işlemde “Doğrulanmadı” der. D-8’de gün ülkeye göredir (`ulkeBasla`). İkili anlaşmanın günü başka yola taşınmaz.
- Bakanlık tablosunun yetmediği hücreler `MATRIS_BELIRSIZ`’dedir. Yeni tablo gelince kayıt silinir, harf `SATIRLAR`’a yazılır. Yabancı tablo Türkiye için tek başına “yok” dedirtmez.
- Tam kümülasyonda (50–63. fasıl) tedarikçi beyanının ülkesi, işlem günündeki bağ ve menşe şartı ayrı sorulur (`TAM_GENIS`, `TEK_ULKE`). Bir seçim değişince ona bağlı cevaplar silinir (`TEV_BAGLI`).
- Yasak maddesi bulunmayan anlaşmada “YOK” için Bakanlık açıklaması aranır (`teyit`). Morityus, Venezuela ve BAE’de bulunamadı; TPS-OIC belgesi ve STA ülkesine D-8 belgesiyle ihracat da “Doğrulanmadı”dır.
- 1/98 kapsamı bilinmeden AB tarım ürününde kesin sonuç verilmez. Kümülasyonsuz menşe istisnasının dayanağı yönetmeliktir (PEM m.18/5, PEM 2012 m.17/7).
- Yeni matris, TEV yazısı ya da kural değişikliği gelince `TEV_VARIS`, `KONTROL` ve `GECERLI` yenilenir.

## Yolcu, Taşıt, Kargo ve Kıymet

- **Atıf yazımı:** elle düğme yapılmaz; “GK m.235/3”, “GY m.178/2”, “Karar m.62–63”, “Ek-9 (B)” gibi yazılır, `atifParcala` bağlar. Belgesi yazılmayan madde, aynı metinde önce anılan belgeye bağlanır. Kıymet’te “Genelge m.X” yazılmaz, yanlış belgeye bağlanır; “2012/29 sayılı Genelge” yazılır.
- Metni olmayan madde anılırsa `scripts/mevzuat-metin.py` içindeki `EK` ya da `KARGO_EK` listesine eklenir, `--ek` ile çalıştırılır.
- Her yıl değişen lira tutarları metne yazılmaz. HİZMETE ÖZEL belge kullanılmaz.
- **Taşıt:** 2027 süre aşımı tutarları Gümrük İşlemleri Seri 219’dandır. 2026’dan 2027’ye geçişte otomatik tutar önerilmez.
- **Kargo:** kural değişince önce `data/kargo/esya.js` ve `data/kargo/mevzuat.js` düzeltilir. Genelge ekindeki kod listesi, 2012/11 sayılı Tebliğ ve 2024/1 sayılı Nakit Kontrolleri Genelgesi işlenmedi.
- **Kıymet:** zorunlu gider boşsa hesap yapılmaz. %10 navlun ve %3 sigorta, yalnız kullanıcı şartların tamam olduğunu seçerse uygulanır (GY m.51/9).

## Muayene Rehberi

- Dosya düzeni [`muayene-rehber-2.md`](muayene-rehber-2.md). Oran ve hesap motorlarına, kurum içi sistemlere bağlanmaz. TIR, ortak ve ulusal transit birbirinin yerine kullanılmaz.
- **İhracat:** yeni madde eklenince ya da metin yenilenince `node scripts/muayene-rehber-degisiklik.mjs` çalıştırılır. Atıf “DİR Tebliği m.36/4” gibi tam adla yazılır (`modules/muayene-atif.js`); yalın “Tebliğ m.3” bağlanmaz. 2018/1 sayılı Genelge’deki yerinde gümrükleme ayrıntısı HİZMETE ÖZEL olduğu için işlenmedi.
- **Transit:** `transit.js` yalnız birleştirir, içerik `transit-*.js` dosyalarındadır. Araya başka belge girerse atıfta belge adı yinelenir.
- Hukuki Güvence yayındadır; rehberden ona geçiş bağlantısı #315 taslağındadır.

## Hukuki Güvence

- `hukuki-guvence/`, `modules/hukuki-guvence.js`, `data/hukuki-guvence.js`. Ceza ve vergi hesabını değiştirmez.
- Karar kaydı, resmî tam metnin künyesi, değerlendirmesi ve hükmü ayrı ayrı görülünce `tam` olur. Portal açılmazsa `dogrulanmadi` kalır, emsal sayılmaz. Bozmadan sonraki safha, mevzuat değişikliği ve lehe hüküm ayrıca aranır. BİM görüşü bağımsız hüküm gibi kullanılmaz.
- Doğrudan emsali olmayan profil, bütün alanları işaretlense de yeşil görünmez. Belge bölümü yalnız anonim metin alır; PDF, OCR ve yapay zekâ yoktur.

## Mevzuat

- `data/mevzuat/` elle düzenlenmez. Üretim `mevzuat-indir.py`, sonra `mevzuat-kur.py`; kapsam `mevzuat_secim.py` (adı konuyu ele vermeyen kanun `ELLE` listesine), anlaşmalar `mevzuat_sozlesme.py`, bağlar `mevzuat_iliski.py`.
- **Günlük güncelleme** `python3 scripts/mevzuat-guncelle.py`. Çıkış 0: PR açılır, iki test geçince birleştirilir; 3: yeni bir şey yok; 2: kaynağa ulaşılamadı; 4: denetimden geçmedi, veri değişmedi. Tebliğ ve kararların metni yedi günde bir yenilenir.
- **Bakanlık sitesi kapalıyken** belge eklemek: önbelleğe yalnız eklenecek künye ve metinler konur, sonra `python3 scripts/mevzuat-kur.py <önbellek> <gün> --ekle`. Öbür belgeler, bağlar ve tam kontrol günü değişmez.
- **Resmî Gazete'den alınan tebliğ** (`rgt-…` kimliği): liste `scripts/veri/mevzuat/rg-teblig.json`, okuma `scripts/mevzuat_rg.py`. `y` yürürlük maddesinden okunur, sonra yürürlüğe giren hüküm varsa `yk`'ye yazılır; PDF'te görüntü olan tablo `tablo` alanına gözle yazılır. Yalnız kendi yılında “Yürürlükte” sayılır. Aynı seri ve numara mevzuat.gov.tr'de çıkınca belge oradaki kimliği ve metni alır.
- **Bağ türleri:** `d` dayanır, `g` değiştirir, `k` kaldırır, `a` atıf yapar, `o` onaylar ya da uygular. Emin olunmayan atıf bağlanmaz. Madde ya da ibare kaldıran hüküm belgeyi kaldırmaz (`mevzuat_kaldirma.py`).
- Belge sırası sabittir, yeni belge sona eklenir; bozulursa her güncelleme bütün arama dosyalarını değiştirir. Türü değişen belge `turu_degisenler` ile eski sırasında kalır.
- Yürürlük ve rejim: `mevzuat_yururluk.py`, `mevzuat_rejim.py`. Arama sırası `maddeBul`, kısaltmalar `ACILIM` ve `KISA`.
- Ayrı numara dizileri karıştırılmaz: Risk Yönetimi (`gnl-…-r`), Serbest Bölgeler (`sbg-…`), Başbakanlık genelgeleri. 2024/1 sayılı Genelge’nin kaldırdığı 2016/1 ve 2017/1, aynı numaralı başka genelgeler olduğu için bağlanmadı.
- “HİZMETE ÖZEL” ibareli genelge `o: 1` alır; metni ve arama kaydı yazılmaz. İbare yalnız görüntüdeyse belge `HIZMETE_OZEL_TARAMA` listesine elle yazılır.
- `risk.ticaret.gov.tr` sunucudan kapalı; oradaki 17 genelgede yalnız bağlantı var.
- `data/mevzuat.js` ve `data/mevzuat-metin.js` ayrı dosyalardır; hesap sayfaları ve Araştırma bunları kullanır.
- 25.01.2027’de gümrüksüz satış mağazalarında elektronik sevk hükümleri yürürlüğe girer (Resmî Gazete 25.12.2026/33471, m.15 ve 17).

## Akademi

- Sayfa `akademi/`, motor `modules/akademi.js` (DOM kullanmaz), veri `data/akademi/`. Ders ya da soru değişince `node scripts/akademi-dizin.mjs`, ardından `node scripts/akademi-denetle.mjs`. `dizin.json` elle düzenlenmez; yeni alan için `dizinKur` ve `dizinAc` birlikte değişir.
- **Açılış:** yalnız dizin iner. Ders metni ya da soru gösteren yeni ekran önce `hazirla()` çağırır. `sw.js` içindeki `KASA` adı yalnız `ILK` listesi değişince artırılır.
- **Soru:** beş seçenek, `dogru`, `neden`, `yanlis` (doğru olanın yeri boş), `ipucu`, `hafiza`, `dayanak` (maddeden birebir `alinti`). Etiket `ai`, `tarz` ya da `resmi`; `resmi` için `sinav` zorunlu. Aynı bilgi ikinci kez sorulmaz; doğru şık belirgin uzun olmaz, A–E dağılımına bakılır. Her yıl değişen parasal sınırdan soru yazılmaz.
- **Madde değişince** `--askiya` ilgili kaydı yayından çeker. İçerik yeni metne göre okunup düzeltilmeden `--onayla` çalıştırılmaz.
- **Anlatım** (`anlatim`: `b`, `m`, `p`, isteğe bağlı `ornek`, `dikkat`): öğretmen diliyle yazılır, kanundan cümle kopyalanmaz, örnekteki hesap elle doğrulanır.
- **Yeni ders:** `modules/akademi.js` (`DERSLER`, `BELGELER`), `scripts/akademi-kadro.py` (`DERS`), `dersler/` ve `sorular/`. Müşavirlik konusuysa `GUMRUK`, `KACAK` ya da `DISMALI` listesi; yardımcılık yalnız ilk ikisinden sorumludur (GY m.567/2).
- **Metin:** kitaplıkta olmayan belge `scripts/akademi-metin.py` listesine yazılır. `PDF` (yalnız PDF’i olan Cumhurbaşkanı kararı), `KARAR` (dipnotlu destek kararı), `ARALIK` (uzun metnin bir bölümü). Konudaki `belge` alanı dersin belgesinin önüne geçer.
- **Dayanak:** Taşınır Mal ve Ön Ödeme’de yürürlükteki yeni yönetmelikler (21.5.9014, 21.5.9600), destek kararlarında 10962 esastır; ilandaki eski sayılara dönülmez.
- **Sınavlar:** `kadrolar.json` üç sınav taşır: 2025 görevde yükselme, `gmy`, `gm`. Yeni ilan ya da kılavuz `akademi-kadro.py` ile yazılır. `agirlik` resmî değildir, ekranda böyle yazar.
- **Çıkmış soru** (`cikmis.json`): kitapçık metni kopyalanmaz, resmî bağlantı verilir. Bakanlık sitesi olmayan dosyaya da “200” döner; gelenin PDF olduğuna bakılır.
- **Bilgi kontrolü** çizelgesi [`bilgi-kontrolu.md`](bilgi-kontrolu.md); yeni ders oraya da satır olarak eklenir. Vergi hesabında bulunan hata o işte değiştirilmez, kayıt açılıp proje sahibine sorulur.

## İngilizce

- Ünite biçimi, ses üretimi ve yeni seviye ekleme sırası [`ingilizce.md`](ingilizce.md) içindedir. Dersi yazılmayan ünite `HAZIR` listesine girmez; sayfa onu “hazırlanıyor” gösterir.
- Metni değişen ünitenin sesi yeniden üretilir (`scripts/ingilizce-ses.py`); `tests/ingilizce.test.js` eksik ya da eski kaydı bulur.
- Cihazda konuşma tanıma açılışta sorgulanmaz; sorgu bazı Chromium sürümlerinde sayfayı çökertiyor.

## Oyunlar

- **Soru yazımı:** olay günlük dille, tam cümleyle anlatılır ve açık bir soruyla biter. Soruda ve seçenekte madde kısaltması bulunmaz. Sorular karışık geldiği için biri ötekine atıf yapmaz.
- **Alıntı**, resmî metinde birebir geçer; testler değişeni gösterir, atlanmaz. Alıntı tutsa da değişen maddede soru yeniden okunur. Genelge sorusunda genelgenin tamamı okunur; “HİZMETE ÖZEL” genelge kullanılmaz.
- **Ayrım ve yapboz:** `data/oyun-ayrim.js`. Soru, hazır eşya ya da Arena sorusu eklenince `node scripts/oyun-verisi.mjs` çalıştırılır. Adı son haneye inmeye yetmeyen eşya `YAPBOZ_DISI` listesindedir.
- **Mevzuat oyunları:** `data/oyun-mevzuat.js`; “Madde Madde” `data/mevzuat-soru/<belge>.json`, `[madde, soru, doğru, yanlış, alıntı]`; rejim ve genelge `[belge, madde ya da null, olay, doğru, yanlış, bilgi, alıntı]`. Metin yenilenince `node scripts/mevzuat-soru-denetle.mjs --askiya`; `askida` listesindeki soru güncel metinden yeniden yazılır. `sorusuz`, mülga ya da iptal maddelerdir.
- **Arena:** `data/oyun-arena.js`; her satırda tür, zorluk, soru, doğru cevap, üç yanlış, gerekçe, dayanak, alıntı. Unvanlar oyun içidir, KEMT çıktısında ve belgede kullanılmaz.
- `oyunlar/3d/three.js` yerel ve küçültülmüş kopyadır (MIT, `lisans.txt`).
- **Bavul Röntgeni:** yeni eşya `data/xray/modeller.js` ve `esyalar.js`’e aynı kimlikle eklenir; `ozellik` eşyanın adını içermez. Muafiyet kuralı `modules/xray-muafiyet.js`; Ek-9 değişirse `MIKTAR` gözden geçirilir. Türü ya da özel mevzuatı bilinmeden karar verilemeyen eşyada muafiyet sorulmaz.
- Lisansı ve mahremiyeti doğrulanmadan gerçek röntgen görüntüsü eklenmez (SIXray, PIDray ve GDXray uygun bulunmadı). Güvenlik cihazını aşmaya ya da eşya gizlemeye yarayan bilgi yazılmaz.
- Eski röntgen oyunu `muafiyet` adıyla gizli durur; rekor anahtarı `rontgen`, yenisininki `xray`.
