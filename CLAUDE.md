# sawmua: Claude için çalışma notu

Bu dosya yeni bir Claude oturumunun projeyi kaldığı yerden sürdürmesi içindir. Önce bunu, sonra `docs/kullanici-istekleri.md`, `docs/ortak-calisma.md` (en alttaki son kayıtlar) ve `CHANGELOG.md`'yi oku.

## Proje

- **sawmua**: gümrük muayene memurları için bağımsız test, hesaplama ve eğitim aracı. Proje sahibi bir muayene memuru; Türkçe yazar, çoğu zaman telefondan.
- Canlı site: https://ridopasha21.github.io/Sawmua/ (GitHub Pages, **main = canlı**). Durağan site, ES modülleri, derleme yok.
- Hedef (18.12.2026): Memur işini yaparken başka siteye ihtiyaç duymasın. GTİP kartı tek masa: bir kod girilince o koda ait her şey aynı ekranda.
- **Çalışma yerleri (22.12.2026):** Vergi Masası (`hesap/`, motor `modules/hesap-motoru.js`; hesabı `kemt/calculate.js` yapar; damping ve korunma yalnız uyarı olarak görünür, tutara eklenmez), Araştırma (`kart/`; GTİP, eşya adı ve mevzuat tek kutuda, sonuçlar türüne göre ayrı), KEMT varakası, GTİP Saptırması Avcısı (`avci/`, motor `modules/avci.js`), Yabancı Plakalı Taşıtlar (`tasit/`, motor `modules/tasit.js`, veri `data/tasit/`) Yolcu Muayenesi (`yolcu/`, motor `modules/yolcu.js`, veri `data/yolcu/`; arayüz `tasit/style.css` bileşenlerini kullanır), Hızlı Kargo (`kargo/`, 24.12.2026, proje sahibinin isteğiyle; motor `modules/kargo.js`, veri `data/kargo/`; Yolcu’nun arayüz bileşenlerini kullanır) ve GTİP Sörfü (`sorf/`, motor `modules/sorf.js`; cetveli fasıl fasıl gezme, önleme göre süzme, Excel indirme; veriler Araştırma ile aynı modüllerden). Gümrük Kıymeti (`kiymet/`, 24.12.2026, proje sahibinin isteğiyle; motor `modules/kiymet.js`, veri `data/kiymet/`). Mevzuat (`mevzuat/`, 23.12.2026, proje sahibinin isteğiyle; motor `modules/mevzuat-kutuphane.js`, veri `data/mevzuat/`; belgeler arası dayanak, değişiklik, kaldırma ve atıf bağları). Akademi (`akademi/`, 24.12.2026, proje sahibinin isteğiyle: görevde yükselme, gümrük müşavirliği ve müşavir yardımcılığı sınavları; motor `modules/akademi.js`, veri `data/akademi/`, denetim `node scripts/akademi-denetle.mjs`; soru eklemeden önce `docs/ortak-calisma.md`’deki Akademi kaydı okunur). Ayrıca Oyunlar (`oyunlar/`; GTİP Arena `oyunlar/arena.js`, `modules/oyunlar-arena.js`, sorular `data/oyun-arena.js`; üç boyutlu sahneler `oyunlar/3d/`; Bavul Röntgeni `oyunlar/xray.js`, motor `modules/xray-motor.js`, eşyalar `data/xray/`; ustalık haritası `modules/ustalik.js`; mevzuat oyunları `modules/oyunlar-mevzuat.js`, sorular `data/oyun-mevzuat.js`; “Madde Madde”, “Rejim Dedektifi” ve “Genelge Ne Diyor?” soruları `data/mevzuat-soru/`, Kanun ya da Yönetmelik metni yenilenince `node scripts/mevzuat-soru-denetle.mjs --askiya`). Araştırma'da Ne sormalı (`kart/soru.js`, `modules/ayirt-edici.js`), Gerekçe sayfası (`kart/gerekce.js`) ve Kararlarım (`modules/kararlar.js`, yalnız tarayıcıda) bölümleri var; KEMT'te yazdırma öncesi kontrol `modules/ikinci-goz.js`. Avcı ve Taşıt proje sahibinin açık onayıyla birleştirildi; Yolcu için proje sahibi “onayımı beklemeden yap” dedi; GTİP Sörfü’nü de kendisi istedi (20.12.2026). Menşe (`mense/`, 24.12.2026, proje sahibinin isteğiyle; motor `modules/mense-rehber.js`, veri `data/mense/`; anlaşma kayıtları ve PEM Matrisi elle yenilenir). Yeni bir ana bölüm yine açık istekle eklenir. Diğer sayfalar menüde yok ama silinmedi. Yeni özellik bu yerlerden birine girer; menüye yeni sayfa eklenmez. Yeni bilgi Araştırma'da iç içe değil, ayrı ve gerekirse katlanmış bölüm olarak durur.
- İki yardımcı var: Claude ve Maviş (ChatGPT). Ortak not defteri `docs/ortak-calisma.md`.

## Proje sahibinin kuralları (değişmez)

- **Telif:** Telif nedeniyle proje sahibinin başı belaya girmemeli. Ticari mevzuat programlarının (Külliyat, mevzuat.net vb.) içeriği, açıklaması, düzeni alınmaz; yalnız işlevden esinlenilir. Veri yalnız resmî kaynaktan (FSEK m.31). alomaliye, lexpera, kpmg gibi ticari siteler veri kaynağı olmaz.
- **Kurum içi veri kullanılmaz.**
- **Bilinmeyen oran sıfır sayılmaz, manuel giriş korunur.** Kayıt yoksa “yok/işlenmedi” yazılır; tahmin edilmez, önceki yıldan taşınmaz. Tek istisna (22.12.2026, proje sahibinin kararı): yeni yılın oranları işlenene kadar KEMT ve Vergi Masası’nda “2026 oranlarıyla doldur” düğmesi; yalnız basınca, uyarıyla (`modules/gecen-yil.js`).
- **Proje sahibinin sözleri** belgelere ve PR'lara olduğu gibi yapıştırılmaz; Türkçe editörü gibi düzeltilerek yazılır.
- **main'i güncelleme yetkisi var, onay sorulmaz.** Kendi kuralların: testler geçer, dal ve PR açılır, değişiklik `CHANGELOG.md` ve `docs/`'a yazılır; `kemt/` dosyalarına dokunulursa `docs/ortak-calisma.md`'ye not düşülür; **Maviş'in PR'ları birleştirilmez** (#38 ve #47 taslak).
- **KEMT'in vergi düzeni** proje sahibinin anlattığı gibi kalır (18.12.2026). Tam vergi ve önlem listesi yalnız GTİP araştırması ve GTİP kartında.
- **KEMT çıktısı imzalanacak belgedir (19.12.2026):** çıktıda taslak, “resmî değildir” gibi ifadeler olmaz; uyarılar yalnız ekranda. Kişi bilgileri (ad, soyad, pasaport no) yalnız çıktıya yazılır, kaydedilmez ve gönderilmez.
- **Vergiye esas tarih** kendiliğinden dolar: KEMT'te olay tarihi, yoksa bugün; diğer sayfalarda bugün (Europe/Istanbul). Elle yazılan tarih ezilmez.
- Dosya indirmek, form göndermek, ücret ödemek gibi işlerde güvenlik kuralları geçerli; tarayıcıya uzak kütüphane enjekte edilmez.

## Çalışma düzeni

- Depo: `ridopasha21/Sawmua`. Yeni iş için: `git fetch origin main && git checkout -B <dal> origin/main`.
- Birim testleri: `npm run test:unit`. İki test takımı da her PR'da ve `main`'de GitHub Actions'ta çalışır (`.github/workflows/testler.yml`). Tarayıcı testleri `e2e/ortak.js`'teki sabit günde koşar; yeni test `test` ve `expect`'i oradan alır.
- GV ve İGV yıl başına ayrı dosyadadır (`data/gumruk-YYYY.js`, liste `data/gumruk-donemleri.js`); eski yılın dosyası silinmez.
- Tarayıcı testleri (Playwright yüklü ama paket bağlantısı yoksa köprü):
  ```sh
  P=$(npm root -g)/playwright   # ya da /opt/npm-tools/node_modules/playwright
  mkdir -p node_modules/@playwright/test && ln -sfn $P node_modules/playwright
  printf "export * from 'playwright/test';\nexport { default } from 'playwright/test';\n" > node_modules/@playwright/test/index.mjs
  printf "module.exports = require('playwright/test');\n" > node_modules/@playwright/test/index.js
  printf '{"name":"@playwright/test","version":"0.0.0-kopru","exports":{".":{"import":"./index.mjs","require":"./index.js"}}}\n' > node_modules/@playwright/test/package.json
  node $P/cli.js test; rm -rf node_modules test-results playwright-report
  ```
- PR ve birleştirme (`gh` vekil üzerinden çalışır; Actions yolları kapalı):
  ```sh
  N=$(gh api repos/ridopasha21/Sawmua/pulls -f title='…' -f head=<dal> -f base=main -F body=@pr.md --jq .number)
  SHA=$(git rev-parse HEAD); D=bekliyor   # testler geçmeden birleştirme (en çok 9 dakika bekler)
  for i in $(seq 27); do
    D=$(gh api "repos/ridopasha21/Sawmua/commits/$SHA/check-runs?per_page=100" --jq '[.check_runs[]|select(.name=="Birim testleri" or .name=="Tarayıcı testleri")] | if any(.[]; .status=="completed" and .conclusion!="success") then "kaldi" elif ([.[]|select(.conclusion=="success")|.name]|unique|length)==2 then "gecti" else "bekliyor" end')
    [ "$D" = bekliyor ] || break; sleep 20
  done; echo "testler: $D"
  [ "$D" = gecti ] && gh api -X PUT repos/ridopasha21/Sawmua/pulls/$N/merge -f merge_method=squash -f sha=$SHA -f commit_title="… (#$N)" --jq .merged
  ```
  Hemen birleştirince “Base branch was modified” gelirse biraz bekleyip yeniden dene.
- Her PR’da `.github/workflows/testler.yml` çalışır (22.12.2026): “Birim testleri” ve “Tarayıcı testleri”. İkisi de geçmeden birleştirilmez. Bu iki ad değişirse “ilerii” kural setindeki zorunlu test adları ve yukarıdaki komut da değişir.
- main dalında “ilerii” kural seti açık (20.12.2026): silme ve force-push yasak. 22.12.2026'dan beri “Birim testleri” ve “Tarayıcı testleri” zorunlu; doğrudan push reddedilir, her değişiklik PR ile girer.
- Mobil (iPhone 13) ve masaüstü, açık ve koyu temada ekran görüntüsüyle kontrol; yatay taşma ve konsol hatası olmamalı.
- Renk ve tasarım belirteçleri `panel.css` içinde (göz yormayan petrol tonları).

## Veri ve kaynaklar

- Her oran ve önlem resmî kaynağa, tarihe ve kontrol gününe bağlı. Doğrulama aralığı `modules/veri-kapsami.js` (şu an 31.12.2026'ya kadar).
- Betikler: `scripts/import-tgtc.py`, `export-tgtc-kodlari.mjs`, `import-gv-igv.py`, `import-gv-ulkeler.py` (EK-2/EK-4 GTS sektörleri dahil), `import-igv-ulkeler.py` (İGV ülke sütunları), `import-gozetim.py` (+ `gozetim-tarayici.js`), `import-tarife-ogretim.py`, `import-tarife-agac.py` (tarife ağacı), `apply-tgtc-11507.py` (yıl içi TGTC değişikliği), `import-tpsa.py` (damping, korunma), `import-ihtisas.py` (ihtisas gümrükleri), `import-kontenjan.py` (tarım kontenjanları), `import-mevzuat.py`, `mevzuat-indir.py` ve `mevzuat-kur.py` (Mevzuat sayfasının künye, metin, bağ ve arama verisi; sonunda `mevzuat_rejim.py` rejimleri, `mevzuat_yururluk.py` yürürlük durumunu yazar, `mevzuat_madde.py` madde arama dizinini kurar; damping, gözetim veya kontenjan verisi yenilenince ikincisi yeniden çalıştırılır), `mevzuat-guncelle.py` (Mevzuat’ın günlük güncellemesi; akşamki zamanlanmış görev çalıştırır, testler geçince birleştirir), `import-urun-guvenligi.py` (ürün güvenliği tebliğleri), `import-ithalat-izin.py` (izne tabi eşya, 2026 ithalat tebliğleri), `tasit-teblig-metin.py` (Taşıt Tebliği Seri No: 1 tam metni), `tasit-yazilar.py` (Bakanlığın yayımladığı taşıt tasarruflu yazıları), `import-btb.py` (Bağlayıcı Tarife Bilgisi geçerli kayıtları → `data/btb/`; görseller kopyalanmaz, Bakanlığın adresinden açılır), `yedek.py` (haftalık Google Drive yedeği için 6 MB’lık zip parçaları; Drive klasörü “sawmua yedekleri”, kimlik 15XMLgzJRFntVCJROPBmqeyEgdO-gU05o). III sayılı liste (alkol, tütün) `data/ucuncu-liste.js`'te elle; Ocak ve Temmuz'da GİB'in güncellenen listesiyle yenilenir. Resmî Gazete takibi: `scripts/rg-takip.py` (günlük fihrist, asıl ve mükerrer; ilgili başlıkları ve etkilenen dosyaları listeler). Bakanlık sayfası takibi: `scripts/kaynak-takip.py` (damping/korunma liste tarihi, ihtisas ve kontenjan sayfalarının belge parmak izi `data/gumruk/kaynak-izleri.json`; veri yenilenince `--izleri-yaz`). Güncellik ekranı: `modules/veri-tazelik.js` (Sörf). `rg-takip.py` çıkış kodu 2 ise siteye ulaşılamamıştır; “kayıt yok” sayılmaz. Her gün 07:47'de “sawmua Resmî Gazete günlük takip” zamanlanmış görevi ikisini de çalıştırır, bulguda kayıt (issue) açar, makinece okunabilen kaynakta PR hazırlar ama birleştirmez. Vergi oranları yıl yıl dönem olarak durur (`data/donemler.js`, `modules/donem.js`); yeni yılın verisi yazılmadan önce `node scripts/donem-arsivle.mjs <eski yıl>` çalıştırılır. Yıl sonu sırası: `docs/yillik-guncelleme.md` (2027 kararları 29–31.12.2026'da bekleniyor).
- Ağ (19.12.2026): sunucudan ticaret.gov.tr açık; resmigazete.gov.tr ve mevzuat.gov.tr proje sahibinin izniyle açık, ama yalnız tarayıcı User-Agent'ıyla (`curl -A 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36'`). ugdgm.ticaret.gov.tr kapalı; uygulama.gtb.gov.tr (BTB) 21.12.2026 itibarıyla açık. mevzuat.net erişilebilir ama kullanılmaz (ticari, robots.txt). gib.gov.tr de tarayıcı UA ile açık (19.12.2026); trt.net.tr kapalıydı; proje sahibi izinleri claude.ai > Ayarlar > Yetenekler'den veriyor. Kapalıysa yol: proje sahibinin Chrome'u (Claude in Chrome) ya da WebFetch ile küçük sayfalar (büyük tablolar WebFetch ile aktarılmaz).

## Sıradaki işler

`docs/kullanici-istekleri.md` → “Tek site hedefi” ve “Bütün vergiler ve önlemler”. GTİP araştırmasında “İşlenmedi” görünen satırlar sırayla doldurulacak:
1. ~~Ürün güvenliği ve denetimi~~ (19.12.2026, `import-urun-guvenligi.py`; 2026/35 helal ve 2026/21 ticari kalite de işlendi)
2. ~~Damping ve telafi edici vergi~~ (19.12.2026, `data/gumruk/tpsa.json`)
3. ~~Korunma önlemi~~ (19.12.2026). Bakanlık listeleri güncellenince `scripts/import-tpsa.py` yeniden çalıştırılır.
4. ~~Tarife kontenjanı~~: tarım (`import-kontenjan.py`) ve sanayi (`data/sanayi-kontenjan.js`, elle; yılbaşı ve Temmuz kararlarıyla yenilenir) yapıldı (19.12.2026). Kullanılmış veya yenileştirilmiş eşya da yapıldı (19.12.2026, `data/gumruk/kullanilmis.json`, `scripts/kullanilmis-ocr/`)
5. ~~BTB~~ (21.12.2026): yazılı bilgiler Araştırma, Sörf ve Avcı'da; görseller Bakanlığın kendi adresinden açılır (telif kuralı; kopyalamak için proje sahibine ayrıca sorulur)

Açık küçük işler: damping (14) ve gözetim (25) listelerinde 2026 cetvelinde olmayan eski kodlar kartta “olası” uyarısıyla gösteriliyor; Bakanlık resmî korelasyon tablosu yayımlarsa kesinleştirilir. 2004/8 sayılı gözetim tebliğinin metni Resmî Gazete arşivinde ve mevzuat.gov.tr'de yok. KEMT'te EMY kendiliğinden doluyor (yapıldı).
