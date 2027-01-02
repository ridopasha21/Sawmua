# ORK-26 · Vergi Masası

Depo kökünde Node.js 22 veya 24 ile `npm run test:mutasyon` çalıştırılır. Önce
`tests/hesap-motoru.test.js` ve `tests/mense-belgesi.test.js` içinden seçilen
beş test değişmeden geçmelidir. Her değişiklik geçici dizinde tek başına
uygulanır ve kendi testi yeni süreçte çalışır. Sonunda dizin silinir.

| Kaldırılan davranış | İlk çalıştırmada gözlenen fark |
| --- | --- |
| Girdi tarihini kullanma | 2028 yerine 22.12.2026 ile hesap kesinleşti |
| Belge teyidi | 1522.00.10.00.00 ABD örneğinde GV %3,8 yerine %0 |
| Açık sıfır EMY kabulü | Çay hesabı tamamlanmadı |
| ÖTV’yi KDV matrahına katma | KDV 3.115,00 yerine 2.919,40 TL |
| EMY’yi KDV matrahına katma | Altın takıda KDV 30.000 yerine 26.000 TL |

[4458 m.181 ve 193](https://ticaret.gov.tr/data/5d483cab13b8762b40ceaeca/53c5130f9bb7062de4faeba933583646.pdf)
genel kural olarak yükümlülüğün doğduğu tarihi esas alır.
[Bakanlığın menşe açıklaması](https://ticaret.gov.tr/gumruk-islemleri/sikca-sorulan-sorular/ticari/mense)
tercihli menşe ispatını açıklar. Teyit kutusu, doğrulama dönemi ve boş tutarı
sıfırdan ayırma uygulamanın güvenlik kontrolleridir.
[3065 m.21/b](https://agri.gib.gov.tr/mevzuat/kanun/436) uyarınca ithalatta
ödenen vergiler matraha girer. Örnekte 978 TL ÖTV × %20 = 195,60 TL,
20.000 TL EMY × %20 = 4.000 TL KDV farkı doğurur. Tutar ve oranlar
mevcut test girdileridir. Tarife ve oran doğruluğu ayrıca denetlenmedi.

Yalnız beklenen karşılaştırma farkı yakalanan sayılır. Test geçerse mutant
sağ kalır. Eşleşmeyen hedef, yükleme, sözdizimi veya başka hata geçersizdir.
Her iki durumda da komut başarısız olur. İlk sonuç 5 deneme, 5 yakalanan,
0 sağ kalan, 0 geçersiz. Bu sayılar yalnız bu beş değişikliği kapsar.

## Otomatik koşu (ORK-26B)

`.github/workflows/mutasyon.yml` komutu üç durumda çalıştırır: vergi modülleri,
Vergi Masası ve verisi, ilgili iki test, bu araç ya da workflow değişen PR’da; her pazartesi
08.00’de (TSİ) `main` üzerinde; Actions sayfasından elle. Ek bağımlılık kurmaz.

Sonuç iş özetinde ve `mutasyon-raporu.json` çıktısında (30 gün saklanır) durur:
`sha`, `prSha`, `basarili`, `testEdilen`, `yakalanan`, `sagKalan`, `gecersiz`, `hata`.
`sha` gerçekten test edilen commit’tir; PR’da bu, GitHub’ın `main` ile birleştirdiği
commit’tir ve dalın son commit’i ayrıca `prSha` alanında durur. Koşu yarıda kesilirse
dosyada `basarili: false` kalır.
Sağ kalan ya da geçersiz deneme, geçmeyen referans test ve çalışmayan test işi
kırmızı bitirir. GitHub, 60 gün hareketsiz depoda zamanlı koşuyu kendisi durdurur.
