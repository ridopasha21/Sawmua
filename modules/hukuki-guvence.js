import { PROFILLER, KARARLAR, ORTAK, KONTROL_TARIHI } from '../data/hukuki-guvence.js';

export const profilBul = id => PROFILLER.find(p => p.id === id) ?? PROFILLER[0];
export const kontroller = id => [...ORTAK, ...profilBul(id).kontroller];

function iso(tarih) {
  if (typeof tarih !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(tarih)) return false;
  const d = new Date(tarih + 'T00:00:00Z');
  return Number.isFinite(d.getTime()) && d.toISOString().slice(0, 10) === tarih;
}
const on = (id,ad,not,kritik=true) => ({id,ad,not,kritik});
const YAYIM_AYM = '2026-06-02';
const alanlar = new Set(['evet','hayir','risk','bilinmiyor']);
const eksikKaynak = (profil, tarih) => {
  if (!iso(tarih)) return on('tarih','Geçerli olay tarihi yok','Tespit tarihini değil, olayın hukuken gerçekleştiği tarihi doğrula.');
  if (tarih > KONTROL_TARIHI) return on('tarih','Olay tarihi doğrulama kapsamını aşıyor','Yürürlükteki kanun sürümünü ve yeni kararları resmî kaynaktan tekrar doğrula.');
  if (profil.id === '241' && tarih < YAYIM_AYM) return on('tarih','AYM öncesi olay: zaman etkisi ayrıca incelenmeli','Fiilin tarihi tek başına sonucu belirlemez. Karar, tebliğ, kesinleşme ve yargılama durumu ile lehe normu hukuk birimiyle incele.');
  return null;
};

export function degerlendir({profilId='genel',tarih='',yanitlar={},ictihat='bilinmiyor'}={}) {
  const profil=profilBul(profilId), eksik=[], risk=[], engel=[];
  const tarihSorunu=eksikKaynak(profil,tarih);
  if(tarihSorunu) eksik.push(tarihSorunu);
  if (typeof profilId !== 'string' || profil.id !== profilId || profil.id === 'genel')
    eksik.push(on('profil','Özel kanuni profil belirlenmedi','Somut fiile uygulanabilecek madde, fıkra veya bendi seç.'));
  const emsal = profil.emsaller.some(id => KARARLAR.some(x => x.id===id && x.dogrulama==='tam'));
  if (!emsal) eksik.push(on('kapsam','Bu profil için doğrudan bağlantılı doğrulanmış emsal yok','Karar Arama ve güncel birincil mevzuatı ayrıca kontrol et; emsal yokluğu olumlu sayılmaz.',false));
  const ok=[];
  for(const k of kontroller(profil.id)){
    const v=Object.hasOwn(yanitlar ?? {},k.id)?yanitlar[k.id]:undefined;
    if (!alanlar.has(v) || v==='bilinmiyor') eksik.push(k);
    else if(v==='hayir' && k.kritik) engel.push(k);
    else if(v==='hayir' || v==='risk') risk.push(k);
    else ok.push(k);
  }
  if(ictihat==='risk') risk.push(on('ictihat','Emsal veya yürürlük bakımından hukuki risk','Kararın hükmünü, bağlayıcılığını ve olayı uygulanan kanun sürümüyle karşılaştır.',false));
  else if(ictihat!=='uygun') eksik.push(on('ictihat','İçtihat ve kapsam kontrol edilmedi','Yalnız doğrulanmış kararın kendi hükmünü esas al; karşıoy veya ilk derece özetini son karar sayma.',false));

  if (engel.length) return {durum:'kirmizi',baslik:'Kanuni veya delile ilişkin önemli eksiklik',not:'Mevcut bilgiye göre işlem önerilmez. Kanuni unsur yoksa bu yaptırımı uygulama; eksiklik delile ilişkinse ancak hukuka uygun mevcut tespitleri doğrula.',eksik,risk,engel,ok};
  if (risk.length) return {durum:'turuncu',baslik:'Ek inceleme veya içtihat riski var',not:'İlerlemeyi kesin kabul etme. Somut riski doğrula; gerekiyorsa dosyayı yetkili hukuk birimine ilet. Dava sonucu tahmini değildir.',eksik,risk,engel,ok};
  if (eksik.length) return {durum:'gri',baslik:'Belge veya doğrulanmış dayanak eksik',not:'Eksik bilgi olumlu sayılmaz. Eksik kontroller tamamlanmadan ceza önerisi verilemez.',eksik,risk,engel,ok};
  return {durum:'yesil',baslik:'Beyan edilen temel kontroller karşılanıyor',not:'Sonuç işaretlediğin teyitlere dayanır; delilin doğruluğunu, cezanın hukuka uygunluğunu veya dava sonucunu onaylamaz. Yetkili makam somut dosya üzerinden karar verir.',eksik,risk,engel,ok};
}

const BELGE=[
  ['fiil','Fiil, yer ve zaman',/fiil|tespit|muayene/,/olay tari[hş]|fiil tarihi|yer(?:i|inde)|saat|tespit tarihi/,'Fiili, gerçekleştiği yer ve zamanla birlikte açıklayan bir paragrafı ara. Yalnız tutanak tarihi yeterli değildir.'],
  ['delil','Mevcut delil ve kaynağı',/delil|tahlil|kamera kayd|sayim|fotograf|beyanname|fatura/,null,'Tutanağın hangi belgeye, tarihe ve kaleme dayandığını karşılaştır. Belgeyi görmeden delil yeterlidir denemez.'],
  ['dayanak','Kanun, madde, fıkra ve bent',/(4458|5326|5607|2577).{0,100}(madde|m\.)|\bgk\s*m\./s,null,'Yalnız tebliğ veya genelge numarası cezanın kanuni dayanağını kanıtlamaz. Olay tarihindeki fıkra ve bendi doğrula.'],
  ['bag','Fiil ile kanuni unsurun bağlantısı',/bu nedenle|bu sebeple|oldugundan|unsur|tespit edildiginden|fiilin/,null,'Her unsurun karşısında somut delil bulunmalı. Geçiş sözcüğünün görülmesi gerekçenin yeterli olduğunu göstermez.'],
  ['kiymet','Kıymet, vergi ve ceza matrahı',/kiymet|gumruklenmis deger|matrah|vergi farki/,/yontem|emsal|kur|hesap|oran|muaf/,'Uygulanıyorsa yöntemi, kaynak emsali, kuru ve hesabı ara. Sonuca etkili değilse nedenini belirt.'],
  ['yetki','Muhatap, yetkili makam ve statü',/muhatap|yukuml[uü]|beyan sahibi|temsilci|hak sahibi/,/mudur|amir|yetkili makam|karar veren/,'Kimin, hangi sıfatla, hangi yetkili makamın kararıyla muhatap olduğunu dosya belgesiyle doğrula.'],
  ['karsi','Lehe delil ve ilgili açıklaması',/aciklama|savunma|itiraz|istisna|lehe/,null,'Sonucu etkileyebilecek açıklamayı ve mevcut lehe delili açıkça tartış; kabul veya ret nedenini dosyaya bağla.'],
  ['teblig','Tebliğ, başvuru mercii ve süre',/teblig|tebellug/,/basvuru|itiraz|merci|sure/,'İşleme özgü başvuru yolunu, merci ve süreyi resmî hükümden kontrol et; tebliğin usul ve ispatını incele.'],
  ['yargi','İçtihat ve tarih karşılaştırması',/danistay|anayasa mahkemesi|aym|yargi karari|ictihat/,null,'Atıf varsa kararın tam metnini, hükmünü ve olay benzerliğini incele. Karar adı, hukuki uygunluk tespiti değildir.'],
  ['celiski','Eksik veya çelişkili belgeler',/celiski|uyusmazlik|eksik belge|farkli|uyumsuz/,null,'Farklı ölçü, tarih, parti veya matrahı mevcut kayıt üzerinden uzlaştır. Yeni olgu, geriye dönük kayıt veya gerekçe üretme.']
];
export function belgeDenetle(metin) {
  const t=String(metin ?? '').slice(0,250000).toLocaleLowerCase('tr-TR').normalize('NFD').replace(/\p{M}/gu,'').replace(/ı/g,'i').replace(/\s+/g,' ');
  return BELGE.map(([id,ad,a,b,not])=>({id,ad,durum:a.test(t)&&(!b||b.test(t))?'iz-var':'iz-yok',not}));
}

export function kararKarsilastir(solId,sagId) {
  const sol=KARARLAR.find(x=>x.id===solId&&x.dogrulama==='tam');
  const sag=KARARLAR.find(x=>x.id===sagId&&x.dogrulama==='tam');
  if(!sol||!sag||sol.id===sag.id) return [];
  return [
    ['Hukuki sorun','konu'],['Karar tarihi','tarih'],['Uygulanan mevzuat ve dönem','mevzuat'],['Somut işlemin farkı','islem'],['Dairenin veya AYM’nin hükmü','hukum'],['Sonraki aşama','sonrasi'],['Kararın etkisi','baglayicilik'],['Başka dosyada uygulanma sınırı','sinir']
  ].map(([ad,k])=>({ad,sol:sol[k],sag:sag[k]})).concat({
    ad:'Görüş ayrılığı veya sonraki değişiklik',sol:'Sırf farklı sonuç veya tarih, görüş ayrılığı olduğunu göstermez.',sag:'Aynı kanun sürümü, fiil ve hüküm karşılaştırılmadan biri diğerini geçersiz kılmış sayılmaz.'
  });
}
