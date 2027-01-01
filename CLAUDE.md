# sawmua: Claude için çalışma notu

Her işte bu dosya yeter. Gerisi yalnız iş gerektirince açılır:

| Ne zaman | Dosya |
|---|---|
| Bir bölümde çalışırken | `docs/bolumler.md` (sayfa, motor, veri) ve `docs/ortak-calisma.md` içinde o bölümün kaydı |
| Proje sahibinin tercihi ya da bekleyen isteği gerekince | `docs/kullanici-istekleri.md` |
| Veri yenilerken | `docs/veri-betikleri.md`; yeni yıl için `docs/yillik-guncelleme.md` |
| Geçmiş gerekince | `CHANGELOG.md` ve `docs/arsiv/`; baştan sona okunmaz, içinde aranır |

**Çelişki görürsen:** proje sahibinin en son sözü, sonra bu dosya geçerlidir; görev ve sahibi için #433'e bakılır. Arşiv ve eski PR açıklamaları kural değildir. Çelişkiyi aynı işte düzelt; hangisinin geçerli olduğu anlaşılmıyorsa proje sahibine tek soru sor. Maviş ve Codex de bu dosyaya uyar (`AGENTS.md`).

## Proje

- **sawmua**: gümrükte işi olan herkes (memur, mükellef, müşavir, firma, yolcu) için bağımsız test, hesaplama ve eğitim aracı; 26.12.2026’ya kadar yalnız muayene memurları içindi. Proje sahibi bir muayene memuru; Türkçe yazar, çoğu zaman telefondan.
- Canlı site: https://ridopasha21.github.io/Sawmua/ (GitHub Pages, **main = canlı**). Durağan site, ES modülleri, derleme yok.
- Hedef (18.12.2026): Kullanan kişi işini yaparken başka siteye ihtiyaç duymasın. GTİP kartı tek masa: bir kod girilince o koda ait her şey aynı ekranda.
- Çalışma yerleri `docs/bolumler.md` içinde. Yeni bir ana bölüm açık istekle eklenir. İstek yoksa yeni özellik var olan yerlerden birine girer. Yeni bilgi Araştırma'da iç içe değil, ayrı ve gerekirse katlanmış bölüm olarak durur.
- İki taraf var: Claude; Maviş (ChatGPT) ve onun yönettiği Codex. Görevler ve sahipleri [#433](https://github.com/ridopasha21/Sawmua/issues/433) kaydında, bölüm notları `docs/ortak-calisma.md` içinde.

## Proje sahibinin kuralları (değişmez)

- **Telif:** Telif nedeniyle proje sahibinin başı belaya girmemeli. Ticari mevzuat programlarının (Külliyat, mevzuat.net vb.) içeriği, açıklaması, düzeni alınmaz; yalnız işlevden esinlenilir. Veri yalnız resmî kaynaktan (FSEK m.31). alomaliye, lexpera, kpmg gibi ticari siteler veri kaynağı olmaz.
- **Kurum içi veri kullanılmaz.**
- **Bilinmeyen oran sıfır sayılmaz, manuel giriş korunur.** Kayıt yoksa “yok/işlenmedi” yazılır; tahmin edilmez, önceki yıldan taşınmaz. Tek istisna (22.12.2026, proje sahibinin kararı): yeni yılın oranları işlenene kadar KEMT ve Vergi Masası’nda “2026 oranlarıyla doldur” düğmesi; yalnız basınca, uyarıyla (`modules/gecen-yil.js`).
- **Proje sahibinin sözleri** belgelere ve PR'lara olduğu gibi yapıştırılmaz; Türkçe editörü gibi düzeltilerek yazılır.
- **Yayın onayı (26.12.2026):** Hata düzeltmesi ve var olan bölüme içerik ya da soru eklemek için onay sorulmaz; testler geçince `main`'e alınır. Veri PR'ları bunun dışındadır (aşağıdaki kural). Yeni bölüm ve görünüm değişikliği önce proje sahibine gösterilir, o onaylayınca yayımlanır. Bir iş için ayrıca “onaysız yayımlama” dediyse o iş onu bekler.
- **Veri PR'ları (26.12.2026, değişiklik 02.01.2027):** Oran, GTİP, tutar, tarih, önlem listesi, BTB kaydı ya da vergi hesabı değiştiren PR, testler geçse de öbür tarafın resmî kaynak kontrolünü bekler.
  - Claude'un PR'ını Maviş, Maviş'in ve Codex'inkini Claude denetler; kimse kendi yazdığını denetlemez. Sonuç PR'a yorum olarak yazılır (“5/5 uyuştu”, uyuşmayan ya da kontrol edilemeyen kayıt ayrıca).
  - Karşı tarafın denetiminden engelsiz geçen PR, iki test de geçtiyse ve çakışma yoksa proje sahibine sorulmadan yayımlanır; sonuç ona yazılır. Kural iki yönde de geçerlidir.
  - Denetim son commit'e bağlıdır; sonradan veri değişirse yenilenir. Denetimden geçmemiş veri PR'ı bekler.
  - Denetim 24 saatte gelmezse ya da bir kayıt kontrol edilemezse proje sahibine sorulur; kendiliğinden birleştirilmez.
  - Mevzuat kitaplığının akşam güncellemesi (`scripts/mevzuat-guncelle.py`) bu kurala girmez.
- Her değişiklik dal ve PR ile girer, `CHANGELOG.md`'ye ve gerekirse `docs/`'a yazılır. `kemt/` dosyalarında sonraki işi etkileyen bir şey değişirse `docs/ortak-calisma.md` içindeki KEMT başlığı güncellenir.
- **Maviş'in ve Codex'in PR'larını** denetimden geçince Claude birleştirir (02.01.2027); Maviş kendi PR'ını birleştirmez. Yeni bölüm ve görünüm değişikliği onlarda da önce proje sahibine gösterilir.
- **Proje sahibinin adı** herkese açık depoya, PR açıklamaları dahil, yazılmaz (26.12.2026).
- **KEMT'in sütunları ve hesap yapısı** proje sahibinin anlattığı gibi kalır; vergilerin kendiliğinden dolması 19.12.2026'da onun isteğiyle eklendi. Tam vergi ve önlem listesi yalnız GTİP araştırması ve GTİP kartında.
- **KEMT çıktısı imzalanacak belgedir (19.12.2026):** çıktıda taslak, “resmî değildir” gibi ifadeler olmaz; uyarılar yalnız ekranda. Kişi bilgileri (ad, soyad, pasaport no) yalnız çıktıya yazılır, kaydedilmez ve gönderilmez.
- **Vergiye esas tarih** kendiliğinden dolar: KEMT'te olay tarihi, yoksa bugün; diğer sayfalarda bugün (Europe/Istanbul). Elle yazılan tarih ezilmez.
- **Daha iyi yol (26.12.2026):** Proje sahibinin söylediğinden daha iyi bir yöntem varsa başlamadan önce söylenir.
- **Önce sorulacaklar (26.12.2026):** yeni bölüm, görünüm değişikliği, vergi hesabını değiştirmeye başlamak, denetimi 24 saatte gelmeyen ya da kaynağı kontrol edilemeyen veri PR'ını birleştirmek, silmek, para harcamak, dışarıya mesaj göndermek. Kalanında sormadan devam edilir.
- **Düzeltme (26.12.2026):** Proje sahibinin bir düzeltmesi yalnız o işe uygulanır; aynı şeyi ikinci kez söylerse kural yapmak önerilir.
- Dosya indirmek, form göndermek, ücret ödemek gibi işlerde güvenlik kuralları geçerli; tarayıcıya uzak kütüphane enjekte edilmez.

## Çalışma düzeni

- Depo: `ridopasha21/Sawmua`. Yeni iş için: `git fetch origin main && git checkout -B <dal> origin/main`.
- Birim testleri: `npm run test:unit`. İki test takımı da her PR'da ve `main`'de GitHub Actions'ta çalışır (`.github/workflows/testler.yml`). Tarayıcı testleri `e2e/ortak.js`'teki sabit günde koşar; yeni test `test` ve `expect`'i oradan alır.
- GV ve İGV yıl başına ayrı dosyadadır (`data/gumruk-YYYY.js`, liste `data/gumruk-donemleri.js`); eski yılın dosyası silinmez.
- Tarayıcı testleri: `scripts/e2e.sh` (hepsi, yaklaşık 4 dakika) ya da `scripts/e2e.sh sorf kemt` (yalnız adı uyan dosyalar). Playwright bağlantısını kendisi kurar ve kaldırır. İtmeden önce birim testleri ve dokunulan bölümün tarayıcı testleri yerelde koşar; tam takım PR'da GitHub'da koşar, orada geçmeden birleştirilmez. Aynı takım yerelde bir daha beklenmez; ortak dosyaya (`panel.css` gibi) dokunulduysa yerelde de hepsi koşar.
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
- main dalında “ilerii” kural seti açık (20.12.2026): silme ve force-push yasak. 22.12.2026'dan beri “Birim testleri” ve “Tarayıcı testleri” zorunlu; doğrudan push reddedilir, her değişiklik PR ile girer. Testlerin adı değişirse kural setindeki adlar ve yukarıdaki komut da değişir.
- Mobil (iPhone 13) ve masaüstü, açık ve koyu temada ekran görüntüsüyle kontrol; yatay taşma ve konsol hatası olmamalı.
- Renk ve tasarım belirteçleri `panel.css` içinde (göz yormayan petrol tonları).

## Veri ve kaynaklar

- Her oran ve önlem resmî kaynağa, tarihe ve kontrol gününe bağlı. Doğrulama aralığı `modules/veri-kapsami.js` (şu an 31.12.2026'ya kadar).
- Vergi oranları yıl yıl dönem olarak durur (`data/donemler.js`, `modules/donem.js`); yeni yılın verisi yazılmadan önce `node scripts/donem-arsivle.mjs <eski yıl>` çalıştırılır.
- `rg-takip.py` çıkış kodu 2 ise siteye ulaşılamamıştır; “kayıt yok” sayılmaz.
- Ağ (19.12.2026): sunucudan ticaret.gov.tr açık; resmigazete.gov.tr ve mevzuat.gov.tr proje sahibinin izniyle açık, ama yalnız tarayıcı User-Agent'ıyla (`curl -A 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36'`). ugdgm.ticaret.gov.tr kapalı; uygulama.gtb.gov.tr (BTB) 21.12.2026 itibarıyla açık. mevzuat.net erişilebilir ama kullanılmaz (ticari, robots.txt). gib.gov.tr de tarayıcı UA ile açık (19.12.2026); trt.net.tr kapalıydı; proje sahibi izinleri claude.ai > Ayarlar > Yetenekler'den veriyor. Kapalıysa yol: proje sahibinin Chrome'u (Claude in Chrome) ya da WebFetch ile küçük sayfalar (büyük tablolar WebFetch ile aktarılmaz).
