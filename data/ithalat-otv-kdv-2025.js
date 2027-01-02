// 2025 tarihli ithalatta ÖTV ve KDV: 2026 dosyasının satırları, 2025’te yürürlükte olan listelerle karşılaştırılarak kullanılır (26.12.2026).
// GİB’in tarihli listeleri okundu: I (31.12.2024 ve 03.07.2025), II (26.07.2024, 24.07.2025 ve 06.09.2025), III (03.01.2025 ve 24.10.2025),
// IV (19.04.2022 ve 24.10.2025). Dört listede de GTİP’ler 2026 listeleriyle aynı; bu dosyadaki nispi oranlar da aynı. 2025’te değişenler
// maktu tutarlar ile taşıt ve cep telefonu dilimleridir; bunlar zaten otomatik verilmez. KDV listesi 15.11.2024’ten beri değişmedi.
import { KAYNAKLAR as SIMDI, OTV_SATIRLARI as OTV, OTV_YOK_GEC_FASILLAR, KDV_SATIRLARI as KDV } from './ithalat-otv-kdv.js?v=kulce-kdv';
import { KDV_DUZELTME } from './kdv-duzeltme-2024-2026.js';
import { KDV_ARAC_2025, KDV_ESYA } from './kdv-duzeltme-esya-2024-2026.js';
import { KDV_NITELIK } from './kdv-duzeltme-nitelik-2024-2026.js';

const GIB = 'https://cdn.gib.gov.tr/api/gibportal-file/file/getFileResources?objectKey=arsiv/yardim-kaynaklar/yararli-bilgiler/ozel-tuketim-vergisi-oranlari/';
export { OTV_YOK_GEC_FASILLAR };
export const KDV_SATIRLARI = [...KDV_NITELIK, ...KDV_ARAC_2025, ...KDV_ESYA, ...KDV_DUZELTME, ...KDV]; // 2024 dosyası da bu listeyi kullanır
export const KAYNAKLAR = Object.freeze({
  kdv: SIMDI.kdv,
  otv1: { ad: '4760 sayılı Kanun (I) sayılı liste (GİB, yürürlük 31.12.2024)', url: GIB + 'otv31122024_1sayili.pdf',
    boyut: 287415, sha256: 'd5b54e66c2918df072df99a1ff371868a42b065293477f82371d5c739a3a1ac1', baslangic: '2024-12-31' },
  otv2: { ad: '4760 sayılı Kanun (II) sayılı liste (GİB, yürürlük 26.07.2024)', url: GIB + '26072024_II_sayili_liste.pdf',
    boyut: 320422, sha256: '8ce6b327a90ab8bf06fb424acde3734f73ab5f4a7ab966fe0898767cba2a5333', baslangic: '2024-07-26' },
  otv3: { ad: '4760 sayılı Kanun (III) sayılı liste (GİB, yürürlük 03.01.2025)', url: GIB + '03012025_3sayili.pdf',
    boyut: 243086, sha256: 'b06f2ccb5a261ad6016390c5655de1ceefe5239989b31cdf087bc9f0ddc1565c', baslangic: '2025-01-03' },
  otv4: { ad: '4760 sayılı Kanun (IV) sayılı liste (GİB, 5431 sayılı CK, yürürlük 19.04.2022)', url: GIB + '19042022_IV_sayili_liste.pdf',
    boyut: 307310, sha256: 'b915c445e01a01bad10faa4ae70dbcb559006ddeffae33ef012fc19cf88caa50', baslangic: '2022-04-19', sonraki: SIMDI.otv4 },
});
export const KONTROL = Object.freeze({ checkedThrough: '2025-12-31', verifiedOn: '2026-12-26' });

const TELEFON = '851713 851714000019';
export const OTV_SATIRLARI = OTV.map(([kod, sonuc, dayanak, liste]) => kod !== TELEFON ? [kod, sonuc, dayanak, liste]
  : [kod, Object.freeze({ ozel: 'Cep telefonunda ÖTV oranı ÖTV matrahına göre değişir. 24.10.2025’ten önce: 1.500 TL’ye kadar (dahil) %25, 1.500 TL’yi aşıp 3.000 TL’yi aşmayan %40, üzeri %50. ' +
    '24.10.2025’ten itibaren: 4.500 TL’ye kadar (dahil) %25, 4.500 TL’yi aşıp 9.000 TL’yi aşmayan %40, üzeri %50. Listedeki eski kod (8517.12.00.00.11) ile eşleşmeyi ve cihaz türünü (akıllı saat dahil) kontrol et.' }),
  'IV · 85.17 · 5431 ve 10521 sayılı CK', liste]);
