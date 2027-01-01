# Bakımcı rehberi

Bu belge, sawmua'nın bakımına katılan veya projeyi devralan ikinci bir kişi içindir. Depoyu hiç görmemiş biri buradan başlayabilir. Son gözden geçirme: 22.12.2026.

## 1. İlk gün

1. [README](../README.md)'yi oku ve siteyi yerelde aç.
2. `npm ci` ve `npm run test:unit` çalıştır; bütün testler geçmeli.
3. [`kullanici-istekleri.md`](kullanici-istekleri.md) (ne isteniyor), [`bolumler.md`](bolumler.md) (hangi bölüm hangi dosyada) ve [`ortak-calisma.md`](ortak-calisma.md)'nin “Düzen” bölümünü oku. [`CHANGELOG.md`](../CHANGELOG.md) ve `arsiv/` geçmiş içindir; gerekince içinde ara.
4. [Açık kayıtlara](https://github.com/ridopasha21/Sawmua/issues) ve [açık PR'lara](https://github.com/ridopasha21/Sawmua/pulls) bak.

`CLAUDE.md` yapay zekâ yardımcısı için yazılmıştır, ama kuralların özeti oradadır; betiklerin listesi [`veri-betikleri.md`](veri-betikleri.md) içindedir.

## 2. Değişmeyen kurallar

- **Oran tahmin edilmez.** Resmî kaynakta görülmeyen oran, tutar veya tarih yazılmaz. Bilinmeyen değer sıfır sayılmaz, önceki yıldan taşınmaz; elle giriş yolu açık kalır.
- **Yalnız resmî kaynak.** Ticari mevzuat programlarının ve sitelerinin içeriği, açıklaması veya düzeni alınmaz. BTB görselleri kopyalanmaz; Bakanlığın adresinden açılır.
- **Kurum içi veri ve kişi bilgisi yok.** Bu kural kod, test, kayıt, PR ve ekran görüntüleri için de geçerlidir. Depo herkese açıktır.
- **KEMT çıktısı imzalanacak belgedir.** Çıktıya “taslak” veya “resmî değildir” yazılmaz; uyarılar ekranda kalır. KEMT'in sütunları ve hesap yapısı proje sahibine sorulmadan değiştirilmez.
- **Yeni ana bölüm** yalnız proje sahibinin açık isteğiyle eklenir.

## 3. Depo nasıl düzenlenmiş?

Derleme adımı ve sunucu yoktur. `main` dalına giren değişiklik GitHub Pages ile **canlıya çıkar.**

| Yer | İçerik |
|---|---|
| `index.html`, `panel.css`, `panel.js` | Ana sayfa, ortak tema ve menü |
| `anasayfa-yolculuk.js`, `assets/acilis/`, `scripts/acilis/`, `modules/yolculuk.js` | [Ana sayfanın açılış filmi, kaynakları ve ölçümler](acilis.md) |
| `modules/gecis.js`, `modules/gecis-*` | Bölümler arası kısa geçiş (altın yollu dünya) |
| `modules/gl-araci.js` | Açılış sahnesi ve röntgen geçişinin ortak çizim araçları |
| `modules/animasyon.js` | Animasyonları aç kapa tercihi |
| `hesap/`, `kart/`, `kemt/`, `avci/`, `tasit/`, `yolcu/`, `kargo/`, `kiymet/`, `sorf/`, `oyunlar/` | Menüdeki sayfalar |
| `mevzuat/` | Mevzuat kütüphanesi (menüde). Rejim ve yürürlük durumu `scripts/mevzuat_rejim.py` ve `scripts/mevzuat_yururluk.py`. Veri `data/mevzuat/`, günlük güncelleme `scripts/mevzuat-guncelle.py` (açıklaması dosyanın başında); baştan kurmak için `scripts/mevzuat-indir.py` ve `scripts/mevzuat-kur.py` |
| `akademi/` | Görevde yükselme sınavına hazırlık (menüde). Motor `modules/akademi.js`, veri `data/akademi/`; soru ve ders denetimi `node scripts/akademi-denetle.mjs`, kadro ve konu listesi `scripts/akademi-kadro.py`, 657 metni `scripts/akademi-metin.py` |
| `egitim/`, `muayene-kontrol/`, `vergi/`, `alkol-tutun/` | Ana sayfadan bağlanan, menüde olmayan sayfalar |
| `modules/` | Arayüzden bağımsız motorlar ve veri okuyucular |
| `kemt/calculate.js` | Vergi hesabı; Vergi Masası da bunu kullanır |
| `data/` | Sitenin okuduğu veriler. Çoğu betikle üretilir. Elle düzenlemeden önce `scripts/` altında o dosyayı yazan betik var mı bak; varsa betiği çalıştır |
| `scripts/` | İçe aktarma, takip ve yedek betikleri |
| `scripts/veri/` | İndirilen resmî kaynakların kopyaları |
| `tests/`, `e2e/` | Birim ve tarayıcı testleri |
| `.github/workflows/testler.yml` | Her PR'da ve `main`'e giren değişiklikte çalışan testler |

## 4. Bir değişiklik nasıl yayımlanır?

1. Güncel `main`'den yeni dal aç: `git fetch origin main && git checkout -b <dal> origin/main`.
2. Değişikliği yap. Hata düzeltiyorsan önce hatayı gösteren testi yaz.
3. `npm test` geçsin. Arayüz değiştiyse telefonda ve bilgisayarda, açık ve koyu temada bak.
   Tarayıcı testinde sayfa değiştirdikten veya ayrıca yüklenen bir şeyi (çizim, JSON) ölçmeden önce beklemeli denetim kullan (`expect(...).toHaveCount`, `expect.poll`). Tek seferlik `evaluate` okuması bilgisayarda geçer, GitHub'da ara sıra düşer.
4. `CHANGELOG.md`'ye ne değiştiğini yaz. `kemt/` dosyalarında sonraki işi etkileyen bir şey değiştiyse `docs/ortak-calisma.md`'nin KEMT başlığını güncelle.
5. PR aç. `.github/workflows/testler.yml` “Birim testleri” ve “Tarayıcı testleri” işlerini çalıştırır; ikisi de geçmeden birleştirme. Yapay zekâ yardımcılarının PR'ları için kural `CLAUDE.md` içindedir; başkasının PR'ını sahibine sormadan birleştirme.
6. Birkaç dakika sonra canlı sitede kontrol et.

**Geri alma:** GitHub'da birleştirilen PR'ın sayfasındaki “Revert” düğmesi geri alan yeni bir PR açar. `main`'de silme ve force-push kapalıdır; “Birim testleri” ve “Tarayıcı testleri” geçmeden GitHub birleştirmeye izin vermez, doğrudan `main`'e gönderimi de reddeder. Bu iki testin adı değişirse Settings → Rules → “ilerii” kural setindeki adlar da değişmeli; yoksa hiçbir PR birleştirilemez.

## 5. Bakım takvimi

| Ne zaman | İş |
|---|---|
| Her gün | Resmî Gazete, Bakanlık sayfaları ve yeni BTB'ler (aşağıdaki komutlar) |
| Her hafta | BTB tam taraması, yedek, açık kayıtlar |
| Ocak ve Temmuz başı | GİB'in güncellenen III sayılı listesi (alkol, tütün): `data/ucuncu-liste.js`; sanayi kontenjanları: `data/sanayi-kontenjan.js` |
| 29 Aralık – Ocak başı | Yeni yılın cetveli ve kararları: [`yillik-guncelleme.md`](yillik-guncelleme.md) |

```sh
python3 scripts/rg-takip.py --geri 1                      # dün ve bugünün Resmî Gazetesi
python3 scripts/kaynak-takip.py                           # Bakanlık listeleri, eskiyen kontroller
python3 scripts/import-btb.py --kontrol YYYY-AA-GG --yeni # yalnız yeni BTB'ler; --yeni olmadan tam tarama
```

- `rg-takip.py` 2 koduyla çıkarsa siteye ulaşılamamıştır; “kayıt yok” anlamına gelmez.
- `kaynak-takip.py` 1 koduyla çıkarsa bulgu vardır.
- Başlık eşleşmesi yalnız ipucudur. Örneğin 22.12.2026'da “Engelli Kontenjanı” geçen bir yönetmelik, tarife kontenjanı diye listelendi. Kararı okumadan veri değiştirme.

**En yakın tarih:** Otomatik oranlar 31.12.2026'da bitiyor. 2027 kararları işlenene kadar 1 Ocak'tan itibaren oranlar kendiliğinden gelmez. İş [#112](https://github.com/ridopasha21/Sawmua/issues/112) kaydında izleniyor.

## 6. Resmî veri nasıl güncellenir?

1. Kararı resmî kaynaktan aç; sayısını, Resmî Gazete tarihini ve yürürlük tarihini not et.
2. Dosyayı indir, SHA-256 değerini kaydet. Betik kaynağı `scripts/veri/` altından okuyorsa oraya koy.
3. İlgili `scripts/import-*.py` betiğini çalıştır. Kullanımı ve kaynağı dosyanın başında yazar.
4. Önceki ve sonraki kayıt sayılarını, eklenen ve kalkan kodları karşılaştır; birkaç satırı resmî metinden elle doğrula.
5. Bakanlık sayfasından gelen listelerde `python3 scripts/kaynak-takip.py --izleri-yaz` ile parmak izlerini yenile.
6. Testleri çalıştır, kaynağı ve sayıları PR'a yaz.

Taranmış veya metin katmanı bozuk belgede otomatik okumaya güvenme; satırları gözle karşılaştır. Resmî siteler, betiklerdeki gibi tarayıcı User-Agent'ı ister.

## 7. Hata kaydı gelince

1. Kayıtta kişi bilgisi veya kurum içi belge varsa önce onu kaldır.
2. Aynı GTİP, tarih ve kıymetle hatayı yeniden üret.
3. Oran hatasında resmî metne bak: site mi yanlış, tarih mi farklı, yoksa GTİP mi seçime bağlı?
4. Doğrulanan hatayı testle birlikte düzelt; kayda PR bağlantısını yaz.
5. Doğrulanamıyorsa “doğrulanmadı” yaz ve açık bırak. Yanlış olduğu kesinleşen oran hemen düzeltilemiyorsa, yanlış değeri göstermektense alanı elle girişe bırak.

## 8. Yedek ve geri yükleme

`python3 scripts/yedek.py <klasör>` son çekilen `origin/main`'i, site dosyaları dahil, en çok 6 MB'lık zip parçalarına böler ve parçaları depoyla karşılaştırır (önce `git fetch origin main`). Geri yüklemek için bütün parçaları aynı klasöre aç; ilk site parçasındaki `YEDEK-BENI-OKU.txt` parçaların listesini ve siteyi nasıl açacağını yazar. 28.12.2026'da bu yolla açılan yedekte depodaki bütün dosyalar vardı.

Yedekte git geçmişi, kayıtlar ve PR'lar **yoktur.** Geçmişi de saklamak için ara sıra `git clone --mirror https://github.com/ridopasha21/Sawmua.git` ile tam kopya al.

## 9. Devir: neler tek kişiye bağlı?

| Ne | Bugün | Devir için gereken |
|---|---|---|
| GitHub deposu | Proje sahibinin kişisel hesabı | Settings → Collaborators ile ikinci kişiye yazma yetkisi. Ayarları da yönetebilmesi için depo bir kuruluş hesabına taşınmalı |
| Canlı adres | `ridopasha21.github.io/Sawmua` | Adres hesaba bağlıdır; depo başka hesaba taşınırsa değişir. README'deki ve ana sayfadaki bağlantılar da güncellenir |
| Günlük takip | Proje sahibinin Claude hesabında zamanlanmış görev (07:47) | İkinci kişi kendi hesabında kurar veya 5. bölümdeki komutları elle çalıştırır |
| Haftalık yedek | Aynı hesapta zamanlanmış görev (pazar 03:23); proje sahibinin Google Drive'ı | Klasörün ikinci kişiyle paylaşılması veya ayrı bir yedek yeri |
| Mevzuat ve KEMT kararları | Proje sahibi, muayene memuru | Mevzuat bilgisi olan ikinci bir gözden geçiren |
| Lisans | Depoda lisans dosyası yok | Başkasının kodu hangi koşulla kullanıp sürdürebileceğini proje sahibi yazılı olarak belirlemeli |

**Proje sahibine ulaşılamazsa:** Yazma yetkin varsa bakıma devam edebilirsin; ayarları değiştiremezsin. Yetkin yoksa depoyu çatallayıp (fork) kendi hesabında Settings → Pages'ten `main` dalını yayımlamak teknik olarak mümkündür ve yeni bir adres oluşur; lisans sorusu bu durumda da geçerlidir. Verileri güncelleyemiyorsan doğrulama tarihini ileri alma: site eski oranı göstermek yerine uyarı vermelidir.

## 10. Devir kontrol listesi

- [ ] İkinci kişinin GitHub yetkisi var ve bir deneme PR'ı açtı.
- [ ] Testleri kendi bilgisayarında çalıştırdı.
- [ ] Takip betiklerini çalıştırıp çıktısını yorumladı.
- [ ] Bir resmî veri güncellemesini baştan sona birlikte yaptı.
- [ ] Bir yedeği açıp siteyi yerelde çalıştırdı.
- [ ] Yedeklere erişimi var.
- [ ] Yıl sonu güncellemesini kimin yapacağı belli.
- [ ] Lisans kararı verildi ve depoya yazıldı.
