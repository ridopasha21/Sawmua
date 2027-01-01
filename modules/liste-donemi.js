// Yıllık listelerin (V–VII sayılı listeler, ürün güvenliği, izne tabi eşya, kullanılmış eşya) geçerlilik dönemi.
// Tarih dönemin dışındaysa “yok” ya da “var” kesin sonuç olarak verilmez: yeni yılın listesi işlenene kadar satır kontrol ister.
// Yıllık GV cetveli yenilendiğinde diğer listelerin dönemi kendiliğinden değişmez.
const GUNCEL_LISTE_BASLANGICI = '2026-01-01';

const tr = iso => iso.split('-').reverse().join('.');

/** Listenin dönemi: meta.donem ya da (3350 ekleri gibi) meta.baslangic ve meta.bitis; yoksa null. */
export function listeDonemi(veri) {
  const m = veri?.meta, d = m?.donem ?? m;
  return d?.baslangic && d?.bitis ? { baslangic: d.baslangic, bitis: d.bitis } : null;
}

export function donemDisi(veri, tarih) {
  const d = listeDonemi(veri);
  return Boolean(d && tarih && (tarih < d.baslangic || tarih > d.bitis));
}

export function donemUyarisi(veri, tarih) {
  if (!donemDisi(veri, tarih)) return '';
  const d = listeDonemi(veri);
  return 'Sitedeki liste ' + tr(d.baslangic) + ' – ' + tr(d.bitis) + ' dönemine ait; ' + tr(tarih) + ' için liste henüz işlenmedi. Resmî kaynaktan kontrol et.';
}

/** Yalnız güncel hâli tutulan listeler (damping, korunma, kontenjan, ihtisas, gözetim): son dönemden eski tarihte uyarı metni, yoksa ''. */
export const guncelListeUyarisi = tarih => tarih && tarih < GUNCEL_LISTE_BASLANGICI
  ? 'Sitede bu listenin yalnız güncel hâli var; ' + tr(tarih) + ' tarihindeki liste işlenmedi. O tarihte yürürlükteki tebliğ ya da karardan kontrol et.' : '';

/** Eski tarihte güncel liste “yok” ya da “var” sonucu vermez; satır kontrol ister (donemeGore ile aynı biçim). */
export function guncelListe(satir, tarih) {
  const uyari = guncelListeUyarisi(tarih);
  if (!uyari) return satir;
  const vardi = satir.durum === 'var' || Boolean(satir.liste?.length);
  return { ...satir, durum: 'bilgi', donemDisi: vardi ? 'olasi' : 'kontrol', metin: uyari + (vardi ? ' Güncel listede: ' + satir.metin : '') };
}

/** Dönem dışı satır: durum “bilgi” olur; donemDisi alanı eski listede kayıt varsa 'olasi', yoksa 'kontrol' der (Sörf bunu gösterir). */
export function donemeGore(satir, veri, tarih) {
  const uyari = donemUyarisi(veri, tarih);
  if (!uyari) return satir;
  const vardi = satir.durum === 'var' || Boolean(satir.liste?.length);
  return { ...satir, durum: 'bilgi', donemDisi: vardi ? 'olasi' : 'kontrol', metin: uyari + (vardi ? ' O dönemin listesinde: ' + satir.metin : '') };
}
