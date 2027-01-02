import { ticariEk, TICARI_URL } from '../data/ugd-ticari-2027.js';

const tablo = new Map();
for (const [ek, sira, standart, kodlar] of ticariEk) for (const [kod, ad] of kodlar) tablo.set(kod, [...(tablo.get(kod) ?? []), { ek, sira, standart, ad }]);

/** 2027/21 eklerindeki satırlar: [{ ek, sira, standart, ad }]; kod eklerde yoksa boş dizi. */
export const ticariSatirlar = kod => tablo.get(kod) ?? [];

export function ticariBul(kod) {
  const satirlar = ticariSatirlar(kod);
  if (!satirlar.length) return [];
  const yas = satirlar.some(s => s.ek === 'Ek-1/C');
  return [{
    no: '2027/21', ad: 'Bazı Tarım Ürünlerinin İhracatında ve İthalatında Ticari Kalite Denetimi Tebliği', url: TICARI_URL,
    kosul: satirlar.map(s => s.ek + ', sıra ' + s.sira + ' · ' + s.ad + ' · ' + s.standart).join('; '),
    detay: [
      'm.1–2 · Denetim hem ihracatta hem ithalatta uygulanır: İhracat Rejimi, Serbest Dolaşıma Giriş Rejimi ve iki yönde Dahilde İşleme Rejimi. Gıda güvenliği kontrolleri bu tebliğin dışındadır.',
      'm.6, 11 · Firma TAREKS’te tanımlı olmalı, yetkilendirilen kullanıcı başvuruyu TAREKS üzerinden yapar.',
      'm.12, 15, 17 · Fiili denetime gerek olup olmadığını risk analizi belirler. Denetime seçilmeyen ürüne TAREKS referans numarası doğrudan verilir.',
      'm.24/1, 3 · TAREKS referans numarası geçerlik süresi içinde beyannamenin 44. hanesine yazılır; yazılmazsa ihracata ya da ithalata izin verilmez. GTİP, firma, vergi numarası ve miktar beyannameyle aynı olmalıdır.',
      ...(yas ? ['m.24/2 · İhracatta Ek-1/C ürünleri için Bitki Sağlık Sertifikasının tarihi ve seri numarası da 44. haneye yazılır; yazılmazsa ihracata izin verilmez.',
        'Ek-1/C sıra 48 · 7. ve 8. fasılda karışık olarak 3 kg’a kadar ambalajlanmış yaş sebze ve meyvede TS/13286 uygulanır.'] : []),
      'm.10, 15/1, 16 · İhracatta parti numarası ve resmî işaretleme ambalajın üzerinde bulunur. Denetim depo, antrepo, liman veya işleme yerinde yapılır, taşıt üzerinde yapılmaz. Geri çevrilen ürün uygun hâle getirilirse en az 12 saat sonra yeniden başvurulur.',
      'm.15/5–6 · İhracatta özel referanslar: yurt dışı müteahhitlik işinde işçilerin ihtiyacı (ilgili merci belgelerse) 18210099162013012727484, Hariçte İşleme Rejimi ve bedelsiz ihracat 18210099172013012727484, kapsam dışı ürün 18210099182013012727484. Gümrük denetime yönlendirirse TAREKS başvurusu yapılır.',
      'm.17, Ek-5 · İthalatta Ek-5 başvuru formu ile fatura veya proforma fatura ve antrepo beyannamesi, özet beyan ya da taşıma belgesi, başvuruyu izleyen en geç 1 iş günü içinde TAREKS’e yüklenir. Dahilde İşleme Rejiminde izin belgesi, geri gelen üründe ithalatçının sebep beyanı da eklenir. Kapsam dışı ürün referansı 18210099192013012727484.',
      'm.18, 21 · İthalatta reddedilen ürün ret tarihinden itibaren en çok 30 gün içinde uygun hâle getirilip yeniden denetime sunulabilir. Denetim sonucuna en geç 2 iş günü içinde itiraz edilir.',
      'm.25 · İhracatta Uygunluk Belgesi, varış ülkesinde kullanılacaksa veya ihracatçı yazılı isterse düzenlenir.',
      'm.32–33 · Yürürlük 01.01.2027; 2026/21 yürürlükten kalktı. Tebliğde geçiş hükmü yoktur.',
    ],
  }];
}
