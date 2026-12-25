// Başlıklar mevcut ders adımlarını özetler; mevzuat veya karar kuralı eklemez.
export const ADIM_BASLIKLARI = {
  kesin: ['Tescil ve temsil', 'Eşya ile belgeleri karşılaştır', 'Yasak ve ön izinleri kontrol et', 'Muayene sonucunu kaydet', 'Fiilî çıkışı ve kapanışı ayır'],
  dir: ['DİİB veya Dİİ kaydını aç', 'Beyan kalemini belgeyle eşleştir', 'Belge süresi ve teminat', 'Sarfiyat ve üretim kayıtları', 'Eşdeğer eşya ve önceden ihracat', 'Fiilî ihracat ve taahhüt kaydı'],
  'dir-kapatma': ['Süre ve gerçekleşen ihracat', 'Kapatma başvurusu nereye yapılır?', 'Dosyada eksik varsa', 'Kısmi teminat iadesi', 'Kalan teminatın çözümü', 'Taahhüt ihlali ihtimali'],
  hir: ['İlk çıkış kaydını bul', 'Ayniyeti doğrula', 'Tamir faturası ve garanti', 'Farklı seri numarası varsa', 'Vergi hükmünü belirle'],
  gecici: ['Gönderim amacı ve dönüş planı', 'Çıkışta ayniyet kaydı', 'ATA Karnesi varsa', 'Geri giriş veya kesin ihracat'],
  geri: ['İlk ihracat ve iade nedeni', 'Muafiyet talebi ve süre', 'Ayniyet ve miktar', 'Tamir veya değişim varsa', 'Önceki ihracat avantajları'],
  'zati-bedelsiz': ['Eşyanın gönderim amacını ayır', 'Eşya listesi ve kıymet', 'Beyan ve izin usulü', 'Yerleşim değişikliği veya geçici çıkış'],
  diger: ['Konsinye satış', 'Kayıt ve ön izin farkı', 'Ticari kiralama belgeleri', 'İhracat sayılan satış ve teslimler', 'Yerinde gümrükleme ve izinli gönderici'],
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
  ihracat: [['kesin','Kesin ihracat'], ['dir','DİİB / Dİİ'], ['dir-kapatma','Kapatma ve teminat'], ['hir','HİR ve tamir'], ['gecici','Geçici ihracat'], ['geri','Geri gelen eşya']],
  transit: [['hareket','Hareket'], ['varis','Varış ve mühür'], ['kap-farki','Kap farkı'], ['usulsuzluk','Usulsüzlük'], ['bilge-ncts','NCTS kılavuzu'], ['ibra','İbra']],
};

// Bilginin verildiği adımda, daha önce rehberde doğrulanmış hükme kısa atıf.
export const ADIM_DAYANAKLARI = {
  kesin: { 4: ['ex-gy', 'Gümrük Yönetmeliği m.415–417'] },
  'dir-kapatma': { 1: ['ex-dir', 'DİR Tebliği (2006/12) m.37'], 2: ['ex-dir', 'DİR Tebliği (2006/12) m.38'], 3: ['ex-dir', 'DİR Tebliği (2006/12) m.36'] },
  hir: { 4: ['ex-hir', 'Gümrük Kanunu m.141–143'] },
  geri: { 1: ['ex-return', 'Gümrük Kanunu m.168'] },
  'kap-farki': { 4: ['gy-kap', 'Gümrük Yönetmeliği m.239/1-a'], 5: ['gy-kap', 'Gümrük Yönetmeliği m.240/1'] },
};
