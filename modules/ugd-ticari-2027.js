import { KARISIK, LAMPANT, ticariEk, TICARI_URL, YAS_DEGIL, YAS_POZISYON } from '../data/ugd-ticari-2027.js';

const tablo = new Map();
for (const [ek, sira, standart, kodlar] of ticariEk) for (const [kod, ad] of kodlar) tablo.set(kod, [...(tablo.get(kod) ?? []), { ek, sira, standart, ad }]);

/** 2027/21 eklerindeki satırlar: [{ ek, sira, standart, ad }]; kod eklerde yoksa boş dizi. */
export const ticariSatirlar = kod => tablo.get(kod) ?? [];

/** Ek-1/C sıra 48: taze ürünü kapsayan 7. ve 8. fasıl kodunda şarta bağlı uyarı; kodun kendisi denetim sonucu doğurmaz. */
export const karisikUyari = kod => YAS_POZISYON.some(p => kod.startsWith(p)) && !YAS_DEGIL.some(p => kod.startsWith(p)) ? 'İhracatta şarta bağlı · 2027/21 Ek-1/C sıra 48 · ' + KARISIK : '';

export function ticariBul(kod) {
  const satirlar = ticariSatirlar(kod);
  if (!satirlar.length) return [];
  const yas = satirlar.some(s => s.ek === 'Ek-1/C'), karisik = karisikUyari(kod);
  return [{
    no: '2027/21', ad: 'Bazı Tarım Ürünlerinin İhracatında ve İthalatında Ticari Kalite Denetimi Tebliği', url: TICARI_URL,
    kosul: satirlar.map(s => s.ek + ', sıra ' + s.sira + ' · ' + s.ad + ' · ' + s.standart).join('; '),
    detay: [
      ...(kod.startsWith('1509') ? ['İhracatta şarta bağlı yasak · Ek-1/A sıra 3 · ' + LAMPANT] : []),
      'Ek-1 ve Ek-2 · Standartların tadilleri (T1, T2…) ve “Standardın Farklı Uygulanacak Maddesi” sütunundaki hükümlerin tamamı burada yer almaz; ürünün satırına ekte bakılmalı.',
      'm.1–2 · Denetim hem ihracatta hem ithalatta uygulanır: İhracat Rejimi, Serbest Dolaşıma Giriş Rejimi ve iki yönde Dahilde İşleme Rejimi. Gıda güvenliği kontrolleri bu tebliğin dışındadır.',
      'm.6, 11 · Firma TAREKS’te tanımlı olmalı, yetkilendirilen kullanıcı başvuruyu TAREKS üzerinden yapar.',
      'm.12, 15, 17 · Fiili denetime gerek olup olmadığını risk analizi belirler. Denetime seçilmeyen ürüne TAREKS referans numarası doğrudan verilir.',
      'm.24/1, 3 · TAREKS referans numarası geçerlik süresi içinde beyannamenin 44. hanesine yazılır; yazılmazsa ihracata ya da ithalata izin verilmez. GTİP, firma, vergi numarası ve miktar beyannameyle aynı olmalıdır.',
      ...(yas ? ['m.24/2 · İhracatta Ek-1/C ürünleri için Bitki Sağlık Sertifikasının tarihi ve seri numarası da 44. haneye yazılır; yazılmazsa ihracata izin verilmez.'] : []),
      ...(karisik ? [karisik] : []),
      'm.8 · Genel Müdürlük, ithalatçının talebi belgelenirse teknik düzenlemeye uymayan ürünün ihracatına izin verebilir veya istisna getirebilir; özel ve zorunlu durumda uygun olmayan ürünün ithalatına da izin verebilir. Bu izin kendiliğinden doğmaz.',
      'm.10, 15/1, 16 · İhracatta parti numarası ve resmî işaretleme ambalajın üzerinde bulunur. Denetim, TAREKS’te belirlenen tarih ve saatten itibaren en geç 24 saat içinde depo, antrepo, liman veya işleme yerinde yapılır, taşıt üzerinde yapılmaz. Geri çevrilen ürün uygun hâle getirilirse en az 12 saat sonra yeniden başvurulur.',
      'm.15/5–6 · İhracatta özel referanslar: yurt dışı müteahhitlik işinde işçilerin ihtiyacı (ilgili merci belgelerse) 18210099162013012727484, Hariçte İşleme Rejimi ve bedelsiz ihracat 18210099172013012727484, kapsam dışı ürün 18210099182013012727484. Gümrük denetime yönlendirirse TAREKS başvurusu yapılır.',
      'm.17, Ek-5 · İthalatta Ek-5 başvuru formu ile fatura veya proforma fatura ve antrepo beyannamesi, özet beyan ya da taşıma belgesi, başvuruyu izleyen en geç 1 iş günü içinde TAREKS’e yüklenir. Firma önceden yazılı bildirirse Denetim Birimi ek süre verebilir; belge süresinde yüklenmez ya da iletilmezse başvuru iptal edilir. Denetime, TAREKS’te belirlenen tarih ve saatten itibaren en geç 24 saat içinde gümrük idaresinde başlanır. Dahilde İşleme Rejiminde izin belgesi, geri gelen üründe ithalatçının sebep beyanı da eklenir. Kapsam dışı ürün referansı 18210099192013012727484.',
      'm.18, 21 · İthalatta reddedilen ürün ret tarihinden itibaren en çok 30 gün içinde uygun hâle getirilip yeniden denetime sunulabilir. Denetim sonucuna en geç 2 iş günü içinde, sebepleriyle birlikte, Denetim Biriminin bağlı olduğu Bölge Müdürlüğüne itiraz edilir.',
      'm.25/1–2 · İhracatta kâğıt Uygunluk Belgesi, varış ülkesinde kullanılacaksa veya ihracatçı yazılı isterse düzenlenir. Teknik düzenlemeye uygun olmadan ihracına izin verilen ürünler (kapsam dışı, hariçte işleme, bedelsiz ihracat ve benzeri) için düzenlenmez.',
      'm.32–33 · Yürürlük 01.01.2027; 2026/21 yürürlükten kalktı. Tebliğde geçiş hükmü yoktur.',
    ],
  }];
}
