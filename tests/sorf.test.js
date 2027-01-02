import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { satirOzeti, fasilSatirlari, sayfaGruplari, suz, tablo, vergiKisa, ONLEMLER } from '../modules/sorf.js';

const j = p => JSON.parse(readFileSync(new URL('../data/' + p, import.meta.url)));
const v = { kosullu: j('arsiv/2026/kosullu.json'), tpsa: j('gumruk/tpsa.json'), ihtisas: j('gumruk/ihtisas.json'), kontenjan: j('gumruk/kontenjan.json'),
  ugd: j('gumruk/urun-guvenligi.json'), kullanilmis: j('gumruk/kullanilmis.json'), gozetim: j('gumruk/gozetim.json'), izin: j('gumruk/ithalat-izin.json') };
const T = '2026-12-20';

test('fasıl satırları: yalnız 12 haneli kodlar, üst tanımlarla', () => {
  const s = fasilSatirlari(j('tarife/agac/22.json'));
  assert.ok(s.every(r => r.gtip.length === 12));
  const viski = s.find(r => r.gtip === '220830820000');
  assert.ok(viski.yol.some(y => /Viskiler/.test(y)));
});

test('Sörf adı için cetveldeki sıfır, bir ve çoklu çizgi düzeyi korunur', () => {
  const s = fasilSatirlari(j('tarife/agac/05.json'));
  assert.equal(s.find(r => r.gtip === '050100000000').tire, 0);
  assert.equal(s.find(r => r.gtip === '050290000000').tire, 1);
  const telefon = fasilSatirlari(j('tarife/agac/85.json')).find(r => r.gtip === '851713000011');
  assert.equal(telefon.tire, 3);
  assert.equal(fasilSatirlari({ satirlar: [['050100000000', null, 'İnsan saçı']] })[0].tire, null);
});

test('satır özeti Araştırma ile aynı kaynaklardan: vergiler ve önlemler', () => {
  const ates = satirOzeti('961380000011', T, v);     // ateşleyiciler: Çin damping (Bakanlık listesi)
  assert.equal(ates.onlem.damping.durum, 'var');
  const viski = satirOzeti('220830820000', T, v);
  assert.equal(viski.vergi.ÖTV.metin, 'özel');
  assert.equal(viski.vergi.KDV.metin, '%20');
  for (const o of ONLEMLER) assert.ok(viski.onlem[o.id], o.id);
  const yuklenmedi = satirOzeti('220830820000', T, { ...v, tpsa: null, gozetim: null });
  assert.equal(yuklenmedi.onlem.damping.durum, 'yuklenemedi');
  assert.equal(yuklenmedi.onlem.gozetim.durum, 'yuklenemedi');
});

test('bilinmeyen oran sıfır sayılmaz', () => {
  assert.deepEqual(vergiKisa(undefined), { metin: 'kayıt yok', durum: 'yok' });
  assert.deepEqual(vergiKisa({ durum: 'yok', metin: 'bu tarih için otomatik kayıt yok' }), { metin: 'kayıt yok', durum: 'yok' });
});

test('süzme: kod öneki, tanım sözcüğü, önlem ve vergi', () => {
  const s = fasilSatirlari(j('tarife/agac/96.json'));
  for (const r of s) r.ozet = satirOzeti(r.gtip, T, v);
  assert.ok(suz(s, { metin: '9613' }).every(r => r.gtip.startsWith('9613')));
  assert.ok(suz(s, { metin: '9613.80' }).length >= 1);
  const ad = suz(s, { metin: 'GAZLI CEP cakmak' });              // büyük-küçük harf ve Türkçe harf farkı önemsiz
  assert.ok(ad.length >= 1 && ad.every(r => r.gtip.startsWith('9613')), ad.map(r => r.gtip).join());
  const damping = suz(s, { secili: ['damping'] });
  assert.ok(damping.some(r => r.gtip === '961380000011'));
  assert.ok(damping.every(r => ['var', 'olasi'].includes(r.ozet.onlem.damping.durum)));
  assert.ok(suz(s, { secili: ['damping'], olasiDahil: false }).every(r => r.ozet.onlem.damping.durum === 'var'));
  const t = tablo(damping.filter(r => r.gtip === '961380000011'));
  assert.equal(t[0].length, t[1].length);
  assert.equal(t[1][0], '9613.80.00.00.11');
});

test('GV: koşulsuz dipnot oranı tablodaki oranın yerine geçer; koşullu dipnot geçmez', async () => {
  const { gtipTaxes } = await import('../modules/gtip-tax.js');
  const { kosulsuzDipnotOrani } = await import('../modules/gumruk-tablosu.js');
  const gv = g => gtipTaxes(g, T).find(x => x.kind === 'GV');
  assert.equal(gv('2710.12.11.00.00').percent, '0');          // fasıl 27 dipnot 2: “Gümrük vergisi % 0 uygulanır.”
  assert.equal(gv('2710.12.11.00.00').tabloOrani, '4.7');
  assert.equal(gv('7901.11.00.10.11').percent, '0');          // “Geçici bir süre için %0 uygulanır.”
  assert.equal(gv('9619.00.30.10.00').percent, '3.8');
  assert.equal(kosulsuzDipnotOrani([{ metin: 'DTÖ üyesi olmayan ülkeler (Azerbaycan Cumhuriyeti hariç) için %15 uygulanır.' }]), null);
  assert.equal(kosulsuzDipnotOrani([{ metin: 'Bu pozisyondaki eşyanın üretimde kullanan sanayiciler tarafından yapılan ithalatında gümrük vergisi % 0 olarak uygulanır' }]), null);
  assert.equal(kosulsuzDipnotOrani([{ metin: ': Gümrük vergisi % 0 uygulanır.' }, { metin: 'Gümrük vergisi % 3 uygulanır.' }]), null);
});

test('KDV: 2007/13033 sayılı Kararla doğrulanan düzeltmeler', async () => {
  const { vergiOzeti } = await import('../modules/gtip-karti.js');
  const kdv = g => vergiOzeti(g, T).KDV;
  assert.equal(kdv('140420000000').oran, '10');               // (II) 1 linter pamuk
  assert.equal(kdv('140490009911').oran, '1');                // (I) B/2-b çöven
  assert.equal(kdv('482010900011').oran, '10');               // (II) 14 okul defterleri
  assert.equal(kdv('940141000000').oran, '10');               // (II) 33, eski 9401.40
  assert.equal(kdv('392690979012').durum, 'secim');           // (II) 22 prezervatif: tıbbi cihaz belgesi sorulur
  assert.equal(kdv('284443200011').durum, 'secim');           // (II) 22 radyoizotop, eski 2844.40.20
  assert.equal(kdv('991900000011').durum, 'ozel');            // 99. fasıl: KDV m.16, tahmin yok
  assert.equal(kdv('480300100000').oran, '20');               // selüloz vatka listede yok
});

test('ürün güvenliği: 2026/33 elektrikli araç ve 2023/24 pamuk tebliğleri işli', () => {
  const ates = satirOzeti('870380100011', T, v);
  assert.match(ates.onlem.denetim.etiket, /2026\/33/);
  assert.match(satirOzeti('520100900011', T, v).onlem.denetim.etiket, /2023\/24/);
  assert.doesNotMatch(satirOzeti('871690300000', T, v).onlem.denetim.etiket ?? '', /2026\/33/);   // 8716.90 hariç
});

test('gözetim: 2006/16, 2004/12 ve 2005/14 (7009.92) eksikleri işli', () => {
  const g = k => satirOzeti(k, T, v).onlem.gozetim;
  assert.equal(g('392220000011').etiket, '2006/16');
  assert.equal(g('853921300000').etiket, '2004/12');
  assert.equal(g('700992000000').etiket, '2005/14');
});

test('ihtisas: bitki koruma ürünleri (Tarım tebliği m.3/9, ÜG 2026/5 Ek-6/A)', () => {
  const ug = v.ugd.tebligler.find(t => t.no === '2026/5').ekler.find(e => e.ek === 'Ek-6/A');
  const kod = ug.satirlar[0][0].padEnd(12, '0');
  const iht = v.ihtisas.uygulamalar.find(u => u.no === 29);
  assert.match(iht.idareler[0], /Adana.*Mersin illerindeki gümrük müdürlükleri/);
  assert.ok(iht.kurallar[0].onekler.length > 100);
  assert.ok(iht.kurallar[0].onekler.some(o => kod.startsWith(o)));
});


test('KKDF süzgeci, olası eşleşme açık olsa bile sadece KKDF rozetli satırları gösterir', () => {
  const kodlar = ['851632000019', '850110910000', '853951000000'];
  const s = fasilSatirlari(j('tarife/agac/85.json')).filter(r => kodlar.includes(r.gtip));
  for (const r of s) r.ozet = satirOzeti(r.gtip, T, v);
  assert.equal(s.length, 3);
  assert.deepEqual(suz(s, { secili: ['kkdf'], olasiDahil: true }).map(r => r.gtip), [kodlar[0]]);
  assert.deepEqual(suz(s, { secili: ['kkdf'], olasiDahil: false }).map(r => r.gtip), [kodlar[0]]);
  assert.equal(suz(s, { secili: ['kkdf'], metin: '850110' }).length, 0);
  assert.equal(suz(s, { secili: ['kkdf', 'damping'] }).length, 0);
  assert.ok(!tablo(s)[0].includes('KKDF'));
});

test('Kültür kesintisi: sekiz liste satırı, istisnalar, tarih ve koşullu süzme', () => {
  const ozet = (k, tarih = T) => satirOzeti(k, tarih, v);
  const ornekler = [
    ['844332109012', '%1', 'var'], ['847130000000', '%1', 'var'],
    ['851713000019', '%1,2', 'olasi'], ['851981000000', '%3', 'olasi'],
    ['852190000000', '%2', 'olasi'], ['852351100000', '%3', 'var'],
    ['852713000000', '%2', 'olasi'], ['852872200000', '%2', 'olasi'],
  ];
  ornekler.forEach(([kod, etiket, durum], i) => {
    const x = ozet(kod).onlem.kultur;
    assert.deepEqual([x.ek, x.etiket, x.durum], [i + 1, etiket, durum]);
  });
  for (const kod of ['844391000000', '844332102000', '847141001000', '847160709011', '852351900000', '852349100000', '852352000000', '851632000019', '851714000000']) {
    assert.equal(ozet(kod).onlem.kultur.durum, 'yok', kod);
  }
  assert.equal(ozet('847130000000', '2026-01-02').onlem.kultur.durum, 'yok');
  assert.equal(ozet('847130000000', '2026-01-03').onlem.kultur.durum, 'var');
  const satirlar = [...ornekler.map(([k]) => k), '851632000019'].map(gtip => ({ gtip, tanim: '', yol: [], ozet: ozet(gtip) }));
  assert.equal(suz(satirlar, { secili: ['kultur'] }).length, 8);
  assert.equal(suz(satirlar, { secili: ['kultur'], olasiDahil: false }).length, 3);
  const [baslik, ilk] = tablo(satirlar);
  assert.match(ilk[baslik.indexOf('Kültür ve Turizm Bakanlığı kesintisi')], /%1/);
});

test('Sörf ara başlıkları: cetvel hiyerarşisi, filtre, sayfa başlangıcı ve Excel', () => {
  const s = fasilSatirlari(j('tarife/agac/85.json')).filter(r => r.gtip.startsWith('8523'));
  const gruplar = [...sayfaGruplari(s)];
  const ara = (g, kod) => g.find(x => x.satir.gtip === kod).basliklar;
  assert.deepEqual(ara(gruplar, '852321000000').map(b => b.tanim), ['Manyetik mesnetler']);
  assert.deepEqual(ara(gruplar, '852329150018'), [
    { tanim: 'Manyetik bantlar; manyetik diskler', derinlik: 1 },
    { tanim: 'Kayıt yapılmamış olanlar', derinlik: 2 },
  ]);
  assert.deepEqual(ara(gruplar, '852329150029'), []);
  assert.deepEqual(ara(gruplar, '852341100000').map(b => b.tanim), ['Optik mesnetler']);
  assert.deepEqual(ara(gruplar, '852351100000').map(b => b.tanim), ['Yarı iletken mesnetler']);
  const tek = [...sayfaGruplari(suz(s, { metin: '852329150029' }))];
  assert.deepEqual(tek[0].basliklar.map(b => b.tanim), ['Manyetik mesnetler', 'Manyetik bantlar; manyetik diskler', 'Kayıt yapılmamış olanlar']);
  const secili = s.filter(r => r.gtip === '852329150029');
  assert.deepEqual([...sayfaGruplari(secili)], tek);
  assert.equal(tablo(secili.map(r => ({ ...r, ozet: satirOzeti(r.gtip, T, v) }))).length, 2);
});

test('Kültür kesintisi için otomatik sıfır: tam GTİP, yürürlük ve kesin kapsam dışı eşleşme', async () => {
  const {kulturUygulanmaz} = await import('../modules/kultur-kesintisi.js');
  assert.equal(kulturUygulanmaz('851632000019',T),true);
  assert.equal(kulturUygulanmaz('844332102000',T),true);
  for(const kod of ['851632','851632000099','851713000019','844332109012'])assert.equal(kulturUygulanmaz(kod,T),false);
  for(const tarih of ['2027-01-01','2023-12-31','2026-02-30'])assert.equal(kulturUygulanmaz('851632000019',tarih),false);
  assert.equal(kulturUygulanmaz('285000200011','2026-07-10'),false);
  assert.equal(kulturUygulanmaz('285000200011','2026-07-11'),true);
  // 10701 öncesi: listede hiç adı geçmeyen pozisyonda kesinti yok; listedeki pozisyonda satır işlenmedi, elle bakılır.
  for(const tarih of ['2024-06-01','2025-06-01','2026-01-02'])assert.deepEqual(['851632000019','851713000019','847150009000'].map(k=>kulturUygulanmaz(k,tarih)),[true,false,false]);
});

test('EMY: Sörf oranı, maktu tutarı, menşe dipnotunu ve belirsizliği ayrı gösterir', () => {
  const row = (gtip, date = T) => ({ gtip, tanim: 'Eşya', yol: [], ozet: satirOzeti(gtip, date, v) });
  const balık = row('030111000000'), çay = row('090210000000'), araç = row('870380100039');
  const dtö = row('390120900018'), sıfır = row('160300800000'), motor = row('850110910000');
  const yeniTarih = row('030111000000', '2028-01-01');
  const emy = r => r.ozet.onlem.emy;
  assert.equal(emy(balık).etiket, '%35 · Diğer Ülkeler');
  assert.match(emy(balık).kaynaklar[0].authority, /3350 sayılı Karar, IV sayılı Liste/);
  assert.equal(emy(balık).kaynaklar[0].checkedThrough, '2026-12-31');
  assert.equal(emy(çay).etiket, '8.686 USD/ton · dipnot');
  assert.match(emy(çay).liste.join(' '), /Bosna-Hersek hariç/);
  assert.equal(emy(araç).etiket, 'bileşik · dipnot');
  assert.match(emy(araç).liste.join(' '), /%30 veya minimum 8\.500 ABD Doları\/adedin yüksek olanı/);
  assert.equal(emy(dtö).durum, 'olasi');
  assert.match(emy(dtö).etiket, /200 USD\/ton · menşeye bağlı/);
  assert.match(emy(dtö).liste.join(' '), /DTÖ üyesi olmayan ülkeler \(Azerbaycan Cumhuriyeti hariç\)/);
  // Yalnız istisna içeren dipnot, pozitif yükümlülük değildir.
  assert.match(emy(sıfır).liste.join(' '), /ek mali yükümlülük %0/);
  assert.equal(emy(sıfır).durum, 'yok');
  assert.notEqual(motor.ozet.vergi.İGV.durum, 'yok');
  assert.equal(emy(motor).durum, 'yok');
  assert.equal(emy(yeniTarih).durum, 'kontrol');

  const satırlar = [balık, çay, araç, dtö, sıfır, motor, yeniTarih];
  assert.deepEqual(suz(satırlar, { secili: ['emy'] }), [balık, çay, araç, dtö]);
  assert.deepEqual(suz(satırlar, { secili: ['emy'], olasiDahil: false }), [balık, çay, araç]);
  const [başlık, ...xlsx] = tablo(satırlar);
  const i = başlık.indexOf('Ek mali yükümlülük');
  assert.match(xlsx[0][i], /%35 · Diğer Ülkeler.*ticaret\.gov\.tr/);
  assert.match(xlsx[1][i], /8\.686 USD\/ton.*Bosna-Hersek hariç/);
  assert.match(xlsx[3][i], /DTÖ üyesi olmayan ülkeler/);
  assert.equal(xlsx[4][i], '');
  assert.match(xlsx[6][i], /Doğrulanmadı/);
});

test('Excel sütun sırası ve gözetim eşiklerinin aktarımı', () => {
  const gtip = '961380000011', tanim = 'Gazlı çakmak', yol = ['Çakmaklar', 'Cep çakmakları'];
  const gozetim = {
    tebligler: { A: { kiymet: 'CIF' }, B: {}, C: { tur: 'belge' }, D: { yururluk: '2026-12-29' } },
    kurallar: [
      [gtip, 'A', '1800', 'ton-brut', 'Örnek kapsam koşulu', 0, 0],
      [gtip, 'B', '2.5', 'adet', '', 0, 0],
      [gtip, 'C', null, null, '', 0, 0],
      [gtip, 'D', '49', 'kg-brut', '', 0, 0],
      ['961380000099', 'E', '999', 'adet', '', 0, 1],
    ],
  };
  const satir = kaynak => ({ gtip, tanim, yol, ozet: satirOzeti(gtip, T, { ...v, gozetim: kaynak }) });
  const [bas, dolu, bos, olasi, yuklenemedi] = tablo([
    satir(gozetim), satir({ ...gozetim, kurallar: [] }), satir({ ...gozetim, kurallar: [gozetim.kurallar[4]] }), satir(null),
  ]);
  assert.deepEqual(bas, ['GTİP', 'Üst tanımlar', 'Eşyanın tanımı', 'Ürün güvenliği ve denetimi', 'Gözetim', 'GV', 'İGV', 'ÖTV', 'KDV',
    ...ONLEMLER.filter(o => !['denetim', 'gozetim'].includes(o.id)).map(o => o.ad), '474 vergi haddi', '474 vergi haddi kaynağı']);
  assert.deepEqual(dolu.slice(0, 3), ['9613.80.00.00.11', 'Çakmaklar › Cep çakmakları', 'Gazlı çakmak']);
  assert.match(dolu[4], /A · Birim CIF eşiği: 1\.800 ABD \$\/ton \(brüt ağırlık\) · Örnek kapsam koşulu/);
  assert.match(dolu[4], /B · Birim kıymet eşiği: 2,5 ABD \$\/adet/);
  assert.match(dolu[4], /C · Gözetim belgesi \(kıymet eşiği yok\)/);
  assert.match(dolu[4], /D .*49 ABD \$\/kg \(brüt ağırlık\).*henüz uygulanmaz/);
  assert.doesNotMatch(dolu[4], /999/);
  assert.equal(bos[4], '');
  assert.equal(olasi[4], 'olası');
  assert.equal(yuklenemedi[4], 'yüklenemedi');
  assert.equal(dolu.length, bas.length);
});

test('Sörf: bira ve sigaranın özel ÖTV uyarısı ve tutarları', () => {
  for(const code of ['220300010000','220300090000','220300100000','240220100000','240220900012','240220900018']){
    const o=satirOzeti(code,T,v).vergi.ÖTV;
    assert.equal(o.durum,'ozel');
    assert.match(o.detay,/III sayılı liste/);
    assert.ok(o.ozelSatirlar.length);
    assert.equal(o.metin,'özel');
    assert.match(o.neden,/tek oranla bulunmaz.*yüksek olan alınır/);
  }
});

test('474 vergi haddi iki yıl için ayrı Excel sütunudur; vergi oranına eklenmez', () => {
  const gtip = '851632000019';
  for (const [t, expected] of [['2026-12-31', '%60'], ['2027-01-01', '%60'], ['2028-01-01', 'Doğrulanmadı: bu yılın haddi yok']]) {
    const ozet = satirOzeti(gtip, t, v);
    assert.equal(ozet.vergiHaddi.metin, expected);
    assert.ok(!Object.hasOwn(ozet.vergi, '474'));
    const [bas, row] = tablo([{gtip, yol: [], tanim: 'Örnek', ozet}]);
    assert.equal(row[bas.indexOf('474 vergi haddi')], expected);
    assert.equal(row[bas.indexOf('474 vergi haddi kaynağı')], ozet.vergiHaddi.kaynak ?? '');
  }
});
