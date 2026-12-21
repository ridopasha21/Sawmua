// Birim kıymetle kalem kıymeti: miktar × birim kıymet (ör. altında gram × gram fiyatı).
// Tam sayı aritmetiği; sonuç kuruşa yarım yukarı yuvarlanır. Geçersiz girişte null.
const ondalik = (s, enCok) => {
  const t = String(s ?? '').trim().replace(/\s/g, '');
  // Türkçe yazım: virgül ondalıktır (6.150,0000). Virgülsüz 6.150 ya da 1.006.140 binlik ayracı sayılır; 6150.5 ondalıktır.
  let n = t;
  if (/,/.test(t)) n = t.replace(/\./g, '').replace(',', '.');
  else if (/^[1-9]\d{0,2}(\.\d{3})+$/.test(t)) n = t.replace(/\./g, '');
  const m = new RegExp('^(\\d{1,12})(?:\\.(\\d{1,' + enCok + '}))?$').exec(n);
  if (!m) return null;
  const k = (m[2] ?? '').padEnd(enCok, '0');
  return { tam: BigInt(m[1] + k), olcek: 10n ** BigInt(enCok) };
};

export function birimCarpimi(miktar, birimKiymet) {
  const q = ondalik(miktar, 6), u = ondalik(birimKiymet, 4);
  if (!q || !u || q.tam === 0n || u.tam === 0n) return null;
  const pay = q.tam * u.tam * 100n, payda = q.olcek * u.olcek;
  const kurus = (pay * 2n + payda) / (2n * payda);
  return (kurus / 100n).toString() + '.' + (kurus % 100n).toString().padStart(2, '0');
}

export const birimGecerli = v => ondalik(v, 4) !== null;

/** Ek notlar için hazır ibareler. Değişken yerler ekranda düzenlenir. */
export function hazirIbare(tur, { tarih = '', birim = '', birimKiymet = '', ayar = '24' } = {}) {
  const t = tarih ? tarih.split('-').reverse().join('.') : '…/…/……';
  const bk = birimKiymet || '……';
  if (tur === 'altin') return t + ' tarih ve …… sayılı tutanağa istinaden; eşyanın ayarı bilinmediğinden açık kaynaklardan yapılan araştırma sonucunda ' + ayar + ' ayar altının 1 ' + (birim || 'gram') + ' fiyatı ' + bk + ' TL esas alınmış, kıymet ' + (birim || 'gram') + ' miktarı ile birim kıymetin çarpımıyla belirlenmiştir.';
  if (tur === 'birim') return 'Kıymet, eşya miktarı ile 1 ' + (birim || 'birim') + ' için ' + bk + ' TL birim kıymetin çarpımıyla belirlenmiştir. Birim kıymetin kaynağı: ……';
  return '';
}
