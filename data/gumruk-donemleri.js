// ÜRETİLMİŞ DOSYA — elle düzenlemeyin. Kaynak: scripts/import-gv-igv.py (data/gumruk-YYYY.js dosyalarını yıl sırasıyla listeler).
// Eski yılın dosyası silinmez: o yılın tarihli işlemlerde oran kendi yılından gelir.
import * as y2024 from './gumruk-2024.js';
import * as y2025 from './gumruk-2025.js';
import * as y2026 from './gumruk-2026.js';
import * as y2027 from './gumruk-2027.js';

export const DONEMLER = Object.freeze([y2024, y2025, y2026, y2027]);
