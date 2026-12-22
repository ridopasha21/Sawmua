// Birim kıymetle kalem kıymeti: miktar × birim kıymet (ör. altında gram × gram fiyatı).
// Tam sayı aritmetiği; sonuç kuruşa yarım yukarı yuvarlanır. Geçersiz girişte null.
const ondalik = (s, enCok, tutar = true) => {
  const t = String(s ?? '').trim().replace(/\s/g, '');
  // Gruplama yalnız parasal alanlarda uygulanır. Türkçe tutar yazımı: virgül ondalıktır (6.150,0000). Virgülsüz 6.150 ya da 1.006.140 binlik ayracı sayılır; 6150.5 ondalıktır.
  let n = t;
  if (/,/.test(t)) n = (tutar ? t.replace(/\./g, '') : t).replace(',', '.');
  else if (tutar && /^[1-9]\d{0,2}(\.\d{3})+$/.test(t)) n = t.replace(/\./g, '');
  const m = new RegExp('^(\\d{1,12})(?:\\.(\\d{1,' + enCok + '}))?$').exec(n);
  if (!m) return null;
  const k = (m[2] ?? '').padEnd(enCok, '0');
  return { tam: BigInt(m[1] + k), olcek: 10n ** BigInt(enCok) };
};

export function birimCarpimi(miktar, birimKiymet) {
  const q = ondalik(miktar, 6, false), u = ondalik(birimKiymet, 4);
  if (!q || !u || q.tam === 0n || u.tam === 0n) return null;
  const pay = q.tam * u.tam * 100n, payda = q.olcek * u.olcek;
  const kurus = (pay * 2n + payda) / (2n * payda);
  return (kurus / 100n).toString() + '.' + (kurus % 100n).toString().padStart(2, '0');
}

// Toplam kuruş / miktar. Dört ondalık, yarım yukarı; toplamı değiştirmez.
export function birimBolumu(miktar, toplamKurus) {
  const q=ondalik(miktar,6,false);
  if (!q || q.tam===0n || typeof toplamKurus!=='bigint' || toplamKurus<0n) return null;
  const pay=toplamKurus*q.olcek*100n, payda=q.tam;
  const sonuc=(pay*2n+payda)/(2n*payda);
  if (sonuc>=10n**16n) return null; // Birim kıymet alanındaki 12 tam basamak sınırı.
  return (sonuc/10000n)+','+(sonuc%10000n).toString().padStart(4,'0');
}

export function birimToplami({cif,fob,directValue}, direction) {
  const sirali=direction==='İhracat'?[['FOB',fob],['Kıymet',directValue],['CIF',cif]]
    :[['CIF',cif],['Kıymet',directValue],['FOB',fob]];
  return sirali.find(([,tutar])=>tutar!=null)??['',null];
}

export const birimGecerli = v => ondalik(v, 4) !== null;

// Yazdırılan birim kıymet, kuruştan küçük girilmiş basamakları kaybetmez.
export function birimKiymetYaz(v) {
  const b=ondalik(v,4);
  if(!b)return '';
  const tam=(b.tam/b.olcek).toString().replace(/\B(?=(\d{3})+(?!\d))/g,'.');
  const kesir=(b.tam%b.olcek).toString().padStart(4,'0').replace(/0+$/,'').padEnd(2,'0');
  return tam+','+kesir;
}


/** Ek notlar için hazır ibareler. Değişken yerler ekranda düzenlenir. */
export function hazirIbare(tur, { tarih = '', birim = '', birimKiymet = '', ayar = '24' } = {}) {
  const t = tarih ? tarih.split('-').reverse().join('.') : '…/…/……';
  const bk = birimKiymet || '……';
  if (tur === 'altin') return t + ' tarih ve …… sayılı tutanağa istinaden; eşyanın ayarı bilinmediğinden açık kaynaklardan yapılan araştırma sonucunda ' + ayar + ' ayar altının 1 ' + (birim || 'gram') + ' fiyatı ' + bk + ' TL esas alınmış, kıymet ' + (birim || 'gram') + ' miktarı ile birim kıymetin çarpımıyla belirlenmiştir.';
  if (tur === 'birim') return 'Kıymet, eşya miktarı ile 1 ' + (birim || 'birim') + ' için ' + bk + ' TL birim kıymetin çarpımıyla belirlenmiştir. Birim kıymetin kaynağı: ……';
  return '';
}

/**
 * Ziynet eşyası ve sikkede KDV matrahından düşülecek külçe bedeli (KDV Kanunu m.23/e; KDV GUT III/A-4.2):
 * gram × milyem / 1000 × külçe gram fiyatı. Kuruşa yarım yukarı yuvarlanır. Eksik veya geçersizse null.
 */
export function kulceBedeli(gram, milyem, fiyat) {
  const g = ondalik(gram, 6, false), m = ondalik(milyem, 3), f = ondalik(fiyat, 4);
  if (!g || !m || !f || g.tam === 0n || m.tam === 0n || f.tam === 0n) return null;
  if (m.tam > 1000n * m.olcek) return null;
  const pay = g.tam * m.tam * f.tam * 100n, payda = g.olcek * m.olcek * 1000n * f.olcek;
  const kurus = (pay * 2n + payda) / (2n * payda);
  return (kurus / 100n).toString() + '.' + (kurus % 100n).toString().padStart(2, '0');
}

/** Ayar → milyem (yaygın değerler; eşyanın milyemi biliniyorsa o yazılır). */
export const AYAR_MILYEM = Object.freeze({ '8': '333', '14': '585', '18': '750', '21': '875', '22': '916', '24': '995' });
export const kulceKodu = gtip => /^(7113|7114|7118|711590000021)/.test(String(gtip ?? '').replace(/\D/g, ''));
