// Ana sayfaya alınan, muayene açısından önemli ve resmî kaynağı doğrulanmış değişiklikler.
// Künye, özet, tarih ve resmî bağlantı mevzuat dizininden gelir; burada yeniden tutulmaz.
// Tarife bağlantısı yalnız GTİP ve hedef tarihteki yerel tarife cetveli doğrulandıysa eklenir.
export const GUNDEM_SECIMI = Object.freeze([
  { belge: '2026-32', tarih: '2026-12-17', baslik: 'Doğal çiçek soğanları: 2027 ihracat listesi',
    kapsam: 'Doğal çiçek soğanları ve Tebliğ’de belirtilen salepgiller. Yalnız ihracat.',
    kontrol: 'Latince türü ve Ek-1 sütununu eşleştir; gerekiyorsa kota, ihraç izni ve CITES belgesini kontrol et.' },
  { belge: '12131', tarih: '2026-12-16', baslik: 'Motorin ve benzinde maktu ÖTV değişti',
    kapsam: 'Kararda sayılan motorin, 95 ve 98 oktan benzin GTİP’leri.',
    kontrol: 'Beyandaki ürün türünü ve litreyi, vergiyi doğuran aşamayı ve Karar’ın yürürlük tarihini kontrol et. Sawmua’nın otomatik tutarı doğrulanmadı.',
    tarifeGtip: '2710.12.45.00.11' },
  { belge: '220', tarih: '2026-12-15', baslik: 'Pilde otomotive özel iki gümrük idaresi eklendi',
    kapsam: 'Otomotiv sanayiinde faaliyet gösteren firmaların imalat veya montaj için ithal ettiği tebliğ kapsamındaki pil ve akümülatörler.',
    kontrol: 'Firmanın faaliyetini ve eşyanın imalat veya montaj için geldiğini doğrula. Bu istisnayı tüm pil ithalatına uygulama.' },
  { belge: '12129', tarih: '2026-12-13', baslik: 'Malt birasında asgari maktu ÖTV değişti',
    kapsam: '2203.00 pozisyonundaki malttan üretilen biralar (ÖTV III/A).',
    kontrol: 'Malın tarifesini, litreyi, alkol derecesini ve vergiye esas tarihi kontrol et. Nispi oranla asgari maktu tutarı karıştırma.' },
]);
