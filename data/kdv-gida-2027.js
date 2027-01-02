// 2006/11437 ile 12174 karşılaştırması ve dört ÖTV listesi: kaynak/2027/kdv-16-21.md.
// Yalnız standart ithalat. Ürün ve işlem özelindeki istisnalar ayrıca kontrol edilir.
const sira = {16:'12',17:'13-a',18:'14',19:'15',20:'16',21:'17'};

export function gidaKdv2027(d) {
  const no = d === '170490300000' ? '13-b' : sira[d.slice(0,2)];
  if (!no) return null;
  const dayanak = '(I) A/' + no + ', s.4';
  if (/^16043[12]000000$/.test(d)) return {
    oran:'10', dayanak:dayanak + ' · m.1/3 ve m.1/1-c · ÖTV (IV) s.1, havyar ve havyar yerine kullanılan ürünler',
  };
  if (d.startsWith('2009')) return {
    dayanak:dayanak + ' · m.1/3 · ÖTV (III) A, 20.09, s.1',
    message:'20.09 kapsamında ambalajlanmış veya toptan teslime konu meyve suyu ÖTV’ye tabi ise KDV %10. Sebze suları ve Türk Gıda Kodeksine göre %100 meyve suları bu ÖTV kapsamı dışındadır. 2006/11437 kapsamı doğrulanan ve ÖTV’ye tabi olmayan gıdada KDV %1. Sert kabuklu meyve suları ve karışımlarda eski tanımı ayrıca doğrulayın.',
  };
  if (/^(160210|170290500011|190110|200510|200710|210420|210610[28]00011|210690920000|21069098001[69])/.test(d)) return {
    dayanak:dayanak + ' · (II) 17–18, s.12–13',
    message:'İnsan gıdası olarak kullanılan mama veya Sağlık Bakanlığınca ruhsatlandırılan ya da ithaline izin verilen özel tıbbi amaçlı gıda ise KDV %10. Diğer (I) A gıdalarında ÖTV yoksa %1. Ürün niteliğini ve belgelerini doğrulayın.',
  };
  // 16.01 ve 16.02 başlıklarına böcekler eklendi. Hayvan türü açıkça belirli olmayan satırlarda yalnız kesin oran seçilir.
  if (/^(160100(91|99)|16029099)/.test(d)) return {
    dayanak, message:'Et, sakatat veya kandan yapılan ürün %1 KDV kapsamındadır. Böcekten yapılan ürünün listede anılan 2006/11437 sayılı cetveldeki ürün tanımıyla eşleşmesi doğrulanmadı; böcek içeren üründe oranı elle girin.',
    choices:[{ percent:'1', label:'Et, sakatat veya kandan ürün' }],
  };
  return { oran:'1', dayanak:dayanak + ' · m.1/1-b · standart gıda ithalatı' };
}
