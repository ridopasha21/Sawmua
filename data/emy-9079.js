// 9079 sayılı Karar (RG 02.11.2024/32710, yürürlük 02.12.2024): Ek 1’deki binek otomobiller Ek 2’deki beş ülke menşeli olup A.TR ile gelirse, 3350’nin
// Diğer Ülkeler sütunundaki gümrük vergisi oranında ek mali yükümlülük alınır. Kaldıran karar bulunmadı (Resmî Gazete 25.12.2026’ya kadar tarandı).
// Önceki dönem: 2017/10236 (Güney Afrika menşeli iki kod, %10) ve 2011/1436; ikincisinin metni Resmî Gazete arşivinde bulunamadı.
// Yükümlülük A.TR’ye bağlı olduğundan tutar kendiliğinden yazılmaz.
const OTO = ['870321101000', '870321901000', '870322101000', '870322901000', '870323191100', '870323191200', '870323191300', '870323901100', '870323901200',
  '870323901300', '870324101000', '870324901000', '870331101000', '870331901000', '870332191100', '870332191200', '870332191300', '870332901100', '870332901200',
  '870332901300', '870333191011', '870333191012', '870333901011', '870333901012', '870340100000', '870340900000', '870350000000', '870360100000', '870360900000',
  '870370000000', '870380100021', '870380100029', '870380100039'];
const ULKELER = ['Meksika', 'Güney Afrika', 'Japonya', 'Kanada', 'Vietnam'], BASLANGIC = '2024-12-02';
const onceki = 'A.TR ile gelen bazı üçüncü ülke menşeli otomobillerde 02.12.2024’e kadar 2011/1436 ve 2017/10236 sayılı Kararlar ek mali yükümlülük öngörüyordu. ' +
  '2017/10236, Güney Afrika menşelide 8703.23.19.11.00 ve 8703.32.19.11.00 için %10 yazar; 2011/1436’nın kapsamı sitede işlenmedi. Eşya A.TR ile geldiyse karardan kontrol et, gelmediyse 0 yaz.';
export const EMY_9079 = (bas, bit) => [
  ...(bas < BASLANGIC ? [{ bas, bit: '2024-12-01', mense: ULKELER, kodlar: OTO, metin: onceki }] : []),
  { bas: bas < BASLANGIC ? BASLANGIC : bas, bit, mense: ULKELER, kodlar: OTO,
    metin: '9079 sayılı Karar: bu ülke menşeli otomobil A.TR dolaşım belgesiyle ithal edilirse Diğer Ülkeler sütunundaki gümrük vergisi oranında ek mali yükümlülük alınır. A.TR yoksa bu yükümlülük doğmaz, 0 yaz.' },
];
