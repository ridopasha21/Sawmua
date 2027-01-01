import { KKD_2027, KKD_URL } from '../data/ugd-kkd-2027.js';

const tablo = new Map(KKD_2027.map(([kod, ad], i) => [kod, { ad, sira: i + 1 }]));

export function kkdBul(kod) {
  const satir = tablo.get(kod);
  if (!satir) return [];
  return [{
    no: '2027/11',
    ad: 'Kişisel Koruyucu Donanımların İthalat Denetimi Tebliği',
    url: KKD_URL,
    kosul: 'Ek-1, sıra ' + satir.sira + ' · ' + satir.ad,
    detay: [
      'm.1, 3, 7 · Serbest dolaşıma girişte Kişisel Koruyucu Donanım Yönetmeliği (01.05.2019/30761) kontrol edilir. Hariçte İşleme Rejimi kapsamında ihraç edilip geri gelen eşya kapsam dışıdır. Ek-1’de olup yönetmeliğe girmeyen veya Bakanlığın bu tebliğle denetlemeyi hedeflemediği ürün için ithalatçı kapsam dışı beyanını TAREKS başvurusunda denetim birimine yapar.',
      'm.4–5 · ÜGD 2025/28 uyarınca TAREKS’te firma tanımı ve en az bir yetkili kullanıcı gerekir. Beyanname tescilinden önce Bakanlık E-İşlemler veya e-Devlet üzerinden parti bilgilerini ve Ek-2/1–2 belgelerini yükleyin. Doğru, eksiksiz ve zamanında sunumdan firma ve kullanıcı sorumludur.',
      'Ek-2/1–2 · Fatura veya proforma fatura ve duruma uygun gümrük belgeleri gerekir. Geçici depolama veya tam beyanlı yaygın basitleştirilmiş usulde özet beyan, TIR karnesi, transit refakat veya taşıma belgesi (konşimento, CMR, CIM). Serbest bölgede işlem formu veya ön statü belgesi. Varsa önceki rejim beyannamesi ve m.11/3–4 kapsamında gerekirse gümrük beyannamesi.',
      'm.6, 8 · A.TR beyanıyla doğrudan referans oluşturulur. Risk analiziyle A.TR’li ürünler de fiili denetime seçilebilir. Seçilmeyen ürüne doğrudan referans verilir. Gümrük Yönetmeliği 446/1(a–c) kapsamında geri gelen eşya ve 2009/15481 sayılı Karar’ın beşinci kısmındaki eşya için TAREKS başvurusu yapılmaz. Bu iki durumda sırasıyla m.11/5 (24110099911270248252457) ve m.11/4 (18110099111115014436576) özel referansları kontrol edilir.',
      'Fiili denetim · Ek-2/3–5 belgelerini başvuru günü dahil 20 iş günü içinde TAREKS’e yükleyin. Sistemde talep üzerine ek süre verilir. AB Uygunluk Beyanı (başka dildeyse onaylı Türkçe çevirisiyle), gümrüklü sahada çekilmiş ürün görselleri ve Türkçe tanıtım ve kullanım kılavuzu gerekir. Ek-2/1–3 için talep halinde asıl veya onaylı örnek sunulur.',
      'm.9–10 · Belge ve işaret kontrolü, fiziksel muayene veya laboratuvar testi yapılabilir. Ek belge istenebilir ve farklı bir teknik düzenleme de uygulanabilir. Aykırılık, belgelerin süresinde yüklenmemesi veya yetkili düzenleyiciden alınmaması olumsuz sonuç doğurur. Uygun veya kapsam dışı bulunan ürüne referans verilir. Süreci TAREKS’ten ve bildirilen e-postadan izleyin.',
      'm.10/3 · Denetimde üründe mevzuata aykırılık saptanırsa ilgili gümrük idaresine ayrıca yazıyla ve sistem üzerinden bildirilir.',
      'm.11–13 · Bir yıl geçerli TAREKS referansı beyannamenin 44. hanesine kaydedilir. GTİP değişikliğiyle listeye giren gözetim altındaki ürün denetime yönlendirilirse m.5 uygulanır. İthal izni veya referans, güvenlik ya da uygunluk kanıtı değildir. Denetimden bağımsız olarak güvenlik, uygunluk ve belgelerin doğruluğundan ithalatçı sorumludur. Yanlış beyan ve belge tahrifatı yaptırıma tabidir.',
      'm.12/4 · İthalattan sonraki kontrolde ürünün GTİP’inin Ek-1’de olduğu anlaşılırsa gümrük idaresi bunu Çalışma ve Sosyal Güvenlik Bakanlığına bildirir. İlgili birim ürünün güvenli olmadığını belirleyip gümrük idaresine bildirirse uygunluk değerlendirmesi olumsuz sonuçlanmış sayılır.',
      'Yürürlük 01.01.2027 · Geçici m.1 · Bu tarihten önce çıkış ülkesinde Türkiye’ye ihracat için taşıma belgesi düzenlenmiş veya gümrük idaresine sunulmuş ürünlerde, 28.02.2027 dahil TAREKS başvurusu ve ithalatçının talebiyle yürürlükten kaldırılan 2026/11 uygulanır.',
    ],
  }];
}
