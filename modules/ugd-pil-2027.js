import { PIL_2027, PIL_URL } from '../data/ugd-pil-2027.js';

const tablo = new Map(PIL_2027.map(([kod, ad], i) => [kod, { ad, sira: i + 1 }]));

export function pilBul(kod) {
  const satir = tablo.get(kod);
  if (!satir) return [];
  return [{
    no: '2027/15',
    ad: 'Pil ve Akümülatörlerin İthalat Denetimi Tebliği',
    url: PIL_URL,
    kosul: 'Ek-1, sıra ' + satir.sira + ' · ' + satir.ad,
    detay: [
      'm.1, 3, 8 · Serbest dolaşıma girişte Atık Pil ve Akümülatörlerin Kontrolü Yönetmeliği (31.08.2004/25569) kontrol edilir. Hariçte İşleme Rejimi kapsamında ihraç edilip geri gelen eşya kapsam dışıdır. Ek-1’de olup yönetmeliğe girmeyen veya Bakanlığın bu tebliğle denetlemeyi hedeflemediği ürün için ithalatçı kapsam dışı beyanını TAREKS başvurusunda denetim birimine yapar.',
      'm.5 · Kapsamdaki ithalat için Çevre Uyum İzni gerekir. Ticaret Bakanlığı E-İşlemler üzerinden TAREKS’te Denetim Başvurusu → Ön İzin → Yeni Başvuru → Ürün Grubu Bazında Başvuru ve Çevre Uyum İzni seçilir. İstenen belgeler ayrıca yazılı olarak Çevre, Şehircilik ve İklim Değişikliği Bakanlığına iletilir. Başvuruyu bu Bakanlık sonuçlandırır.',
      'm.4, 6 · ÜGD 2025/28 uyarınca TAREKS’te firma tanımı ve en az bir yetkili kullanıcı gerekir. Beyanname tescilinden önce Bakanlık E-İşlemler veya e-Devlet üzerinden parti bilgilerini ve Ek-2/1–2 belgelerini yükleyin. Doğru, eksiksiz ve zamanında sunumdan firma ve kullanıcı sorumludur.',
      'Ek-2/1–2 · Fatura veya proforma fatura ve duruma uygun gümrük belgeleri gerekir. Geçici depolama veya tam beyanlı yaygın basitleştirilmiş usulde özet beyan, TIR karnesi, transit refakat veya taşıma belgesi (konşimento, CMR, CIM). Serbest bölgede işlem formu veya ön statü belgesi. Varsa önceki rejim beyannamesi ve m.12/3 kapsamında gerekirse gümrük beyannamesi.',
      'Ek-2 dipnotu · Denetim birimi isterse Ek-2/1–2 belgelerinin asılları veya onaylı örnekleri ibraz edilir.',
      'm.7/1–2, 6 ve m.9 · Çevre Uyum İzni ve A.TR birlikte varsa doğrudan referans oluşturulur. Kendi ihtiyacı için ithalat yapan sanayicinin Bakanlığa sunduğu AQAP belgesi TAREKS’te tanımlanınca her ürün için doğrudan verilen referans aynı ürünün sonraki ithalatında yıl sonuna kadar kullanılır. Her iki durumda da risk analizine göre fiili denetim mümkündür. Seçilmeyen ürüne doğrudan referans verilir.',
      'm.7/3, 5 ve m.12/4–5 · Gümrük Yönetmeliği 446/1(a–c) kapsamında geri gelen eşya (24150099915801771102479) ve 2009/15481 sayılı Kararın beşinci kısmındaki eşya (18150099115115014436576) için TAREKS başvurusu yapılmaz. İlgili özel referans 44. haneye yazılır.',
      'm.7/4 · Kalp pilleri, hayati önemdeki tıbbi aygıtlara yerleştirilmiş piller, endüstriyel kullanım amacıyla kalıcı pil yerleştirilmiş aletlerdeki pil veya akümülatörler, bilimsel ve mesleki alanda kullanılan pil veya akümülatörler ile kesintisiz çalışması gereken aletlerde yalnız uzmanların çıkarabileceği pil veya akümülatörler kapsam dışı beyan edilir.',
      'm.10 · Fiili denetimde Ek-2/3–4 belgeleri başvuru günü dahil 20 iş günü içinde TAREKS’e yüklenir. TAREKS’te talep üzerine ek süre verilir. Pil cinsi ürün için yönetmelikteki zararlı madde oran ve miktarlarına uygunluğu gösteren akredite laboratuvar test raporlarının asılları veya testi yapan laboratuvarın onayladığı kopyaları gerekir. Ürün görselleri gümrüklü sahada çekilmelidir.',
      'm.10–11 · İlave bilgi ve belge istenebilir. Tespit edilen diğer teknik düzenlemeler uyarınca da denetim yapılabilir. Aykırılık yoksa ve teste yönlendirilen ürün üzerindeki bilgiler doğruysa veya kapsam dışı olduğu tespit edilirse referans verilir. Aykırılık, süresinde yüklenmeyen bilgi veya belgeler ya da ilgilisince düzenlenmeyen rapor veya belgeler olumsuz sonuç doğurur. Süreci TAREKS ve beyan edilen e-posta üzerinden izleyin.',
      'm.10/6 · İthaline izin verilmeyip gümrüğe bırakılan pil ve akümülatörler geri kazanım veya bertaraf amacıyla Çevre, Şehircilik ve İklim Değişikliği Bakanlığınca yetkilendirilen derneklere ve/veya lisanslı atık akü geri kazanım tesislerine bedelli veya bedelsiz teslim edilir.',
      'm.11/3 · Denetimde üründe mevzuata aykırılık saptanırsa ilgili gümrük idaresine ayrıca yazıyla ve sistem üzerinden bildirilir.',
      'm.12–14 · Bir yıl geçerli TAREKS referansı beyannamenin 44. hanesine kaydedilir. GTİP değişikliğiyle listeye giren gözetim altındaki ürün denetime yönlendirilirse m.5 ve 6 uyarınca TAREKS başvurusu yapılır. İthal izni veya referans, güvenlik ya da uygunluk kanıtı değildir. Denetimden bağımsız olarak güvenlik, uygunluk ve belgelerin doğruluğundan ithalatçı sorumludur. Yanlış beyan ve belge tahrifatı yaptırıma tabidir.',
      'm.13/4 · İthalattan sonraki kontrolde ürünün GTİP’inin Ek-1’de olduğu anlaşılırsa gümrük idaresi bunu Sanayi ve Teknoloji Bakanlığına bildirir. İlgili birim ürünün güvenli olmadığını belirleyip gümrük idaresine bildirirse uygunluk değerlendirmesi olumsuz sonuçlanmış sayılır.',
      'Yürürlük 01.01.2027 · Geçici m.1 · Bu tarihten önce çıkış ülkesinde Türkiye’ye ihracat için taşıma belgesi düzenlenmiş veya gümrük idaresine sunulmuş ürünlerde, 28.02.2027 dahil TAREKS başvurusu ve ithalatçının talebiyle yürürlükten kaldırılan 2026/15 uygulanır.',
    ],
  }];
}
