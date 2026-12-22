# sawmua · Gümrük Muayene Asistanı

Gümrük muayene memurları için bağımsız hesaplama, araştırma ve eğitim aracı. Resmî bir uygulama değildir; tahakkuk veya ithalat uygunluğu üretmez.

**Site:** https://ridopasha21.github.io/Sawmua/

## Bölümler

| Bölüm | Ne yapar |
|---|---|
| Vergi Masası (`hesap/`) | Bütün vergiler ve gümrüklenmiş değer tek ekranda |
| Araştırma (`kart/`) | Bir GTİP’in vergileri, menşe oranları, önlemleri, belgeleri, BTB kayıtları ve mevzuatı |
| KEMT varakası (`kemt/`) | Çok kalemli varaka, ürün havuzu, Excel ve yazdırma |
| Tarife Karşılaştırma (`avci/`) | GTİP saptırması riski ve muayenede bakılacak özellikler |
| Yabancı plakalı taşıt (`tasit/`) | Süre hesabı, yerleşiklik ve işlem adımları |
| Yolcu muayenesi (`yolcu/`) | Muafiyet, vergi, GK 235/3 ve 5607 ayrımı |
| GTİP sörfü (`sorf/`) | Cetveli gezme, önleme göre süzme, Excel |
| Oyunlar (`oyunlar/`) | Tarife ve vergi alıştırmaları |

## Verinin kuralları

- Veri yalnız resmî kaynaktan alınır; her kayıt kaynağı ve kontrol tarihiyle durur.
- Bilinmeyen oran sıfır sayılmaz. Bir yılın oranı başka yıla taşınmaz.
- Gerçek yolcu, beyanname, kimlik veya kurum içi veri girilmez.

Yanlış veya eksik bir şey görürseniz [bildirin](https://github.com/ridopasha21/Sawmua/issues/new?template=hata-bildir.yml).

## Projeyi sürdürecek kişi için

`main` dalı doğrudan canlı sitedir (GitHub Pages; derleme adımı yok).

1. Çalışma kuralları ve veri betikleri: [CLAUDE.md](CLAUDE.md)
2. Yıl sonunda yeni cetvel ve kararların işlenmesi: [docs/yillik-guncelleme.md](docs/yillik-guncelleme.md)
3. İstekler ve alınan kararlar: [docs/kullanici-istekleri.md](docs/kullanici-istekleri.md)
4. Değişiklik geçmişi: [CHANGELOG.md](CHANGELOG.md)

Günlük takip (elle de çalışır): `python3 scripts/rg-takip.py --geri 1` ve `python3 scripts/kaynak-takip.py`.

## Yerelde açma ve test

Node.js 22 veya üzeri ve Python 3 gerekir.

```sh
python3 -m http.server 8080 --bind 127.0.0.1   # http://127.0.0.1:8080
npm ci
npx playwright install chromium
npm test                                        # birim ve tarayıcı testleri
```

Yalnız birim testleri `npm run test:unit`, yalnız tarayıcı testleri `npm run test:e2e`. Uyumlu bir Chromium kuruluysa yolu `CHROMIUM_EXECUTABLE` ile verilebilir. Testler canlı siteye bağlanmaz. Aynı testler her PR’da ve `main` güncellenince GitHub Actions’ta da çalışır.
