# İngilizce bölümü

Sayfa `ingilizce/`. Sıfırdan C1’e genel yol ve yanında ayrı gümrük İngilizcesi yolu. Derleme yoktur; veriler ES modülüdür, bütün ilerleme tarayıcıda kalır.

## Dosyalar

| İş | Yer |
|---|---|
| Müfredat, hazır üniteler (`HAZIR`) | `data/ingilizce/mufredat.js` |
| Ünite içeriği | `data/ingilizce/uniteler/<kimlik>.js` |
| Seviye tespit testi | `data/ingilizce/yerlestirme.js` |
| Ortak sözlük (dokununca anlam) | `data/ingilizce/sozluk.js` |
| Cevap, tekrar, plan, yazı denetimi, yedek (DOM yok) | `modules/ingilizce.js` |
| Kayıt çalma, mikrofon, cihazda tanıma | `modules/ingilizce-ses.js` |
| Ekranlar | `ingilizce/app.js`, `dersler.js`, `bilesen.js`, `sahneler.js` |
| Çevrimdışı | `ingilizce/sw.js`; `ILK` değişince `KASA` adı artırılır |

## Ders düzeni

Her ünite yedi kısa derstir: kelimeler, dil bilgisi, telaffuz, okuma, dinleme, konuşma, yazma (3–6 dakika). Her biri ayrı kaydedilir. Seviye sonu, `pa1-son` gibi `tip: 'degerlendirme'` taşıyan dosyadır: dil, okuma, dinleme ve kısa yazmanın her birinde yüzde 70 aranır; konuşma ve serbest yazmanın yapılmış olması yeter, puanlanmaz.

Ünite alanları (`pa1-1.js` örnektir):

- `kelimeler`: `[sözcük, anlam, IPA, örnek, çeviri, { e: yakın anlamlı, b: birlikte kullanım, n: not }]`. Örnek cümlede sözcük geçer.
- `dil.konu`: `b` başlık, `p` açıklama, `o` örnekler, `h` sık hata `[yanlış, doğru, neden]`. `dil.alis`: `c` varsa çoktan seçmeli (**ilk seçenek doğrudur**, ekranda karışır), `d` varsa yazmalı (kabul edilen bütün cevaplar). `a` açıklama zorunludur.
- `telaffuz.cift`: en küçük ses farkı çiftleri; kulak alıştırması bunlardan üretilir.
- `oku`: özgün metin, paragraf paragraf çeviri, `sozluk` (yalnız bu metindeki özel anlam), sorular. `t`: `ana`, `ayrinti`, `cikarim`, `anlam`, `amac`.
- `dinle`: `kisi` ses kodu (`gbk`, `gbe`, `gbk2`, `usk`, `use`, `usk2`, `use2`), `satir`, `soru`, `bosluk` (cümle diyalogda aynen geçer), `dikte`.
- `konus`: `tekrar`, `rol` (`null` konuşan kişi öğrencidir), `soru`, `gorsel.sahne` (`sahneler.js`).
- `yaz`: `sirala`, `cumle`, `gorev` (`gerek`: görevde aranan bilgiler, `kontrol` listesi, `model`).

## İçerik kuralları

- Metin, diyalog ve sorular özgündür. Ticari kursların ve sınavların dersi, sorusu, düzeni alınmaz. CEFR tanımlayıcıları kopyalanmaz; ölçek adı kaynak gösterilir, hedef kendi cümlemizle yazılır.
- 2020 tarihli CEFR cildinde Pre-A1 için sözcük dağarcığı ve ses denetimi tanımı yoktur; o hedeflerin bizim seçimimiz olduğu sayfada yazar.
- Birden çok doğru anlatım varsa hepsi `d` listesine girer. Açık uçlu yazı ve konuşma puanlanmaz; kural tabanlı denetim ancak bilinen kalıbı gösterir.
- Yapay ses çözümlemesi yoktur: telaffuz puanı ve otomatik CEFR seviyesi üretilmez. Kayıttan yalnız süre ve duraklama ölçülür.
- Mesleki yol dil öğretir, usul anlatmaz. Terim WCO, DTÖ ve AB kaynağından doğrulanır, ünitenin `kaynak` alanına yazılır. Muafiyet, tutar, süre ve ceza yazılmaz; gerekirse sitenin ilgili bölümüne bağlanır.
- Kişi, uçuş ve numara uydurmadır. Telefonlar kurgu için ayrılmış 0161 496 0xxx ve 0207 946 0xxx aralığındadır.

## Ses

Kayıtlar Kokoro-82M ile üretilir (Apache 2.0, `data/ingilizce/ses/KAYNAK.txt`); ünite başına bir MP3, yerleri `ses/dizin.json` içinde.

```sh
node scripts/ingilizce-ses-metin.mjs > /tmp/ses.json
python3 scripts/ingilizce-ses.py /tmp/ses.json <model klasörü>      # yalnız metni değişen ünite üretilir
python3 scripts/ingilizce-ses-denetle.py                            # konuşma tanımayla metin karşılaştırması
```

Kayıt açılamazsa cihazın İngilizce sesi okur. Metni sunucuya gönderen sesler (`localService: false`) kullanılmaz.

## Gizlilik

- Mikrofon izni yalnız kayıt düğmesinde istenir. Kayıt bellektedir; saklanmaz, yedeğe girmez, ekran değişince silinir. İzin yoksa aynı ders mikrofonsuz biter.
- Konuşmayı yazıya çevirme yalnız `processLocally` ile, kişi Ayarlar’dan açarsa çalışır. Sesi sunucuya gönderen yöntem kullanılmaz.
- Tanıma desteği açılışta sorgulanmaz: Chromium 159’da sorgunun kendisi sayfayı çökertti. Deneme yarıda kalırsa özellik kapalı kalır.

## Yeni ünite ya da seviye

1. `uniteler/<kimlik>.js` yazılır, `HAZIR` listesine eklenir; gerekiyorsa `sozluk.js` tamamlanır.
2. Ses üretilir ve denetlenir.
3. `node scripts/ingilizce-denetle.mjs` temiz çıkar; gerçek sayılar PR’a yazılır.
4. Seviyenin bütün üniteleri bitince `<seviye>-son.js` eklenir.
5. Dil içeriği, yazandan başka biri tarafından okunur: cevap, açıklama, doğallık, seviye.
