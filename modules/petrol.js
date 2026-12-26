// Petrol muafiyeti (PETR1 arama, PETR2 üretim) bölümü hangi GTİP’te görünür ve nasıl aranır.
// Resmî bir GTİP listesi yok: Kanun ve Yönetmelik kod saymıyor, muafiyet MAPEG’in o eşya için verdiği izne bağlı.
// Buraya yalnız cetvel metni, cetvelin İzahnamesi ya da vergi kanunu petrol arama, sondaj veya üretimini açıkça anan kodlar girer.
// Bu bir keşif listesidir, muafiyet listesi değildir: tam olduğu söylenemez ve buradaki kodların çoğu petrol dışı işte de kullanılır.
// Boru hattı boruları (7304.11 gibi), pompa, vana, kimyasal gibi genel eşya bilerek dışarıda: diğer kodlar kalabalıklaşmasın.
const BORU = 'Cetvel bu boruları gaz veya petrol sondajı, mahfazası ya da üretimi için ayırıyor.';
const UC = '82.07 İzahnamesi petrol kuyularına mahsus delici ve sondaj aletlerini sayıyor; kod petrol dışı sondajı da kapsar.';
const MAKINA = '84.30 İzahnamesi petrol ve doğal gaz sondaj makinalarını sayıyor; kod petrol dışı sondajı da kapsar.';
export const PETROL_KODLARI = Object.freeze({
  730422: ['Paslanmaz çelikten sondaj boruları ve parçaları', BORU],
  730423: ['Diğer sondaj boruları ve parçaları', BORU],
  730424: ['Paslanmaz çelikten mahfaza ve üretim boruları, parçaları', BORU],
  730429: ['Diğer mahfaza ve üretim boruları, parçaları', BORU],
  730520: ['Mahfaza boruları, dış çapı 406,4 mm’yi geçen', BORU],
  730621: ['Kaynaklı mahfaza ve üretim boruları, paslanmaz çelikten', BORU],
  730629: ['Mahfaza ve üretim boruları, diğerleri', BORU],
  820713: ['Sondaj uçları, iş gören kısmı sermetten', UC],
  820719: ['Diğer sondaj uçları ve parçaları', UC],
  843041: ['Kendinden hareketli sondaj makinaları', MAKINA],
  843049: ['Diğer sondaj makinaları ve sabit platformlar', '84.30 İzahnamesi petrol ve doğal gaz sondaj makinalarını ve aramada kullanılan sabit platformları sayıyor; kod petrol dışı sondajı da kapsar.'],
  843143: ['Sondaj makinalarının aksam ve parçaları', 'Cetvel bu kodu 8430.41 ve 8430.49’daki sondaj makinalarının parçalarına ayırıyor; kod petrol dışı sondajı da kapsar.'],
  870520: ['Seyyar sondaj kuleleri (derrick)', 'Cetvel sondaj derriklerini sayıyor; ÖTV Kanunu 87.05’i petrol araması için ayrıca anıyor.'],
  890520: ['Yüzer veya dalabilen sondaj ve üretim platformları', 'Cetvel sondaj ve üretim platformlarını sayıyor; 89.05 İzahnamesi petrol ve doğal gazı anıyor.'],
});
const ILK_GUN = '2013-06-11'; // 6491 sayılı Kanunun yayımı; öncesi 6326 sayılı Kanun dönemidir

/** Kodun kaydı ya da null. Null dönen kodda sayfaya hiçbir şey eklenmez. */
export function petrolBul(gtip, tarih = '9999-12-31') {
  const d = String(gtip ?? '').replace(/\D/g, ''), onek = d.slice(0, 6), k = PETROL_KODLARI[onek];
  return d.length === 12 && k && tarih >= ILK_GUN ? { onek, ad: k[0], neden: k[1] } : null;
}

/** Arama kutusu: 'konu' petrol muafiyeti soruluyor · 'ipucu' yalnız “petrol” yazıldı, eşya araması da sürer · '' ilgisiz. */
export function petrolSorgu(q) {
  const s = String(q ?? '').toLocaleLowerCase('tr-TR').replace(/[^\p{L}\d]+/gu, ' ').trim();
  if (/(^| )petr ?[12]( |$)|^(6491|mapeg)( \p{L}|$)|^türk petrol/u.test(s) && !/^\d+$/.test(s)) return 'konu';
  if (!/(^| )(petrol|do[ğg]al ?gaz)/u.test(s)) return '';
  if (/(^| )(muaf|istisna|arama|üretim|sondaj|kanun)/u.test(s)) return 'konu';
  return /^(petrol|do[ğg]al ?gaz)( ve (petrol|do[ğg]al ?gaz))?$/u.test(s) ? 'ipucu' : '';
}
