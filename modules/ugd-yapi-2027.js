import { EK_1, EK_2 } from '../data/ugd-yapi-2027.js';

const ce = new Map(EK_1.map(([kod, ad, kapsam]) => [kod, [ad, kapsam].filter(Boolean).join(' · ')]));
const ts = new Map(EK_2.map(([kod, ad, standart]) => [kod, ad + ' · ' + standart]));

export function yapiBul(kod) {
  const bir = ce.get(kod), iki = ts.get(kod);
  if (!bir && !iki) return [];
  return [{
    no: '2027/14',
    ad: 'Yapı Malzemelerinin İthalat Denetimi Tebliği',
    url: 'https://www.resmigazete.gov.tr/eskiler/2026/12/20261231M4-40.pdf',
    kosul: bir && iki ? 'İki ekte de yer alır. Ürün türüne göre ilgili eki seçin.' : (bir ? 'Ek-1' : 'Ek-2') + ' kapsamında ürün tanımını kontrol edin.',
    detay: [
      ...(bir ? ['Ek-1 · CE işareti gerekir. ' + bir] : []),
      ...(iki ? ['Ek-2 · CE işareti gerekmez. ' + iki] : []),
      'm.1, 3 ve 7 · Serbest dolaşıma girişte Yapı Malzemeleri Yönetmeliği (305/2011/AB) esas alınır. Hariçte işleme kapsamında ihraç edilip geri gelen eşya kapsam dışıdır. Yönetmeliğe girmeyen veya Bakanlığın denetlemeyi hedeflemediği ürün için ithalatçı kapsam dışı beyanını TAREKS başvurusunda denetim birimine yapar.',
      'm.4–5 · TAREKS’te firma tanımı ve en az bir yetkili kullanıcı gerekir. Tescilden önce Bakanlık E-İşlemler veya e-Devlet üzerinden parti bilgileri ve Ek-3/1–2 ile başvurun.',
      'Ek-3/1–2 · Fatura veya proforma fatura ve duruma uygun gümrük belgeleri gerekir. Geçici depolama veya tam beyanlı yaygın basitleştirilmiş usulde özet beyan, TIR karnesi, transit refakat veya taşıma belgesi (konşimento, CMR, CIM). Serbest bölgede işlem formu veya ön statü belgesi. Varsa önceki rejim beyannamesi ve m.11/4 için gerekirse gümrük beyannamesi.',
      'm.6 ve 8 · TAREKS’te A.TR beyanı doğrudan referans sağlar ancak risk analiziyle fiili denetim mümkündür. Denetime seçilmeyenlere doğrudan referans verilir.',
      'm.9 ve Ek-3/3–4 · Fiili denetimde başvuru günü dahil 20 iş günü içinde uygunluk belgelerini (yabancı dildeyse onaylı Türkçe tercümeleriyle) ve gümrüklü sahada çekilmiş ürün görsellerini yükleyin. TAREKS’te talep edilirse ek süre verilir. İlave bilgi ve belge istenebilir. Süresinde yüklememe olumsuz sonuç doğurur. Ek-3/1–3 için istenirse asıl veya onaylı örnek sunulur.',
      ...(bir ? ['Ek-3/3-a · Ek-1 için PDDDS 1, 1+, 2+, 3 ve 4’te performans beyanı, güvenlik ve kullanım talimatı, varsa tehlikeli veya kimyasal madde bilgilerini içeren formlar gerekir. Ayrıca 1 ve 1+ için Onaylanmış Kuruluştan Performans Değişmezlik Belgesi, 2+ için Onaylanmış Kuruluştan Fabrika Üretim Kontrolü Uygunluk Belgesi, 3 için Onaylanmış Laboratuvarın tip testi raporları gerekir.'] : []),
      ...(iki ? ['Ek-3/3-b · Ek-2’de G işareti varsa YİG/2010-02’deki belgeler, yoksa ulusal standartlara veya karşılık gelen ISO ya da CEN standartlarına uygunluğu gösteren test raporları gerekir.'] : []),
      'm.6 ve 11 · Şu hallerde başvuru yapılmaz ve özel referans 44. haneye yazılır. DİR kapsamında ithal üründen elde edilen listedeki ikincil işlem görmüş ürünün serbest dolaşıma girişinde 18140099152013143475484, 2009/15481 sayılı Kararın beşinci kısmındaki eşyada 18140099114115014436576, Gümrük Yönetmeliği 446/1(a–c) uyarınca geri gelen eşyada 24140099914710012931030.',
      'm.9–12 · Fiili denetimde aykırılık yoksa veya kapsam dışı tespit edilirse referans verilir. TAREKS referansı verilişinden itibaren 1 yıl geçerlidir ve beyannamenin 44. hanesine yazılır. Başvuru numarasıyla karıştırmayın. Referans güvenlik garantisi sağlamaz. GTİP değişikliğiyle listeye giren ürün gümrük gözetiminde denetime yönlendirilirse m.5 uyarınca başvurulur.',
      'm.15–16 ve geçici m.1 · 01.01.2027’de 2026/14 kaldırıldı. Bu tarihten önce çıkış ülkesinde Türkiye’ye ihraç için taşıma belgesi düzenlenmiş veya gümrük idarelerine sunulmuş ürünlerde 28.02.2027 dahil TAREKS başvurusu yapılmışsa ithalatçının talebiyle 2026/14 uygulanır.',
    ],
  }];
}
