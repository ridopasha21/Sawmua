import { TRANSIT_BASLIK, TRANSIT_DAYANAK } from './transit-dersler.js';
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
  ...TRANSIT_BASLIK,
};

export const HIZLI_KONULAR = {
  ihracat: [['kesin','Kesin ihracat'], ['dir','DİİB / Dİİ'], ['dir-kapatma','Kapatma ve teminat'], ['hir','HİR ve tamir'], ['gecici','Geçici ihracat'], ['geri','Geri gelen eşya']],
  transit: [['temel','Türü bul'], ['hareket','Hareket'], ['varis','Varış'], ['muhur','Mühür'], ['sure','Süre aşımı'], ['kap-farki','Eksik ve fazla'], ['teminat','Teminat'], ['usulsuzluk','Usulsüzlükler'], ['ncts','NCTS mesajları'], ['tir','TIR']],
};

// Bilginin verildiği adımda, daha önce rehberde doğrulanmış hükme kısa atıf.
export const ADIM_DAYANAKLARI = {
  kesin: {
    4: ['ex-gy', 'Gümrük Yönetmeliği m.416–417',
      'M.416’ya göre kara ve demir yolunda fiilî çıkış veya serbest bölgeye giriş, deniz ve havada ise yüklü taşıtın hareketi esas alınır. Özel teslimler ayrıca düzenlenir. Tescili çıkış teyidi yerine kullanma. Beyanname açık kaldıysa m.417’deki süreyi ve uzatma kaydını ayrıca kontrol et.'],
  },
  'dir-kapatma': {
    0: ['ex-dir', 'DİR Tebliği (2006/12) m.38/2',
      'Süresinde tescil, beyannamenin belge veya izin kapsamında değerlendirilmesini sağlar. Taahhüdün kapatılması için ihracatın fiilen gerçekleştiği de tespit edilmelidir.'],
    1: ['ex-dir', 'DİR Tebliği (2006/12) m.37/1',
      'Genel başvuru süresi belge veya izin bitiminden itibaren üç aydır. DİİB için Ek-3 ile yetkili bölge müdürlüğüne, Dİİ için Ek-4 ile ilgili gümrük idaresine başvurulur. Bu süre, belge kapsamında yeni beyan verme süresi değildir.'],
    2: ['ex-dir', 'DİR Tebliği (2006/12) m.38/1',
      'Belgeler süresinde verilmemiş veya eksikse yetkili birim firmaya bir aylık tamamlama süresi bildirir. Eksik giderilmezse dosya, m.45 de dikkate alınarak mevcut belgelerle sonuçlandırılır.'],
    3: ['ex-dir', 'DİR Tebliği (2006/12) m.36',
      'Kısmi iade, şartlı muafiyette gerçekleşen ihracata karşılık gelen kısım için değerlendirilir. Toplam verginin %90’ı aşılmaz. M.9 kapsamındaki indirimli teminatla yapılan ithalatta kısmi iade yapılmaz.'],
    4: ['ex-dir', 'DİR Tebliği (2006/12) m.36/4',
      'Kısmi iadeden sonra kalan teminatın iadesi, ihracat taahhüdünün kapatılmasından sonra değerlendirilir. Kısmi iade kaydı, kapatma kararının yerine geçmez.'],
  },
  hir: {
    4: ['ex-hir', 'Gümrük Kanunu m.141–143',
      'M.141 genel fark yöntemini düzenler. M.142’de bedelsiz tam muafiyet için garanti, kanuni yükümlülük veya imalat hatası nedeniyle bedelsiz tamir ispatlanır. Kusur ilk ithalatta zaten dikkate alınmışsa bu muafiyet uygulanmaz. Bedelli tamirde m.143 ve tamir masrafına ilişkin şartlar ayrıca incelenir.'],
  },
  geri: {
    1: ['ex-return', 'Gümrük Kanunu m.168/1',
      'Serbest dolaşımda ihraç edilen eşya, kural olarak üç yıl içinde geri dönüp yeniden serbest dolaşıma girerse ve beyan sahibi talep ederse ithalat vergisi muafiyeti değerlendirilir. Süreyi, önceki ihracat kaydını ve varsa uzatma dayanağını kontrol et.'],
    2: ['ex-return', 'Gümrük Kanunu m.169',
      'Muafiyette ihracat sırasındaki ayniyetin değişmemesi esastır. İade yazısı tek başına yeterli değildir. Seri numarası veya diğer ayırt edici kayıtlarla önceki ihracat kaydını karşılaştır ve varsa özel hâlleri ayrıca incele.'],
  },
  ...TRANSIT_DAYANAK,
};
