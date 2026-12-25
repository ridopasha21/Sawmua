// Bilgilendirme: kayıt, ceza hesabı, otomatik yaptırım veya dava sonucu tahmini yok.
const TARAMA = '25.12.2026';
const GK = { ad: '4458 sayılı Kanun', url: 'https://www.mevzuat.gov.tr/MevzuatMetin/1.5.4458.htm' };
const KK = { ad: '5326 sayılı Kanun · m.4, 5, 22 ve 25–26', url: 'https://www.mevzuat.gov.tr/MevzuatMetin/1.5.5326.htm' };
const KARARLAR = {
  kanunilik: {
    ad: 'AYM · E.2025/269, K.2026/72 · 26.03.2026',
    url: 'https://normkararlarbilgibankasi.anayasa.gov.tr/kbb/ND/2026/72',
    sonuc: 'Norm denetimi, RG 02.06.2026. GK m.241/1’in yalnız ikincil düzenleme ihlaline ceza verilmesine imkân tanıyan ibareleri iptal edildi. Doğrudan kanunda tanımlanan yaptırımlar bu kararla iptal edilmedi.',
    uygulama: 'İhlal edilen yükümlülüğü ve yaptırıma dayanak olan kanun maddesini ayrı yaz. Yalnız Karar, yönetmelik, tebliğ veya genelge ihlali kaldıysa otomatik 241/1 uygulama. Önceki tarihli, kesinleşmiş veya davalı dosyada geçişi ayrıca incele.'
  },
  gerekce: {
    ad: 'AYM · Al Nour · B. No: 2022/47497 · 18.11.2025',
    url: 'https://www.resmigazete.gov.tr/eskiler/2026/02/20260220-17.pdf',
    sonuc: 'Bireysel başvuru, RG 20.02.2026, §§ 43–49. İhracat bedelinin getirildiği ve istisna bulunduğu yönündeki sonucu değiştirebilecek savunmaların yargı kararında karşılanmaması hak ihlali sayıldı. AYM, cezanın esası hakkında karar vermedi.',
    uygulama: 'İdari dosyada sonucu etkileyen her iddiayı ayrı yaz. Hangi belgeyi kontrol ettiğini ve iddiayı neden kabul veya reddettiğini göster; bilirkişi raporuna atıfla yetinme.'
  },
  olcululuk: {
    ad: 'AYM · Mohammad Atamleh · B. No: 2020/9691 · 29.02.2024',
    url: 'https://kararlarbilgibankasi.anayasa.gov.tr/kbb/BB/2020/9691',
    sonuc: 'Bireysel başvuru, §§ 54–59. Yurt dışına bildirim yapılmadan altın çıkarılmasına ilişkin 1567 sayılı Kanun dosyasında AYM, olayın koşulları ve yaptırımın yükü bakımından mülkiyet hakkının ihlal edildiğine karar verdi.',
    uygulama: 'Beyan veya izin eksikliğini suç isnadıyla karıştırma. Kaynağı, eylemin hangi aşamada kaldığını ve her tedbirin ayrı dayanağını kayda geçir. Karar, GK m.235/3 hakkında değildir ve memura sabit ceza oranını değiştirme yetkisi vermez.'
  }
};

const ORTAK = [
  ['Fiil ve muhatap', 'Ne oldu, nerede, ne zaman, hangi beyan veya kalemde? Yükümlü, beyan sahibi, temsilci ya da rejim hak sahibinin sorumluluğunu belgesiyle ayır. Tespiti yapanla yaptırım kararı vermeye yetkili olanı karıştırma.'],
  ['Kanuni dayanak', 'Fiil tarihinde yürürlükteki madde, fıkra ve bendi kaydet. İstisna, lehe değişiklik, zamanaşımı ve aynı fiile uygulanabilecek başka yaptırımları kontrol et. Her unsur için karşısına dosyadaki delili yaz.'],
  ['Delil ve karşı açıklama', 'İlk beyanı, tutanağı, ölçüm veya tahlili, sistem kayıtlarını ve tarafın sunduğu belgeleri özgün hâliyle dosyala. Sonucu etkileyebilecek lehe ve aleyhe delillerin neden kabul veya reddedildiğini ayrı belirt. Eksik delili varsayımla doldurma.'],
  ['Denetlenebilir hesap', 'Kıymet tespit yöntemi, kur tarihi, vergi farkı veya gümrüklenmiş değer, katsayı ve varsa indirim/alt sınırı ayrı göster. Sırf ekran toplamını veya tek bir internet fiyatını gerekçe yapma.'],
  ['Karar ve tebliğ', 'Fiil, yer, zaman, muhatap, deliller ve yetkili makamı kararda açıkça belirt. Başvuru yolu, mercii ve süreyi somut karara göre yaz; bildirimi belgele. GK kapsamındaki itirazda m.242’yi kontrol et, başka rejimin başvuru yolunu otomatik kopyalama.']
];

const ALAN = {
  kargo: {
    baslik: 'Kargoda cezadan önce neyi belgele?',
    adimlar: [
      ['Belge aykırılığı', 'Tescil tarihinde hangi ürün ve kalemde hangi belgenin arandığını göster. Belgenin yokluğu ile belgenin gerekmediği veya alınmış gibi beyanda bulunulması aynı şey değildir. Beyannamenin ilgili alanını ve kurum cevabını dosyala. Olumlu belgenin süresinde düzenlenmesi hâlinde GK m.235/1-e veya m.235/2-c’yi ayrı değerlendir.'],
      ['Operatör hatası', 'Taşıma senetlerini ve aynı/farklı veri alanlarını tespit et. Tek tek veya toplu ceza tartışmasına geçmeden önce ayrıca uygulanabilir kanuni yaptırım hükmünü belirle.']
    ], kararlar: ['kanunilik', 'gerekce']
  },
  yolcu: {
    baslik: 'Yolcu işleminde cezadan önce neyi belgele?',
    adimlar: [
      ['Beyan ve eşya karşılaştırması', 'Giriş/çıkış veya transit durumu, seçilen hat, yapılan açıklama ve bulunan eşyayı ayrı yaz. Miktar, model, ambalaj ve kullanım bilgilerini yolcunun açıklamasıyla birlikte değerlendir. Tek başına yüksek kıymet veya adet üzerinden ticari mahiyet kararı verme.'],
      ['İşlemleri ayır', 'GK m.235/3’ün koşullarını, vergilerin iki kat alınmasını ve ödenmezse terk edilmiş sayılma sonucunu ayrı yaz. Adli şüphede somut bulguları tespit edip yetkili makama bildir; suçun oluştuğuna peşinen hükmetme. Alıkoyma, el koyma ve mülkiyetin kamuya geçirilmesini aynı işlem gibi yazma.']
    ], kararlar: ['olcululuk', 'gerekce']
  },
  tasit: {
    baslik: 'Yabancı plakalı taşıtta cezadan önce neyi belgele?',
    adimlar: [
      ['Tarihler ve rejim', 'Resmî giriş ve çıkış kayıtları, izin başlangıcı ve sonu, uzatma, gözetim veya mücbir sebep belgelerini kronolojik sıraya koy. Yerleşiklik için yapılan 185 gün hesabıyla taşıtın izin süresini karıştırma.'],
      ['Fiil ve doğru bent', 'Süre aşımı, yetkisiz kullanım ve gümrüğe bilgi vermeden taşıtsız çıkışı ayrı değerlendir. Kişisel veya ticari taşıt ayrımı ile GK m.238’in girişindeki m.241 istisnalarını kontrol et. Sonucu değiştirebilecek belgeyi ve uygulanacak ceza matrahını gerekçede açıkla.']
    ], kararlar: ['kanunilik', 'gerekce']
  },
  muayene: {
    baslik: 'Muayene bulgusundan ceza kararına: neyi dosyala?',
    adimlar: [
      ['Farkı kalem bazında göster', 'Tescil tarihindeki beyanı, eşyanın fiilî özelliklerini ve teknik delili yan yana yaz. GTİP, kıymet, belge yükümlülüğü ve vergi farkını ayrı değerlendir; birindeki tespit diğerinde otomatik ceza gerekçesi değildir.']
    ], kararlar: ['kanunilik', 'gerekce']
  }
};

const el = (tag, metin) => {
  const node = document.createElement(tag);
  if (metin) node.textContent = metin;
  return node;
};
const link = ({ ad, url }) => Object.assign(el('a', ad), { href: url, target: '_blank', rel: 'noopener noreferrer' });

export function cezaKararRehberi(host, alan) {
  const veri = ALAN[alan];
  if (!host || !veri) return;
  const panel = el('details');
  panel.className = 'panel ceza-karar-rehberi no-print';
  panel.append(el('summary', 'Ceza kararı öncesi · delil, gerekçe ve emsal'));
  const liste = el('ol');
  for (const [baslik, metin] of [...veri.adimlar, ...ORTAK]) {
    const li = el('li');
    li.append(el('strong', baslik + ': '), metin);
    liste.append(li);
  }
  panel.append(el('h3', veri.baslik), liste, el('h3', 'Yargı kararlarından uygulama notları'));
  for (const ad of veri.kararlar) {
    const k = KARARLAR[ad], p = el('p');
    p.append(link(k), ' · ' + k.sonuc);
    const o = el('p');
    o.append(el('strong', 'Dosyada ne yapmalı? '), k.uygulama);
    panel.append(p, o);
  }
  const kaynak = el('p');
  kaynak.append('Kanuni dayanaklar: ', link(GK), ' · ', link(KK));
  const not = el('p', 'Son kaynak kontrolü: ' + TARAMA + '. Emsallerin olayı ve tarihi farklı olabilir. Rehber karar vermez ve dava sonucunu garanti etmez. Kişi ve dosya bilgilerini bu siteye girme.');
  not.className = 'muted';
  panel.append(kaynak, not);
  host.insertBefore(panel, host.firstElementChild?.nextElementSibling ?? null);
}
