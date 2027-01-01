import { OYUNCAK_2027 } from '../data/ugd-oyuncak-2027.js';

const tablo = new Map(OYUNCAK_2027.map(row => [row[0], row]));

export function oyuncakBul(kod) {
  const satir = tablo.get(kod);
  if (!satir) return [];
  const [, sira, ad, kosul] = satir;
  return [{
    no: '2027/10',
    ad: 'Oyuncakların İthalat Denetimi Tebliği',
    url: 'https://www.resmigazete.gov.tr/eskiler/2026/12/20261231M4-36.pdf',
    kosul: 'Ek-1, sıra ' + sira + ' · ' + ad + (kosul ? ' (' + kosul + ')' : ''),
    detay: [
      'm.1, 3, 7 · Serbest dolaşıma girişte Oyuncak Güvenliği Yönetmeliği (04.10.2016/29847) kontrol edilir. Hariçte İşleme Rejimi kapsamında ihraç edilip geri gelen eşya kapsam dışıdır. Ek-1’de olup yönetmeliğe girmeyen veya Bakanlığın bu tebliğle denetlemeyi hedeflemediği ürün için ithalatçı kapsam dışı beyanını TAREKS başvurusunda denetim birimine yapar.',
      'm.4–5 · ÜGD 2025/28 uyarınca TAREKS’te firma tanımı ve en az bir yetkili kullanıcı gerekir. Beyanname tescilinden önce Bakanlık E-İşlemler veya e-Devlet üzerinden parti bilgilerini ve Ek-2/1–2 belgelerini yükleyin. Doğru, eksiksiz ve zamanında sunumdan firma ve kullanıcı sorumludur.',
      'Ek-2/1–2 · Fatura veya proforma fatura ve duruma uygun gümrük belgeleri gerekir. Geçici depolama veya tam beyanlı yaygın basitleştirilmiş usulde özet beyan, TIR karnesi, transit refakat veya taşıma belgesi (konşimento, CMR, CIM). Serbest bölgede işlem formu veya ön statü belgesi. Varsa önceki rejim beyannamesi ve m.11/3 kapsamında gerekirse gümrük beyannamesi.',
      'm.6, 8 · A.TR beyanıyla doğrudan referans oluşturulur. Risk analiziyle A.TR’li ürünler de fiili denetime seçilebilir. Seçilmeyen ürüne doğrudan referans verilir. Gümrük Yönetmeliği 446/1(a–c) kapsamında geri gelen eşya ve 2009/15481 sayılı Karar’ın beşinci kısmındaki eşya için TAREKS başvurusu yapılmaz. Bu iki durumda sırasıyla m.11/5 (24100099910333534943036) ve m.11/4 (18100099110115014436576) özel referansları kontrol edilir.',
      'Fiili denetim · Ek-2/3–6 belgelerini başvuru günü dahil 20 iş günü içinde TAREKS’e yükleyin. Sistemde talep üzerine ek süre verilir. AB Uygunluk Beyanı (başka dildeyse onaylı Türkçe çevirisiyle) ve gümrüklü sahada çekilmiş ürün görselleri gerekir. Ek-2/1–3 için talep halinde asıl veya onaylı örnek sunulur.',
      'Ek-2/4–5 · Oyuncak Güvenliği Yönetmeliğine uygunluk ve KKDİK Yönetmeliği Ek-17’de oyuncaklara ilişkin kimyasal kısıtlamalara uygunluk için akredite laboratuvar test raporlarının asılları veya testi yapan laboratuvarın onayladığı kopyalar gerekir.',
      'm.9–10 · Belge ve işaret kontrolü, fiziksel muayene veya laboratuvar testi yapılabilir. Ek belge istenebilir ve farklı bir teknik düzenleme de uygulanabilir. Aykırılık, belgelerin süresinde yüklenmemesi veya yetkili düzenleyiciden alınmaması olumsuz sonuç doğurur. Uygun veya kapsam dışı bulunan ürüne referans verilir. Süreci TAREKS’ten ve bildirilen e-postadan izleyin.',
      'm.10/3 · Denetimde üründe mevzuata aykırılık saptanırsa ilgili gümrük idaresine ayrıca yazıyla ve sistem üzerinden bildirilir.',
      'm.11–13 · Bir yıl geçerli TAREKS referansı beyannamenin 44. hanesine kaydedilir. GTİP değişikliğiyle listeye giren gözetim altındaki ürün denetime yönlendirilirse m.5 uygulanır. Referans uygunluk kanıtı değildir. Denetimden bağımsız olarak güvenlik, uygunluk ve belgelerin doğruluğundan ithalatçı sorumludur. Yanlış beyan ve belge tahrifatı yaptırıma tabidir.',
      'm.12/4 · İthalattan sonraki kontrolde ürünün GTİP’inin Ek-1’de olduğu anlaşılırsa gümrük idaresi bunu Ticaret Bakanlığı Tüketicinin Korunması ve Piyasa Gözetimi Genel Müdürlüğüne bildirir. İlgili birim ürünün güvenli olmadığını belirleyip gümrük idaresine bildirirse uygunluk değerlendirmesi olumsuz sonuçlanmış sayılır.',
      'Yürürlük 01.01.2027 · Geçici m.1 · Bu tarihten önce çıkış ülkesinde Türkiye’ye ihracat için taşıma belgesi düzenlenmiş veya gümrük idaresine sunulmuş ürünlerde, 28.02.2027 dahil TAREKS başvurusu ve ithalatçının talebiyle yürürlükten kaldırılan 2026/10 uygulanır.',
    ],
  }];
}
