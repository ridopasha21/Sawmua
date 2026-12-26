// Taşıtları sayfayı bekletmeden arka planda hazırlar; ekran: anasayfa-yolculuk.js.
import { sekil } from './yolculuk.js';

self.onmessage = ({ data }) => { for (const i of data) { const s = sekil(i); self.postMessage([i, s], [s.d.buffer, s.ag]); } };
