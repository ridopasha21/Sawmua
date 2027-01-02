// 2024 tarihli ithalatta ÖTV ve KDV: 2025 dosyasının satırları, 2024’te yürürlükte olan listelerle karşılaştırılarak kullanılır (26.12.2026).
// GİB’in tarihli listeleri okundu: I (03.01.2024 ve 03.07.2024), II (18.11.2023 ve 26.07.2024), III (03.01.2024, 03.07.2024, 14.09.2024 ve
// 25.12.2024), IV (19.04.2022). Dört listede de GTİP’ler 2025 listeleriyle aynı; bu dosyadaki nispi oranlar da aynı. 2024’te değişenler maktu
// tutarlar, tütün ve taşıt satırlarıdır; bunlar zaten otomatik verilmez.
// KDV: 2007/13033 sayılı Karar 2024’te bir kez değişti (9126 sayılı Karar, RG 14.11.2024/32722, yürürlük 15.11.2024): II sayılı listenin 18. sırası yeniden
// yazıldı, 22. sırasından ÖTV’ye tabi mallar ile 85.17 çıkarıldı. 18. sıranın önceki metni işlenmediği için 30.01, 30.05 ve 30.06 2024’te elle girilir; 30.03 ve 30.04 ruhsat belgesiyle seçilir (kdv-duzeltme-esya-2024-2026.js).
import { KAYNAKLAR as Y25, KDV_SATIRLARI as KDV, OTV_SATIRLARI as OTV, OTV_YOK_GEC_FASILLAR } from './ithalat-otv-kdv-2025.js';
import { KDV_ARAC_2024 } from './kdv-duzeltme-esya-2024-2026.js';
import { KDV_NITELIK, KDV_NITELIK_2024 } from './kdv-duzeltme-nitelik-2024-2026.js';

const GIB = 'https://cdn.gib.gov.tr/api/gibportal-file/file/getFileResources?objectKey=arsiv/yardim-kaynaklar/yararli-bilgiler/ozel-tuketim-vergisi-oranlari/';
export const KONTROL = Object.freeze({ checkedThrough: '2024-12-31', verifiedOn: '2026-12-26' });
export { OTV_YOK_GEC_FASILLAR };
const { sonraki: _, ...otv4 } = Y25.otv4;
export const KAYNAKLAR = Object.freeze({
  kdv: { ...Y25.kdv, baslangic: '2024-01-01' },
  otv1: { ad: '4760 sayılı Kanun (I) sayılı liste (GİB, yürürlük 03.01.2024)', url: GIB + 'otv03012024_1sayili.pdf', boyut: 222321, sha256: '1635b71c03c1ee1ebcde063014f54bf90c120479111615498198c0225719860c', baslangic: '2024-01-03',
    sonraki: { ad: '4760 sayılı Kanun (I) sayılı liste (GİB, yürürlük 03.07.2024)', url: GIB + 'otv03072024_1sayili.pdf', boyut: 288257, sha256: 'a663e48a2bcc62abbdaf5a7eae8cf30dc3b533b3c0cc1d399bc38d4dfe77a6fb', baslangic: '2024-07-03',
    sonraki: { ad: '4760 sayılı Kanun (I) sayılı liste (GİB, yürürlük 31.12.2024)', url: GIB + 'otv31122024_1sayili.pdf', boyut: 287415, sha256: 'd5b54e66c2918df072df99a1ff371868a42b065293477f82371d5c739a3a1ac1', baslangic: '2024-12-31' } } },
  otv2: { ad: '4760 sayılı Kanun (II) sayılı liste (GİB, yürürlük 18.11.2023)', url: GIB + '18112023_II_sayili_liste.pdf', boyut: 187738, sha256: '34dd37dc7fb06ce8984d47d430d7d850d2e090a3105884f86b37e4e4daad5584', baslangic: '2023-11-18',
    sonraki: { ad: '4760 sayılı Kanun (II) sayılı liste (GİB, yürürlük 26.07.2024)', url: GIB + '26072024_II_sayili_liste.pdf', boyut: 320422, sha256: '8ce6b327a90ab8bf06fb424acde3734f73ab5f4a7ab966fe0898767cba2a5333', baslangic: '2024-07-26' } },
  otv3: { ad: '4760 sayılı Kanun (III) sayılı liste (GİB, yürürlük 03.01.2024)', url: GIB + '03012024_III_sayili_liste.pdf', boyut: 165643, sha256: '388ff6961437ff1dc64674c697b9bce77b0c62c8af03b7de2230e815b879ce6d', baslangic: '2024-01-03',
    sonraki: { ad: '4760 sayılı Kanun (III) sayılı liste (GİB, yürürlük 03.07.2024)', url: GIB + '03072024_3sayili.pdf', boyut: 242849, sha256: '1271ded659709e8aa23ecca6ec9c95880dfb1ec81ba1360178a17919f9b4414a', baslangic: '2024-07-03',
    sonraki: { ad: '4760 sayılı Kanun (III) sayılı liste (GİB, yürürlük 14.09.2024)', url: GIB + '14092024_3sayili.pdf', boyut: 243603, sha256: '975d455c3ecf829d18ff79d8734306e62fed562a5713dd1709fa8bc1378b7f95', baslangic: '2024-09-14',
    sonraki: { ad: '4760 sayılı Kanun (III) sayılı liste (GİB, yürürlük 25.12.2024)', url: GIB + '25122024_3sayili.pdf', boyut: 242249, sha256: '749b930cedc5ec727825272fabb6abe37e3e4b6fec8b6928500b7a424b714cc2', baslangic: '2024-12-25' } } } },
  otv4: Object.freeze(otv4),
});

const ILAC = Object.freeze({ ozel: 'İlaç ve tıbbi ürünlerin KDV sırası (II sayılı liste, 18) 15.11.2024’te 9126 sayılı Kararla değişti; önceki metin sitede işlenmedi. Oranı işlem tarihindeki listeden kontrol edip elle gir.' });
export const KDV_SATIRLARI = [...KDV_NITELIK_2024, ...KDV_NITELIK, ...KDV_ARAC_2024, ...KDV.map(([kod, sonuc, dayanak]) => /^\(II\) 18/.test(dayanak) ? [kod, ILAC, '(II) 18 · 9126 sayılı CK'] : [kod, sonuc, dayanak])];

const TELEFON = Object.freeze({ ozel: 'Cep telefonunda ÖTV oranı ÖTV matrahına göre değişir: 1.500 TL’ye kadar (dahil) %25, 1.500 TL’yi aşıp 3.000 TL’yi aşmayan %40, üzeri %50. Listedeki eski kod (8517.12.00.00.11) ile eşleşmeyi ve cihaz türünü (akıllı saat dahil) kontrol et.' });
export const OTV_SATIRLARI = OTV.map(([kod, sonuc, dayanak, liste]) => kod === '851713 851714000019' ? [kod, TELEFON, 'IV · 85.17 · 5431 sayılı CK', liste] : [kod, sonuc, dayanak, liste]);
