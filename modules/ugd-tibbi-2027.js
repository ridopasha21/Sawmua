import { tibbiEk } from '../data/ugd-tibbi-2027.js';

const satirlar = new Map(tibbiEk.map(([kod, ad], i) => [kod, 'Ek-1, sıra '+(i+1)+' · '+ad]));

export function tibbiBul(kod, tarih) {
  const kosul = satirlar.get(kod);
  if (!kosul) return [];
  return [{
    no:'2027/16', ad:'Tıbbi Cihazların İthalat Denetimi Tebliği', kosul,
    url:'https://www.resmigazete.gov.tr/eskiler/2026/12/20261231M4-42.pdf',
    detay:[
      '01.01.2027’den itibaren (m.1, 15–16) · Serbest Dolaşıma Giriş ve Geçici İthalat. Hariçte İşleme kapsamında ihraç edilip geri gelen eşya hariç. Tıbbi Cihaz Yönetmeliği veya İn Vitro Tanı Amaçlı Tıbbi Cihaz Yönetmeliği kapsamı ürün bilgisi olmadan doğrulanmadı.',
      'm.4–5, 7 · TAREKS’te tanımlı firmanın yetkili kullanıcısı tescilden önce parti bilgileriyle başvurur. Kapsam dışı beyanı başvuruda denetim birimine yapılır.',
      'Ek-2/1–2 · Fatura veya proforma fatura ile duruma uygun gümrük belgelerini yükleyin. Geçici depolama veya tam beyanlı yaygın basitleştirilmiş usulde özet beyan, TIR karnesi, transit refakat veya taşıma belgesi (konşimento, CMR, CIM), serbest bölgede Serbest Bölge İşlem Formu veya Ön Statü Belgesi, önceki rejim için ilgili beyanname, m.11/3’te gerekirse gümrük beyannamesi.',
      'm.6, 8 · TAREKS’te A.TR beyanında doğrudan referans oluşturulur ancak risk analiziyle fiili denetim mümkündür. Fiili denetime seçilmeyenlere doğrudan referans verilir.',
      'm.9, Ek-2/3–5 · Fiili denetimde başvuru günü dahil 20 iş gününde TAREKS’e AB Uygunluk Beyanı ve gerektiğinde onaylanmış kuruluşun ilgili AB belgeleri (yabancı dildeyse onaylı Türkçe tercümeleriyle), Türkçe etiket ve kullanım kılavuzu, gümrüklü sahada çekilmiş ürün görselleri yüklenir. Ek-2/1–3 için talep üzerine asıl veya onaylı örnek zorunludur.',
      'TAREKS’te talep üzerine ek süre verilir. Ek belge istenebilir. Süresinde yüklememe, aykırılık veya ilgilisince düzenlenmemiş belge olumsuz sonuç doğurur. Aykırılık yoksa veya kapsam dışıysa referans oluşturulur.',
      'm.6, 11 · Referans beyannamenin 44. hanesine yazılır ve verilişinden itibaren 1 yıl geçerlidir. Başvurusuz özel referanslar GY 446/1 (a, b, c) uyarınca geri gelen eşyada 24160099916464780107088, 2009/15481 sayılı Kararın beşinci kısmında 18160099116115014436576. GTİP değişikliğiyle listeye giren eşya gümrük gözetimindeyken denetime yönlendirilirse m.5 uyarınca başvurulur.',
      (tarih>'2027-02-28'?'Yeni başvurular için süre doldu. ':'')+'Geçici m.1 · 01.01.2027’den önce çıkış ülkesinde Türkiye’ye ihracat için taşıma belgesi düzenlenen veya gümrük idaresine sunulan ürünlerde, 28.02.2027 dahil bu tarihe kadar TAREKS başvurusu yapılmışsa ithalatçının talebiyle 2026/16 uygulanır.',
    ],
  }];
}
