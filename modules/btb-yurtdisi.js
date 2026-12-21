import { ebtiHs, ebtiPanel } from './ebti.js';
import { crossPanel } from './cross.js';
// Resmî, herkese açık kararlar ve aramalar; yerel GTİP'in ulusal haneleri aktarılmaz.
const KAYNAKLAR = [
  ['ab', 'AB · Bağlayıcı Tarife Bilgisi', 'Avrupa Komisyonu · EBTI',
    'https://ec.europa.eu/taxation_customs/dds2/ebti/ebti_consultation.jsp?Lang=en',
    'Nomenclature code alanında HS önekini veya Description alanında eşya tanımını ara. Kararın geçerliliğini kontrol et.'],
  ['abd', 'ABD · Sınıflandırma kararları', 'ABD Gümrük ve Sınır Koruma · CROSS',
    'https://rulings.cbp.gov/home',
    'HS öneki, İngilizce eşya adı veya karar numarasıyla ara. Kararın değiştirilip kaldırılmadığını kontrol et.'],
];

export const btbHsOneki = ebtiHs;

export function btbYurtdisiKur(host) {
  const el = (tag, text, cls) => {
    const n = document.createElement(tag);
    if (text) n.textContent = text;
    if (cls) n.className = cls;
    return n;
  };
  const baslik = el('h3', 'Yurt dışı emsalleri');
  const not = el('p', 'AB ve ABD kararları Türkiye’de bağlayıcı değildir. Benzer eşyanın teknik özelliklerini ve gerekçesini karşılaştır; yabancı kodu Türkiye GTİP’i olarak aktarma.', 'muted');
  const kodSatiri = el('p', '', 'btb-hs-satir');
  const hsMetni = el('code');
  const kopyala = el('button', 'HS6’yı kopyala');
  kopyala.type = 'button';
  const durum = el('span', '', 'muted');
  durum.setAttribute('role', 'status');
  kodSatiri.append('Ortak HS öneki: ', hsMetni, kopyala, durum);
  const kartlar = el('div', '', 'btb-kaynaklar');
  const sonuc = el('div', '', 'ebti-sonuc');
  const crossSonuc = el('div', '', 'cross-sonuc');
  for (const [id, ad, kurum, url, ipucu] of KAYNAKLAR) {
    const kutu = el('article', '', 'btb-dis-kaynak btb-dis-' + id);
    const link = el('a', id === 'ab' ? 'AB EBTI aramasını aç ↗' : 'ABD CROSS aramasını aç ↗', 'action');
    Object.assign(link, { href: url, target: '_blank', rel: 'noopener noreferrer' });
    kutu.append(el('h4', ad), el('p', kurum, 'muted'), el('p', ipucu), link);
    kutu.append(id === 'ab' ? sonuc : crossSonuc);
    kartlar.append(kutu);
  }
  host.replaceChildren(baslik, not, kodSatiri, kartlar);
  let secili = null;
  kopyala.addEventListener('click', async () => {
    const hs = secili;
    if (!hs) return;
    try {
      await navigator.clipboard.writeText(hs);
      if (secili === hs) durum.textContent = hs + ' kopyalandı.';
    } catch {
      if (secili === hs) durum.textContent = 'Otomatik kopyalanamadı; kodu elle seçebilirsin.';
    }
  });
  const guncelle = gtip => {
    const hs = btbHsOneki(gtip);
    if (secili === hs) return;
    durum.textContent = '';
    sonuc.replaceChildren(ebtiPanel(hs));
    crossSonuc.replaceChildren(crossPanel(hs));
    secili = hs;
    hsMetni.textContent = hs;
    kodSatiri.hidden = !hs;
  };
  guncelle('');
  return guncelle;
}
