// 12208 sayılı Cumhurbaşkanı Kararı, RG 31.12.2026/33477 3. Mük., s.697–699 (PDF s.2–4).
// Kaynak: https://www.resmigazete.gov.tr/eskiler/2026/12/20261231M3-6.pdf
// SHA-256: 86964aabf1fd8f72355f7c9e84ede55b96c06c013d426520a21d5edd0c2f02ad
// [GTİP/GTP öneki, hariç kodlar, eşya tanımı, yıllık ton, GV %, ortak miktar grubu, PDF sayfası]
const S = [
  ["7208",["72089080"],"Demir veya alaşımsız çelikten yassı hadde ürünleri, ≥600 mm, sıcak haddelenmiş ve kaplanmamış.","120.000","0","7208",3],
  ["7209",["72099080"],"Demir veya alaşımsız çelikten yassı hadde mamulleri, ≥600 mm, soğuk haddelenmiş ve kaplanmamış.","70.000","6","7209",3],
  ["7213",[],"Demir veya alaşımsız çelikten filmaşin, sıcak haddelenmiş, kangal halinde.","50.000","10","7213",3],
  ["7214",["721410"],"Demir veya alaşımsız çelikten çubuklar; sadece dövülmüş, sıcak haddelenmiş veya sıcak çekilmiş (sonradan burulmuş olanlar dahil).","100.000","10","7214",3],
  ["7218",["721899190000","721899800000"],"Külçe veya diğer ilk şekillerde paslanmaz çelik; paslanmaz çelikten yarı mamuller.","1.000","0","7218",3],
  ["721931",[],"Kalınlığı 4,75 mm veya daha fazla.","10.000","0","7219.31–35",3],
  ["721932",[],"Kalınlığı ≥3 mm ve <4,75 mm.","10.000","0","7219.31–35",3],
  ["721933",[],"Kalınlığı >1 mm ve <3 mm.","10.000","0","7219.31–35",3],
  ["721934",[],"Kalınlığı ≥0,5 mm ve ≤1 mm.","10.000","0","7219.31–35",3],
  ["721935",[],"Kalınlığı <0,5 mm.","10.000","0","7219.31–35",3],
  ["722020",[],"Sadece soğuk haddelenmiş.","5.000","0","7220.20",3],
  ["722100",[],"Paslanmaz çelikten filmaşin, sıcak haddelenmiş, kangal halinde.","5.000","0","7221.00",3],
  ["7222",["722220","72223051","72223091","722240500000","72224090"],"Paslanmaz çelikten çubuk ve profiller.","5.000","0","7222",3],
  ["722410100000",[],"Takım çeliğinden olanlar.","15.000","2,1","7224 (10 GTİP)",4],
  ["722410900000",[],"Diğerleri.","15.000","2,1","7224 (10 GTİP)",4],
  ["722490020011",[],"Enine kesiti dikdörtgen (kare dahil) şeklinde olanlar veya sıcak haddelenmiş veya sürekli döküm suretiyle elde edilmiş ve dövülmemiş olanlar.","15.000","2,1","7224 (10 GTİP)",4],
  ["722490020019",[],"Diğerleri.","15.000","2,1","7224 (10 GTİP)",4],
  ["722490030000",[],"Yüksek hız çeliğinden olanlar.","15.000","9,8","7224 (10 GTİP)",4],
  ["722490050000",[],"Ağırlıkça ≤%0,7 karbon, %0,5–1,2 manganez, %0,6–2,3 silisyum, ≥%0,0008 bor ile bu faslın 1(f) notundaki minimum miktarlardan az oranda herhangi bir elementi içerenler.","15.000","9,8","7224 (10 GTİP)",4],
  ["722490070000",[],"Diğerleri.","15.000","9,8","7224 (10 GTİP)",4],
  ["722490140000",[],"Diğerleri.","15.000","9,8","7224 (10 GTİP)",4],
  ["722490310000",[],"Ağırlıkça %0,9–1,15 karbon, %0,5–2 krom, varsa en çok %0,5 molibden.","15.000","2,9","7224 (10 GTİP)",4],
  ["722490380000",[],"Diğerleri.","15.000","2,9","7224 (10 GTİP)",4],
  ["7225",["72253090","722592000090","722599000090"],"Diğer alaşımlı çelikten yassı hadde mamulleri, genişlik ≥600 mm.","20.000","3","7225",4],
  ["7226",["722611000090","722619800012","72269970"],"Diğer alaşımlı çelikten yassı hadde mamulleri, genişlik <600 mm.","5.000","4","7226",4],
  ["722810200000",[],"Sadece sıcak haddelenmiş ve çekilmiş; sıcak haddelenmiş ve çekilmiş (sadece plakaj yapılmış).","5.000","3,5","7228 (5 grup)",4],
  ["722820",["72282099"],"Siliko manganez çeliğinden çubuklar.","5.000","5","7228 (5 grup)",4],
  ["722830",[],"Diğer çubuklar, sadece sıcak haddelenmiş ve çekilmiş.","5.000","5","7228 (5 grup)",4],
  ["722870",["72287090"],"Profiller.","5.000","4,5","7228 (5 grup)",4],
  ["722880",[],"Sondaj işlerinde kullanılan içi boş çubuklar.","5.000","1,8","7228 (5 grup)",4],
];
// 2027 uygulama tebliği RG 31.12.2026/33477 3. Mükerrer, M3-31 PDF s.3–5 (Ek-1).
const USUL = {
  '7208':['UKR055','1.500'], '7209':['UKR056','1.000'], '7213':['UKR057','1.000'], '7214':['UKR058','1.500'],
  '7218':['UKR059','50'], '7219.31–35':['UKR060','200'], '7220.20':['UKR061','200'], '7221.00':['UKR062','100'],
  '7222':['UKR063','100'], '7224 (10 GTİP)':['UKR064','500'], '7225':['UKR065','500'],
  '7226':['UKR066','200'], '7228 (5 grup)':['UKR067','200']
};
export const UKRAYNA_KONTENJAN_2027 = Object.freeze(S.map(([kod,haric,tanim,miktar,oran,grup,sayfa])=>Object.freeze({kod,haric,tanim,miktar,oran,grup,sayfa,kontenjanKodu:USUL[grup][0],azami:USUL[grup][1]})));
export const UKRAYNA_UYGULAMA = {ad:'Ukrayna sanayi kontenjanı uygulama tebliği m.4–7 ve Ek-1',url:'https://www.resmigazete.gov.tr/eskiler/2026/12/20261231M3-31.pdf'};
export const UKRAYNA_KAYNAK = {ad:'12208 sayılı Cumhurbaşkanı Kararı · RG 31.12.2026/33477 (3. Mük.)', url:'https://www.resmigazete.gov.tr/eskiler/2026/12/20261231M3-6.pdf'};
