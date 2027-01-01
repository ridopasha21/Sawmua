// RG 31.12.2026/33477, 4. mükerrer: 2027/31 ve 2027/33 m.3 tabloları.
// Her iki tablonun iki sayfası, GTP ve hariçler dahil görsel olarak kontrol edildi.
// 26 ÜGD tebliğinin yalnız bu iki tablosu aktarılmıştır. Diğer mevzuat için yok sonucu üretme.
const RG='https://www.resmigazete.gov.tr/eskiler/2026/12/20261231M4-';
export const TASIT_GTP_2027=Object.freeze(['870121','870122','870123','870124','870129','87019110','87019210','87019310','87019410','87019510','8702','8703','8704','8705','8711','8716']);
export const TASIT_HARIC_2027=Object.freeze(['870310110000','871680','871690']);
const ISTISNA='87.03 kapsamında go-kartlar ve 8703.10.11.00.00 GTİP’li arama kurtarma/acil müdahale amaçlı paletli araçlar hariç; 87.16’da 8716.80 ve 8716.90 hariç. Go-kart ve arama kurtarma şartı eşyanın tanımından kontrol edilir.';
export const UGD_TASIT_2027=Object.freeze([
  { no:'2027/31', ad:'Karayolu Taşıt Araçlarının İthalat Denetimi Tebliği', url:RG+'50.pdf', yururluk:'2027-01-01',
    kosul:'Madde 3/1: Serbest Dolaşıma Giriş Rejimine tabi tutulduğunda tescilde Sanayi ve Teknoloji Bakanlığı veya yetkilendirdiği kuruluşun fiziksel ya da elektronik Uygunluk Yazısı aranır. '+ISTISNA },
  { no:'2027/33', ad:'Bazı Elektrikli ve Haricen Şarj Edilebilir Hibrit Araçların İthalat Denetimi Tebliği', url:RG+'52.pdf', yururluk:'2027-01-01',
    kosul:'Madde 1, 3/1–3: Yalnız tip onayına tabi elektrikli veya haricen şarj edilebilir hibrit araçlarda; AB ve STA imzalanan ülke menşeli olmayan eşya Serbest Dolaşıma Giriş Rejimine tabi tutulduğunda tescilde İzin Belgesi aranır. Muafiyet için A.TR veya ilgili STA kapsamındaki menşe ispat belgesi gerekir. Tip onayına tabi olmayanlarda TSE muafiyet/kapsam dışı yazısı aranır. İzin belgesi için m.3/2-a–d şartlarının tamamı aranır (ithalatçının 7 coğrafi bölgede en az 20 yetkili servis istasyonu, personel yeterlilik belgesi, her marka için Türkiye’de en az 40 personelli Türkçe çağrı merkezi, yerleşik yetkili temsilci, batarya sistemleri için yazılı taahhüt). Diğer mevzuatın yükümlülükleri ayrıca uygulanır (m.4). '+ISTISNA },
]);
