import { tekstilEk } from '../data/ugd-tekstil-2027.js';

const satirlar = new Map(tekstilEk.map(([kod, ad], i) => [kod, 'Ek-1, sıra '+(i+1)+' · '+ad]));

export function tekstilBul(kod, tarih) {
  const kosul = satirlar.get(kod);
  if (!kosul) return [];
  const ayakkabi = kod.startsWith('64');
  const ortak = 'dioktilkalay (DOK), dimetilfumarat (DMF), krom VI ve nikel (cilt ile doğrudan ve uzun süreli temas halinde)';
  const diger = 'nonil fenol ve nonil fenol etoksilatları (APEO), alev geciktirici bileşenler, polisiklik-aromatik hidrokarbonlar (PAH), kurşun, kadmiyum, ';
  const cocuk = /^(4203|61|62)/.test(kod)
    ? ['Yalnız çocuk giysileri için ayrıca TS EN 14682 (kordon ve büzme ipleri) ve çocuk gece giysilerinde TS EN 14878 (yanma davranışı) uygulanabilir.']
    : [];
  return [{
    no:'2027/18', ad:'Tekstil ve Deri Ürünlerinin İthalat Denetimi Tebliği', kosul,
    url:'https://www.resmigazete.gov.tr/eskiler/2026/12/20261231M4-44.pdf',
    detay:[
      'm.1 · Serbest Dolaşıma Giriş. Hariçte İşleme (HİR) kapsamında ihraç edilip geri gelen ürünler ile Dâhilde İşleme (DİR) kapsamında ithal edilen ürünlerden elde edilen ikincil işlem görmüş ürünler kapsam dışıdır.',
      'Ek-1 · Ürünün niteliğine göre KKDİK kapsamında şu ek testler uygulanabilir. '+(ayakkabi?'64. fasıl için fitalat, ':'64. fasıl dışındaki ürünler için '+diger)+ortak+'.',
      ...cocuk,
      'm.4–5, 7 · TAREKS’te tanımlı firmanın yetkili kullanıcısı tescilden önce parti bilgileriyle başvurur. Kapsam dışı beyanı başvuruda denetim birimine yapılır.',
      'Ek-2/1–2 · Fatura veya proforma fatura ile duruma uygun gümrük belgelerini yükleyin. Geçici depolama veya tam beyanlı yaygın basitleştirilmiş usulde özet beyan, TIR karnesi, transit refakat veya taşıma belgesi (konşimento, CMR, CIM), serbest bölgede Serbest Bölge İşlem Formu veya Ön Statü Belgesi, önceki rejim için ilgili beyanname, m.11/3’te gerekirse gümrük beyannamesi.',
      'm.6, 8 · TAREKS’te A.TR beyanında doğrudan referans oluşturulur ancak risk analiziyle fiili denetim mümkündür. Fiili denetime seçilmeyenlere doğrudan referans verilir.',
      'm.9, Ek-2/3–4 · Fiili denetimde başvuru günü dahil 20 iş günü içinde TAREKS’e gümrüklü sahada çekilmiş ürün görselleri ve akredite laboratuvar test raporu yüklenir. Ürünün niteliğine göre rapor kapsamı azo renklendiriciler ve azo boyar maddeler, '+(ayakkabi?'':diger)+ortak+'.',
      'Ek-2/1–2 için talep üzerine asıl veya onaylı örnek zorunludur. TAREKS’te talep üzerine ek süre verilir. Ek bilgi ve belge istenebilir. Süresinde yüklememe, aykırılık veya ilgilisince düzenlenmemiş belge olumsuz sonuç doğurur.',
      'm.11/1–3 · Referans beyannamenin 44. hanesine yazılır ve verilişinden itibaren 1 yıl geçerlidir. GTİP değişikliğiyle listeye giren ürün gümrük gözetimindeyken gümrükçe denetime yönlendirilirse m.5 uyarınca TAREKS başvurusu yapılır.',
      'm.6/2 ve 11/5 · Gümrük Yönetmeliği 446/1 (a, b, c) uyarınca geri gelen ihraç eşyasında başvurusuz referans 24180099918610787605264.',
      'm.6/3 ve 11/4 · 2009/15481 sayılı Kararın beşinci kısmındaki eşyada başvurusuz referans 24180099118115014436524.',
      (tarih>'2027-02-28'?'Yeni başvurular için süre doldu. ':'')+'Geçici m.1 · 01.01.2027’den önce çıkış ülkesinde Türkiye’ye ihracat için taşıma belgesi düzenlenen veya gümrük idaresine sunulan ürünlerde, 28.02.2027 dahil bu tarihe kadar TAREKS başvurusu yapılmışsa ithalatçının talebiyle 2026/18 uygulanır.',
    ],
  }];
}
