import { STANDART_2027, STANDART_URL } from '../data/ugd-standart-2027.js';

const tablo = new Map(STANDART_2027.map(row => [row[0], row]));

export function standartBul(kod) {
  const satir = tablo.get(kod);
  if (!satir) return [];
  const [, sira, ad, standart] = satir;
  return [{
    no: '2027/1',
    ad: 'İthalatta Standartlara Uygunluk Denetimi Tebliği',
    url: STANDART_URL,
    kosul: 'Ek-1, sıra ' + sira + ' · ' + ad,
    detay: [
      'Ek-1 · Ürün niteliğine göre ilgili standart kapsamını kontrol edin. ' + standart,
      'm.1, 3, 7, 14 · Serbest dolaşıma girişte denetim birimi Türk Standardları Enstitüsü (TSE), uygulamada yetkili merci Ticaret Bakanlığı Ürün Güvenliği ve Denetimi Genel Müdürlüğüdür. Hariçte İşleme Rejimi uyarınca ihraç edilip geri gelen eşya kapsam dışıdır. Ek-1’de olup karşısındaki standartlara girmeyen veya Bakanlığın denetlemeyi hedeflemediği ürünün kapsam dışı beyanını ithalatçı TAREKS başvurusunda denetim birimine yapar.',
      'm.4–5 · ÜGD 2025/28 uyarınca TAREKS’te firma tanımı ve en az bir yetkili kullanıcı gerekir. Beyanname tescilinden önce Bakanlık E-İşlemler veya e-Devlet üzerinden parti bilgilerini ve Ek-2 belgelerini yükleyin. Doğru, eksiksiz ve zamanında sunumdan firma ve kullanıcı sorumludur.',
      'Ek-2 · Fatura veya proforma fatura ve duruma uygun bir veya birkaç gümrük belgesi gerekir. Geçici depolama veya tam beyanlı yaygın basitleştirilmiş usulde özet beyan, TIR karnesi, transit refakat veya taşıma belgesi (konşimento, CMR, CIM). Serbest bölgede işlem formu veya ön statü belgesi. Varsa önceki rejim beyannamesi ve m.11/4 kapsamında gerekirse gümrük beyannamesi. Denetim birimi isterse asılları veya onaylı örnekleri ibraz edilir.',
      'm.6/1–2 · Düzenlenmemiş Alanda Karşılıklı Tanıma Yönetmeliği kapsamında AB’de serbest dolaşıma girmiş A.TR belgeli ürün TAREKS’te beyan edilirse doğrudan referans oluşturulur. Bakanlık değerlendirme sonucu eşdeğer koruma sağlanmadığını tespit ederse piyasaya arzı yasaklayabilir veya koşula bağlayabilir. Bakanlığın miktar ölçütüne göre parti teşkil etmeyen eşya için de doğrudan referans oluşturulur.',
      'm.6/4–5 · Kendi ihtiyacı için ithal eden AQAP veya GMP belgeli sanayici ile otomotiv veya iki ya da üç tekerlekli motorlu araç üretimine münhasır İmalat Yeterlilik Belgesi veya Tip Onayı Belgesi sahibi sanayici ve onun adına ihtiyacı için ithal eden firma, Bakanlığa sunulan belgeler TAREKS’te tanımlanınca her ürün için doğrudan verilen referansı aynı ürünün sonraki ithalatında yıl sonuna kadar kullanır.',
      'm.6/6, 9 ve m.8 · TSE markalı ürünlere girdi ithal eden, marka kullanım sözleşmesi TSE tarafından Bakanlığa bildirilen sanayiciye sözleşme süresiyle sınırlı olarak her parti için doğrudan referans verilir. m.6/1, 2, 4, 5 ve 6 dahil risk analizine göre fiili denetim mümkündür. Seçilmeyen ürüne doğrudan referans verilir.',
      'm.6/3, 7–8 ve m.11 · Şu özel hallerde TAREKS başvurusu yapılmaz ve 44. haneye ilgili referans yazılır. Yatırım teşvikli makine ve teçhizat (18010099112013019865484), 6491 sayılı Türk Petrol Kanunu kapsamı (18010099122013017554484), Millî Savunma Bakanlığı ithalatı (18010099132013016724484), AQAP belgeli kurum ve kuruluşlar adına Savunma Sanayii Başkanlığı ithalatı (18010099142013012727484), Gümrük Yönetmeliği 446/1(a–c) kapsamında geri gelen eşya (24010099901680104513570), 2009/15481 sayılı Kararın beşinci kısmındaki eşya (18010099101115014436576).',
      'm.9/1–3 · Fiili denetimde Ek-2 belgeleri başvuru günü dahil 20 iş günü içinde TAREKS’e yüklenir. TAREKS’te talep üzerine ilave süre verilir. Ek bilgi ve belge istenebilir. Belge, işaret, fiziksel muayene ve laboratuvar kontrollerinde Ek-1 veya ISO, CEN, IEC, CENELEC, ETSI standartları ya da uluslararası kuruluş veya anlaşma kriterleri esas alınabilir.',
      'm.9/4 · Yurt içinde yapılamayan, hammadde veya üretim aşaması gerektiren testlerde, uzun performans ve ömür testlerinde, numune alma, hazırlama, sevk veya montaj sonrası test hallerinde testlerin tümü veya bir kısmı için Türkiye veya AB’de yerleşik, TÜRKAK ya da eşdeğerlik incelemesi olumlu AB ulusal akreditasyon kuruluşunca akredite uygunluk değerlendirme kuruluşunun raporlarını TAREKS’e yüklemek yeterlidir.',
      'm.9/5 ve Ek-3 · Numune, sevk veya montaj gibi teknik sorunlarla m.9/4 uygulanamazsa Ticaret Bakanlığına hitaben taahhütname TAREKS’e yüklenir. TSE incelemesiyle Teknik Problem raporundaki sürede mümkün testler sonradan yapılmak kaydıyla referans oluşturulur. Denetime kadar üçüncü kişilere devir ve iç piyasada satış yapılamaz. Olumsuz sonuç onaylı raporla yazılı bildirilir, rapor ve belgeler Genel Müdürlüğe gönderilir.',
      'Ek-3 · Uygunsuzlukta TSE bildiriminden itibaren 30 iş günü içinde yurt dışı etme ve tüm mali külfeti üstlenme taahhüdü gerekir. Aykırılıkta 6038 sayılı Karar m.13/2(d) uyarınca ürün CIF değerinin %60’ının vergi dairesi tebliğ tarihindeki TCMB döviz satış kuruyla TL karşılığı 6183 sayılı Kanuna göre ödenir. Formda GTİP, ürün adı, ithalatçı veya temsilci, imza, tarih, adres, gümrük, beyanname, vergi dairesi ve numarası, oda, sicil ve CIF bilgileri yer alır.',
      'm.9/6–10 · Olumsuz test olmadıkça denetim tamamlanır. Aykırılık bulunmazsa veya kapsam dışı tespit edilirse referans verilir. Aykırılık, süresinde yüklenmeyen bilgi ve belgeler veya ilgilisince düzenlenmeyen rapor ya da belge olumsuz sonuç doğurur. Test sonucuna bildirimden itibaren 15 iş günü içinde itiraz edilir. İtiraz veya Ek-1 ya da m.9/3 kapsamındaki başka bir standarda göre tekrar denetim talebinde, istenen standarda göre yeniden denetlenir.',
      'm.10–13 · Süreci TAREKS ve bildirilen e-postadan izleyin. Standarda aykırılık gümrüğe yazıyla ve sistem üzerinden bildirilir. Genel referans 1 yıl geçerlidir ve beyannamenin 44. hanesine yazılır. GTİP değişikliğiyle listeye giren gözetim altındaki ürün denetime yönlendirilirse m.5 uygulanır. İzin veya referans uygunluk kanıtı değildir. Güvenlik, uygunluk ve belge doğruluğundan ithalatçı sorumludur. Yanlış beyan ve belge tahrifatı yaptırıma tabidir.',
      'm.12/4 · İthalat sonrası Ek-1 GTİP tespitini gümrük idaresi Sanayi ve Teknoloji Bakanlığına bildirir. Bakanlık ürünün güvenli olmadığını belirleyip gümrüğe iletirse uygunluk değerlendirmesi olumsuz sonuçlanmış sayılır.',
      'Yürürlük 01.01.2027 · Geçici m.1 · Bu tarihten önce çıkış ülkesinde Türkiye’ye ihracat için taşıma belgesi düzenlenmiş veya gümrük idaresine sunulmuş ürünlerde, 28.02.2027 dahil TAREKS başvurusu ve ithalatçının talebiyle yürürlükten kaldırılan 2026/1 uygulanır.',
    ],
  }];
}
