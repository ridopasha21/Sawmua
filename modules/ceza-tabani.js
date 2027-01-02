// Usulsüzlük cezası (4458 s. K. m.241): temel tutar her yıl yeniden değerleme oranıyla artar (m.241/2).
// Yalnız resmî kaynakta görülen yılın tutarları; başka yıl için tutar verilmez.
export const CEZA_TABANI = Object.freeze({
  2026: { kat1: 1494, kat2: 2988, kat4: 5976, kat6: 8964, kat8: 11952, kaynak: 'Gümrük Genel Tebliği (Gümrük İşlemleri) Seri 217, m.2 ve 5 · RG 17.12.2025' },
  // Seri 219 m.2 ve 5: 1 Ocak 2027’den itibaren taban 1.909 TL. Katsayılar GK m.241.
  2027: { kat1: 1909, kat2: 1909 * 2, kat4: 1909 * 4, kat6: 1909 * 6, kat8: 1909 * 8, kaynak: 'Gümrük Genel Tebliği (Gümrük İşlemleri) Seri 219, m.2 ve 5 · RG 10.12.2026/33456' },
});
