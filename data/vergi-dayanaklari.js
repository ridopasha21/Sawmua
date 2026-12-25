// Yalnız resmî, kamuya açık kaynaklar. Tarih belgenin tarihidir, görüşün güncel veya bağlayıcı olduğu anlamına gelmez.
// 12 hane: özelgede geçen kod aynen. 4/6 hane: açıkça belirtilen pozisyon/alt pozisyon veya koşullu konu eşlemesi.
export const VERGI_DAYANAKLARI = Object.freeze([
  {
    id: 'gib-32091', vergi: 'KDV', tur: 'Özelge', no: 'E-39044742-130[Özelge]-1284078', tarih: '2024-09-20',
    kodlar: ['911390004000'], baslik: 'Plastik saat kayışının ithalinde KDV',
    kosul: 'Başvuruda eşyanın plastikten saat kayışı olduğu ve bu GTİP’te bulunduğu belirtilmiş.',
    sonuc: 'GİB, deri ve benzeri giyim eşyasına ilişkin indirimli sıraya girmediği için başvurudaki eşyanın ithalinde ve tesliminde genel oranı (%20) esas almış.',
    url: 'https://gib.gov.tr/mevzuat/kanun/436/ozelge/32091',
  },
  {
    id: 'gib-33642', vergi: 'ÖTV', tur: 'Özelge', no: '39044742-135-E.62629', tarih: '2019-01-18',
    kodlar: ['200939190000'], baslik: 'Başvurudaki meyve suyu ürününün ithalinde ÖTV',
    kosul: 'Görüş başvurudaki ürüne ve belgede belirtilen sınıflandırmaya bağlı. Sebze suları ve Türk Gıda Kodeksi’ne göre %100 meyve suları ayrı değerlendirilir.',
    sonuc: 'GİB, başvurudaki mal bu GTİP’te sınıflandırıldığı takdirde şirketçe ithalinin III sayılı listenin (A) cetveli kapsamında ÖTV’ye tabi olduğu görüşünde.',
    url: 'https://gib.gov.tr/mevzuat/kanun/437/ozelge/33642',
  },
  {
    id: 'gib-39156', vergi: 'KDV', tur: 'Özelge', no: 'E-21152195-130[2026/9839]-535299', tarih: '2026-07-24',
    kodlar: ['230990510000'], baslik: 'Başvurudaki yem ürünü için KDV istisnası',
    kosul: 'Resmî metinde ürün adı açıklanmamış. Aynı GTİP’teki başka bir ürüne bu sonuç tek başına uygulanmaz.',
    sonuc: 'GİB, başvurudaki ürünü 13/ı kapsamındaki ürünlerden saymamış ve ithali ile yurt içi tesliminde genel oran (%20) belirtmiş.',
    url: 'https://gib.gov.tr/mevzuat/kanun/436/ozelge/39156',
  },
  {
    id: 'gib-39157', vergi: 'KDV', tur: 'Özelge', no: 'E-21152195-130[13-2026/9932]-535325', tarih: '2026-07-24',
    kodlar: ['230990410000', '230990510000'], baslik: 'Belirtilen protein ve nişastada KDV',
    kosul: 'Başvurudaki belirli protein ve nişasta ürünlerine ilişkin; resmî metinde ticari adlar gizlenmiş.',
    sonuc: 'GİB, bu ürünlerin 13/ı istisnasına girmediğini, ithal ve yurt içi teslimlerinde genel oranın (%20) uygulanacağını belirtmiş.',
    url: 'https://gib.gov.tr/mevzuat/kanun/436/ozelge/39157',
  },
  {
    id: 'gib-39160', vergi: 'KDV', tur: 'Özelge', no: 'E-39044742-130[Özelge]-1052971', tarih: '2026-08-10',
    kodlar: ['230990310000', '230990969019'], baslik: 'Başvuruda tanımlanan premikslerde KDV',
    kosul: 'Başvuruda hayvan beslemede kullanılan, insan tüketimine yönelik olmayan ve veteriner tıbbi ürün niteliği taşımayan premiksler tanımlanmış.',
    sonuc: 'GİB bu ürünlere 13/ı istisnasının uygulanamayacağını ve ithal ile yurt içi teslimde genel oranı (%20) belirtmiş.',
    url: 'https://gib.gov.tr/mevzuat/kanun/436/ozelge/39160',
  },
  {
    id: 'rg-kdv-57', vergi: 'KDV', tur: 'Tebliğ', no: 'Seri No: 57 · m.1', tarih: '2026-01-31',
    kodlar: ['230990'], baslik: 'Premiks ve flakelerde yem teslimi istisnası',
    kosul: '2309.90, ürünü bulmaya yardımcı olan konu eşlemesidir; Tebliğ bu GTİP’in tamamına hüküm bağlamaz. Eşyanın niteliği, doğrudan yedirilip yedirilmediği ve işlem türü kontrol edilir.',
    sonuc: 'GUT II/B-11.3’teki düzenleme, tek başlarına fenni karma yem sayılmayan premiks ve flakelerin teslimini 13/ı istisnası dışında bırakır.',
    url: 'https://www.resmigazete.gov.tr/eskiler/2026/01/20260131-11.htm',
  },
  {
    id: 'kdv-gut-altin', vergi: 'KDV', tur: 'Tebliğ', no: 'KDV Genel Uygulama Tebliği · III/A-4.2', tarih: '2014-04-26',
    kodlar: ['711319', '7118'], baslik: 'Altın ziynet ve sikke altında özel KDV matrahı',
    kosul: 'Altından mamul veya altın içeren ziynet eşyası ya da sikke altın olmalı. Bu tarife dallarındaki her eşya altın değildir; malzeme ve eşya türünü ayrıca doğrula.',
    sonuc: 'KDV Kanunu 23/e uyarınca kapsamdaki eşyanın ithal ve tesliminde külçe altın bedeli matrahtan düşülür; bu, eşyanın tümü için KDV istisnası demek değildir.',
    url: 'https://cdn.gib.gov.tr/api/gibportal-file/file/getFile?objectKey=MEVZUAT_TEBLIGLER%2FUNIVERSAL%2F2026%2Fkdv_genteb.pdf#page=213',
    ilgili: { ad: 'KDV Kanunu madde 23/e', url: 'https://gib.gov.tr/mevzuat/kanun/436/madde/7919' },
  },
  {
    id: 'trt-5610-tv', vergi: 'TRT bandrolü', tur: 'Karar', no: '5610 sayılı Karar · Ek, sıra 1', tarih: '2022-05-26',
    kodlar: ['852872', '852873'], baslik: 'Televizyonlarda TRT bandrolü ve ithalat matrahı',
    kosul: 'Ek listenin 1. sırasında televizyon olarak kapsanan ve görsel/işitsel yayın alabilen cihaz. Birleşik ve diğer cihazlar için kendi ek satırı ayrıca kontrol edilir.',
    sonuc: 'Bu cihazlar Kararın bandrol listesinde. Bakanlığın 2015/13 Genelgesi bandrole tabi ticari ithalatta ÖTV hariç KDV matrahı esasını açıklar; Genelgedeki örnek oranlar güncel oran olarak kullanılmaz.',
    url: 'https://www.trt.net.tr/bandrol/mevzuat/2022-5610-sayili-cumhurbaskani-karari',
    ilgili: { ad: 'Gümrükler Genel Müdürlüğü Genelgesi 2015/13', url: 'https://ticaret.gov.tr/data/5d483f6c13b8762b40ceaeec/b236eb641bd35273c091b4e13e04bba7.pdf' },
  },
]);
