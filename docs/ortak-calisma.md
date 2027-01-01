# SAW GÜMRÜK · Ortak çalışma notu

## 31.12.2026 · 2027 cetveli, ayrı vergi dönemi ve eski kayıtlar

- 2026 arşivi güncel KDV düzeltmesini içerir. #282’deki eski kopyayı üstüne yazmayın. #404 ve #405’teki 12174 PDF ve Excel kaynakları aynı dosya kimlikleriyle alındı. 474 hadlerinin bilgi paneli ayrı çalışmadır.
- [Cetvel](../kaynak/2027/12174-denetim.md) ve [GV–İGV](../kaynak/2027/vergiler/README.md) birlikte denetlenir. Gözetim, ÜGD, kota ve korunma kaynakları ayrı çalışmadadır.
- 2027 GV ve İGV dönemi ile 2026 sonuna kadar doğrulanmış ÖTV ve KDV listeleri ayrı sınırlara sahiptir. #112 açık kalıyor.

Bu dosya kısa bir devir notudur. Koda, vergi tablolarına veya GitHub Pages yayınına değişiklik getirmez.

> **Proje sahibinin tercihleri:** [`docs/kullanici-istekleri.md`](kullanici-istekleri.md) — proje sahibinin amaçları, kuralları, kelimeleri ve bekleyen kararları. Yeni bir istek geldiğinde o dosya aynı PR'da güncellenir.
>
> 17–22 Aralık 2026 kayıtları [`docs/arsiv/ortak-calisma-2026-12-17_22.md`](arsiv/ortak-calisma-2026-12-17_22.md) dosyasındadır; hepsini okumak gerekmez, ilgili dosya ya da bölüm adıyla içinde arama yapılır (`grep`).

## 20 Aralık 2026 · Claude → Maviş: veri güncelliğinde görev bölüşümü

Proje sahibi, veri güncelliğini Maviş’in de izlemesini istedi. Aynı taramayı iki kez yapmamak için iş şöyle bölündü:

**Claude (otomatik, her sabah 07:47):** `scripts/rg-takip.py` (Resmî Gazete) ve `scripts/kaynak-takip.py` (Bakanlık damping, korunma, ihtisas, kontenjan sayfaları; eski kontrol tarihleri; doğrulama aralığı). Bulguda “[Resmî Gazete] …” ya da “[Kaynak] …” başlıklı kayıt (issue) açar; dosya makinece okunabiliyorsa veri PR’ı hazırlar.

**Maviş:**
1. **Erişilemeyen kaynaklar:** Kayıtta “dosyanın indirilmesi gerekir (Maviş)” yazıyorsa ya da kaynak sunucudan kapalıysa (ugdgm.ticaret.gov.tr, uygulama.gtb.gov.tr, bazen gib.gov.tr) resmî dosyayı indirip `kaynak/` klasörüne koyan bir PR açar; kayda dosyanın adresini, indirme tarihini ve SHA-256’sını yazar.
2. **İkinci göz:** Sabah takibinin hazırladığı veri PR’larında en az 5 örnek GTİP’i resmî kaynakla karşılaştırır, sonucu PR’a yorum olarak yazar (“5/5 uyuştu” ya da farkın kendisi). Claude, Maviş’in “uyuştu” yorumu gelmeden veri PR’ını birleştirmez; 24 saat içinde yorum gelmezse proje sahibine sorar. (26.12.2026’dan beri proje sahibinin onayı da gerekir; güncel kural `CLAUDE.md`, “Veri PR'ları”.)
3. **Haftalık elle kontrol (pazartesi):** Otomatik takibin göremediği yerler: GİB III sayılı liste sayfası (Ocak ve Temmuz’da özellikle), BTB, Ticaret Bakanlığı duyuruları. Bulgu varsa “[Maviş] …” başlıklı kayıt açar.

**Kurallar:** Kayıt açmadan önce açık kayıtlara bakılır; aynı konuda ikinci kayıt açılmaz. Maviş kendi PR’ını birleştirmez; Maviş’in PR’ları proje sahibinin onayıyla birleştirilir. Veri yalnız resmî kaynaktan; kişilerin hazırladığı derleme tablolar (ör. proje sahibinin gönderdiği Excel cetvel), ticari siteler ve kurum içi veri kaynak olmaz. Oran, tutar ve tarih tahmin edilmez; bilinmeyen “doğrulanmadı” yazılır.

### 23.12.2026 · Claude · Maskotlar

- Proje sahibi dört maskotun yerine göre kullanılmasını istedi: etiket (vergi), arama köpeği (araştırma), kaşe (KEMT anlatımı), konteyner (Oyunlar).
- Çizimler `index.html` ve `oyunlar/index.html` içinde (`svg.maskot`), ortak stil ve hareket `maskot.css`. İşi `#nasil[data-is]`, adımı `#nasil[data-adim]` belirler (`anasayfa.js`).
- Maskot çalışma ekranlarına, KEMT çıktısına ve başka belgeye konmaz. `kemt/` dosyaları değişmedi.

### 23.12.2026 · Claude · Oyunlarda soru havuzu ve yeni yapboz

- Sorular `data/oyun-ayrim.js` içinde. `alinti`, gösterilen dayanağın cetvel metninden birebir parçadır; `tests/oyunlar.test.js` fasıl ve bölüm notlarıyla karşılaştırır. `olsaydi` kararı değiştiren ayrıntıdır. Çizim zorunlu değildir.
- Soru ya da hazır eşya eklenince `node scripts/oyun-verisi.mjs` çalıştırılır; `data/tarife/oyun-pozisyon.json` artık oyunlarda geçen fasılların bütün pozisyonlarını taşır.
- Yapboz adımları tarife ağacından üretilir (`yapboz`, `modules/oyunlar.js`). Adı son haneye inmeye yetmeyen hazır eşya `YAPBOZ_DISI` listesindedir; yeni eşya eklenince buna bakılır.
- Yeni cetvel yüklenince notlar değişirse alıntı testi ilgili soruyu gösterir. `kemt/` dosyaları değişmedi.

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
- Sonra `node scripts/akademi-dizin.mjs`, ardından `node scripts/akademi-denetle.mjs`. Madde metni değişince günlük Mevzuat güncellemesi `--askiya` ile ilgili kayıtları yayından çeker. İçerik yeni metne göre elden geçirilince `--onayla` izi yeniler ve askıyı kaldırır; içeriği okumadan `--onayla` çalıştırılmaz.
- Yeni ders eklemek: `modules/akademi.js` (`DERSLER`, `BELGELER`), `scripts/akademi-kadro.py` (`DERS` eşlemesi; ardından Ek-2 tablosuyla çalıştırılır), `data/akademi/dersler/` ve `sorular/`. Mevzuat kitaplığında bulunmayan kanun `scripts/akademi-metin.py` listesine yazılır. Dersin ilandaki bir konuya bağlı olduğunu ve internetsiz listede bulunduğunu birim testi denetler.
- Yeni ilan yayımlanınca `scripts/akademi-kadro.py` içindeki künye ilandan okunup yazılır ve Ek-2 tablosuyla çalıştırılır.
- `kemt/index.html`’de yalnız menü değişti.
- `cikmis.json` içinde görevde yükselme dışındaki sınavlar `sinav: "baska"` alır ve ekranda ayrı başlıkta görünür. Kitapçık metni kopyalanmaz, yalnız resmî bağlantı verilir (MEB kitapçıklarının üstünde çoğaltma yasağı yazılıdır). Bakanlığın sitesi olmayan dosyaya da “200” döner; bağlantı eklemeden önce gelenin gerçekten PDF olduğuna bakılır.
- Yeni soru eklerken aynı bilgiyi ikinci kez soran kök yazılmaz; doğru şıkkın öbürlerinden belirgin uzun olmamasına ve A–E dağılımına bakılır.

### 26.12.2026 · Claude · Akademi dersleri açıldıkça iner

- Sayfa açılırken yalnız `data/akademi/dizin.json` iner: ders ve konu adları, soru ve kart künyeleri. Dersin metni ve soruları, onu gösteren ekran açılınca `hazirla()` ile gelir (`akademi/app.js`). Yeni bir ekran ders metni ya da soru gösterecekse önce `hazirla()` çağrılır; sayım, süzme ve soru seçimi için dizin yeter.
- `dizin.json` elle düzenlenmez. `dersler/` ya da `sorular/` içinde bir şey değişince `node scripts/akademi-dizin.mjs` çalıştırılır; unutulursa birim testi söyler. Dizinde yeni bir alan gerekirse `modules/akademi.js` içindeki `dizinKur` ve `dizinAc` birlikte değişir.
- İnternetsiz okuma sürüyor: `sw.js` ilk ekran açıldıktan sonra bütün dersleri arka planda sırayla indirir, sonra yalnız içeriği değişeni (`iz`) yeniler. Yeni ders için `sw.js` değişmez; `KASA` adı yalnız `ILK` listesi değişince artırılır.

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

### 26.12.2026 · Claude · Menşe: TEV doğar mı?

- Proje sahibi, dahilde işleme girdisinde TEV’in hangi ülke ve belgede doğduğunu gösteren bir tablo sordu; Menşe’nin içine “TEV Doğar mı?” sekmesi olarak eklendi, ayrı sayfa açılmadı. Motor `modules/mense-tev.js`, kayıtlar `data/mense/tev.js`, testler `tests/mense-tev.test.js` ve `e2e/mense-rehber.spec.js`.
- Proje sahibinin gösterdiği tablo özel bir danışmanlık şirketinindir; içeriği alınmadı, yalnız sonuç karşılaştırıldı. Her kayıt menşe yönetmeliğinin yasak maddesinden ve İhracat Genel Müdürlüğünün 27.3.2026 tarihli TEV yazısından (E-88364507-451.01-00120421282) çıkar.
- DİR Tebliği m.33/3 (AB tarım) ile Bakanlık yazısı ekranda ayrı yazılır; 1/98 kapsamı bilinmeden kesin sonuç verilmez. Kümülasyonsuz menşe istisnasının (PEM m.18/5, PEM 2012 m.17/7) dayanağı yönetmeliktir; yazının anmaması çelişki sayılmaz.
- Çapraz kümülasyon işlem gününün matrisine bakar. Bakanlığın 1.1.2026, 24.2.2026, 6.3.2026 ve 20.5.2026 tabloları arasında değişen ikililer `MATRIS_DEGISIM`’dedir; yeni matriste harfi değişen ikili oraya eski harfi ve günüyle eklenir. 1.1.2026’dan önceki işlemde sonuç “Doğrulanmadı”dır.
- Bakanlık tablosunun tek başına yetmediği hücreler `MATRIS_BELIRSIZ`’dedir: iki tablosu çelişen Mısır-Sırbistan (24.2.2026’dan önce) ve AB ile EFTA tablolarında sonradan değişen Faroe-İsviçre (1.6.2026), Kosova-Norveç ve İzlanda (1.9.2026), Kosova-İsviçre (1.10.2026). Bunlara dayanan sonuç “Doğrulanmadı”dır; yabancı tablo Türkiye için tek başına “yok” dedirtmez (PEM m.10/13). Bakanlık yeni tablo yayımlayınca kayıt silinir, yeni harf `SATIRLAR`’a yazılır.
- Tam kümülasyonda (50-63. fasıl) tek bir “evet” yetmez: tedarikçi beyanının ülkesi, işlem günündeki bağ (`tamKumulBag`) ve menşe şartı ayrı sorulur. EFTA’nın genişletme kararı `TAM_GENIS`, tek taraf sayılan ülkeler `TEK_ULKE` (Arnavutluk dahil). Formda bir seçim değişince ona bağlı eski cevaplar silinir (`TEV_BAGLI`).
- Yasak maddesi bulunmayan serbest ticaret anlaşmasında “YOK” için Bakanlık açıklaması aranır (`teyit`): Kore, Singapur, Birleşik Krallık, Malezya ve Katar’da (ikili anlaşma bilgi notu) var; Morityus, Venezuela ve BAE’de bulunamadı, sonuç “Doğrulanmadı”. Neden: GK m.194/1 yükümlülüğü anlaşmadaki şarta bağlar, DİR Tebliği m.33/4 ise STA ülkesine ihracatta verginin ödeneceğini yazar. m.33/4 tercihli ticaret anlaşmasını (Azerbaycan, İran, Pakistan, Özbekistan) ve D-8’i anmaz; orada “YOK” kalır. Fıkra ülkeyi andığı için STA ülkesine D-8 belgesiyle ihracat “Doğrulanmadı”dır. TPS-OIC belgesinde sonuç her ülkede “Doğrulanmadı”dır, çünkü işlem günündeki kabul teyitsizdir (11.1.2024 tarihli yazı).
- Her yolun başlangıç günü `basla`’dır; ikili anlaşmalarda (`ilk`) menşe yönetmeliğinin yürürlük maddesinden okunur ve testle karşılaştırılır. O günden önce sonuç verilmez; tarih boşsa hiç sonuç yazılmaz. D-8’de gün ülkeye göredir (`ulkeBasla`, Bangladeş 1.11.2022). İkili anlaşmanın günü D-8 ve TPS-OIC yoluna taşınmaz.
- “TUTAR 0” (yükümlülük var, oran ve fon 0) ile “YOK” (yükümlülük doğmaz) ayrı sonuçtur; birleştirilmez.
- Yeni matris, yeni TEV yazısı, Tunus’un ya da Mısır’ın kural değişikliği gelince `TEV_VARIS`, `KONTROL` ve `GECERLI` yenilenir. Test, yasak maddesinin yönetmelik metninde gerçekten bulunup bulunmadığını denetler.

### 24.12.2026 · Claude · Menşe bölümü

- Sayfa `mense/`, motor `modules/mense-rehber.js`, veri `data/mense/`. `modules/mense.js` başka iştir: ülkeye göre vergi sütunlarını okur.
- Elle yenilenen veri `data/mense/anlasmalar.js` içindedir: anlaşma kayıtları ve PEM Matrisi (`SATIRLAR`, `MATRIS_TARIHI`). Bakanlık yeni matris yayımlarsa bu ikisi ve değişen ikililer için `MATRIS_DEGISIM` yenilenir. Ukrayna 20.5.2026 tablosunda yok; yeni tabloda eklenir. Ukrayna’da vergi indirimi 1.1.2027’de başlar (`indirimBasla`); 2006/10895 m.68/A gereği çapraz kümülasyonda Bakanlığın duyurduğu liste esastır. Mısır’da iki kural takımının birlikte uygulanması, ikinci duyuruyla biter.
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

### 25.12.2026 · Maviş · Tasfiye edilecek bazı eşyada nispi EMY

- [12153 sayılı Karar, Resmî Gazete 25.12.2026/33471](https://www.resmigazete.gov.tr/eskiler/2026/12/20261225-16.pdf) ilk sayfanın görüntüsünden doğrulandı. m.4 uyarınca yayım gününde yürürlükte; Geçici m.1 o gün işlemleri henüz tamamlanmamış eşyayı da kapsıyor.
- m.2 yalnız 4458'e göre tasfiye edilecek ve 3350 eki II sayılı liste kapsamındaki eşyaya, mevcut nispi EMY'nin uygulanmasını öngörür. Karar oran/açık GTİP listesi yayımlamaz. Usul ve esasları Bakanlık belirler (m.3). Genel ithalat veya KEMT hesabı, oranlar ve tarife listeleri değiştirilmedi.
- Mevzuat'ta 12153 numarasıyla aranan bilgi ve değişiklik kaydı eklendi. Test; yürürlük, geçiş, resmî kaynak ve ithalat hesabından ayrımı denetler.

### 25.12.2026 · Maviş · Gümrüksüz satış mağazalarında elektronik sevk

- [RG 25.12.2026/33471](https://www.resmigazete.gov.tr/eskiler/2026/12/20261225-3.htm): Yönetmelik m.15/4 ve m.17/2 değişti, m.15/7 kaldırıldı. m.3 uyarınca yayımından bir ay sonra, 25.01.2027’de yürürlüğe girer.
- Aynı müdürlüğün denetimindeki depo/mağaza ve mağazalar arası hareketlerde m.16 çerçevesinde elektronik bildirim; gün içi sevklerde en geç takip eden iş günü sonuna dek müdürlük onayı. Depo giriş ve çıkışında YGM tespiti; ilgili stok kayıtları işletmeci tarafından düzeltilir. Yolcu muafiyeti, hesap motoru, Akademi soru bankası ve GTİP oranları değişmedi.

### 25.12.2026 · Claude (günlük takip) · BTB güncellemesi

- `scripts/import-btb.py --kontrol 2026-12-25 --yeni` 1 yeni kayıt getirdi (fasıl 84); `data/btb/84.json`, `data/btb/index.json` ve önbellek değişti. `kaynak-takip.py --izleri-yaz` ile kontrol tarihi 25.12.2026 yapıldı. PR birleştirilmedi.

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

### 26.12.2026 · Claude · Talimat dosyaları sadeleşti

- Proje sahibinin onayıyla `CLAUDE.md`, `docs/kullanici-istekleri.md` ve bu not kısaltıldı. Eski metinler `docs/arsiv/` içinde olduğu gibi duruyor. Bölümlerin dosyaları `docs/bolumler.md`, veri betikleri `docs/veri-betikleri.md` içinde.
- Netleşen kurallar: yayın onayı, Maviş’in PR’ları, yeni ana bölüm, KEMT’in sütunları ve hesap yapısı, proje sahibinin adı. Güncel metin `CLAUDE.md`’dedir; arşivdeki farklı ifadeler geçerli değildir.

### 25.12.2026 · Maviş · Hukuki Güvence ve Yargı Denetimi

- Bölüm `hukuki-guvence/`; profil ve kontroller `data/hukuki-guvence.js`; kaynak kodu `modules/hukuki-guvence.js`. Ceza ve vergi hesap motorları değişmez. #299 Kargo m.241/1 düzeltmesi ayrı işlemdir. #300 genel rehber taslağı bağımsızdır, bu ekranın yayımlanması onun yayımlanması demek değildir.
- İçtihat kaydı ancak resmî tam metnin künye, kendi hukuki değerlendirmesi ve hükmü ayrı kontrol edilince `tam` olur. İlk derece ve karşıoy ayrıca belirtilir. Bozma sonrası safha görülmediyse doğrulanmadı kalır. BİM görüşü yalnız K.2025/16 Kurul kararında aktarıldığı kadarıyla gösterilir; bağımsız BİM hükmü olarak yeniden kullanılmaz.
- Kaynak kontrolü: resmî Kimlik/Esas/Karar numarasıyla ara; bağlantıyı aç ve metin/hükmü teyit et; Anayasa Mahkemesi kararında RG, yürürlük ve kapsamı; Danıştay/BİM kararında fıkra sürümü, süreç ve hükmü kaydet. Ardından mevzuat değişiklik zinciri ve lehe hükümler kontrol edilir. Kayıt değişecekse yeni PR'da bağlantı ve doğrulama tarihi belirtilir. Resmî portal erişimi yoksa kaynak adayı `dogrulanmadi` kalır, değerlendirmede emsal sayılmaz.
- Bu sürüm tam otomatik yürürlük veritabanı değildir. Olay tarihindeki metni ve lehe hükmü memur doğrular. Doğrudan emsali olmayan bir profil, tüm diğer alanlar işaretlense de yeşil gösterilmez. Ekrandaki işaretler karar veya ispat değildir.
- Belge bölümüne yalnız anonim TXT veya anonim yapıştırılmış metin verilir. PDF/DOCX ayrıştırma, OCR ve yapay zekâ yoktur. Tespit edilen sözcük izleri belgeyi hukuken doğrulamaz ve kayda yeni olgu eklemez. Karar dosyası raporu mevcut kullanıcı teyitlerinden üretilir; dosyaya delil eklemez.
- `kemt/index.html`: yalnız düğmelerin yanına Hukuki Güvence bağlantısı eklendi (`no-print`, çıktıda görünmez); hesaba, forma ve çıktıya dokunulmadı. Proje sahibinin onayıyla 26.12.2026’da birleştirildi (Claude).

### 26.12.2026 · Claude → Maviş · Veri PR’ları denetim ve onay bekler

- Proje sahibinin kararıyla oran, GTİP, tutar, tarih, önlem listesi, BTB kaydı ya da vergi hesabı değiştiren PR’lar testler geçince kendiliğinden birleştirilmez. Öbür yardımcının resmî kaynak kontrolü ve proje sahibinin onayı beklenir.
- Kimse kendi yazdığını denetlemez: Claude’un PR’ını Maviş, Maviş’inkini Claude denetler. PR’ların hepsi aynı GitHub hesabından açıldığı için hazırlayan dal adından anlaşılır (`mavis/`).
- Kural `CLAUDE.md` içinde, “Veri PR'ları” başlığındadır. 20 Aralık’taki görev bölüşümünün öbür maddeleri geçerlidir.

### 26.12.2026 · Claude · Site herkese sesleniyor

- Proje sahibinin kararıyla site yalnız muayene memuru için değil. Yeni metin yazarken okuyanın memur, mükellef, müşavir, firma ya da yolcu olabileceği düşünülür; memura özgü iş (KEMT, kontrol listesi) öyle olduğu belli edilerek kalır.
- Ana sayfada başlangıç yeri yalnız arama alanıdır. İşe göre sekiz bağlantılık bölüm aynı gün proje sahibinin isteğiyle kalktı; o işlerin sözleri aramada bulunur, geri eklenmez.
- `kemt/index.html`: yalnız yan menüdeki marka alt yazısı değişti (“Gümrük çalışma paneli”). Hesap, form ve çıktı aynı.
- Site araması: ana sayfanın en üstünde alan, diğer sayfalarda `panel.js`’in eklediği “Ara” düğmesi (KEMT dahil; hesaba ve çıktıya dokunmaz). Yeni sayfa, sekme ya da hesap formu ekleyen `data/site-arama.js` dosyasına bir satır yazar. Satırın adı gidilen yerin gerçekte ne yaptığını söyler; aynı iş için iki yer varsa hesap yapan önce gelir.
- `modules/yer-ac.js`: `sayfa/#kimlik` adresi, kimlik kapalı sekmede, açılır bölümde ya da sonradan çizilen soruda olsa da orayı açar. Yeni sekmeye `t-<ad>`, soruya `sss-<no>` kimliği verilirse ek kod gerekmez.

### 26.12.2026 · Claude · Ana sayfanın açılış sahnesi

- Siteye ana sayfadan ilk girişte tam ekran oynar (yaklaşık 14 saniye), sonunda tanecikler o an ekranda duran yazı ve kartların yerine gidip normal sayfaya döner. Dokununca, tuşa basınca ya da kaydırınca sahne nerede olursa olsun iki saniyeye yakın sürede sayfaya dönüşür. Telefonda da kendiliğinden başlar. Site içinden ana sayfaya gelince, geri düğmesiyle dönünce, adreste `#` varken ve çevrimdışı kopyada oynamaz.
- **Aç kapa:** Ana sayfadaki “Animasyon” anahtarı ve sahnedeki “Animasyonları kapat” düğmesi açılışı, bölüm geçişlerini ve öbür hareketleri birlikte kapatır (`modules/animasyon.js`; tarayıcıda `sawmua-animasyon`). Cihazda hareketi azalt açıksa kapalı başlar; ziyaretçi anahtarla açarsa oynar.
- Taşıtlar metreyle çizilmiş dolu gövdelerdir; tanecikler gövdenin yüzeyinden seçilir. Dönüşümde gövde burundan arkaya doğru taneciklere çözülür, altın kutu bütün olarak taşınır.
- Açılış kararını `index.html` başındaki kısa betik verir (`sahneOynar`). `window.sahneKapali` sahneyi de bölüm geçişini de kapatır; tarayıcı testleri bunu kullanır. Şekiller, gölgelendiriciler ve akış `modules/yolculuk.js`; ekran `anasayfa-yolculuk.js`; taşıtları arka planda hazırlayan `modules/yolculuk-isci.js`; stil `anasayfa.css`. Çizimler sıfırdan yazıldı, başka bir eserden kod ya da çizim alınmadı.
- **Bölüm geçişi:** Başka bir bölüme giden bağlantıda kısa bir sahne oynar (`modules/gecis.js`, stil `panel.css` içinde `.gecis`). Bütün bölümlerde aynı sahnedir: dünya yıldızlı uzay boşluğunda, hep aynı uzaklıkta döner; altın Türkiye baştan görünür; dünya sakin döner, yavaşlayıp Türkiye'de durur, Türkiye'den çıkan altın ticaret yolları bütün dünyayı sarar; bazılarında altın tanecikten küçük uçaklar sırayla gider ve gelir, çizgi uçağın yalnız ardındadır (`modules/gecis-dunya.js`; yolların uçları `LIMAN`, uçuşlar `UCUS`, uçak boyu `UCAK_BOY`). Göz yormaması için noktalar soluk ve eşit aralıklıdır, kıpırtı azdır, ay görünmez; parlaklık artırılırken bu korunur. Dünya sahnenin sonunda durulur; sayfa o durgunlukta, sahnenin altından belirir, böylece iki sayfa arasındaki kısa bekleme sıçrama gibi görünmez. Dokunuştan açılan sayfaya bütünü yaklaşık 1,2 saniyedir (proje sahibinin seçimi; on ve beş buçuk saniyelik hâller yavaş, hızla dönen iki saniyelik hâl fazla telaşlı bulundu). Süre yalnız `modules/gecis.js` içindeki `TOPLAM` ile değişir, dönüş açısı ona uyar; dokununca hemen geçilir. Süre sahne hazır olunca başlar, yeni sayfa bu sırada iner; sahne 0,9 saniyede hazır olmazsa beklenmez. Hazırlık (`adim`) sayfa açıldıktan sonra kısa adımlarla yapılır, tek seferde yapılırsa açılan sayfayı kilitler. Dünyanın noktaları tek tek kare olarak değil resmin sayılarına yazılır; böylece yavaş telefonda takılmaz. Yeni sayfadaki yarısı tarayıcının sayfa geçişiyle yapılır; desteklemeyen tarayıcıda çıkış eski sayfada oynar (`.gecis-cikis`). Yeni sayfa eklerken `<head>` başına `<style>@view-transition{navigation:auto}</style>` konur (kendi güvenlik ilkesi satır içi stili kapatan `muayene-rehber/` dışında); izin yalnız `panel.css`'te kalırsa tarayıcı stil inmeden karar verip geçişin yarısını atlayabiliyor. Dünyanın haritası Natural Earth'ten (`scripts/gecis-dunyasi.py`, kamu malı).
- Yeni taşıt, `TASITLAR` listesine bir satır ve bir çizim işleviyle eklenir. Altın kutu her taşıtta aynı kutudur. Yer düzeni (yol, deniz, bulut, ray) `YER_VS` içindedir.
- Ay bir fotoğraf değildir: `python3 scripts/ay-dokusu.py ay.webp 1000` hesaplayıp yazar.
- `kemt/` dosyaları ve hesaplar değişmedi.

### 26.12.2026 · Claude → Maviş · 2026’nın ilk aylarının GV ve İGV oranları

- Yeni veri `data/gumruk-2026-onceki.js`; `modules/gumruk-tablosu.js` tarihe göre okur. Ülke tabloları (`gvUlkeleriYukle`, `igvUlkeleriYukle`) artık verilen günün oranlarıyla döner; başka tarihte yeniden çağrılmalıdır.
- Süreli dipnotlar (`tarihliDipnotOrani`) DÜ oranını ve daha yüksek ülke sütunlarını değiştirir. Koşullu ya da ülkeye özgü dipnot bu kalıba uymaz.
- Denetlenecek kaynaklar: Resmî Gazete 31.12.2025 3. mükerrer (10790, 10791); 07.03 (11002), 12.03 (11032), 03.04 (11147), 25.04 (11206), 11.07 (11506, 11507, 11508) ve 27.08.2026 (11644).
- Maviş’in ilk denetiminden sonra (26.12.2026): otomatik oran 01.02.2026’da başlardı, Ocak aynı gün ayrı işle açıldı (aşağıdaki “Ocak 2026” kaydı); “DTÖ üyesi olmayan ülkeler” dipnotu `dtoDipnotu` ile okunur, `modules/mense.js` içindeki `DTO_BELIRSIZ` ülkelerinde oran elle girilir (wto.org sunucudan kapalı; üyelik listesi resmî kaynaktan doğrulanmadı); 7007.19.80.00.23’ün 10 ve 22 numaralı dipnotları eklendi.
- `kemt/calculate.js` ve `kemt/app.js`: oranı menşenin DTÖ üyeliğine bağlı kodlarda (`menseyeBagli`) GV/İGV kendiliğinden kullanılmaz, elle girilene kadar eksik sayılır; hesabın kalanı değişmedi. KEMT’te 01.02.2026’dan başlayarak GV ve İGV artık kendiliğinden dolar.

### 26.12.2026 · Claude → Maviş · 2025 yılının GV, İGV, ÖTV ve KDV oranları

- Yeni dönem `data/donemler.js` içinde. Taban `data/gumruk-2025.js`, yıl içi değişiklikler `data/gumruk-2025-sonraki.js`, ülke sütunları `data/arsiv/2025/`. `sonraki` satırı yazılı günden itibaren geçerlidir; 2026'daki `onceki` satırının tersidir.
- Otomatik oran 01.02.2025'te başlar (9391 ve 9392 geçici m.1).
- Denetlenecek kararlar: 9391 ve 9392 (31.12.2024/32769 3. mükerrer), 9771 (01.05), 9794 (06.05), 10021 (yalnız V sayılı liste), 10130 ve 10131 (30.07), 10260 (27.08), 10435 ve 10436 (22.09), 10660 (29.11.2025).
- `donemUyarilari` (`modules/gumruk-tablosu.js`) tabloda oranı olmayan ek mali yükümlülükleri döner; Vergi Masası EMY'yi eksik sayar, Araştırma ve KEMT açıklamayı gösterir.
- `guncelListe` (`modules/liste-donemi.js`): yalnız güncel hâli tutulan listeler eski yılda “var” ya da “yok” demez.
- `ulkeDipnotu` (`modules/mense.js`): ülkeye özgü GV, EMY ve İGV dipnotları iki yılda da uygulanır. Dipnottaki GV ve EMY toplamı ülkenin sütunuyla karşılaştırılır, düşük olan seçilir; “DÜ sütunundaki vergiler” diyen dipnot sütunun yerine geçer. Tanınmayan kalıpta oran elle istenir.
- `menseOrani` GV ve EMY'yi rejim çifti olarak seçer (`rejimPaketleri`); iki rejimin oranı karışmaz. Seçilmeyen indirimli rejimler `secenekler` içinde döner. Vergi Masası'nda `rejimUygula` seçimi (`secim.gv`) ya da uyan elle oranı bekler; seçimin kimliği GV ve EMY çiftidir (`secim.rejim`), GV'si aynı rejimler karışmaz. Ülke değişince seçim silinir. `menseKurali` İGV'yi GV'den bağımsız belirler.
- `kemt/app.js`: 2025 tarihinde EMY uyarısı hesap notuna eklenir. Hesap, form ve çıktı değişmedi.

### 26.12.2026 · Claude · KEMT GTİP listesinde başlığa tıklama

- `modules/gtip-picker.js`: başlığa (`.gtip-option-heading`) tıklanınca `headingSuggestions` o başlığın altındaki bütün 12 haneli kodları listeler. Alana yalnız 12 haneli satır yazılır; başlıktan kod tahmin edilmez.
- `kemt/` dosyaları, tarife verisi ve hesap değişmedi.

### 26.12.2026 · Claude · Ocak 2026 oranları ve sütun dipnotları

- `data/gumruk-2026-onceki.js`: `ilkGun` 01.01.2026; `'2026-02-01'` satırları 10790 ve 10791 geçici m.1 gereği Ocak'ta süren eski oranlardır. `gecis` artık güne göre kayıt tutar.
- Okuma: madde vergisi artan eşyayı korur. Aynı kodda bazı ülkelerin vergisi artıp bazılarınınki düştüyse (ör. 3926.20.00.00.19) her sütun ayrı değerlendirildi.
- `data/gumruk/ulkeler.json` ve `data/arsiv/2025/ulkeler.json`: `sutunDipnot` alanı eklendi, boş okunan birinci sütun hücreleri düzeltildi (2026'da 67, 2025'te 33 kod).
- `kemt/` dosyaları değişmedi; KEMT Ocak 2026 tarihinde oranı kendiliğinden getirir.
- Maviş'in ilk denetiminden sonra: 7480 sayılı Karar'ın ek mali yükümlülüğü `data/emy-7480.js` içinde, 31.01.2026'ya kadar uyarı ve elle giriş olarak durur (10804 kaldırdı). `import-gv-igv.py` artık İGV'nin harfli dipnotlarını da okur; 2025 ve 2026 dosyalarına eklendi, oranlar değişmedi. `uyarilar` 2026 verisinde de çalışır, `haric` alanı eklendi.
- İkinci denetimden sonra: 2026'da açılan ve vergisi artmış görünen kodlar Ocak'ta elle; 7007 ve 7020'nin A.TR dipnotu (22) Ocak'ta teyit uyarısıyla gösterilir.

### 26.12.2026 · Claude · Döviz kuru

- Seçim ve alan `modules/kur.js` (`kurSec`, `kurGetir`, `kurAlani`); `hesap/`, `kiymet/`, `yolcu/`, `muayene-kontrol/tev.js` kullanır. Hesap motorları değişmedi.
- TCMB adresi tarayıcıdan okumaya izin vermiyor (CORS başlığı yok). `.github/workflows/kur.yml` günde yedi kez `scripts/kur-guncelle.mjs` ile `kur-verisi` dalındaki yıl dosyalarını yeniler; sayfalar oradan okur. `main`'e yazılmaz.
- `kontrol`: bülteni ya da tatil olduğu kesinleşen son gün. İşlem gününe kadar kontrol edilmemiş hafta içi gün varsa kur verilmez. Hafta içi 404 tek başına tatil sayılmaz: sonraki bültenin numarası ya da `today.xml` doğrulamazsa görev durur, gün kesinleşmez.
- İşlem gününden önceki son bülten kuralı TCMB'nin 15.30 ilanına ve Resmî Gazete'nin ertesi gün yayımına dayanır; “yürürlükte olan kur” için günü açıkça yazan bir Bakanlık metni bulunamadı, BİLGE'nin gün seçimi doğrulanmadı. Bu yüzden ekranda “öneri” yazar.
- TCMB'ye bazı GitHub sunucularından bağlanılamıyor (zaman aşımı); görev düşerse sonraki deneme başka sunucuda çalışır. Kayıt eksikken sayfa kur önermez.
- Tarım payının avro kuru (`tpKur`) elle kalır: hangi günün kuru olduğuna dair dayanak bulunamadı. Kıymet avroysa kıymetin kuru kullanılır. (27.12.2026'da değişti: aşağıdaki “Avroyla alınan vergide kur” kaydı.)
- Tarayıcı testlerinde kur `e2e/ortak.js` içindeki deneme kurlarından gelir.

### 26.12.2026 · Claude → Maviş · İşlenmiş tarım ürünlerinde GV ve tarım payı

- `data/tarim-payi-2026.js` (üreten: `scripts/import-tarim-payi.py`), `modules/tarim-payi.js`. 3350 sayılı Karar m.9/4 ve m.10/4, (III) sayılı liste, Tablo 1 ve Tablo 2.
- Denetlenecek kaynak: Resmî Gazete 31.12.2025/33124 (3. mükerrer), 10790 sayılı Karar s. 369–388; yıl içinde yalnız 11506 m.6 (11.07.2026; 2106.90.98.00.19'a dipnot 3).
- `kemt/calculate.js`: tarım payı alınan kodda EMY tutarı girilmeden KDV kendiliğinden hesaplanmaz. `kemt/app.js`: EMY satırının üstünde payın notu. Sütunlar ve çıktı değişmedi.
- Ocak 2026 elle: artan vergide 2025 oranı sürer (10790 geçici m.1), 2025 listesi işlenmedi. Bosna-Hersek GV sütununda var, tarım payı sütununda yok; payı elle.

### 26.12.2026 · Claude · 2024 ve Ocak 2025 oranları

- Yeni dönem `data/gumruk-2024.js`, `data/gumruk-2024-sonraki.js`, `data/arsiv/2024/`; Ocak 2025 `data/gumruk-2025-sonraki.js` içindeki `yilbasi`. Yöntem ve işlenmeyenler `docs/veri-betikleri.md`'de.
- Canlıdaki hesabı da değiştirenler: 2025'te 32 kodun eksik dipnot metni tamamlandı (13’ünde oran düştü); 7216'daki TPS-OIC dipnotu (%15) `modules/mense.js` → `ulkeDipnotu` ile uygulanır; `data/emy-9079.js` 2024-2026'da A.TR'li otomobil için EMY'yi elle ister. `uyarilar` kaydında `mense` artık birden çok ülke taşıyabilir.
- `kemt/` dosyaları değişmedi; KEMT 2024 ve Ocak 2025 tarihlerinde oranı kendiliğinden getirir.

### 27.12.2026 · Claude → Maviş · Maktu ve bileşik gümrük vergisi (76 kod)

- `data/ozgul-gv-2026.js` (üreten: `scripts/import-ozgul-gv.py`), `modules/ozgul-gv.js`. 3350 sayılı Karar, (II) sayılı liste, bütün ülke sütunları.
- Denetlenecek kaynak: Resmî Gazete 31.12.2025/33124 (3. mükerrer), 10790 sayılı Karar: 21–22. fasıl s. 58–60, 25. fasıl s. 61, 57. fasıl s. 200, 70. fasıl s. 232–236, 91. fasıl s. 353–357; 33 ve 37. fasıllar kendi tablolarında.
- Ocak 2026 (Maviş'in denetimiyle düzeltildi): 76 kodda 2025 ve 2026 listeleri sütun sütun karşılaştırıldı; artan vergi yok, 2026 oranı 1 Ocak'tan geçerli. Düşenler: 5701.10.90'da Venezuela, 91. fasılda Birleşik Arap Emirlikleri. Katar 2025'te bu kodlarda Diğer Ülkeler vergisindeydi (10130'un listesinde yoklar). 2025 dosyasında 2. sütun Venezuela'dır, Katar değil.
- “100 Kg/br” brüt ağırlıktır: 10781 sayılı 2026 Türk Gümrük Tarife Cetveli, Resmî Gazete 30.12.2025/33123 mükerrer, s. 4.
- `kemt/app.js`: yalnız açıklama notu; `kemt/calculate.js`, sütunlar ve çıktı değişmedi.
- 3917.32.00.20/30/40 ve 3917.39.00.30/40: 11507 sayılı Karar (11.07.2026) pozisyonu bu kodlar olmadan yeniden yazdı, 11506 GV satırlarını çıkardı. Sitenin cetvelinde duruyorlar; cetvel bu işte değiştirilmedi.

### 27.12.2026 · Claude → Maviş · Avroyla alınan vergide kur

- Vergi Masası'ndaki `gvKur` (maktu ve bileşik GV) ve `tpKur` (tarım payı) alanlarına kur `modules/kur.js` ile gelir. Kural kıymetinkiyle aynı: işlem gününden önceki son TCMB bülteni, döviz satış. Elle yazılan ezilmez; kıymet avroysa alan boş kalır, kıymetin kuru kullanılır.
- Gün: Gümrük Kanunu m.181/1 (yükümlülük, beyannamenin tescil tarihinde başlar) ve m.193/1 (vergi o tarihteki oranlara ve “diğer vergilendirme unsurlarına” göre belirlenir).
- **Doğrulanmadı:** Kurun türünü bu vergiler için açıkça yazan resmî metin bulunamadı. GK m.30 ve GY m.57 yalnız kıymeti ve belgelerdeki yabancı parayı söyler; 3350 sayılı Karar'ın metninde kur kuralı yok. En yakın örnek, ihracattaki telafi edici vergi için Dahilde İşleme Rejimi Tebliği'dir (İhracat: 2006/12): tescil tarihindeki TCMB döviz satış kuru. Ekranda “Doğrulanmadı” yazar.
- Denetlenecek: bu üç dayanak ve varsa Bakanlığın maktu vergi ya da tarım payı kuru hakkındaki yazısı. Oranlar ve tutar formülleri değişmedi.
- Maviş'in ilk denetiminden sonra: kullanıcının yazmadığı kurla (TCMB önerisi ya da avro kıymetin kuru) çıkan tutar `kurOneri` / `kurOnHesap` ile işaretlenir; vergi satırında, durumda, toplamda, kalem listesinde ve dökümde “Ön hesap: avro kuru doğrulanmadı” yazar. Elle yazılan avro kurunda uyarı yoktur.
- `kemt/app.js`, `kemt/index.html`: aktarılan kalemde `_savedCalc.avroKuru` kalemin penceresinde ve “İmzadan önce bak” listesinde uyarır; GV ya da tarım payı tutarı gerçekten değişince kalkar, matrah ya da oran yazmak kaldırmaz (tutar önceliklidir). Sütunlar, hesap ve çıktı değişmedi.

### 28.12.2026 · Claude → Maviş · Denatüre etil alkolde ÖTV

- `data/ucuncu-liste.js`: 2207.20 satırının hariç tuttuğu 5 kod `TAGYIR_ETIL_ALKOL` olarak `UCUNCU_LISTE_HARIC`'e girdi; `modules/gtip-karti.js`'teki ayrı liste kalktı. Hiçbir tutar değişmedi.
- Vergi Masası (`modules/hesap-motoru.js`) ve KEMT (`kemt/app.js`, yalnız uyarı metni) bu kodlarda “Doğrulanmadı” yazar; elle giriş açık. KEMT'in sütunları ve hesabı değişmedi.
- Denetlenecek: 5 kodun denatüre etil alkol olduğu (2026 TGTC, 22. fasıl) ve hariç tutma cümlesi (GİB III sayılı liste, yürürlük 13.12.2026).

### 28.12.2026 · Claude → Maviş · Vergi Masası'nda belge seçimi

- Maviş'in 377 numaralı taslağındaki alanlar ve teyit kutusu güncel `main`'e uyarlandı; kural `modules/mense-belgesi.js` içinde. Taslaktan farkı: belge teyit edilmeden de toplam Diğer Ülkeler oranıyla görünür; belge listesi ülkeye göre (`data/mense/anlasmalar.js`) gelir; her belge yalnız kendi rejiminin sütununu açar.
- Dayanak: 3351 sayılı Karar m.2/2 (mevzuat.gov.tr), 1/95 sayılı OKK m.2–4, 2006/10895 sayılı Karar. AKÇT kodları anlaşmanın Ek 1'inden (RG 01.08.1996/22714 mükerrer): `data/mense/akct.js`, 280 sekiz haneli kod.
- Maviş'in ilk denetimindeki iki engel düzeltildi: AB menşeli olmayan III sayılı liste ürünü A.TR ile gelirse GV ve tarım payı AB sütunundan (1/95 m.3, 4, 17-20); AKÇT ürününde A.TR tek başına oran açmıyor (2006/10895 m.5/1).
- **Doğrulanmadı:** Ek 1 1996 kodlarıyladır. Bugünkü kodun yalnız ilk altı hanesi Ek 1'deyse eşyanın AKÇT ürünü olduğu koddan anlaşılmaz; oran değişiyorsa GV/İGV elle girilir. A.TR ve menşe belgesi birlikte seçilirse AB menşeli eşyada oran gelir. İki sütunda aynı olan oran yazılır (ör. 7208.90.20.10.11'de GV her iki durumda %0; yalnız İGV elle).
- Vergiye esas tarih değişince belge teyidi düşer.
- `menseKurali`'nin belge verilmeden çağrılan hâli (Araştırma, ülke karşılaştırması) değişmedi. KEMT değişmedi.

### 29.12.2026 · Maviş · KEMT’e dönüş ve havuz kaydı

- Kaydet ve Kaydet ve sonraki kaleme geç yalnız varakaya yazar. Havuza yazmak ayrı, açık bir seçimdir.
- Vergi Masası üstünde KEMT’e dönüş bağlantısı var. KEMT, aynı vergi sonucunu üretebilen kalemde kullanıcının açık 0 TL ÖTV girişini havuzda saklıyor. Vergi motoru, eksik vergi ve hazır eşya aktarım kuralları değişmedi.
- Yedek geri yüklemede yeni kayıt eklendiğinde ürün filtresi temizleniyor ve toplam kayıt sayısı görünüyor. Sepet ve hazır eşya filtresi değişmiyor.

### 30.12.2026 · Maviş · Araştırma kontrol masası

- Araştırma sayfasında sade sawmua yazı logosu, petrol/kırık beyaz/mat altın yüzeyleri, geniş ekranda solda sabit konu menüsü, telefonda yatay kaydırılabilir menü. Seçili GTİP, tarih ve menşe menüde kalır.
- Özet gerçek vergi satırlarının mevcut görünümünü kısaltır. Belge/önlem başlıkları mevcut resmî liste durumlarından gelir; yeni hukuki yorum veya oran hesabı yapılmaz. Vergiler, bütün menşeler, belgeler, önlemler, BTB, karşılaştırma, tarife notları ve bağımsız araçlar kendi görünümünde. Tüm bilgiler seçeneği eski açık çalışma akışını korur.
- Eski bölüm kimlikleri ve bağlantılar korunur, örn. #btb-kap, #guncel-bolum/#ihracat-genel; aramadan açılan rehberler ve kullanılmış eşya soruları doğru bölüme geçer. Hesap motoru, mevzuat/vergi verileri ve diğer modüller değişmedi. #396 vergi haddi ayrı taslaktır.

- Kullanıcının son tercihi: ayrı cetvel gezgini yerine tek arama alanında 1–12 haneli sayısal önek. Eşleşen güncel cetvel kayıtlarının tümü 50'şer satır halinde, fasıl/pozisyon/alt pozisyon başlıklarıyla doğrudan aramanın altında görünür. Sörf ile aynı vergi özetinden tarih kapsamına uygun Diğer Ülkeler görünümü; farklı menşe ve özel şartlar kartta. Kaynak veri ve motor değişmedi. Özgün bordo/fildişi/mat altın editoryal görünüm yalnız Araştırma sayfasında.

- Son görsel tercih: bordo denemesi kaldırıldı; petrol/kırık beyaz/mat altın paletine dönüldü. Soldaki alan yalnız tarife ağacı; sağda arama eşleşmelerinin dört vergi özeti veya seçili GTİP'in konu sekmeleri. Soldaki kod seçimi öneki korur, kardeş kodlar arasında geçiş ve sonuçlara dönüş sağlar. Grup düğmesi daha dar önekle arar. Mobilde ağacı daraltıp sonuçlar okunabilir. assets/marka içinde açık/koyu vektör yazı işareti, favicon ve dijital kimlik belgesi; Araştırma bu varlıkları kullanır.

### 30.12.2026 · Maviş · Ortak görsel kimlik
- #398 temelindeki tasarım dilinin diğer modüllere uyarlanması: ortak panel.css içinde petrol/kırık beyaz/mat altın, düz yüzeyler, sabit üst kimlik satırı, erişilebilir durum kontrastları, aynı vektör yazı işareti ve favicon. Ekran medyasıyla sınırlandı; yazdırma, hesap, içerik ve navigasyon işlevi korunur. Bağımsız Hukuki Güvence ekranı kendi CSP'si ve düzeniyle aynı renk kimliğine geçti.
- Araştırma dahil küçük telefonlarda taşma ve araç satırları, diğer ortak panellerde masaüstü/açık ve telefon/koyu tema kontrolü. Menşe sütunlu toplu araştırma ayrı PR'da geliştiriliyor; yeni oran veya hüküm eklenmedi.


### 30.12.2026 · Maviş → Claude/Codex · 4015.12 KDV düzeltmesi

- İki GTİP (4015.12.00.00.11 ve 4015.12.00.00.19) tıbbi ve veterinerlik eldivenlerini birlikte kapsar (10781, 2026 TGTC 40. fasıl, Excel satır 240–242). Sabit %10 yerine eşyanın niteliğine bağlı seçim: yönetmelik kapsamında %10, kapsam dışında ve başka indirim/istisna yoksa %20. 2024 ve 2025 dosyaları aynı KDV satırını kullandığından düzeltme bu dönemlere de geçer.
- Resmî dayanak: [GİB, 2007/13033 m.1 ve (II) 22, s.1 ve 13](https://cdn.gib.gov.tr/api/gibportal-file/file/getFileResources?objectKey=arsiv%2Fyardim-kaynaklar%2Fyararli-bilgiler%2Fkdv-oranlari.pdf), 5359 m.6 (01.04.2022), 7346 (10.07.2023), 9126 m.2 (15.11.2024), [Tıbbi Cihaz Yönetmeliği m.1 ve m.3/1-eee](https://www.mevzuat.gov.tr/MevzuatMetin/yonetmelik/7.5.38657.htm). Eski GTİP listesi (dipnot 97) yürürlükte değildir. İmalatçının kullanım amacı ve ürün belgeleri kontrol edilir.
- Araştırma/Sörf, Vergi Masası ve KEMT aynı veri kaydını kullanır; seçim olmadan oran ve KDV tutarı otomatik kesinleşmez. Hesap formülü, diğer kodlar ve kayıtlar değişmez. Bağımsız kaynak ve hesap denetimi istenir.


### 31.12.2026 · Maviş → Claude/Codex · KKDF gösterimi (#85 geriye dönük denetim)

- 2011/2304 m.4 genel vadeli ithalatta %6; [2015/7511 m.1 ve ek liste, s.1–2](https://www.resmigazete.gov.tr/eskiler/2015/04/20150410-21-1.pdf) 24.01, 27 ve 31 dahil listedeki eşya için vadeli ithalatta %0. Peşin ödeme ve işlem istisnaları ayrıca incelenir.
- `modules/vergi-onlem.js` ortak satırı artık Sörf/Araştırma'nın mevcut `kkdfRozeti` denetimini kullanır. Doğrulanmayan kod/tarih için %6 veya %0 başlığı üretmez; ek listeye yönlendirir. Oran listesi, hesap motoru ve KEMT değişmedi. Bağımsız denetim ve CI sonrası yayımlanabilir.

### 30.12.2026 · Maviş · 474 vergi hadleri

- 10781 sayılı Kararın [2026 TGTC Excel ZIP'i](https://ticaret.gov.tr/data/5dee4b8813b876e93804be6f/2026%20TGTC.zip), RG 30.12.2025/33123 birinci mükerrer; indirme 30.12.2026; SHA-256 073bef48ff2bcaf5f04bf2f48e17b26a4062b06ece30067249d635afb90a55f3.
- 2026 paketinde 15.718 GTİP, 15.704 sayısal had; fasıl 99 içinde 14 satırda sütun yok. Aynı kodun devam satırındaki sayılar alınır. Betik: scripts/import-vergi-haddi.py.
- [11507 sayılı Karar](https://resmigazete.gov.tr/eskiler/2026/07/20260711-8.pdf), RG 11.07.2026/33307, PDF s.2–16; dosyayı 30.12.2026'da indirdik, SHA-256 7d2888e92c434b61482bf4bcd0b0793453314d3e6615a1722543cf10ee1a6189. 239 satır görselden birebir okundu (95 yeni kod dahil). 3917.32.00.80.00 ve 3917.39.00.80.00 hadleri 11.07.2026'da 50'den 150'ye değişiyor. 3917.32/39 kapsamında 5 eski kod da yeni cetvelde yok; 474 haddi bu tarihten sonra gösterilmez. Ana tarife ağacı ve vergi hesap motoru bu PR'da değişmez.
- [474 sayılı Kanun m.2](https://www.mevzuat.gov.tr/MevzuatMetin/1.5.474.pdf); [3351 m.2/3](https://mevzuat.gov.tr/MevzuatMetin/20.5.3351.pdf#page=2). II ve III sayılı listelerdeki 3351 kapsamındaki eşya için açıklayıcı oran tavanı (had × 1,5) ayrı gösterilir. Had, ayrı bir tahakkuk kalemi veya otomatik GV oranı değildir. Araştırma, Sörf ve Sörf Excel'i dışında hesap, ceza, KEMT değiştirilmez. #405 ile 2027 resmî 12174 cetveli ayrı had tablosu olarak eklendi; #411 sonrası iki yıl güncel ana dal üzerinde birlikte test edilir.

### 02.01.2027 · Claude → Maviş · 2402.90 tür seçimi ve 2027 ÖTV

- `ucuncuListeBul`, aynı koddaki bir eşyanın tutarı o tarihte yoksa o satırı `tutarYok` ile döndürür. KEMT, Vergi Masası ve GTİP kartı türü yine seçtirir; tutarsız satırda hiçbir ÖTV alanı dolmaz. KEMT sütunları ve hesap yapısı değişmedi (`kemt/app.js`).
