// Görsel betimleme için özgün, yalın çizimler. Her sahne [genişlik, yükseklik, açıklama, çizim] verir; açıklama ekran okuyucu içindir.
const NS = 'http://www.w3.org/2000/svg';
const R = { kirmizi: '#c8453b', mavi: '#3d78b8', siyah: '#2b2f33', beyaz: '#f7f5ef', yesil: '#5b8f5a', sari: '#d9a63c', kahve: '#8a5f3c', gri: '#98a3a4', ten: '#e3b58f', petrol: '#31746e' };
// 48×48 kutuda simgeler; `r` ana renk.
const I = {
  canta: r => `<path d="M17 14v-3a7 7 0 0 1 14 0v3" fill="none"/><rect x="7" y="14" width="34" height="28" rx="5" fill="${r}"/><path d="M7 25h34" fill="none"/>`,
  bavul: r => `<path d="M18 9h12v5H18z" fill="none"/><rect x="5" y="14" width="38" height="28" rx="4" fill="${r}"/><path d="M14 14v28M34 14v28" fill="none"/>`,
  fincan: r => `<path d="M9 16h24v14a9 9 0 0 1-9 9h-6a9 9 0 0 1-9-9z" fill="${r}"/><path d="M33 19h4a5 5 0 0 1 0 11h-4M8 43h28" fill="none"/>`,
  kitap: r => `<path d="M8 9h14c2 0 3 1 3 3v29c0-2-1-3-3-3H8z" fill="${r}"/><path d="M42 9H28c-2 0-3 1-3 3v29c0-2 1-3 3-3h14z" fill="${r}"/>`,
  telefon: r => `<rect x="14" y="5" width="20" height="38" rx="4" fill="${r}"/><path d="M21 38h6" stroke="#fff" fill="none"/><rect x="17" y="10" width="14" height="23" fill="#dfe9ea" stroke="none"/>`,
  anahtar: r => `<circle cx="14" cy="24" r="8" fill="${r}"/><circle cx="14" cy="24" r="3" fill="var(--panel)"/><path d="M22 24h20M36 24v7M42 24v6" fill="none"/>`,
  sise: r => `<path d="M20 5h8v8l4 6v22a3 3 0 0 1-3 3H19a3 3 0 0 1-3-3V19l4-6z" fill="${r}"/><path d="M16 26h16" fill="none"/>`,
  ekmek: r => `<path d="M7 24c-4-9 6-13 17-13s21 4 17 13l-2 2v11H9V26z" fill="${r}"/><path d="M18 17l4 5M27 16l4 5" fill="none"/>`,
  gomlek: r => `<path d="M17 7l7 5 7-5 11 7-5 9-4-2v20H15V21l-4 2-5-9z" fill="${r}"/><path d="M24 12v29" fill="none"/>`,
  ayakkabi: r => `<path d="M6 15h9c3 7 8 9 17 11 6 1 10 3 10 8H6z" fill="${r}"/><path d="M6 38h36M19 22l4-4M25 25l3-4" fill="none"/>`,
  yatak: r => `<path d="M5 12v28M5 30h38v10M43 30v-5a5 5 0 0 0-5-5H17v10" fill="none"/><rect x="17" y="20" width="26" height="10" rx="3" fill="${r}"/><circle cx="11" cy="24" r="4" fill="${R.ten}"/>`,
  gunes: r => `<circle cx="24" cy="24" r="9" fill="${r}"/><path d="M24 5v6M24 37v6M5 24h6M37 24h6M11 11l4 4M33 33l4 4M37 11l-4 4M15 33l-4 4" fill="none"/>`,
  dogus: r => `<path d="M12 34a12 12 0 0 1 24 0z" fill="${r}"/><path d="M4 34h40M24 9v8M8 18l5 5M40 18l-5 5M10 40h28" fill="none"/>`,
  ay: r => `<path d="M31 7a18 18 0 1 0 10 25A15 15 0 0 1 31 7z" fill="${r}"/>`,
  kisi: r => `<circle cx="24" cy="13" r="8" fill="${R.ten}"/><path d="M8 44c0-12 6-19 16-19s16 7 16 19z" fill="${r}"/>`,
  kadin: r => `<path d="M14 24V13a10 10 0 0 1 20 0v11" fill="${R.kahve}"/><circle cx="24" cy="14" r="7" fill="${R.ten}"/><path d="M8 44c0-12 6-19 16-19s16 7 16 19z" fill="${r}"/>`,
  kamyon: r => `<path d="M3 13h25v21H3z" fill="${r}"/><path d="M28 20h9l7 8v6H28z" fill="${R.beyaz}"/><circle cx="12" cy="36" r="4" fill="${R.siyah}"/><circle cx="36" cy="36" r="4" fill="${R.siyah}"/>`,
  tahta: r => `<rect x="5" y="8" width="38" height="25" fill="${r}"/><path d="M12 17h15M12 24h9M16 43l4-10M32 43l-4-10" stroke-width="2" fill="none"/>`,
  cark: r => `<path d="M21 5h6l1 6 5 2 5-3 4 4-3 5 2 5 6 1v6l-6 1-2 5 3 5-4 4-5-3-5 2-1 1h-6l-1-6-5-2-5 3-4-4 3-5-2-5-6-1v-6l6-1 2-5-3-5 4-4 5 3 5-2z" fill="${r}" transform="translate(0 -1) scale(.98)"/><circle cx="24" cy="25" r="6" fill="var(--panel)"/>`,
  bina: r => `<path d="M8 43V11h32v32z" fill="${r}"/><path d="M15 18h5M28 18h5M15 26h5M28 26h5M20 43v-8h8v8" fill="none"/>`,
  agac: r => `<path d="M24 43V28" fill="none"/><circle cx="24" cy="18" r="13" fill="${r}"/>`,
};
const ic = (ad, x, y, b = 48, renk = R.petrol) => `<g transform="translate(${x} ${y}) scale(${b / 48})" stroke="var(--fg)" stroke-width="2" stroke-linejoin="round" stroke-linecap="round">${I[ad](renk)}</g>`;
const yaz = (t, x, y, b = 14, e = '') => `<text x="${x}" y="${y}" font-size="${b}" text-anchor="middle" fill="var(--fg)" ${e}>${t}</text>`;
const saat = (x, y, s, d, r = 34) => { const a = (s % 12 + d / 60) * Math.PI / 6, b = d * Math.PI / 30; return `<circle cx="${x}" cy="${y}" r="${r}" fill="var(--sub)" stroke="var(--fg)" stroke-width="2"/>${Array.from({ length: 12 }, (_, i) => { const t = i * Math.PI / 6; return `<path d="M${x + Math.sin(t) * r * .82} ${y - Math.cos(t) * r * .82}L${x + Math.sin(t) * r * .92} ${y - Math.cos(t) * r * .92}" stroke="var(--fg)" stroke-width="2"/>`; }).join('')}<path d="M${x} ${y}L${x + Math.sin(a) * r * .5} ${y - Math.cos(a) * r * .5}" stroke="var(--fg)" stroke-width="4" stroke-linecap="round"/><path d="M${x} ${y}L${x + Math.sin(b) * r * .74} ${y - Math.cos(b) * r * .74}" stroke="var(--fg)" stroke-width="2.5" stroke-linecap="round"/>`; };
const masa = (g, y) => `<path d="M14 ${y}h${g - 28}M34 ${y}v44M${g - 34} ${y}v44" stroke="${R.kahve}" stroke-width="7" stroke-linecap="round"/>`;
const ev = (x, y, g, ad, renk, ikon = 'bina') => `${ic(ikon, x + g / 2 - 24, y, 48, renk)}${yaz(ad, x + g / 2, y + 62, 12)}`;
const S = {
  kart: [320, 160, 'Ad kartı: First name Emma, Surname Brown', `<rect x="20" y="12" width="280" height="136" rx="12" fill="var(--sub)" stroke="var(--fg)" stroke-width="2"/>${ic('kadin', 34, 42, 72)}<text x="128" y="56" font-size="12" fill="var(--muted)">First name</text><text x="128" y="78" font-size="21" font-weight="700" fill="var(--fg)">Emma</text><text x="128" y="106" font-size="12" fill="var(--muted)">Surname</text><text x="128" y="128" font-size="21" font-weight="700" fill="var(--fg)">Brown</text>`],
  gun: [320, 110, 'Günün dört zamanı: saat 8.00 güneş doğuyor, 14.00 güneş tepede, 19.00 hava kararıyor, 23.00 yatma vakti', [['dogus', '8.00', R.sari], ['gunes', '14.00', R.sari], ['dogus', '19.00', R.kirmizi], ['ay', '23.00', R.mavi]].map(([i, t, r], n) => ic(i, 14 + n * 77, 12, 56, r) + yaz(t, 42 + n * 77, 98)).join('')],
  anahtar: [320, 130, 'Üç anahtar, iki telefon ve bir çanta', [0, 1, 2].map(i => ic('anahtar', 10 + i * 46, 42, 42, R.sari)).join('') + ic('telefon', 158, 34, 54, R.siyah) + ic('telefon', 198, 34, 54, R.siyah) + ic('canta', 254, 34, 58, R.mavi)],
  harita: [320, 130, 'İki kart: Anna, Almanya; John, Kanada', [['Anna', 'Germany', 'kadin', R.petrol], ['John', 'Canada', 'kisi', R.mavi]].map(([a, u, i, r], n) => `<rect x="${12 + n * 154}" y="12" width="142" height="106" rx="10" fill="var(--sub)" stroke="var(--line)" stroke-width="2"/>${ic(i, 22 + n * 154, 34, 54, r)}${yaz(a, 116 + n * 154, 60, 17, 'font-weight="700"')}${yaz(u, 116 + n * 154, 82, 13)}`).join('')],
  masa: [320, 170, 'Masada kırmızı bir çanta, beyaz bir fincan ve mavi bir kitap', masa(320, 112) + ic('canta', 40, 46, 64, R.kirmizi) + ic('fincan', 140, 62, 46, R.beyaz) + ic('kitap', 216, 54, 56, R.mavi)],
  saat: [320, 110, 'Üç saat: 3.00, 9.30 ve 6.00', saat(58, 54, 3, 0, 42) + saat(160, 54, 9, 30, 42) + saat(262, 54, 6, 0, 42)],
  kisiler: [320, 150, 'Sara öğretmen, Ali şoför, John mühendis', [['Sara', 'kadin', 'tahta', R.petrol, R.yesil], ['Ali', 'kisi', 'kamyon', R.mavi, R.kirmizi], ['John', 'kisi', 'cark', R.sari, R.gri]].map(([a, k, i, r, q], n) => ic(k, 6 + n * 106, 46, 60, r) + ic(i, 58 + n * 106, 18, 42, q) + yaz(a, 38 + n * 106, 126, 15, 'font-weight="700"')).join('')],
  aile: [320, 150, 'Bir adam, bir kadın, 10 yaşında bir erkek çocuk ve 5 yaşında bir kız çocuk', ic('kisi', 14, 24, 84, R.mavi) + ic('kadin', 92, 24, 84, R.petrol) + ic('kisi', 178, 50, 58, R.kirmizi) + ic('kadin', 244, 62, 46, R.sari) + yaz('10', 207, 126) + yaz('5', 267, 126)],
  gunluk: [320, 130, 'Ali’nin günü: 6.00 kalkış, 7.00 kahvaltı, 8.00 iş, 11.00 uyku', [['yatak', '6.00', R.mavi], ['fincan', '7.00', R.beyaz], ['canta', '8.00', R.kahve], ['ay', '23.00', R.mavi]].map(([i, t, r], n) => ic(i, 16 + n * 77, 22, 52, r) + yaz(t, 42 + n * 77, 102, 15, 'font-weight="700"')).join('')],
  kafe: [320, 160, 'Masada ekmek ve bir fincan çay var; su yok', masa(320, 104) + ic('ekmek', 74, 42, 60, R.sari) + ic('fincan', 184, 52, 48, R.beyaz)],
  magaza: [320, 130, 'Gömlek 18 sterlin, ayakkabı 50 sterlin, çanta 35 sterlin', [['gomlek', '£18', R.beyaz], ['ayakkabi', '£50', R.siyah], ['canta', '£35', R.kirmizi]].map(([i, t, r], n) => ic(i, 24 + n * 106, 16, 62, r) + yaz(t, 55 + n * 106, 108, 18, 'font-weight="700"')).join('')],
  sehir: [320, 210, 'Yolun üstünde sırayla banka, kafe, eczane ve istasyon; yolun karşısında otel ve karşısında park', `<path d="M0 96h320" stroke="var(--line)" stroke-width="22"/><path d="M6 96h308" stroke="var(--panel)" stroke-width="2" stroke-dasharray="12 9"/>` + [['Bank', R.petrol], ['Café', R.sari], ['Pharmacy', R.yesil], ['Station', R.gri]].map(([a, r], i) => ev(i * 78 + 4, 8, 78, a, r)).join('') + ev(40, 122, 90, 'Hotel', R.kirmizi) + `<path d="M150 112v92" stroke="var(--line)" stroke-width="18"/>` + ev(176, 122, 90, 'Park', R.yesil, 'agac')],
  bavul: [320, 120, 'Mavi bir bavul, kırmızı bir bavul ve bir el çantası', ic('bavul', 12, 14, 92, R.mavi) + ic('bavul', 116, 14, 92, R.kirmizi) + ic('canta', 230, 42, 60, R.kahve)],
  kutu: [320, 150, 'Açık bir kutuda üç telefon ve iki şişe', ic('telefon', 66, 18, 62, R.siyah) + ic('telefon', 104, 18, 62, R.siyah) + ic('telefon', 142, 18, 62, R.siyah) + ic('sise', 186, 20, 58, R.yesil) + ic('sise', 220, 20, 58, R.yesil) + `<path d="M52 62h232l-14 78H66z" fill="${R.kahve}" stroke="var(--fg)" stroke-width="2"/>`],
};
export const SAHNELER = Object.keys(S);
export function sahneCiz(ad) {
  const [g, y, aciklama, ic] = S[ad], s = document.createElementNS(NS, 'svg');
  s.setAttribute('viewBox', `0 0 ${g} ${y}`); s.setAttribute('role', 'img'); s.setAttribute('aria-label', aciklama); s.setAttribute('class', 'in-sahne'); s.innerHTML = ic; return s;
}
