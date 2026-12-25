// Transit bölümünün dayandığı resmî metinler. `dosya`, data/mevzuat/metin içindeki resmî metnin adıdır;
// tests/transit-dogruluk.test.js bölümdeki her madde atfını bu metinle karşılaştırır.
const MG = 'https://www.mevzuat.gov.tr/MevzuatMetin/';
const kaynak = (id, title, url, provision, scope) => ({ id, title, url, provision, scope, checked: '2026-12-25' });

/** Kısa kimlik → kaynak kaydı, atıfta yazılan ad ve metin dosyası. */
export const BELGE = Object.freeze({
  gk: { kaynak: 'gk', ad: 'Gümrük Kanunu', kisa: 'GK', dosya: '1.5.4458' },
  gy: { kaynak: 'gy', ad: 'Gümrük Yönetmeliği', kisa: 'GY', dosya: '7.5.13472' },
  t4: { kaynak: 't4', ad: 'Transit Tebliği', kisa: 'Transit Tebliği', dosya: '9.5.23812' },
  tirt: { kaynak: 'tirt', ad: 'TIR Tebliği', kisa: 'TIR Tebliği', dosya: '9.5.14635' },
  t14: { kaynak: 't14', ad: 'İzinli Gönderici Tebliği', kisa: 'İzinli Gönderici Tebliği', dosya: '9.5.39137' },
  kmk: { kaynak: 'kmk', ad: '5607 sayılı Kanun', kisa: '5607 sayılı Kanun', dosya: '1.5.5607' },
});

export const TRANSIT_KAYNAK = [
  kaynak('gk', '4458 sayılı Gümrük Kanunu', MG + '1.5.4458.htm', 'm.84–92, 183–184, 202–206, 235/5, 241–244',
    'Transitin kapsamı, sorumluluk, teminat, gümrük yükümlülüğü, idari para cezaları ve itiraz.'),
  kaynak('gy', 'Gümrük Yönetmeliği', MG + 'yonetmelik/7.5.13472.htm', 'm.212–244',
    'Transit türleri, beyan, teminat, mühür ve varışta beyana aykırılık hâlinde yapılacak işlem.'),
  kaynak('t4', 'Gümrük Genel Tebliği (Transit Rejimi) (Seri No: 4)', MG + 'yonetmelik/9.5.23812.htm', 'm.3–57',
    'Ulusal ve ortak transitin asıl uygulama metni. NCTS mesaj kodlarını 16.11.2024 tarihli değişiklikle gösterir.'),
  kaynak('tirt', 'Gümrük Genel Tebliği (TIR İşlemleri) (Seri No: 1)', MG + 'yonetmelik/9.5.14635.htm', 'm.4–58',
    'TIR karnesinin Türkiye’deki uygulaması. Son değişikliği 04.07.2026 tarihlidir.'),
  kaynak('t14', 'Gümrük Genel Tebliği (Transit Rejimi) (Seri No: 14)', MG + 'yonetmelik/9.5.39137.htm', 'm.4–19',
    'İzinli gönderici yetkisinin koşulları ve tesiste yapılan işlemler.'),
  kaynak('g7', '2022/7 sayılı Genelge', 'https://ticaret.gov.tr/data/61d2b98e13b8761d788ed370/2022-7%20Say%C4%B1l%C4%B1%20Genelge-Transit%20Rejiminde%20Kar%C5%9F%C4%B1la%C5%9F%C4%B1lan%20Baz%C4%B1%20Uygulama%20Farkl%C4%B1l%C4%B1klar%C4%B1.pdf',
    'Eksiklik, fazlalık ve süre aşımı bölümleri', 'Varıştaki farkta özet beyan hükümlerinin değil, transit hükümlerinin uygulanacağını açıklar.'),
  kaynak('g9', '2021/9 sayılı Genelge', 'https://ticaret.gov.tr/data/5ff6b6c913b876035c5962ec/2021-9%20say%C4%B1l%C4%B1%20Genelge%20-%20T%C3%BCrkiye%20G%C3%BCmr%C3%BCk%20B%C3%B6lgesi\'ne%20Herhangi%20Bir%20Beyan%20Vermeden%20Giren%20Ta%C5%9F%C4%B1tlar.pdf',
    'Beyan verilmeden giren taşıtlar', 'Kara kapısından beyansız giren taşıtta süreleri ve yaptırımı açıklar.'),
  kaynak('faz5', 'NCTS Faz 5 geçişi hakkında tasarruflu yazı', 'https://ticaret.gov.tr/data/67bee9c413b87622acec821f/NCTS%20Faz%205%20Ge%C3%A7i%C5%9F%20S%C3%BCrecinin%20Tamamlanmas%C4%B1.pdf',
    '07.01.2025 tarihli yazı', 'Türkiye’nin Faz 5’e 17.11.2024’te geçtiğini, geçiş döneminin 21.01.2025’te bittiğini bildirir.'),
  kaynak('eteminat', 'Elektronik kapsamlı teminat mektupları yazısı', 'https://ticaret.gov.tr/data/67bee9c413b87622acec821f/Transit%20Rejimi%20Elektronik%20Kapsaml%C4%B1%20Teminat%20Mektuplar%C4%B1.pdf',
    '20.12.2024 tarihli yazı', 'Kapsamlı teminat mektuplarının elektronik verilmesine ilişkin uygulama.'),
];

/** 't4:m.35/1' → 'Transit Tebliği m.35/1' */
export function atifYaz(ref) {
  const [did, yer] = ref.split(/:(.*)/s);
  return BELGE[did].ad + ' ' + yer;
}
