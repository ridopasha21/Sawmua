// Vergi verilerinin dönemleri. Vergiye esas tarihe göre doğru yılın cetveli, GV/İGV tablosu ve ÖTV/KDV listeleri seçilir.
// Yeni yılın verisi yazılmadan önce eski yıl `node scripts/donem-arsivle.mjs <yıl>` ile data/arsiv/<yıl>/ altına alınır; sonra
// en alta yeni dönem eklenir (docs/yillik-guncelleme.md). Bir dönemin oranı başka döneme taşınmaz.
import { DONEMLER as GUMRUK } from './gumruk-donemleri.js';
import { EK_KODLAR as ekKodlar2024 } from './arsiv/2024/ek-kodlar.js';
import { SONRAKI_2024 as sonraki2024, TGTC_DEGISIKLIK_2024 as degisiklik2024 } from './gumruk-2024-sonraki.js';
import * as otvKdv2024 from './ithalat-otv-kdv-2024.js';
import { EK_KODLAR as ekKodlar2025 } from './arsiv/2025/ek-kodlar.js';
import { SONRAKI_2025 as sonraki2025 } from './gumruk-2025-sonraki.js';
import * as otvKdv2025 from './ithalat-otv-kdv-2025.js';
import { TGTC_KODLARI as kodlar2026 } from './arsiv/2026/tgtc-kodlari.js';
import { TGTC_DEGISIKLIK as degisiklik2026 } from './arsiv/2026/tgtc-degisiklik.js';
import { ONCEKI_2026 as onceki2026 } from './gumruk-2026-onceki.js';
import { TARIM_PAYI_2026 as tarimPayi2026 } from './tarim-payi-2026.js';
import { OZGUL_GV_2026 as ozgulGv2026 } from './ozgul-gv-2026.js';
import * as otvKdv2026 from './arsiv/2026/ithalat-otv-kdv.js';

import { TGTC_KODLARI as kodlar2027 } from './tgtc-kodlari.js';
import { TGTC_DEGISIKLIK as degisiklik2027 } from './tgtc-degisiklik.js';
import { TARIM_PAYI_2027 as tarimPayi2027 } from './tarim-payi-2027.js';
import { OZGUL_GV_2027 as ozgulGv2027 } from './ozgul-gv-2027.js';
// KONTROL süresi dolan ÖTV/KDV verisi yeni yıl için oran sağlamaz.
import * as otvKdv2027 from './ithalat-otv-kdv.js?v=kulce-kdv';

// GV ve İGV dosyasını betik yazar (gumruk-donemleri.js); yıl, burada kaydı açılınca kullanılmaya başlar.
const gumruk = yil => GUMRUK.find(x => x.META.gv.bitis.startsWith(yil + '-'));

// ulkeler ve igvUlkeler: data/ klasörüne göre dosya yolu (tarayıcı ilk ihtiyaçta yükler).
// 2024 ve 2025’in kodları GV tablosundan ve tabloda oranı olmayan kodlardan (ekKodlar) oluşur; 2025’te yıl içinde değişmedi.
export const DONEMLER = Object.freeze([
  { yil: 2024, baslangic: '2024-01-01', bitis: '2024-12-31', gumruk: { ...gumruk(2024), sonraki: sonraki2024 }, ekKodlar: ekKodlar2024,
    degisiklik: degisiklik2024, otvKdv: otvKdv2024, ulkeler: 'arsiv/2024/ulkeler.json', igvUlkeler: 'arsiv/2024/igv-ulkeler.json' },
  { yil: 2025, baslangic: '2025-01-01', bitis: '2025-12-31', gumruk: { ...gumruk(2025), sonraki: sonraki2025 }, ekKodlar: ekKodlar2025,
    degisiklik: { karar: '', rg: '', yururluk: '', url: '', kaldirilan: {}, eklenen: [] }, otvKdv: otvKdv2025,
    ulkeler: 'arsiv/2025/ulkeler.json', igvUlkeler: 'arsiv/2025/igv-ulkeler.json' },
  { yil: 2026, baslangic: '2026-01-01', bitis: '2026-12-31', gumruk: { ...gumruk(2026), onceki: onceki2026, tarimPayi: tarimPayi2026, ozgulGv: ozgulGv2026 }, kodlar: kodlar2026, degisiklik: degisiklik2026, otvKdv: otvKdv2026,
    ulkeler: 'arsiv/2026/ulkeler.json', igvUlkeler: 'arsiv/2026/igv-ulkeler.json' },
  { yil: 2027, baslangic: '2027-01-01', bitis: '2027-12-31', gumruk: { ...gumruk(2027), tarimPayi: tarimPayi2027, ozgulGv: ozgulGv2027 },
    kodlar: kodlar2027, degisiklik: degisiklik2027, otvKdv: otvKdv2027, ulkeler: 'gumruk/ulkeler.json', igvUlkeler: 'gumruk/igv-ulkeler.json' },
]);
