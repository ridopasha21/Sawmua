import { bebekEk } from '../data/ugd-bebek-2027.js';

const satirlar = new Map(bebekEk.map(([sira, kod, ad, grup]) => [kod, {sira, ad, grup}]));
const kimya = 'KKDİK (kurşun, kadmiyum, PAH, fitalat, dioktilkalay/DOK)';
const beslenme = 'Yalnız bebek ve çocuk kullanımına yönelik ürünler ile göğüs ucu koruyucu, anne sütü için göğüs kalkanı, süt saklama poşeti ve kabı vb.';
const standart = 'TS EN 1400+A2 (emzik), TS EN 14350+A1 (içme donanımı), TS EN 14372 (çatal-bıçak ve mama eşyaları)';
const aski = 'Emzik askıları için yalnız TS EN 12586';
const hijyen = 'Yalnız tampon, hijyenik ped, göğüs pedi ve çocuk bezi. KKDİK (nonilfenol ve nonilfenol etoksilatları, PAH, DOK, fitalat)';
const gruplar = {
  kimya,
  beslenme: beslenme+' '+standart+', '+kimya,
  askiDahil: beslenme+' Emzik askıları da kapsamdadır. '+aski+'. Diğerlerinde '+standart+', '+kimya,
  aski,
  oyuncak: 'Oyuncak Güvenliği Yönetmeliği (OGY)',
  tasima: 'Yalnız bebek taşıyıcıları (TS EN 13209-2, yumuşak taşıma aracı) ve emzik askıları (TS EN 12586)',
  icme: 'Yalnız bebek ve çocuklara yönelik içme ekipmanları (TS EN 14350+A1)',
  pompa: 'Yalnız süt sağma pompaları, set halinde olanlarda pompa ve bileşenleri. '+kimya+', TS EN 1400+A2, TS EN 14350+A1. Yalnız gıdayla temas eden ürünlerde KODEKS (Türk Gıda Kodeksi Gıda ile Temas Eden Madde ve Malzemelere Dair Yönetmelik ve plastikler için 2019/44 Ek-2), yalnız elektrikli pompalarda LVD (2014/35/AB)',
  bisiklet: 'Yalnız maksimum sele yüksekliği 435 mm’den fazla ve 635 mm’den az olan çocuk bisikletleri (TS EN ISO 8098)',
  oturma: 'Çocuklara yönelik mama sandalyeleri (TS EN 14988+A2), yürüteçler (TS EN 1273+A1), taşıyıcılar, oturaklar (koltuğa monte TS EN 16120+A2), pusetler ve bebek arabaları (TS EN 1466, TS EN 1888-1+A1, 15–22 kg pusetler için TS EN 1888-2+A1), ana kucakları vb. Yatırılabilir beşiklerde TS EN 12790-1 ve TS EN 12790-2, banyo yardımcılarında TS EN 17022',
  yatak: 'İç taban uzunluğu 1400 mm’ye kadar olan çocuk karyolaları, beşikler ve anne yanı yataklar (TS EN 716-1+AC, TS EN 1130)',
  yuzme: 'Yalnız yüzme ekipmanları (TS EN 13138-2, TS EN 13138-3) ve bebek hoppalaları (TS EN 14036)',
  azo: hijyen+' ve azoboyar maddeler',
  hijyen,
};

export function bebekBul(kod, tarih) {
  const satir = satirlar.get(kod);
  if (!satir) return [];
  const {sira, ad, grup} = satir;
  return [{
    no:'2027/17', ad:'Anne ve Bebek Ürünlerinin İthalat Denetimi Tebliği',
    kosul:'Ek-2, sıra '+sira+' · '+ad+' · '+gruplar[grup],
    url:'https://www.resmigazete.gov.tr/eskiler/2026/12/20261231M4-43.pdf',
    detay:[
      'm.1, 15–16 · 01.01.2027’den itibaren Serbest Dolaşıma Giriş Rejiminde uygulanır. Hariçte İşleme kapsamında ihraç edilip geri gelen eşya hariç. GTİP tek başına kapsamı belirlemez.',
      'Ek-1 · Ürüne göre ilgili standart ve mevzuat incelenir. KKDİK, Kimyasalların Kaydı, Değerlendirilmesi, İzni ve Kısıtlanması Hakkında Yönetmeliktir. Standartlar için Bazı Tüketici Ürünlerinde Uygunluk Denetimi Tebliği ve Genel Ürün Güvenliği Yönetmeliği dikkate alınır. Ek-2 ürünü Ek-1 kapsamına girmiyorsa, teknik düzenleme yoksa veya düzenleme insan sağlığı ve güvenliği hükümleri içermiyorsa Genel Ürün Güvenliği Yönetmeliğine uygunluk aranır.',
      'Ek-2 dipnotu · Bisfenol A, diğer tehlikeli bisfenoller ve türevleri için Türk Gıda Kodeksi Gıda ile Temas Eden Plastik Madde ve Malzemeler Tebliği uygulanabilir.',
      'm.4–5, 7 · TAREKS’te tanımlı firmanın yetkili kullanıcısı tescilden önce parti bilgileriyle başvurur. Kapsam dışı beyanı başvuruda denetim birimine yapılır.',
      'Ek-3/1–2 · Fatura veya proforma fatura ile duruma uygun gümrük belgelerini yükleyin. Geçici depolama veya tam beyanlı yaygın basitleştirilmiş usulde özet beyan, TIR karnesi, transit refakat veya taşıma belgesi (konşimento, CMR, CIM), serbest bölgede Serbest Bölge İşlem Formu veya Ön Statü Belgesi, önceki rejim için ilgili beyanname, m.11/3’te gerekirse gümrük beyannamesi.',
      'm.6, 8 · TAREKS’te A.TR beyanında doğrudan referans oluşturulur ancak risk analiziyle fiili denetim mümkündür. Fiili denetime seçilmeyenlere doğrudan referans verilir.',
      'Ek-3/1–2 için istendiğinde asıl veya onaylı örnek sunulur. Fiili denetimde (m.9, Ek-3/3–4) başvuru günü dahil 20 iş gününde akredite laboratuvar test raporu ve gümrüklü sahada çekilmiş ürün görselleri TAREKS’e yüklenir. OGY veya LVD kapsamındaki ürünlerde ayrıca AB Uygunluk Beyanı gerekir.',
      'Talep üzerine TAREKS’te ek süre verilir. Ek bilgi ve belge istenebilir. Başka teknik düzenlemelere göre de denetim yapılabilir. Süresinde yüklememe, aykırılık veya ilgilisince düzenlenmemiş belge olumsuz sonuç doğurur. Fiili denetimde aykırılık bulunmazsa veya ürün kapsam dışıysa referans oluşturulur.',
      'm.10–12 · Süreç ve sonuç TAREKS’ten izlenir. Referans güvenlik veya uygunluk kanıtı değildir. Sorumluluk ithalatçıdadır.',
      'm.6, 11 · Referans beyannamenin 44. hanesine yazılır ve verilişinden itibaren 1 yıl geçerlidir. Başvurusuz özel referanslar GY 446/1 (a, b, c) uyarınca geri gelen eşyada 24170099917123790512872, 2009/15481 sayılı Kararın beşinci kısmında 19120099118115014436576. GTİP değişikliğiyle listeye giren eşya gümrük gözetimindeyken denetime yönlendirilirse m.5 uyarınca başvurulur.',
      (tarih>'2027-02-28'?'2026/17 geçişi için yeni başvuru süresi doldu. ':'')+'Geçici m.1 · 01.01.2027’den önce çıkış ülkesinde Türkiye’ye ihracat için taşıma belgesi düzenlenen veya gümrük idaresine sunulan ürünlerde, 28.02.2027 dahil bu tarihe kadar TAREKS başvurusu yapılmışsa ithalatçının talebiyle 2026/17 uygulanır.',
    ],
  }];
}
