// Karar 2011/2033 (ham petrol, akaryakıt, LPG ve asfaltın karayolu ve demiryoluyla ihracı). Kaynak ve sınırlar: kaynak/ihracat-2011-2033.md.
const RG = 'https://www.resmigazete.gov.tr/eskiler/';
export const PETROL_URL = RG + '2011/11/20111111-1.htm';
export const PETROL_KAYNAK = [['Madde 4 ve 6/3’ün son metni: 2120 (RG 20.02.2020)', RG + '2020/02/20200220-7.pdf'], ['Son değişiklik: 10805 (RG 31.12.2025)', RG + '2025/12/20251231M5-11.pdf']];
export const EPDK_KAYNAK = [['Akaryakıt kodları: EPDK 13070 (RG 17.12.2024)', RG + '2024/12/20241217-34.pdf']];

// EPDK Kurul Kararı 13070, m.2, 3 ve 4: [kod, resmî isim]. Madeni yağ, baz yağ ve harmanlanan ürünler akaryakıt sayılmadığı için burada yoktur.
export const AKARYAKIT = Object.freeze([
  ['270900100000', 'Ham petrol (kondensat)'], ['270900900000', 'Ham petrol'],
  ['271012150011', 'Yakıt nafta'],
  ['271012450011', 'Kurşunsuz benzin 95 oktan'], ['271012450013', 'Kurşunsuz benzin 95 oktan (E10)'], ['271012490011', 'Kurşunsuz benzin 98 oktan'], ['271012490012', 'Kurşunsuz benzin 98 oktan (E10)'],
  ['271019250011', 'Gazyağı'],
  ['271019440011', 'Motorin'], ['271020110011', 'Motorin'], ['271019440012', 'GTL motorin'], ['271019420011', 'HVO motorin'],
  ...['271019620010', '271019660010', '271019670013'].map(k => [k, 'Kalorifer yakıtı']),
  ...['271019620011', '271019660011', '271019670012'].map(k => [k, 'Fuel oil']), ['271019670041', 'Yüksek kükürtlü fuel oil'],
  ['382600100011', 'Biodizel'],
  ...['271019440017', '271019460018', '271019470018', '271019480011', '271020110012', '271020160011', '271020160021', '271020190011'].map(k => [k, 'Damıtık denizcilik yakıtı']),
  ...['271019620031', '271019660031', '271019670031', '271019670042', '271020320012', '271020320022', '271020380012', '271020380022'].map(k => [k, 'Artık denizcilik yakıtı']),
  ['271012310000', 'Uçak benzini'], ['271012700000', 'Benzin tipi jet yakıtı'], ['271019210019', 'Jet yakıtı'], ['271019210011', 'Sürdürülebilir havacılık yakıtı (SAF)'],
]);
// EPDK’nin yazmadığı ama cetvelde hafif yağ, gazyağı, motorin, fuel oil ya da biodizel başlığında duran kodlar.
export const AKARYAKIT_ADAY = Object.freeze(['271012', ...['11', '15', '21', '25', '29', '31', '35', '42', '44', '46', '47', '48', '51', '55', '62', '66', '67'].map(x => '271019' + x), '271020', '382600100019', '382600900019']);
export const AKARYAKIT_DEGIL = Object.freeze(['271012210000', '271012900011', '271020900000']); // white spirit, solventler, 2710.20’nin diğer yağları
