// Vergi verilerinin dönemleri. Vergiye esas tarihe göre doğru yılın cetveli, GV/İGV tablosu ve ÖTV/KDV listeleri seçilir.
// Yeni yılın verisi yazılmadan önce eski yıl `node scripts/donem-arsivle.mjs <yıl>` ile data/arsiv/<yıl>/ altına alınır; sonra
// en alta yeni dönem eklenir (docs/yillik-guncelleme.md). Bir dönemin oranı başka döneme taşınmaz.
import { DONEMLER as GUMRUK } from './gumruk-donemleri.js';
import { TGTC_KODLARI as kodlar2026 } from './arsiv/2026/tgtc-kodlari.js';
import { TGTC_DEGISIKLIK as degisiklik2026 } from './arsiv/2026/tgtc-degisiklik.js';
import { ONCEKI_2026 as onceki2026 } from './gumruk-2026-onceki.js';
import * as otvKdv2026 from './arsiv/2026/ithalat-otv-kdv.js';

// GV ve İGV dosyasını betik yazar (gumruk-donemleri.js); yıl, burada kaydı açılınca kullanılmaya başlar.
const gumruk = yil => GUMRUK.find(x => x.META.gv.bitis.startsWith(yil + '-'));

// ulkeler ve igvUlkeler: data/ klasörüne göre dosya yolu (tarayıcı ilk ihtiyaçta yükler).
export const DONEMLER = Object.freeze([
  { yil: 2026, baslangic: '2026-01-01', bitis: '2026-12-31', gumruk: { ...gumruk(2026), onceki: onceki2026 }, kodlar: kodlar2026, degisiklik: degisiklik2026, otvKdv: otvKdv2026,
    ulkeler: 'arsiv/2026/ulkeler.json', igvUlkeler: 'arsiv/2026/igv-ulkeler.json' },
]);
