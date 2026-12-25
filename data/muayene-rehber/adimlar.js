// Başlıklar mevcut ders adımlarını özetler; mevzuat veya karar kuralı eklemez. İhracat derslerinin başlıkları kendi dosyasındadır (`basliklar`).
export const ADIM_BASLIKLARI = {
  'bilge-ncts': ['Beyanı ve hareket kaydını aç', 'Varış bildirimi', 'Boşaltma ve fark bildirimi', 'İdarenin muayene sonucu', 'Sonlandırma ve ibra'],
  'kap-farki': ['Tespitin aşamasını belirle', 'Kap ve eşya farkını ayır', 'Mühür ve tutanak', 'Yükümlü bildirimi ile muayene farkı', 'Ulusal transitte kap eksiği', 'Ortak transitte kap eksiği', 'Kap fazlası ve eşyanın cinsi'],
  temel: ['Önce transit türünü belirle', 'Ulusal ve ortak transiti ayır', 'TIR Karnesini ayrı değerlendir', 'İdarelerin ve tarafların rolü'],
  ncts: ['Taslak, tescil ve MRN', 'Hareket ve sevk kayıtları', 'Varış ve kontrol sonuçları', 'Faz farkı ve kılavuz sınırı'],
  hareket: ['Beyanı ve tarafları doğrula', 'Eşya, araç ve konteyner', 'GTİP ve kısıtlamalar', 'Teminat, süre ve mühür', 'Muayene sonucu ve sevk'],
  yol: ['Sınır geçiş kaydı', 'Yolda olay çıkarsa', 'Yetkili idare ve bildirim', 'Aktarma veya devam koşulları'],
  varis: ['Sunum yeri, zamanı ve MRN', 'Orijinal mühür ve müdahale kaydı', 'Sayım, tartım ve ayniyet', 'Bulgu ve uyuşmazlık kaydı', 'Teslim ve sonraki rejim'],
  ibra: ['Hareket ve varış kaydını karşılaştır', 'Beklenen bildirim gelmediyse', 'Alternatif ispat', 'Uyuşmazlık ve sorumluluk'],
  teminat: ['Teminat türü ve kapsamı', 'GRN ve kullanılabilir tutar', 'Karşılanması gereken tutar', 'İndirim veya vazgeçme izni', 'Teminat yeterli değilse'],
  usulsuzluk: ['Olayı ve aşamayı kaydet', 'Farkı deliliyle belirt', 'Doğal kayıp iddiası', 'Süre aşımı veya mühür olayı', 'Bildirim, tahsil ve yaptırımı ayır'],
  tir: ['Karne ve manifesto', 'Yük bölmesi ve onay', 'Hareket, transit ve varış', 'Olay, tutanak ve mühür kaydı'],
  basitlestirme: ['İzni ve yetki kapsamını kontrol et', 'İzinli göndericide hareket', 'Mühür ve teminat kolaylıkları', 'İzin dışında genel usul'],
};

export const HIZLI_KONULAR = {
  ihracat: [['kesin','Kesin ihracat'], ['dir','DİİB / Dİİ'], ['dir-kapatma','Kapatma ve teminat'], ['hir-tamir','Tamir ve garanti'], ['gecici','Geçici ihracat'], ['geri','Geri gelen eşya']],
  transit: [['hareket','Hareket'], ['varis','Varış ve mühür'], ['kap-farki','Kap farkı'], ['usulsuzluk','Usulsüzlük'], ['bilge-ncts','NCTS kılavuzu'], ['ibra','İbra']],
};

// Bilginin verildiği adımda, daha önce rehberde doğrulanmış hükme kısa atıf.
export const ADIM_DAYANAKLARI = {
  'kap-farki': {
    4: ['gy-kap', 'Gümrük Yönetmeliği m.239/1-a',
      'Ulusal transitte, varışta aynı cinsten serbest dolaşımda olmayan eşya eksikse varış idaresi hareket idaresine uyuşmazlık bildirir. Rejim hak sahibi, eksik yüklemeyi veya yanlış beyanı bildirimden itibaren 28 günde ispatlar. Yazılı başvuruyla 28 gün daha verilebilir. Aynı fıkranın (b) bendindeki özel ödeme yolu ayrıdır.'],
    5: ['gy-kap', 'Gümrük Yönetmeliği m.240/1-a ve b',
      'Fıkranın şartları karşılanıyorsa ve orijinal mühür sağlamsa varış idaresi işlemi sonlandırır ve hareket idaresine uyuşmazlığı, çözümü beklemeden bildirir. Bu, ibra değildir. Mühür sağlam değilse veya boşaltma/değiştirme kanısı oluşmuşsa (b) bendinin ve atıf yaptığı kanun hükmünün şartlarını ayrı değerlendir.'],
    6: ['gy-kap', 'Gümrük Yönetmeliği m.239/2 ve m.240/2',
      'Ortak transitte aynı cinsten fazla eşya için m.240/2, m.239/2’ye gönderme yapar. Fiilî miktarı ve eşyanın cinsini tutanakta ayır. Eşyanın Türkiye’de kalacağı ya da yurt dışına çıkacağı duruma göre ilgili bendi kontrol et.'],
  },
};
