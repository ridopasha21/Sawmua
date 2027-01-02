import { karisikUyari, ticariBul } from './ugd-ticari-2027.js';
import { makineBul } from './ugd-makine-2027.js';
import { tekstilBul } from './ugd-tekstil-2027.js';
import { bebekBul } from './ugd-bebek-2027.js';
import { tibbiBul } from './ugd-tibbi-2027.js';
import { kimyasalBul } from './ugd-kimyasal-2027.js';
import { atikBul, atikUyari } from './ugd-atik-2027.js';
import { standartBul } from './ugd-standart-2027.js';
import { yapiBul } from './ugd-yapi-2027.js';
import { pilBul } from './ugd-pil-2027.js';
import { kkdBul } from './ugd-kkd-2027.js';
import { tuketiciBul } from './ugd-tuketici-2027.js';
import { oyuncakBul } from './ugd-oyuncak-2027.js';
import { elektrikBul } from './ugd-elektrik-2027.js';
import { TICARI_URL } from '../data/ugd-ticari-2027.js';
import { TGTC_KODLARI } from '../data/tgtc-kodlari.js';
import { TASIT_GTP_2027, TASIT_HARIC_2027, UGD_TASIT_2027 } from '../data/ugd-2027.js';
const rakam=s=>String(s??'').replace(/\D/g,'');
let kodlar;
const kodGecerli=d=>{
  if (!kodlar) kodlar=new Set(TGTC_KODLARI.split('|').flatMap(g=>{const [b,s]=g.split(':');return s.split(',').map(x=>b+x);}));
  return kodlar.has(d);
};
export const ugd2027Donemi=tarih=>Boolean(tarih && tarih>='2027-01-01' && tarih<='2027-12-31');
export function ugd2027Bul(gtip,tarih) {
  const d=rakam(gtip);
  if(!ugd2027Donemi(tarih)||!kodGecerli(d))return [];
  if(!TASIT_GTP_2027.some(k=>d.startsWith(k))) return [...standartBul(d), ...atikBul(d), ...elektrikBul(d), ...oyuncakBul(d), ...kkdBul(d), ...tuketiciBul(d), ...yapiBul(d), ...pilBul(d), ...tibbiBul(d,tarih), ...bebekBul(d,tarih), ...tekstilBul(d,tarih), ...kimyasalBul(d,tarih), ...makineBul(d,tarih), ...ticariBul(d)];
  // Bu tam GTİP yalnız belirli amaçtaki paletli araçlarda hariçtir; kodun kendisi karar değildir.
  if(TASIT_HARIC_2027.some(k=>d.startsWith(k))) return [];
  return UGD_TASIT_2027;
}
const FIHRIST={ad:'Resmî Gazete 31.12.2026/33477, 4. mükerrer',url:'https://www.resmigazete.gov.tr/fihrist?mukerrer=4&tarih=2026-12-31'};
export function ugd2027Satiri(gtip,tarih,eskiListe=[]) {
  const bulunan=ugd2027Bul(gtip,tarih);
  const uyari='2027/14 Ek-1 ve Ek-2 ile 2027/1, 2027/6, 2027/8, 2027/9, 2027/10, 2027/11, 2027/12, 2027/15, 2027/16, 2027/17, 2027/18, 2027/21, 2027/31, 2027/32 ve 2027/33 tabloları işlendi. Diğer tebliğ ve ekler henüz doğrulanmadı. Eşleşme bulunmaması denetim olmadığı anlamına gelmez.';
  const kaynaklar=UGD_TASIT_2027.map(t=>({ad:t.no+' — Resmî Gazete, m.3',url:t.url}));
  const eski=' '+atikUyari+(eskiListe.length ? ' 2026’daki olası eşleşmeler yalnız karşılaştırmadır; yürürlükteki 2027 ekleri kontrol edilmeli.' : '');
  if(bulunan.some(t=>t.detay)) {
    const etkin = bulunan.filter(t=>!t.ileriTarihli);
    return {
      durum:etkin.length?'var':'bilgi', yil2027:true,
      ...(etkin.length ? {etiket:etkin.map(t=>t.no).join(', ')} : {}),
      metin:etkin.length?'GTİP tabloda yer alıyor. Ürün tanımı, teknik kapsam ve istisnalar ayrıca kontrol edilmeli. Diğer ÜGD tebliğleri için kapsam doğrulanmadı.'+eski
        :'2027/6 Ek-4 için KKS belge kontrolü 1 Temmuz 2027’de başlar. Diğer ÜGD tebliğlerinin kapsamını ayrıca kontrol edin.'+eski,
      liste:[...bulunan.flatMap(t=>[t.ad+' ('+t.no+') · '+t.kosul,...t.detay]),...eskiListe.map(s=>'2026 karşılaştırması: '+s)],
      kaynak:FIHRIST, kaynaklar:bulunan.map(t=>({ad:t.no+' — Resmî Gazete, metin ve ekler',url:t.url})),
    };
  }
  if(!bulunan.length) {
    const d=rakam(gtip), karisik=ugd2027Donemi(tarih)&&kodGecerli(d)?karisikUyari(d):'';
    const paletli=d==='870310110000' && ugd2027Donemi(tarih);
    const romork=TASIT_HARIC_2027.slice(1).some(k=>d.startsWith(k)) && ugd2027Donemi(tarih);
    const not=paletli ? ' 2027/31 ve /33 m.3: 8703.10.11.00.00 kapsamındaki arama kurtarma/acil müdahale amaçlı paletli araçlar hariç tutulur; eşya tanımı teyit edilmeden bu kodda kesin muafiyet verilemez.' :
      romork ? ' 2027/31 ve /33 m.3 kapsamındaki 87.16 satırında 8716.80 ve 8716.90 hariçtir.' : '';
    return {durum:'bilgi',donemDisi:eskiListe.length||paletli?'olasi':'kontrol',metin:'Bu GTİP için kapsam doğrulanmadı. '+uyari+(not?' '+not:'')+eski,kaynak:FIHRIST,...(paletli||romork?{kaynaklar}:karisik?{kaynaklar:[{ad:'2027/21 — Resmî Gazete, metin ve ekler',url:TICARI_URL}]}:{}),liste:[...(karisik?[karisik]:[]),...eskiListe.map(s=>'2026 karşılaştırması: '+s)],yil2027:true};
  }
  return {durum:'var',metin:'Bu GTİP iki tebliğin GTP tablosuyla eşleşiyor; eşya tanımı, tip onayı, menşe, rejim ve belgeler ayrıca kontrol edilmeli. '+uyari+eski,
    liste:[...bulunan.map(t=>t.ad+' ('+t.no+') · '+t.kosul),...eskiListe.map(s=>'2026 karşılaştırması: '+s)],kaynak:FIHRIST,kaynaklar,etiket:bulunan.map(t=>t.no).join(', '),yil2027:true};
}
