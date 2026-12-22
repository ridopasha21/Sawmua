// Verilerin güncelliği: her listenin resmî kaynağı, liste tarihi ve sitede son kontrol günü.
// Güncellik kendiliğinden korunmaz: her sabah “sawmua Resmî Gazete günlük takip” görevi rg-takip.py ve kaynak-takip.py ile
// yeni karar ve listeleri arar; bulgu olursa kayıt açar. Bu modül yalnız gösterir ve eskiyeni işaretler.
import { donemBul } from './donem.js';
import { UCUNCU_LISTE } from '../data/ucuncu-liste.js';

export const ESKI_GUN = 45;
const gun = (a, b) => Math.round((Date.parse(b) - Date.parse(a)) / 864e5);
export const trTarih = iso => iso ? iso.split('-').reverse().join('.') : '';

/** Liste satırları. v: modules/sorf.js veriYukle() sonucu (JSON listelerin meta alanları); olmayan satır “yüklenemedi” der. */
export function tazelik(v, bugun) {
  const { gumruk: { META }, otvKdv: { KONTROL } } = donemBul(bugun);
  const u = UCUNCU_LISTE.reduce((a, r) => (r.baslangic > a.baslangic ? r : a), UCUNCU_LISTE[0]);
  const s = [
    { ad: 'GV (' + META.gv.karar + ')', liste: META.gv.baslangic, kontrol: META.kontrol, bitis: META.gv.bitis },
    { ad: 'İGV (' + META.igv.karar + ')', liste: META.igv?.baslangic, kontrol: META.kontrol, bitis: META.igv?.bitis },
    { ad: 'ÖTV ve KDV listeleri', kontrol: KONTROL.verifiedOn, bitis: KONTROL.checkedThrough },
    { ad: 'III sayılı liste (alkol, tütün)', liste: u.baslangic, kontrol: u.baslangic, bitis: u.bitis, not: 'Ocak ve Temmuz’da güncellenir' },
    { ad: 'Damping ve telafi edici vergi', liste: v?.tpsa?.meta.damping.listeTarihi, kontrol: v?.tpsa?.meta.kontrol, yok: !v?.tpsa },
    { ad: 'Korunma önlemleri', liste: v?.tpsa?.meta.korunma.listeTarihi, kontrol: v?.tpsa?.meta.kontrol, yok: !v?.tpsa },
    { ad: 'Gözetim', kontrol: v?.gozetim?.meta.kontrol, yok: !v?.gozetim },
    { ad: 'Ürün güvenliği ve denetimi', kontrol: v?.ugd?.meta.kontrol, bitis: v?.ugd?.meta.donem?.bitis, yok: !v?.ugd },
    { ad: 'İhtisas gümrükleri', kontrol: v?.ihtisas?.meta.kontrol, yok: !v?.ihtisas },
    { ad: 'Tarife kontenjanları (tarım)', kontrol: v?.kontenjan?.meta.kontrol, yok: !v?.kontenjan },
    { ad: 'Bağlayıcı Tarife Bilgileri (geçerli kayıtlar)', kontrol: v?.btb?.meta.kontrol, yok: !v?.btb },
    { ad: 'İthalat tebliğleri (izne tabi eşya)', kontrol: v?.izin?.meta.kontrol, bitis: v?.izin?.meta.donem?.bitis, yok: !v?.izin },
    { ad: 'Kullanılmış eşya', kontrol: v?.kullanilmis?.meta.kontrol, bitis: v?.kullanilmis?.meta.donem?.bitis, yok: !v?.kullanilmis },
    { ad: 'V, VI, VII sayılı listeler', liste: v?.kosullu?.meta?.baslangic, kontrol: v?.kosullu?.meta?.kontrol, bitis: v?.kosullu?.meta?.bitis, yok: !v?.kosullu },
  ];
  return s.map(r => {
    const yas = r.kontrol ? gun(r.kontrol, bugun) : null;
    const durum = r.yok ? 'yuklenemedi' : r.bitis && bugun > r.bitis ? 'suresi-gecti' : yas != null && yas > ESKI_GUN ? 'eski' : 'guncel';
    return { ...r, yas, durum };
  });
}

/** Ekranda gösterilecek tek uyarı (yoksa ''). */
export function tazelikUyarisi(satirlar) {
  const sorun = satirlar.filter(r => r.durum !== 'guncel');
  if (!sorun.length) return '';
  return 'Güncelliği kontrol edilmesi gereken listeler: ' + sorun.map(r => r.ad + (r.durum === 'suresi-gecti' ? ' (doğrulama aralığı bitti)' : r.durum === 'eski' ? ' (' + r.yas + ' gündür kontrol edilmedi)' : ' (yüklenemedi)')).join(', ') + '.';
}
