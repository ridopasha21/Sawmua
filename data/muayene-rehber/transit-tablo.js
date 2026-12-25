// Karşılaştırma ve zaman çizelgesi. Değerler transit-kaynak.js’teki resmî metinlerden alınmıştır.
export const TRANSIT_KARSILASTIRMA = {
  baslik: 'Ulusal transit, ortak transit ve TIR yan yana',
  sutunlar: ['Ulusal transit', 'Ortak transit', 'TIR'],
  satirlar: [
    ['Belge', 'TRB, TR sembolü', 'TRB, T1, T2 veya T', 'TIR karnesi', 'gy:m.213/1'],
    ['Nerede?', 'Türkiye Gümrük Bölgesi içinde', 'Sözleşmeye taraf ülkeler arasında', 'En az bir sınır geçilerek, taraf ülkeler arasında', 'tirt:m.23/4'],
    ['Teminat', 'Bireysel veya kapsamlı, nakit olabilir', 'Bireysel veya kapsamlı, nakit olmaz', 'Karne ve kefil kuruluş, ayrıca teminat yok', 't4:m.4/1'],
    ['Azami süre', '120 saat (yaz), 168 saat (kış)', 'En az 5 gün, Ek-13 tablosu', '120 saat (yaz), 168 saat (kış)', 't4:m.25/3'],
    ['Transit idaresi', 'Belirlenmez', 'Sınır geçişi IE118 ile kaydedilir', 'Giriş ve çıkış idaresi karneyi işler', 't4:m.32/3'],
    ['Varışta eksik', 'Hareket idaresine bildir, 28+28 gün ispat', 'Mühür sağlamsa sonlandır ve bildir, bozuksa tahsil et', 'Şartlı ibra, 3+3+1 ay ispat', 'gy:m.239/1-a'],
    ['Varışta fazla', 'Ayır, 28+28 gün ispat', 'Ulusal transit gibi (GY m.240/2)', 'Şartlı ibra, 3+3+1 ay ispat', 'gy:m.239/2-a'],
    ['Kapatan', 'Hareket idaresi ibra eder', 'Hareket idaresi ibra eder', 'Volet-2 onayı, takibi giriş veya hareket idaresi yapar', 't4:m.40/1'],
  ],
};

export const TRANSIT_CIZELGE = {
  baslik: 'Zaman çizelgesi: hareketten tahsilata',
  adimlar: [
    ['Beyan', 'IE015, IE928', 'LRN alınır. Eşya sonra gelecekse 30 gün içinde IE170.', 't4:m.17/3'],
    ['Kabul', 'IE028', 'MRN verilir. Ret IE016 ile bildirilir.', 't4:m.20/2'],
    ['Kontrol ve teminat', 'IE203', 'A1 veya A2 sonucu, teminat onayı, mühür ve süre.', 't4:m.23/1'],
    ['Serbest bırakma', 'IE001, IE050', 'Süre, aracın sevk saatinden başlar.', 't4:m.25/4'],
    ['Yolda', 'IE180, IE118', 'Olay derhal en yakın gümrüğe bildirilir. Sınır geçişi kaydedilir.', 't4:m.30/1'],
    ['Varış', 'IE006', 'Aynı gün gönderilir. Transit işlemi sonlanır.', 't4:m.35/1'],
    ['Kontrol sonucu', 'IE018', 'Aynı gün veya ertesi iş günü. İstisnaen üç takvim günü.', 't4:m.37/3'],
    ['İbra', 'Hareket idaresi', 'Bilgiler uyuşuyorsa gecikmeden. Bireysel teminat çözülür.', 't4:m.40/1'],
    ['Haber gelmezse', 'IE094, IE142', 'Süre dolunca veya IE006’dan altı gün sonra durum sorulur, en geç yedi günde araştırma.', 't4:m.45/1'],
    ['Yükümlüye sorgu', 'IE140', 'Araştırmaya 28 gün cevap yoksa. Yükümlüye de 28 gün.', 't4:m.45/3'],
    ['Karar', '6 ay', 'İbra veya tahsilat.', 't4:m.49/1'],
    ['Kefile bildirim', '9 ay', 'Süre, eşyanın sunulması gereken tarihten sayılır.', 't4:m.53/1'],
  ],
};

export const TRANSIT_GOREV = {
  baslik: 'Kim ne yapar? Muayene memurunun payı',
  sutunlar: ['Muayene memuru', 'Kabul ve tescil', 'Gözetim', 'Teminat', 'Karar'],
  satirlar: [
    ['Hareket', 'Eşya, kap, taşıt ve 6’lı kodu kontrol eder, A1 veya A2’ye dayanak tespiti yazar', 'Beyanı ve belgeleri kabul veya reddeder', 'Mühür ve sahadan çıkış', 'Yeterliliği ve GRN’yi onaylar', 'Serbest bırakma ve güzergâh: hareket idaresi', 't4:m.29/1'],
    ['Yolda', 'Aktarma ve muayenede eşyayı tespit eder', 'Olay kaydını sisteme girer', 'Aktarmaya nezaret eder, yeni mühür takar', 'Değişiklik yoksa işlem yapmaz', 'Devam veya durdurma: olay kaydı idaresi', 't4:m.30/3'],
    ['Varış', 'Mühür, sayım, tartım, cins. A1, A2 veya B1 tespiti', 'IE006 varış kaydı', 'Sahaya giriş, depoya alınan fazla eşya', 'Bu aşamada işlem yapmaz', 'Süre aşımı ve fark cezası: idare amiri', 't4:m.37/1'],
    ['İbra ve takip', 'Eski tespit ve sayım kaydını sunar', 'Araştırma yazışması', 'Boşaltma ve saha kayıtları', 'Teminatı çözer veya kefile bildirir', 'İbra veya tahsilat: hareket idaresi', 't4:m.40/1'],
  ],
  not: 'Tebliğ görevi hareket, transit ve varış idaresine verir. Birimler arasındaki dağılım tipik uygulamayı anlatır, idarenin kendi iş bölümü esastır.',
};
