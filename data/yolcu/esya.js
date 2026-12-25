// Yolcu beraberi eşya: Ek-9 sınırları ve eşya grupları.
// Ek-9 miktarları: 2009/15481 sayılı Karar Ek-9 (Bakanlık SSS’deki güncel metin, 3.3.2026; Bakanlık açıklaması 27.6.2026).
// Bitkisel ürün miktarları Bakanlık SSS ve açıklamasındandır (bağlayıcı norm değil; uygulamayı gösterir).
// “gosterge” alanları ticari mahiyet değerlendirmesine yardım eden açıklamalardır; bağlayıcı adet eşiği değildir.

// Ek-9 (A) ve (B) satırları. sinir: sayı; birim; grup: aynı hakkı paylaşan satırlar; yas: muafiyet için asgari yaş.
export const EK9 = Object.freeze([
  { id: 'sigara', ad: 'Sigara', bolum: 'A', sinir: 600, birim: 'adet', yas: 18, otv3: true },
  { id: 'sigarillo', ad: 'Sigarillo (her biri en çok 3 gr)', bolum: 'A', sinir: 100, birim: 'adet', yas: 18, otv3: true },
  { id: 'puro', ad: 'Puro', bolum: 'A', sinir: 50, birim: 'adet', yas: 18, otv3: true },
  { id: 'kiyilmis', ad: 'Kıyılmış tütün (200 yaprak sigara kâğıdıyla)', bolum: 'A', sinir: 250, birim: 'gr', yas: 18, otv3: true },
  { id: 'pipo', ad: 'Pipo tütünü', bolum: 'A', sinir: 250, birim: 'gr', yas: 18, otv3: true },
  { id: 'alkol-yuksek', ad: 'Alkol derecesi %22’yi geçen alkollü içki', bolum: 'A', sinir: 1, birim: 'litre', yas: 18, otv3: true },
  { id: 'alkol-dusuk', ad: 'Alkol derecesi %22’yi geçmeyen alkollü içki', bolum: 'A', sinir: 2, birim: 'litre', yas: 18, otv3: true },
  { id: 'parfum', ad: 'Kolonya, parfüm, lavanta, esans veya losyon', bolum: 'A', sinir: 600, birim: 'ml' },
  { id: 'cilt-bakim', ad: 'Cilt bakım ürünü ve makyaj malzemesi', bolum: 'A', sinir: 5, birim: 'adet' },
  { id: 'cay', ad: 'Çay', bolum: 'A', sinir: 1, birim: 'kg' },
  { id: 'hazir-kahve', ad: 'Çözülebilir hazır kahve', bolum: 'A', sinir: 1, birim: 'kg' },
  { id: 'kahve', ad: 'Kahve', bolum: 'A', sinir: 1, birim: 'kg' },
  { id: 'cikolata', ad: 'Çikolata', bolum: 'A', sinir: 1, birim: 'kg', grup: 'tatli' },
  { id: 'seker', ad: 'Şekerden mamul yiyecek', bolum: 'A', sinir: 1, birim: 'kg', grup: 'tatli' },
  { id: 'telefon', ad: 'Cep telefonu (kimlik numarasına kayıtlı hatla, üç takvim yılında 1)', bolum: 'B', sinir: 1, birim: 'adet', ozel: 'telefon' },
  { id: 'televizyon', ad: 'Televizyon (55 ekrana kadar)', bolum: 'B', sinir: 1, birim: 'adet' },
  { id: 'kamera', ad: 'Video kamera', bolum: 'B', sinir: 1, birim: 'adet' },
  { id: 'fotograf', ad: 'Fotoğraf makinesi', bolum: 'B', sinir: 1, birim: 'adet' },
  { id: 'bilgisayar', ad: 'Dizüstü bilgisayar veya PC', bolum: 'B', sinir: 1, birim: 'adet' },
  { id: 'gps', ad: 'GPS yön bulma cihazı', bolum: 'B', sinir: 1, birim: 'adet' },
  { id: 'radyo', ad: 'Radyo veya radyo-teyp', bolum: 'B', sinir: 1, birim: 'adet' },
  { id: 'oynatici', ad: 'Ses ve görüntü kaydedici veya oynatıcı', bolum: 'B', sinir: 1, birim: 'adet' },
  { id: 'oyun', ad: 'Elektronik oyun aleti (konsol)', bolum: 'B', sinir: 1, birim: 'adet' },
  { id: 'muzik-aleti', ad: 'Elde taşınabilir müzik aleti (birer adet, toplam en çok 3)', bolum: 'B', sinir: 3, birim: 'adet' },
  { id: 'kucuk-ev', ad: 'Küçük ev aleti (her birinden birer adet)', bolum: 'B', sinir: 1, birim: 'adet' },
  { id: 'evcil', ad: 'Evcil hayvan (kedi, köpek, kuş)', bolum: 'B', sinir: 2, birim: 'adet', ozel: 'veteriner' },
  { id: 'akvaryum', ad: 'Akvaryum balığı', bolum: 'B', sinir: 10, birim: 'adet', ozel: 'veteriner' },
  { id: 'ilac', ad: 'Şahsi tedavide kullanılan ilaç', bolum: 'B', sinir: null, birim: 'makul miktar', ozel: 'recete' },
]);

// Ek-9 dışında kalan eşya grupları: hediyelik eşya (430/150 Avro) ve tek ve maktu vergi kuralına girer.
// gosterge: ticari mahiyette dikkate alınacak eşya grubuna özgü hususlar (adet eşiği değildir).
export const GRUPLAR = Object.freeze([
  { id: 'giyim', ad: 'Giyim ve ayakkabı', gosterge: 'Aynı modelin farklı bedenleri, etiketli ve askılı ürün, seri halinde aynı renk ve kalıp ticari göstergedir; yolcunun ve ailesinin bedenlerine uyan farklı ürünler kişisel kullanıma işaret eder.' },
  { id: 'canta', ad: 'Çanta ve deri ürünleri', gosterge: 'Aynı modelden birden çok, mağaza etiketli ve kutulu ürün ticari göstergedir; tek ve kullanılmış ürün kişisel kullanıma işaret eder.' },
  { id: 'saat', ad: 'Kol saati ve akıllı saat', gosterge: 'Aynı modelden birden çok saat güçlü ticari göstergedir; farklı modellerin her biri için kullanım açıklaması ve kıymet belgesi istenir. Yüksek kıymet tek başına ticari mahiyet kanıtı değildir.' },
  { id: 'elektronik', ad: 'Diğer elektronik eşya (tablet, kulaklık, akıllı saat aksesuarı vb.)', gosterge: 'Ek-9’da ismen yer alan cihazlarda birer adet sınırı vardır; listede olmayan cihazlar hediyelik eşya kıymetine girer. Aynı modelden çok sayıda, kapalı kutu ürün ticari göstergedir.' },
  { id: 'kozmetik', ad: 'Kozmetik (Ek-9 sınırı dışı)', gosterge: 'Tester ürünler, aynı üründen çok sayıda bulunması ve koliyle ambalajlama ticari mahiyet göstergeleridir.' },
  { id: 'gida', ad: 'Gıda (Ek-9 dışı)', gosterge: 'Bitkisel ürünlerde Bakanlık uygulamasında taze ve kuru meyve-sebze 3 kg, diğer bitkisel ürünler 1 kg’a kadar muaf; üzeri ticari kabul edilir (SSS 13, açıklama 27.6.2026). Et ve süt ürünleri kişisel sevkiyat olarak getirilemez (SSS 13, Tarım ve Orman Bakanlığının 2012/11 sayılı Tebliğine atıfla).' },
  { id: 'ziynet', ad: 'Altın ve mücevher (ziynet eşyası)', gosterge: '32 sayılı Karar m.7/5: kendine ait, ticari amaç taşımayan ve değeri 15.000 ABD dolarını aşmayan ziynet eşyası getirilebilir. Aynı modelden çok sayıda bilezik veya etiketli takı ticari göstergedir.' },
  { id: 'kulce', ad: 'Külçe veya gram altın (işlenmemiş)', gosterge: '32 sayılı Karar m.7/2-b: işlenmemiş kıymetli maden yalnız Merkez Bankası ve aracı kuruluşlarca ithal edilir; yolcunun getirmesi bu Karara göre mümkün değildir.' },
  { id: 'oyuncak', ad: 'Oyuncak', gosterge: 'Çocuk yolcuya ait oyuncak Ek-9 (B) kapsamındadır; aynı oyuncaktan kolilerce ürün ticari göstergedir.' },
  { id: 'biblo', ad: 'Hediyelik biblo, heykel, süs eşyası', gosterge: 'Seri üretim, aynı modelden çok sayıda ürün ticari göstergedir. Antika ve kültür varlığı niteliği ayrıca değerlendirilir.' },
  { id: 'antika', ad: 'Antika ve sanat eseri', gosterge: 'Kültür varlığı niteliği ve izin durumu özel mevzuata göre değerlendirilir; bu site bu konuda kural üretmez.' },
  { id: 'numune', ad: 'Ticari numune', gosterge: 'Yolcu beraberi numune Yolcu Beraberi Numune, Sergi ve Fuar Eşyası Beyan Formu ile beyan edilebilir (GY m.169/2).' },
  { id: 'drone', ad: 'İnsansız hava aracı (drone)', gosterge: 'Ek-9’da yer almaz; hediyelik eşya kıymetine girer. Kullanımına ilişkin kayıt ve izinler gümrük dışı mevzuatın konusudur.' },
  { id: 'spor', ad: 'Spor ekipmanı (Ek-9 dışı)', gosterge: 'Ek-9’da yolcunun tek başına kullanabileceği birer adet spor aleti vardır; aynı aletten birden çok ticari göstergedir.' },
  { id: 'elektronik-sigara', ad: 'Elektronik sigara ve likitleri', gosterge: 'Ek-9’da yer almaz. Ticari olmayan miktarda getirilmesine ilişkin özel mevzuat bu sitede doğrulanmadı; el konulan ürünlerin imhası 5607 m.11/5’te düzenlidir.' },
  { id: 'diger', ad: 'Diğer eşya', gosterge: 'Eşyanın türüne, miktarına ve kullanım amacına göre değerlendirilir.' },
]);

// Hediyelik eşya ve tek ve maktu vergi sınırları (2009/15481 m.61–63). Avro cinsinden; kur kullanıcıdan alınır.
export const SINIRLAR = Object.freeze({ hediyelik: 430, hediyelikCocuk: 150, cocukYas: 15, tekMaktuUst: 1500, karaKapisiAylik: 10 });
export const TEK_MAKTU = Object.freeze({ ab: 30, diger: 60, otv4Ilave: 20, dayanak: '2009/15481 sayılı Karar m.62/1 (7.1.2026, 10813)', yururluk: '2026-01-07' });

// Yıllık değişen tutarlar: yalnız doğrulanan yıl için. Başka yılda “doğrulanmadı”.
export const YILLIK = Object.freeze({
  telefonHarci: { 2026: { tutar: 54258, kaynak: 'Ticaret Bakanlığı Yolcu Muafiyetleri SSS 9 (492 sayılı Harçlar Kanunu 8 sayılı tarife VIII)' } },
});

// Avrupa Birliği üyeleri (tek ve maktu vergide %30 oranı yalnız AB ülkelerinden doğrudan gelen eşyaya).
export const AB = Object.freeze(['Almanya', 'Avusturya', 'Belçika', 'Bulgaristan', 'Çekya', 'Danimarka', 'Estonya', 'Finlandiya', 'Fransa', 'Hırvatistan', 'Hollanda', 'İrlanda', 'İspanya', 'İsveç', 'İtalya', 'Güney Kıbrıs Rum Yönetimi', 'Letonya', 'Litvanya', 'Lüksemburg', 'Macaristan', 'Malta', 'Polonya', 'Portekiz', 'Romanya', 'Slovakya', 'Slovenya', 'Yunanistan']);
