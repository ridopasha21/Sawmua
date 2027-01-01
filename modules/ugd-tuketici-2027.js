import { TUKETICI_2027, KONTROL_12 } from '../data/ugd-tuketici-2027.js';

const tablo = new Map(TUKETICI_2027.map(row => [row[0], row]));

export function tuketiciBul(kod) {
  const satir = tablo.get(kod);
  if (!satir) return [];
  const [, sira, ad, grup] = satir;
  const [amac, mevzuat, kontrol] = KONTROL_12[grup];
  const dezenfektan = grup === 'yuz' || grup === 'yuzey';
  return [{
    no: '2027/12',
    ad: 'Tüketici Ürünlerinin İthalat Denetimi Tebliği',
    url: 'https://www.resmigazete.gov.tr/eskiler/2026/12/20261231M4-38.pdf',
    kosul: 'Ek-1, sıra ' + sira + ' · ' + ad + (amac ? ' · ' + amac : ''),
    detay: [
      'İlgili mevzuat · ' + mevzuat,
      'Ek-1 kontrolü · ' + kontrol,
      'm.1, 3 ve 7 · Serbest Dolaşıma Giriş Rejimi kapsamındadır. Hariçte İşleme Rejimi uyarınca ihraç edilip geri gelen eşya kapsam dışıdır. Teknik düzenleme yoksa veya insan sağlığı ve güvenliğine ilişkin hüküm içermiyorsa Genel Ürün Güvenliği Yönetmeliği uygulanır. Ek-1’de olup ilgili mevzuat, standart veya hedeflenen denetim kapsamına girmeyen ürün için ithalatçı kapsam dışı beyanını TAREKS başvurusunda denetim birimine yapar.',
      'm.4–5 · ÜGD 2025/28 uyarınca TAREKS’te firma tanımı ve en az bir yetkili kullanıcı gerekir. Gümrük beyannamesi tescilinden önce Bakanlık E-İşlemler veya e-Devlet üzerinden ithal partisi bilgileri ve Ek-2/1–2 belgeleriyle başvurun. İşlemleri başvuru numarasıyla izleyin. Firma ve kullanıcısı doğru, eksiksiz ve zamanında beyandan sorumludur.',
      'Ek-2/1–2 · Fatura veya proforma fatura ile durumunuza uygun gümrük belgelerini yükleyin. Geçici depolama veya tam beyanlı yaygın basitleştirilmiş usulde özet beyan, TIR karnesi, transit refakat ya da taşıma belgesi (konşimento, CMR, CIM). Serbest bölgede Serbest Bölge İşlem Formu, Ön Statü Belgesi. Antrepo, geçici ithalat vb. için önceki rejim beyannamesi, m.11/3’te gerekirse gümrük beyannamesi. Talep edilirse asıllar veya onaylı örnekler sunulur.',
      'm.6, 8 · TAREKS’te A.TR belgeli beyan edilen veya fiili denetime yönlendirilmeyen ürünlere doğrudan referans verilir. Risk analizine göre A.TR belgeli ürünler de fiili denetime yönlendirilebilir. Denetim verileri PGDBİS’e iletilir.',
      'm.6 ve 11 · Yalnız Gümrük Yönetmeliği m.446/1-a,b,c nedenleriyle geri gelen ihraç eşyasında (18100099110115014436576) ve 2009/15481 sayılı Kararın beşinci kısmındaki eşyada (19120099118115014436576) TAREKS başvurusu yapılmaz. İlgili özel referans beyannamenin 44. hanesine kaydedilir.',
      'm.9 · Fiili denetimde Ek-2/3 uyarınca akredite laboratuvar test raporlarının asılları veya testi yapan laboratuvarın onayladığı kopyalar ve gümrüklü sahada çekilmiş ürün görselleri gerekir.' +
        (dezenfektan ? ' Ek-2/4 uyarınca bu eşya için ayrıca ruhsat gerekir.' : '') +
        ' Başvuru günü dahil 20 iş günü içinde TAREKS’e yükleyin. Sistemde talep üzerine ilave süre verilir.',
      'm.3 ve 9 · Belge ve işaret kontrolü, fiziki muayene veya laboratuvar testi yapılabilir. Ek bilgi ve belge istenebilir. Başka teknik düzenlemeye tabi ürün o düzenlemeye göre de denetlenebilir. Aykırılık, süresinde belge veya bilgi sunulmaması ya da belgenin ilgilisince düzenlenmemesi olumsuz sonuç doğurur. Aykırılık bulunmazsa veya ürün kapsam dışıysa referans oluşturulur.',
      'm.10–11 · Süreci TAREKS ve beyan edilen e-posta adresinden izleyin. Aykırılık ayrıca ilgili gümrük idaresine yazıyla ve sistem üzerinden bildirilir. TAREKS referansı 1 yıl geçerlidir ve beyannamenin 44. hanesine kaydedilir. GTİP değişikliğiyle listeye giren ve gümrük gözetiminde denetime yönlendirilen üründe m.5 uygulanır.',
      'm.12 · İthalat izni ve referans güvenlik veya uygunluk kanıtı değildir. Referans yalnız o ürünün ithalatında kullanılır. Denetimden bağımsız olarak güvenlik, uygunluk ve belgelerin doğruluğundan ithalatçı sorumludur.',
      'm.12/4 · İthalat sonrası GTİP’in Ek-1’de olduğu anlaşılırsa gümrük idaresi ' +
        (dezenfektan ? 'dezenfektanlara ilişkin tespiti Sağlık Bakanlığına' : 'dezenfektan dışındaki ürünlere ilişkin tespiti Ticaret Bakanlığı Tüketicinin Korunması ve Piyasa Gözetimi Genel Müdürlüğüne') +
        ' bildirir. İlgili birim ürünün güvenli olmadığını belirleyip gümrük idaresine bildirirse uygunluk değerlendirmesi olumsuz sayılır.',
      'm.13 · Aykırılık, yanıltıcı beyan ve belge tahrifatı yaptırıma tabidir. TAREKS uygulamalarına aykırılıkta kullanıcı yetkisi 1 ila 12 ay askıya alınır ve firmanın başvuruları 1 ila 12 ay fiili denetime yönlendirilir.',
      'm.15–16 ve Geçici m.1 · Yürürlük 01.01.2027. Bu tarihten önce çıkış ülkesinde Türkiye’ye ihracat için taşıma belgesi düzenlenen veya gümrük idaresine sunulan üründe, 28.02.2027 dahil TAREKS başvurusu ve ithalatçı talebiyle yürürlükten kaldırılan 2026/12 uygulanır.',
    ],
  }];
}
