import { MAKINE_2027 } from '../data/ugd-makine-2027.js';

const tablo = new Map(MAKINE_2027.map(row => [row[0], row]));
const duzenleme = {
  L: 'LVD (2014/35/AB)',
  E: 'Elektromanyetik Uyumluluk (EMC, 2014/30/AB)',
  G: 'Açık alan teçhizatı gürültü emisyonu (2000/14/AT)',
  I: 'Karayolu dışı hareketli makinelerde motor emisyonu ve tip onayı (2016/1628/AB)',
  A: 'Tarım ve orman araçları tip onayı ve piyasa gözetimi (AB/167/2013)',
  D: 'Enerji ile ilgili ürünlerde çevreye duyarlı tasarım (Eko-Tasarım)',
  T: 'Enerji Etiketlemesi Çerçeve Yönetmeliği',
};

export function makineBul(kod, tarih) {
  const row = tablo.get(kod);
  if (!row) return [];
  const [, ek, sira, ad, ekler] = row;
  const onIzin = ek === 'A';
  const bildirim = kod === '842230000011' || kod === '847989979014';
  const mevzuat = ['Makine Emniyeti Yönetmeliği (2023/1230/AB)',
    ...Array.from(ekler.replace('350', ''), k => duzenleme[k] +
      (k === 'G' && ekler.endsWith('350') ? ' (yalnız 350 kW altı)' : ''))];
  return [{
    no: '2027/32',
    ad: 'Makinelerin İthalat Denetimi Tebliği',
    url: 'https://www.resmigazete.gov.tr/eskiler/2026/12/20261231M4-51.pdf',
    kosul: 'Ek-2/' + ek + ', sıra ' + sira + ' · ' + ad,
    detay: [
      'm.1, 3 · Serbest Dolaşıma Giriş Rejimi. Hariçte İşleme Rejimi kapsamında ihraç edilip geri gelen eşya kapsam dışıdır. GTİP yanında ürünün kullanımını, ilgili yönetmelik kapsamını ve Bakanlığın denetim hedefini kontrol edin.',
      'Ek-1 · Sanayi ve Teknoloji Bakanlığı · ' + mevzuat.join(', '),
      'Ek-2 dipnotu · İçten yanmalı motor varsa satırda yazmasa da 2016/1628/AB ve 2000/14/AT hükümlerine uygunluk aranır.',
      ...(bildirim ? ['Ek-3/7, Ek-4 ve Geçici m.1 · Tarım ve Orman Bakanlığı veya Sağlık Bakanlığı tarafından düzenlenen bildirim yazısı geçişte de zorunludur. Satış amacıyla ithalatta alıcı firma bilgilerini de doldurun.'] : []),
      'm.4–6 · TAREKS’te firma tanımı ve en az bir yetkili kullanıcı gerekir. Denetim beyanname tescilinden öncedir.',
      onIzin
        ? 'm.3, 5/1–5, 7/7 · Her durumda İthalat Denetim Ön İzni başvurusu zorunludur. Gümrüklü sahaya gelmeden belge kontrolü yapılır. Fiili denetim başvurusundan önce izin alın. Bakanlık E-İşlemler → TAREKS → Denetim Başvurusu → Ön İzin → Yeni Başvuru → Ürün Grubu Bazında Başvuru. Ek-3/2–6 başvuruda yüklenir, gümrük bölgesine ulaşınca 2–5 denetim birimine iletilir. İlgilisince düzenlenmeyen AB beyanı, tip onayı veya test raporu izni olumsuz sonuçlandırır.'
        : 'm.5/6 · Ön izin başvurusu yapılmaz. Doğrudan m.6 TAREKS başvurusu yapılır.',
      'm.6, 8 · E-İşlemler veya e-Devlet üzerinden TAREKS’e parti bilgilerini ve Ek-3/' +
        (onIzin ? '1 belgesini yükleyin. Kapsam dışı beyanını ön izin' : '1 ve 2 belgelerini yükleyin. Kapsam dışı beyanını TAREKS') +
        ' başvurusu sırasında denetim birimine yapın.',
      'm.7/1–3, 6 · TAREKS’te A.TR beyanı veya sanayicinin ürettiği üründe girdi olarak kullanacağı eşya için sanayici ya da onun adına ithal eden tedarikçinin Bakanlıkça uygun görülen üretim girdisi muafiyet yazısını yüklemesi doğrudan referans sağlar. Yazıyı Sanayi ve Teknoloji Bakanlığı veya yetkilendirdiği kuruluş düzenler. Usulsüz belge veya yararlanma halinde mevcut yazı iptal edilir ve Bakanlığın belirlediği süre boyunca yenisi düzenlenmez. AQAP veya GMP sahibi sanayicinin kendi ihtiyacında belge Bakanlığa sunulup sistemde tanımlanınca ürün başına doğrudan referans aynı ürün için yıl sonuna dek tekrar kullanılabilir. Üç durumda da riskle fiili denetim mümkündür.' +
        (onIzin ? ' A.TR dahil bu üç durumda ön izin yine alınır. Fiziki muayene olasılığı kalkmaz.' : ''),
      'm.7/4–5, 12 · Gümrük Yönetmeliği m.446/1-a,b,c nedenleriyle geri gelen ihraç eşyasında (24010099902345050803582) ve 2009/15481 sayılı Kararın beşinci kısmında (18090099109115014436576) TAREKS başvurusu yapılmaz. Özel referans 44. haneye yazılır.' +
        (onIzin ? ' Bu hükümleri m.5/5’ten otomatik muafiyet saymayın.' : ''),
      'm.3, 9–10 · Risk analizinde fiili denetime yönlendirilmezse doğrudan referans verilir. Yönlendirilirse belge veya işaret kontrolü, fiziki muayene ve laboratuvar testinden biri ya da birkaçı uygulanır. Başvuru günü dahil 20 iş gününde TAREKS’e ' +
        (onIzin ? 'Ek-3/1, 2, 6 ile ' : '') +
        'ürüne göre Ek-3/3–5 belgelerinden bir veya birkaçını yükleyin. Sistemde taleple ek süre verilir. Ek belge istenebilir. Süre aşımı, aykırılık veya ilgilisince düzenlenmeyen belge olumsuz sonuç doğurur. Aykırılık yoksa veya kapsam dışıysa referans verilir.',
      'Ek-3/1 · Duruma göre bir veya birkaç belge gerekir. Geçici depolama veya tam beyanlı yaygın basitleştirilmiş usulde özet beyan, TIR karnesi, transit refakat veya taşıma belgesi (konşimento, CMR, CIM). Serbest bölgede Serbest Bölge İşlem Formu, Ön Statü Belgesi. Antrepo, geçici ithalat vb. için önceki rejim beyannamesi. m.12/3’te gerekirse gümrük beyannamesi.',
      'Ek-3/2–5 · Fatura veya proforma fatura (2), AB Uygunluk Beyanı (3), Tip Onay Belgesi (4), Gürültü Sertifikası (5). 3–5 için Türkçe tercümenin onaylı örneği gerekir.' +
        (onIzin ? ' 3–5 çıkış ülkesinde Ticaret Müşavirliği/Ataşeliği onaylı olmalıdır. Ek-3/6 ürün fotoğraflarıdır.' : '') +
        ' Talep halinde 1–5 için asıllar veya onaylı örnekler sunulur.',
      'm.11–12 · TAREKS ve e-postayı izleyin. Referans 44. haneye yazılır, genel geçerlilik 1 yıldır. GTİP değişikliğiyle listeye giren ürün gümrük gözetimindeyken denetime sevk edilirse m.' + (onIzin ? '5' : '6') + ' uygulanır.',
      'm.13 · Referans yalnız ilgili ürünün ithalatında kullanılır. İzin veya referans güvenlik ya da uygunluğu kanıtlamaz. Denetimden bağımsız olarak güvenlik, uygunluk ve belge doğruluğu ithalatçının sorumluluğundadır. Sonradan tespit edilen liste eşleşmesi Sanayi ve Teknoloji Bakanlığına bildirilir. Bakanlık güvensizliği gümrüğe bildirirse değerlendirme olumsuz sayılır.',
      'm.16–17, Geçici m.1 · Yürürlük 01.01.2027. Bu tarihten önce çıkış ülkesinde Türkiye’ye ihracat için taşıma belgesi düzenlenmiş veya gümrüğe sunulmuş ürünlerde 28.02.2027 dahil TAREKS başvurusu ve ithalatçı talebiyle 2026/32 uygulanır.' +
        (tarih > '2027-02-28' ? ' Yeni başvurular için süre doldu.' : ''),
    ],
  }];
}
