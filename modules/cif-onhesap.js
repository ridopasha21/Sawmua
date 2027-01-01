import { asTl, cents } from '../kemt/model.js';
import { validDate } from '../hesaplama.js';
import { donemBul, kodGecerli } from './donem.js';

// Tarih ve kod doğrulanmadan ticaret önlemi kontrolü veya ters hesap yapılmaz.
export function cifGirdiDogrula(girdi) {
  if (girdi.ikiKat) throw new Error('CIF ön hesabı yalnız normal ithalat içindir. GK 235/3 seçimini kapat.');
  if (!/^(?:\d{12}|\d{4}(?:\.\d{2}){4})$/.test(String(girdi.gtip ?? '').trim()))
    throw new Error('Önce 12 haneli GTİP’i seç.');
  if (!validDate(girdi.tarih)) throw new Error('Vergiye esas tarihi seç.');
  if (girdi.gecenYil) throw new Error('Geçen yılın oranlarıyla ters hesap yapılmaz. İşlem tarihindeki oranları belirle.');
  const donem = donemBul(girdi.tarih);
  if (girdi.tarih < donem.baslangic || girdi.tarih > donem.bitis)
    throw new Error('Bu tarih için tarife cetveli doğrulanmadı. CIF ön hesabı verilmedi.');
  if (!kodGecerli(String(girdi.gtip).replaceAll('.', '').trim(), girdi.tarih))
    throw new Error('Seçilen GTİP bu tarihte tarife cetvelinde geçerli değil.');
}

// Aynı tutar için ileri Vergi Masası motoru kullanılır; bağımsız bir vergi formülü yok.
export function toplamdanCif(girdi, hedefMetni, hesapla) {
  cifGirdiDogrula(girdi);
  let hedef;
  try { hedef = cents(hedefMetni); }
  catch { throw new Error('Hedef toplamı TL olarak yaz (ör. 1.500,00).'); }
  if (hedef === null || hedef <= 0n) throw new Error('Hedef toplam sıfırdan büyük olmalı.');

  const noktalar = new Map();
  const dene = (cif) => {
    if (noktalar.has(cif)) return noktalar.get(cif);
    const s = hesapla({ ...girdi, doviz: 'TL', esas: 'CIF', giris: 'toplam', kiymet: asTl(cif), kur: '',
      navlun: '', sigorta: '', masrafYok: false });
    if (s.hatalar?.length) throw new Error(s.hatalar[0].metin);
    if (s.kurOnHesap || s.gecenAlanlar) throw new Error('Geçici kur veya önceki yıl oranıyla ters hesap yapılmaz.');
    if (!s.tamam || typeof s.deger !== 'bigint' || s.cif !== cif) {
      const eksik = [...new Set((s.eksik ?? []).map(x => x.ad))].slice(0, 5).join(', ');
      throw new Error(eksik ? 'Önce eksik girdileri tamamla: ' + eksik + '.' : 'Vergi hesabı tamamlanmadan CIF hesaplanamaz.');
    }
    if (s.deger < cif || typeof s.toplam !== 'bigint' || s.deger !== cif + s.toplam)
      throw new Error('Vergi dökümü toplamla uyuşmuyor; CIF hesaplanmadı.');
    for (const [p, sonuc] of noktalar) {
      if ((p < cif && sonuc.deger >= s.deger) || (p > cif && sonuc.deger <= s.deger))
        throw new Error('Bu hesapta vergi matrahı düzenli artmıyor; CIF otomatik bulunamadı.');
    }
    noktalar.set(cif, s);
    return s;
  };

  // Vergi ve kıymet kuruşa yuvarlanır. Ulaşılmayan toplamda iki komşuyu karşılaştır.
  const enDusuk = dene(1n);
  if (enDusuk.deger > hedef) throw new Error('Hedef, bu vergi girdileriyle ulaşılabilen en düşük toplamın altında: ' + asTl(enDusuk.deger) + ' TL.');
  let alt = 1n, ust = hedef;
  while (alt < ust) {
    const orta = (alt + ust) / 2n;
    if (dene(orta).deger < hedef) alt = orta + 1n;
    else ust = orta;
  }
  const ustSonuc = dene(alt), altSonuc = alt > 1n && ustSonuc.deger !== hedef ? dene(alt - 1n) : null;
  const sonuc = altSonuc && hedef - altSonuc.deger <= ustSonuc.deger - hedef ? altSonuc : ustSonuc;
  return { hedef, cif: sonuc.cif, gerceklesen: sonuc.deger, fark: sonuc.deger - hedef,
    vergiler: sonuc.satirlar.filter(s => s.tutar !== null && s.tutar !== undefined && s.kaynak !== 'yok'),
    toplamVergi: sonuc.toplam };
}
