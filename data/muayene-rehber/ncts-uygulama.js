// Yükümlü ekranını, eski memur ekranını ve güncel işlem usulünü birbirinden ayır.
const kaynak = (id,title,url,provision,scope) => ({ id,title,url,provision,scope,checked:'2026-12-25' });
export const NCTS_KAYNAK = [
  kaynak('n5-yuk','NCTS Faz-5 Yükümlü Kullanım Kılavuzu · Kasım 2024 v1.0',
    'https://ggm.ticaret.gov.tr/data/672e1d7c13b8766d50ed5455/Y%C3%BCk%C3%BCml%C3%BC%20kk%20NCTS%20Faz%205%20Y%C3%BCk%C3%BCml%C3%BC%20Kullan%C4%B1m%20K%C4%B1lavuzu.pdf',
    'Bölüm 3, 4, 5 ve 6 · s.12–56','Kamuya açık Faz-5 yükümlü ekranlarını gösterir. Kurum içi muayene memuru profilini veya Faz-6 iş akışını doğrulamaz.'),
  kaynak('ncts-memur-2013','NCTS Memur İşlemleri Kılavuzu · BİLGEv2, 12.12.2013',
    'https://ticaret.gov.tr/data/5d5bf04f13b8763bd0540a6b/ncts%20memur%20i%C5%9Flemleri%20k%C4%B1lavuzu.pdf',
    's.26, 28–31 · varış ve uyuşmazlık kaydı','Eski ekranlara ilişkin örnektir. Menü, düğme, profil ve statü adlarını güncel Faz-5/Faz-6 kurum ekranında geçerli kabul etme.'),
];
const doc = (name,status,reason) => ({ name,status,reason });
export const NCTS_DERS = [
  {
    id:'bilge-ncts',title:'BİLGE / NCTS: kılavuzlara göre işlem adımları',refs:['n5-yuk','ncts-memur-2013','n5','ct'],
    intro:'Kılavuzlar iki ayrı kullanıcıya hitap eder. 2024 Faz-5 kılavuzu yükümlünün E-Portal işlemlerini gösterir. Kamuya açık memur kılavuzu 2013 BİLGEv2 sürümüne aittir. Aşağıdaki menü örneklerini bu ayrımı gözeterek oku.',
    steps:[
      'Yükümlü, yetkili firma hesabından E-Portal’da NCTS’ye girer. Hareket tarafında beyanı oluşturur; idare, teminat, sevkiyat, taşıma ekipmanı, kalem ve kap bilgilerini kontrol eder. Yetkisine göre normal ya da basitleştirilmiş usulde gönderim yapar (Faz-5 kılavuzu bölüm 1–3).',
      'Yetkili yükümlü, Varış Bildirme İşlemleri menüsünde transit beyanını MRN ile arar. Yeni Varış Bildirimi ekranında beyannameyi, işlem türünü, fiilî varış idaresini ve boşaltma yerini karşılaştırır; gönderim kaydını kontrol eder (bölüm 5, s.50–54).',
      'Boşaltma yetkisi ve izni doğrulandıktan sonra yetkili yükümlü Boşaltma İşlemleri bölümünden beyanı açar, yeri seçer ve tespit ettiği farkı Boşaltma Bulguları alanına girer. Kılavuzdaki bu bildirim IE044’tür; idarenin kontrol sonucu veya ibra mesajı değildir (bölüm 6, s.54–56).',
      'Muayene görevlisi kalem, kap, miktar ve mühür kontrollerinin sonucunu yetkili profili üzerinden kaydeder. 2013 ekran örneğinde “Kontrol Et” üzerinden beyan açılır. Kaleme ilişkin tespit “Uyuşmazlık Bildir” ile, beyannamenin geneline ilişkin tespit varış genel kontrolünde ayrı yer alır. Kontrol sonucu, tespitler kaydedildikten sonra işlenir. Kullanılacak güncel menüyü ve yetkili profili işlem idaresinin talimatından doğrula (2013 kılavuzu s.26, 28–31).',
      'Varış bildiriminin, yükümlü boşaltma bulgusunun, idarenin kontrol sonucunun ve hareket idaresindeki ibra durumunun ayrı kayıtlar olduğunu doğrula. Bir kaydın bulunması, diğer işlemlerin tamamlandığı anlamına gelmez.',
    ],
    expert:'Faz-5 kılavuzundaki düğmeler yalnız kılavuzda anlatılan yükümlü profillerini gösterir. 2013 memur kılavuzundaki statü ve uyuşmazlık ekranları güncel üretim ekranı olarak doğrulanmadı. Faz-6 ve emniyet-güvenlik/ENS için güzergâhı ve güncel resmî duyuruyu ayrı ayrı kontrol et.',
    docs:[doc('Transit beyanı ve hareket/varış kayıtları','required','İşlem ve bildirim kayıtlarını yetkili sistemde ayrı göster.'),doc('Tesis, antrepo veya izinli gönderici yetkisi','conditional','Yükümlü kılavuzundaki ilgili ekranlar rol ve tesise bağlıdır.'),doc('2013 ekran çıktısı','irrelevant','Bugünkü kurum ekranındaki işlemi veya yetkiyi kanıtlamaz.')],
    roles:'Yükümlü, yetkisi kapsamındaki bildirimleri gönderir. Muayene görevlisi fiilî farkı tespit eder. Varış ve hareket idareleri kendi kontrol, araştırma ve ibra kayıtlarını tamamlar.',
    next:'Güncel memur profilindeki menü/alanları işlem idaresinin talimatıyla doğrula; hangi bildirimin kim tarafından ve hangi aşamada gönderildiğini dosyada belirt.',
    mistakes:['Yükümlü IE044 mesajını memurun kontrol sonucu saymak.','2013 düğmesini bugünkü canlı ekrana aynen uygulamak.','Varış bildirimi gönderildi diye boşaltma izni veya ibra varmış gibi hareket etmek.'],
  },
];
