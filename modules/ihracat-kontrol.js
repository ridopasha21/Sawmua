// İhracat yasağı, izni, kaydı ve ticari kalite denetimi: yalnız ilgili GTİP’te görünen kapalı satır. Veri: data/ihracat-kontrol.js.
import { KAYITLAR, KODSUZ, KONTROL, TEBLIGLER, ZARARLI_KAPSAM } from '../data/ihracat-kontrol.js';

const TURLER = { yasak: 'İhracatı yasak', tasima: 'Karayolu veya demiryoluyla ihracatı kısıtlı', izin: 'Ön izne bağlı', kayit: 'Kayda bağlı', denetim: 'Ticari kalite denetimine tabi', belge: 'CITES belgesine tabi', imei: 'BTK uygunluk yazısına tabi', bildirim: 'İhracat bildirimine ve uygunluk yazısına tabi', transit: 'Transitte ve transit ticarette uygunluk yazısına tabi' };
const NE_DEMEK = {
  yasak: 'Tanıma uyan eşya ihraç edilemez.',
  tasima: 'Bu eşyanın Türkiye’den karayolu veya demiryoluyla ihracına, Karardaki istisnalar dışında izin verilmez (2011/2033 m.4/1). Kısıt taşıma biçimine bağlıdır: deniz, hava ve boru hattıyla ihracat bu Kararın kapsamında değildir, öbür izin ve belgeler ayrıca aranır.',
  izin: 'İhracattan önce yazılı kurumdan izin alınır (İhracat Yönetmeliği m.6).',
  kayit: 'Gümrük beyannamesi ihracattan önce İhracatçı Birlikleri Genel Sekreterliğince kayda alınır; kayda alınan beyanname 30 gün içinde gümrüğe sunulur (İhracat Yönetmeliği m.7).',
  denetim: 'İhracattan önce TAREKS üzerinden başvurulur; fiili denetime gerek olup olmadığını risk analizi belirler.',
  belge: 'Listedeki türün canlısı, ölüsü, kolayca tanınabilir parçası ve türevi için CITES belgesi alınır; gümrük idaresi belgeyi beyannamenin tescilinde arar (Dış Ticaret 2011/1 m.2, 3). Bu uyarı ihracata izin verildiği anlamına gelmez; Ek I türlerinin ticaretine yalnız istisnai durumlarda izin verilir (CITES Yönetmeliği m.5).',
  imei: 'IMEI numarası taşıyan eşya için beyan sahibi, ihracattan önce Tek Pencere’den BTK’ya başvurur. IMEI numarası beyan sistemine girilir; gümrük idaresi uygunluk yazısını beyannamenin tescilinde arar (İhracat 2019/5 m.4).',
  transit: 'Yabancı bir ülkeden yabancı bir ülkeye Türkiye Gümrük Bölgesi üzerinden transit gönderilen ya da transit ticaret kapsamında yeniden ihraç edilen eşya içindir; Türkiye’den yapılan olağan ihracatta yukarıdaki izne bakılır. Uygunluk yazısı için Ticaret Bakanlığına başvurulur, gümrük idaresi bu yazıyı arar (Karar 11068 m.2, 4). Başvurunun usulünü Bakanlık belirler (m.4/5); yayımlanmış bir usul metni bu sitede doğrulanmadı.',
  bildirim: 'İhracatçı, planladığı ilk ihracattan en geç 35 gün önce e-ÖBK sisteminden (e-ÇBS içinde) Bakanlığa bildirim yapar; ihracat sürerse bildirim her yıl yenilenir (m.8/1-a). Bakanlığın verdiği uygunluk yazısı ihracat beyannamesine eklenip gümrüğe sunulur (m.17/1). Bildirim süresi, yenileme ve istisnalar için m.8 ve Bakanlığın kararı esastır. Serbest bölgeye çıkış da ihracattır (m.4/1-ğ). Karışımda ölçüt, etiketleme kurallarına tabi olmasıdır; kullanım amacı sonucu değiştirmez (m.8/1). Son kullanma tarihine 6 aydan az kalan kimyasal, özelliği bu tarihi geçersiz kılmıyorsa ihraç edilemez (m.13/10). Güvenlik bilgi formu eşyayla birlikte verilir (m.16/4). Alıcı ülke kararları, kategori (bitki koruma, biyosidal, sanayi), transit bildirimi ve ithalat yönü burada işlenmedi.' + ZARARLI_KAPSAM,
};
const metindeki = r => TEBLIGLER[r.teblig].metin ?? 'Tebliğdeki';
const noktali = k => k.length === 12 ? k.replace(/^(\d{4})(\d\d)(\d\d)(\d\d)(\d\d)$/, '$1.$2.$3.$4.$5') : k.length === 4 ? k.slice(0, 2) + '.' + k.slice(2) : k.replace(/^(\d{4})(\d\d)(\d*)$/, (_, a, b, c) => [a, b, ...(c.match(/\d{1,2}/g) ?? [])].join('.'));
const gun = t => t.split('-').reverse().join('.');

/** Bu GTİP’i ilgilendiren maddeler: [{ …kayıt, durum: 'listede' | 'dogrulanmadi', neden, esya }]; ilgisiz kodda boş dizi. */
export function ihracatBul(gtip, tarih = '9999-12-31') {
  return eslesen(gtip, tarih).map(r => { const d = r.donem?.find(([ilk, son]) => tarih >= ilk && tarih <= son); return d ? { ...r, durum: 'dogrulanmadi', neden: d[2], ...d[3] } : r; });
}

function eslesen(gtip, tarih) {
  const d = String(gtip ?? '').replace(/\D/g, '');
  if (d.length !== 12) return [];
  const uyar = p => d.startsWith(p);
  return KAYITLAR.flatMap(r => {
    if ((r.bas && tarih < r.bas) || (r.bit && tarih > r.bit) || r.haric?.some(uyar)) return [];
    // Kod listede olsa bile aynı koddaki eski ve aday kayıt gizlenmez.
    const eskiler = r.eski?.filter(([p]) => uyar(p)) ?? [], adayKod = r.aday?.find(uyar);
    const eskiNeden = () => metindeki(r) + ' kod (' + [...new Set(eskiler.map(x => noktali(x[2])))].join(', ') + ') bugünkü cetvelde yok' + (r.eskiNot ? '. ' + r.eskiNot : '; karşılığı eşya adından bulundu.');
    const adayNeden = r.adayNot?.[adayKod] ?? 'Tebliğ kod yazmıyor; bu GTİP eşya adından bulundu.';
    const belirsiz = (eskiDe) => r.belirsizGoster ? [...(eskiDe && eskiler.length ? [[...new Set(eskiler.map(x => x[1]))].join('; ') + ': ' + eskiNeden()] : []), ...(adayKod ? [adayNeden] : [])] : [];
    const yeni = r.karsilik?.filter(([p]) => uyar(p)) ?? [], kod = [...(r.kod?.filter(([p, , h, ilk, son]) => uyar(p) && !h?.some(uyar) && !(ilk && tarih < ilk) && !(son && tarih >= son)) ?? []), ...yeni];
    if (kod.length) {
      const esya = kod.map(x => x[1]).filter(Boolean), sartli = r.sartli || kod.every(x => /^yaln[ıi]z|\(yaln[ıi]z/i.test(x[1] ?? ''));
      const yillik = r.kodNotu?.filter(([g]) => g <= tarih).at(-1)?.[1];
      const eskiMetin = r.metin && tarih < r.metin ? 'Madde ' + gun(r.metin) + ' tarihinde değişti; seçilen tarihteki hâli doğrulanmadı.' : r.kodNotu && !yillik ? 'Kodu yazan yıllık tebliğin seçilen tarihteki hâli doğrulanmadı.' : '';
      if (yeni.length && tarih < r.karsilikBas) return [{ ...r, esya, sartli, durum: 'dogrulanmadi', neden: 'Tebliğdeki kod (' + yeni.map(x => noktali(x[2])).join(', ') + ') değişti; seçilen tarihteki karşılığı doğrulanmadı.' }];
      return [{ ...r, esya, sartli, belirsiz: belirsiz(true), durum: eskiMetin ? 'dogrulanmadi' : 'listede', kodDegisti: yeni.length > 0, neden: eskiMetin || (yeni.length ? 'Tebliğdeki kod (' + yeni.map(x => noktali(x[2])).join(', ') + ') bugünkü cetvelde bu maddenin değil. ' + r.karsilikNot : '') || yillik || r.gerekce || 'Tebliğ bu kodu yazıyor: ' + [...new Set(kod.map(x => noktali(x[0])))].join(', ') + '.' }];
    }
    if (eskiler.length) return [{ ...r, durum: 'dogrulanmadi', belirsiz: belirsiz(false), esya: [...new Set(eskiler.map(x => x[1]).filter(Boolean))], neden: eskiNeden() }];
    return adayKod ? [{ ...r, durum: 'dogrulanmadi', esya: [], neden: adayNeden }] : [];
  });
}

const el = (tag, text = '', cls = '') => { const n = document.createElement(tag); if (text) n.textContent = text; if (cls) n.className = cls; return n; };

/** Hiçbir GTİP’e bağlanamayan maddeler: panelin altında ve Araştırma’nın “Veri güncelliği” bölümünde aynı liste. */
export const kodsuzSatirlar = () => KODSUZ.map(([, tur, ad]) => { const li = el('li'); li.append(el('b', TURLER[tur] + ': '), ad); return li; });

function doldur(kap, kayitlar, tarih) {
  kap.append(el('p', 'Bu satır ihracat içindir. Kodun listede olması yetmez; eşya tanıma ve şarta uymalı.', 'ptr-not'));
  for (const tur of Object.keys(TURLER)) {
    const grup = kayitlar.filter(r => r.tur === tur);
    if (!grup.length) continue;
    const bolum = el('div', '', 'ihr-grup'), ul = el('ul', '', 'ptr-liste'); bolum.dataset.tur = tur;
    bolum.append(el('strong', TURLER[tur]), el('p', NE_DEMEK[tur], 'ptr-not'), ul);
    for (const r of grup) {
      const li = el('li'), bas = el('div', '', 'ptr-bas'), kaynak = el('p', '', 'ptr-dayanak'), t = TEBLIGLER[r.teblig]; li.dataset.no = r.no;
      bas.append(el('strong', r.ad), el('span', r.durum !== 'listede' ? 'Doğrulanmadı' : r.etiket ?? (r.kodDegisti ? 'Madde listede, kod karşılığı teyit gerekli' : r.kodYazmaz ? 'Tebliğ kod yazmıyor' : 'Kod listede') + (r.sartli ? ', şarta bağlı' : ''), 'ptr-sonuc ' + (r.durum === 'listede' ? 'ihr-listede' : 'ptr-belirsiz')));
      li.append(bas);
      if (r.tur === 'belge') li.append(...r.esya.map(x => el('p', x)));
      else if (r.esya.length > 6) { // Bir kodda onlarca kimyasal olabilir; liste ayrıca açılır.
        const d = el('details', '', 'kul-kat'), ul = el('ul', '', 'ptr-sart'); ul.append(...r.esya.map(x => el('li', x)));
        d.append(el('summary', metindeki(r) + ' eşya (' + r.esya.length + ')'), ul); li.append(d);
      } else if (r.esya.length) li.append(el('p', metindeki(r) + ' eşya: ' + r.esya.join('; ')));
      if (r.kurum) li.append(el('p', (r.tur === 'belge' ? 'Belgeyi veren: ' : ['imei', 'bildirim', 'transit'].includes(r.tur) ? 'Yazıyı veren: ' : 'İzni veren kurum: ') + r.kurum + (r.teblig === '96/31' ? ' (tebliğdeki adıyla)' : '')));
      if (r.not) li.append(el('p', r.not));
      li.append(el('p', r.neden, 'ptr-not'), ...(r.belirsiz ?? []).map(x => el('p', 'Doğrulanmadı: ' + x, 'ptr-belirsiz')));
      kaynak.append(Object.assign(el('a', t.kisa ?? 'İhracat ' + r.teblig), { href: t.url, title: t.ad, target: '_blank', rel: 'noopener noreferrer' }), ' ' + r.yer + (r.dayanak ? ' · Dayanak: ' + r.dayanak : ''));
      if (t.ek) kaynak.append(' · ', Object.assign(el('a', 'Resmî ek listeler (PDF)'), { href: t.ek, target: '_blank', rel: 'noopener noreferrer' }));
      for (const [ad, url] of [...(t.kaynak ?? []), ...(r.kaynak ?? [])]) kaynak.append(' · ', Object.assign(el('a', ad), { href: url, target: '_blank', rel: 'noopener noreferrer' }));
      li.append(kaynak); ul.append(li);
    }
    kap.append(bolum);
  }
  const genel = el('details', '', 'kul-kat'), liste = el('ul', '', 'ptr-sart');
  genel.append(el('summary', 'Koda bağlanamayan maddeler'), liste);
  liste.append(...kodsuzSatirlar());
  const son = Object.values(TEBLIGLER).filter(t => !t.kisa).map(t => t.son).sort().at(-1); // kisa adı olan tebliğin satırı zaten tarihe bağlı
  if (tarih < son) kap.append(el('p', 'Liste bugünkü hâliyledir; ' + gun(tarih) + ' tarihindeki liste farklı olabilir.', 'ptr-belirsiz'));
  kap.append(genel, el('p', '“Doğrulanmadı” yazan satırda kodu değil tebliğdeki eşya adını esas al. Kurumların başka ihracat koşulları burada yoktur; satır görünmemesi ihracatın serbest olduğu anlamına gelmez.', 'ptr-not'), el('p', 'Son kontrol: ' + gun(KONTROL), 'muted'));
}

/** Kapalı satırın başlığı: tebliğin yazdığı kod düz, yalnız bir bölümü kapsanan “şartlı”, addan ya da başka listeden bulunan “olabilir” diye yazılır. */
export function ihracatOzeti(kayitlar) {
  const ad = { yasak: 'yasak', tasima: 'karayolu ve demiryolu kısıtı', izin: 'izin', kayit: 'kayıt', denetim: 'denetim', belge: 'CITES belgesi', imei: 'BTK uygunluk yazısı', bildirim: 'ihracat bildirimi', transit: 'transitte uygunluk yazısı' }, kesin = [], olasi = [];
  for (const tur of Object.keys(TURLER)) {
    const grup = kayitlar.filter(r => r.tur === tur), listede = grup.filter(r => r.durum === 'listede' && !r.kodDegisti);
    if (listede.length) kesin.push((listede.every(r => r.sartli) ? 'şartlı ' : '') + ad[tur]); else if (grup.length) olasi.push(ad[tur]);
  }
  return [kesin.join(', '), olasi.length ? olasi.join(', ') + ' olabilir' : ''].filter(Boolean).join(' · ');
}

/** Kapalı satır ya da null. Null dönen kodda sayfaya hiçbir şey eklenmez. */
export function ihracatPanel(gtip, tarih) {
  const kayitlar = ihracatBul(gtip, tarih); if (!kayitlar.length) return null;
  const d = el('details', '', 'kul-panel ptr-panel ihr-panel'), ozet = el('summary'), yazi = el('span', 'İhraç edilecekse ');
  yazi.append(el('small', ihracatOzeti(kayitlar)));
  ozet.append(yazi); d.append(ozet);
  d.addEventListener('toggle', () => {
    if (!d.open || d.dataset.dolu) return; d.dataset.dolu = '1';
    const k = el('div', '', 'kul-ic'); d.append(k); doldur(k, kayitlar, tarih);
  });
  return d;
}
