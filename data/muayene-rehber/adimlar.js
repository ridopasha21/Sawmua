import { TRANSIT_BASLIK, TRANSIT_DAYANAK } from './transit-dersler.js';
// Başlıklar mevcut ders adımlarını özetler; mevzuat veya karar kuralı eklemez. İhracat derslerinin başlıkları kendi dosyasındadır (`basliklar`).
export const ADIM_BASLIKLARI = {
  'bilge-ncts': ['Beyanı ve hareket kaydını aç', 'Varış bildirimi', 'Boşaltma ve fark bildirimi', 'İdarenin muayene sonucu', 'Sonlandırma ve ibra'],
  ...TRANSIT_BASLIK,
};

export const HIZLI_KONULAR = {
  ihracat: [['kesin','Kesin ihracat'], ['dir','DİİB / Dİİ'], ['dir-kapatma','Kapatma ve teminat'], ['hir-tamir','Tamir ve garanti'], ['gecici','Geçici ihracat'], ['geri','Geri gelen eşya']],
  transit: [['temel','Türü bul'], ['hareket','Hareket'], ['varis','Varış'], ['muhur','Mühür'], ['sure','Süre aşımı'], ['kap-farki','Eksik ve fazla'], ['teminat','Teminat'], ['usulsuzluk','Usulsüzlükler'], ['ncts','NCTS mesajları'], ['tir','TIR']],
};

// Bilginin verildiği adımda, daha önce rehberde doğrulanmış hükme kısa atıf.
export const ADIM_DAYANAKLARI = {
  ...TRANSIT_DAYANAK,
};
