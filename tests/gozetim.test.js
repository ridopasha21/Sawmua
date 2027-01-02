import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gozetimBul, esikMetni, kuralCumlesi, esikKarsilastir, kiymetOku, sayiTr, yururlukDurumu, eskiMi, kaynakSatiri } from '../modules/gozetim.js';
import { TGTC_KODLARI } from '../data/arsiv/2026/tgtc-kodlari.js';

const veri = JSON.parse(readFileSync(new URL('../data/gumruk/gozetim.json', import.meta.url)));
const bul = g => gozetimBul(veri, g);

test('veri: kaynak, kontrol tarihi ve alanlar', () => {
  assert.match(veri.meta.kaynak, /Mevzuat Bilgi Sistemi/);
  assert.equal(veri.meta.kontrol, '2026-12-20');
  assert.ok(veri.meta.tebligSayisi >= 190 && veri.kurallar.length > 1000);
  // her kuralın tebliği var; kıymet eşikli kuralların değeri ve birimi boş değil
  for (const k of veri.kurallar) {
    const t = veri.tebligler[k[1]];
    assert.ok(t, k[1]);
    if (t.tur === 'kiymet') assert.ok(k[2] && k[3], k.join(' '));
    else assert.equal(k[2], null);
  }
  // yürürlükten kaldırılmış tebliğler alınmaz (2015/1 → 2019/9 ile kaldırıldı)
  assert.equal(veri.tebligler['2015/1'], undefined);
  assert.ok(veri.tebligler['2019/9'].kaldirdigi.includes('2015/1'));
});

test('kıymet eşikli: rot başı 10 ABD $/kg brüt, 2026/45, yürürlük 10.08.2026', () => {
  const { kesin } = bul('8708.99.93.99.17');
  assert.equal(kesin.length, 1);
  const k = kesin[0];
  assert.equal(k.teblig, '2026/45');
  assert.equal(esikMetni(k), '10 ABD $/kg (brüt ağırlık)');
  assert.equal(kuralCumlesi(k), 'Beyan edilen birim gümrük kıymeti 10 ABD $/kg (brüt ağırlık) altındaysa gözetim belgesi gerekir.');
  assert.equal(k.tb.yururluk, '2026-08-10');
  assert.match(kaynakSatiri(k), /RG 11\.07\.2026\/33307 · yürürlük 10\.08\.2026/);
  assert.match(yururlukDurumu(k, '2026-07-20'), /henüz uygulanmaz/);
  assert.equal(yururlukDurumu(k, '2026-12-20'), '');
  assert.equal(eskiMi(k), false);
});

test('pozisyon kuralı ve hariç tutulan alt satırlar: 73.06 borular', () => {
  const genel = bul('7306.90.00.00.00').kesin;
  assert.deepEqual(genel.map(k => [k.teblig, k.deger, k.birim]), [['2026/32', '900', 'ton-brut']]);
  const ozel = bul('7306.30.12.90.00').kesin;
  assert.deepEqual(ozel.map(k => [k.teblig, k.deger]), [['2026/32', '1800']], 'hariç tutulan kod kendi satırını alır, 900 değil');
  assert.equal(sayiTr(ozel[0].deger), '1.800');
});

test('aynı kodda koşula bağlı birden çok eşik: ATV motor gücü', () => {
  const k = bul('8703.21.10.90.19').kesin;
  assert.equal(k.length, 5);
  assert.deepEqual(k.map(x => x.deger), ['5078', '12000', '25000', '35000', '44890']);
  assert.ok(k.every(x => x.birim === 'adet' && /ATV/.test(x.kosul)));
});

test('en özel satır seçilir: 95.05 genel, 9505.10.90.00.00 kendi eşiği', () => {
  assert.deepEqual(bul('9505.10.90.00.00').kesin.map(k => k.deger), ['50000']);
  const g = bul('9505.90.00.00.00').kesin;
  assert.deepEqual(g.map(k => [k.teblig, k.deger]), [['2019/6', '30000']]);
});

test('kayda alma: tekstil fasılları (2020/9) ve tarım listesi kayıt merkeziyle (2022/1)', () => {
  const t = bul('6109.10.00.00.00').kesin;
  assert.equal(t.length, 1);
  assert.equal(t[0].teblig, '2020/9');
  assert.equal(t[0].tur, 'kayit');
  assert.match(t[0].tb.muafiyet, /brüt 25 kg veya daha az/);
  assert.match(kuralCumlesi(t[0]), /Kayıt Belgesi/);
  const b = bul('0302.13.00.00.00').kesin;
  assert.equal(b[0].teblig, '2022/1');
  assert.match(b[0].merkez, /Akdeniz İhracatçı Birlikleri/);
  assert.equal(b[0].tb.sonDegisiklik, '2026-10-09');
  // pirinç 9/10/2026 değişikliğiyle eklendi; kayıt merkezi Ege
  const p = bul('1006.30.27.00.00').kesin;
  assert.ok(p.some(k => k.teblig === '2022/1' && /Ege/.test(k.merkez)));
});

test('kıymet eşiği olmayan gözetim belgesi: kazein (2021/4)', () => {
  const k = bul('3501.90.90.00.11').kesin;
  assert.equal(k[0].tur, 'belge');
  assert.equal(esikKarsilastir(k[0], '5'), null);
  assert.match(k[0].tb.not, /Tarım ve Orman Bakanlığı/);
});

test('CIF eşikli eski tebliğ ve muafiyet: yumurta viyolü (2006/21)', () => {
  const k = bul('4823.70.10.00.00').kesin;
  assert.equal(k[0].teblig, '2006/21');
  assert.equal(k[0].kiymet, 'CIF');
  assert.equal(esikMetni(k[0]), '1.100 ABD $/ton (brüt ağırlık)');
  assert.ok(eskiMi(k[0]));
  assert.match(k[0].tb.muafiyet, /20 kilogramdan daha az/);
});

test('gözetim olmayan kod ve kodu değişmiş satır uyarısı', () => {
  assert.deepEqual(bul('0101.21.00.00.00'), { kesin: [], olasi: [] });
  // 2019/6 oyuncak satırlarının kodları 11507 sayılı Kararla (11.07.2026) cetvele girdi: artık kesin eşleşir
  assert.ok(bul('9503.00.10.00.11').kesin.some(k => k.teblig === '2019/6'));
});

test('TGTC dışı işaretli kodlar gerçekten 2026 cetvelinde yok, diğerleri var', () => {
  const kodlar = new Set(TGTC_KODLARI.split('|').flatMap(g => { const [b, s] = g.split(':'); return s.split(',').map(x => b + x); }));
  for (const k of veri.kurallar) {
    const var_ = k[0].length === 12 ? kodlar.has(k[0]) : [...kodlar].some(c => c.startsWith(k[0]));
    assert.equal(!var_, Boolean(k[6]), k[0]);
  }
});

test('eşik karşılaştırması: eşiğin altı gözetime girer, eşit ve üstü girmez; Türkçe sayı yazımı', () => {
  const k = { deger: '1800' };
  assert.equal(esikKarsilastir(k, '1.799'), 'alti');
  assert.equal(esikKarsilastir(k, '1.800'), 'ustu');
  assert.equal(esikKarsilastir(k, '1800,5'), 'ustu');
  assert.equal(esikKarsilastir({ deger: '2.5' }, '2,49'), 'alti');
  assert.equal(esikKarsilastir({ deger: '2.5' }, '2.5'), 'ustu');
  assert.equal(esikKarsilastir(k, 'abc'), null);
  assert.equal(kiymetOku('1.234.567,8'), 1234567.8);
  assert.equal(kiymetOku('0,35'), 0.35);
});

test('RG 31.12.2026/33477: karpuz kıymet eşiğinden kayda almaya geçer', () => {
  const once = gozetimBul(veri, '080711000000', '2026-12-31').kesin;
  const sonra = gozetimBul(veri, '080711000000', '2027-01-01').kesin;
  assert.deepEqual(once.map(k => [k.teblig,k.tur,k.deger,k.birim]), [['2020/8','kiymet','300','ton-brut']]);
  assert.deepEqual(sonra.map(k => [k.teblig,k.tur,k.deger]), [['2022/1','kayit',null]]);
  assert.match(sonra[0].merkez, /Akdeniz İhracatçı Birlikleri/);
  assert.equal(once[0].tb.kaldirma.url, 'https://www.resmigazete.gov.tr/eskiler/2026/12/20261231-20.htm');
  assert.equal(sonra[0].degisiklik.url, 'https://www.resmigazete.gov.tr/eskiler/2026/12/20261231-21.htm');
  assert.match(kaynakSatiri(sonra[0]), /ek satır 31\.12\.2026\/33477.*01\.01\.2027/);
});

test('2022/1 Ek 1 yeni satırları 1 Ocak 2027 öncesine taşınmaz; merkezleri doğru', () => {
  const kodlar = {
    '030731100000': 'Akdeniz', '030731900000':'Akdeniz', '030732100000':'Akdeniz', '030739200000':'Akdeniz',
    '110412100000':'Orta Anadolu', '230800110000':'Ege', '230800190000':'Ege'
  };
  for (const [kod, merkez] of Object.entries(kodlar)) {
    assert.ok(!gozetimBul(veri, kod, '2026-12-31').kesin.some(k=>k.teblig==='2022/1'), kod);
    const k = gozetimBul(veri, kod, '2027-01-01').kesin.find(k=>k.teblig==='2022/1');
    assert.ok(k, kod); assert.equal(k.tur,'kayit'); assert.equal(k.deger,null); assert.ok(k.merkez.includes(merkez),kod);
  }
  assert.ok(!gozetimBul(veri,'080719000000','2027-01-01').kesin.some(k=>k.degisiklik));
  assert.ok(gozetimBul(veri,'030213000000','2026-12-31').kesin.some(k=>k.teblig==='2022/1'));
});

test('31.12.2026 değişikliği: üç yeni tablo, önceki veri ve belirsiz tek gün', () => {
  const bul = (k,t,n) => gozetimBul(veri,k,t).kesin.filter(x=>x.teblig===n);
  for (const [k,v] of [['940511900011','17'],['940511900019','60'],['940519900011','17'],['940519900019','60'],['940511400000','8'],['940519400000','8'],['940550000000','10']]) {
    const r=bul(k,'2027-01-01','2006/11');
    assert.deepEqual(r.map(x=>[x.deger,x.birim]),[[v,'kg-brut']],k);
    assert.match(r[0].degisiklik.url,/M4-5.pdf$/);
  }
  assert.deepEqual(bul('940511900000','2026-12-30','2006/11').map(x=>x.deger),['60','17']);
  for (const [k,n] of [['940511900000','2006/11'],['940519900000','2006/11'],['850440839012','2023/10'],['850440959012','2023/10'],['730840000000','2026/40']]) {
    assert.equal(bul(k,'2026-12-31',n).length,0);
    assert.equal(gozetimBul(veri,k,'2026-12-31').gecis[0].teblig,n);
    assert.ok(bul(k,'2026-12-30',n).length);
  }
  for (const k of ['850440839021','850440839022','850440839023','850440839024']) {
    const r=bul(k,'2027-01-01','2023/10');
    assert.equal(r[0].deger,'20000'); assert.equal(r[0].birim,'adet'); assert.match(r[0].kosul,/yalnız karayolu taşıtları/);
    assert.match(r[0].degisiklik.url,/M4-15.pdf$/);
  }
  assert.equal(bul('850440959014','2027-01-01','2023/10')[0].deger,'1000');
  assert.equal(bul('850440839029','2027-01-01','2023/10').length,0);
  assert.equal(bul('730840000019','2027-01-01','2026/40')[0].deger,'4');
  assert.equal(bul('730840000011','2027-01-01','2026/40').length,0);
  const alt=bul('940549900000','2027-01-01','2006/11');
  assert.deepEqual(alt.map(r=>r.deger),['20','8']); assert.match(alt[0].kosul,/hariç/); assert.match(alt[1].kosul,/Yalnız/);
});

test('üç yeni tabloda bütün kaynak kod/öneklerin 2027 cetvelinde karşılığı var', async()=>{
 const {TGTC_KODLARI: t}=await import('../data/tgtc-kodlari.js');
 const kodlar=t.split('|').flatMap(g=>{const [b,s]=g.split(':');return s.split(',').map(k=>b+k);});
 const rs=['2006/11','2023/10','2026/40'].flatMap(n=>veri.tebligler[n].tabloDegisim.kurallar);
 assert.equal(rs.length,27);
 for(const [k,,,,,h] of rs){
  assert.ok(kodlar.some(x=>x.startsWith(k)),k);
  for(const ex of h||[])assert.ok(kodlar.includes(ex),ex);
 }
});

test('30 Ocak 2027 gözetim: 23 tebliğ, 219 kaynak satırı, 2027 cetvel kodları ve bir gün sınırı',async()=>{
  const kaynak=JSON.parse(readFileSync(new URL('../data/gumruk/gozetim-2027-ocak.json',import.meta.url)));
  const {TGTC_KODLARI:t}=await import('../data/tgtc-kodlari.js');
  const kodlar=t.split('|').flatMap(g=>{const [b,s]=g.split(':');return s.split(',').map(k=>b+k);});
  assert.equal(Object.keys(kaynak).length,23);
  assert.equal(Object.values(kaynak).reduce((n,x)=>n+x.kurallar.length,0),219);
  for(const [no,t] of Object.entries(kaynak)){
    assert.equal(t.tarih,'2027-01-30');
    assert.deepEqual(veri.tebligler[no].tabloDegisim.kurallar,t.kurallar);
    for(const [k,,v,b,c,h] of t.kurallar){
      const kod=kodlar.find(x=>x.startsWith(k)&&!(h||[]).some(y=>x.startsWith(y)));
      assert.ok(kod,k);
      const r=gozetimBul(veri,kod,'2027-01-30').kesin;
      assert.ok(r.some(x=>x.teblig===no&&x.deger===v&&x.birim===b&&x.kosul===c),[no,k,v,b,c].join(' '));
      if(t.yeni) assert.ok(!gozetimBul(veri,kod,'2027-01-29').kesin.some(x=>x.teblig===no));
      else assert.ok(gozetimBul(veri,kod,'2027-01-29').kesin.every(x=>x.teblig!==no||x.degisiklik?.tarih!=='2027-01-30'));
    }
  }
});
test('30 Ocak tarihli gözetim: eski muafiyet, yeni istisna, birim ve koşullar',()=>{
  const b=(k,t,n)=>gozetimBul(veri,k,t).kesin.filter(x=>x.teblig===n);
  assert.equal(b('680223000000','2027-01-29','2004/15')[0].deger,'500');
  assert.match(b('680223000000','2027-01-29','2004/15')[0].tb.muafiyet,/250 kilogram/);
  assert.equal(b('680223000000','2027-01-30','2004/15').length,0);
  const m=b('680223000000','2027-01-30','2027/4')[0];
  assert.equal(m.deger,'500');assert.equal(m.birim,'ton-brut');assert.ok(!m.tb.muafiyet);assert.match(m.tb.not,/TPS-0964/);
  assert.deepEqual(b('851660900019','2027-01-30','2023/7').map(x=>x.deger).sort(),['100','125']);
  assert.deepEqual(b('841510900019','2027-01-30','2026/18').map(x=>x.deger).sort(),['250','400']);
  assert.equal(b('730630129000','2027-01-30','2026/32')[0].deger,'1800');
  assert.equal(b('870891350000','2027-01-30','2008/16')[0].kiymet,'gümrük');
  assert.match(b('848180990029','2027-01-30','2026/37')[0].tb.muafiyet,/selenoid/);
  assert.equal(b('901890500013','2027-01-30','2026/38')[0].birim,'adet');
  assert.ok(gozetimBul(veri,'870891990011','2027-01-29').ocakGecis.some(x=>x.teblig==='2008/16'));
});

test('2027 cetvelinde bölünen kod: tebliğ eski kodu yazıyorsa eşik kesin sayılmaz, kayıt da yok denmez', async () => {
  const ac = m => m.split('|').flatMap(g => { const [b, s] = g.split(':'); return s.split(',').map(k => b + k); });
  const yeni = ac((await import('../data/tgtc-kodlari.js')).TGTC_KODLARI), eski = new Set(ac((await import('../data/arsiv/2026/tgtc-kodlari.js')).TGTC_KODLARI)), yeniSet = new Set(yeni);
  const gecis = (k, t) => (gozetimBul(veri, k, t).kodGecis ?? []).map(g => [g.teblig, ...g.satirlar.map(s => s.kod + ':' + (s.deger ?? s.tur))].join(' '));
  for (const [k, beklenen] of [
    ['151211910011', '2022/1 151211910000:kayit'], ['151211910019', '2022/1 151211910000:kayit'],
    ['701342000011', '2017/9 701342000000:2500'], ['701342000019', '2017/9 701342000000:2500'],
    ['842720110011', '2024/12 842720110000:4'], ['842720110019', '2024/12 842720110000:4'],
    ['850760900022', '2026/19 850760000022:12'], ['850760900023', '2026/19 850760000023:15'],
    ['850760100020', '2026/19 850760000022:12 850760000023:15'],
  ]) {
    assert.ok(yeniSet.has(k) && !eski.has(k), k);
    for (const t of ['2027-01-01', '2027-01-29', '2027-01-30']) assert.deepEqual(gecis(k, t), [beklenen], k + ' ' + t);
    assert.deepEqual(gecis(k, '2026-12-31'), []);
    assert.ok(!gozetimBul(veri, k, '2027-01-02').kesin.some(x => x.teblig === beklenen.split(' ')[0]), k);
  }
  // 2026/37: .11 yalnız yeni tablo yürürlüğe girene kadar belirsiz; .19 yeni tabloda.
  assert.deepEqual(gecis('848140100011', '2027-01-29'), ['2026/37 848140100000:10']);
  assert.deepEqual(gecis('848140100011', '2027-01-30'), []);
  assert.equal(gozetimBul(veri, '848140100019', '2027-01-30').kesin.find(x => x.teblig === '2026/37').deger, '10');
  // Eski kodların 2026 kaydı değişmedi.
  for (const [k, v] of [['842720110000', '4'], ['850760000022', '12'], ['850760000023', '15'], ['701342000000', '2500']])
    assert.ok(gozetimBul(veri, k, '2026-12-31').kesin.some(x => x.deger === v), k);
  // Kalkan her gözetim kodunun geçişi kayıtlı: yeni bir bölünme sessiz kalmaz.
  const bagli = new Set(Object.values(veri.tebligler).flatMap(t => Object.values(t.kodGecisi?.kodlar ?? {}).flat()));
  for (const [k, no] of veri.kurallar) if (eski.has(k) && !yeniSet.has(k)) {
    const t = veri.tebligler[no];
    assert.ok(bagli.has(k) || t.tabloDegisim?.tarih <= '2027-01-01' || t.tabloDegisim?.ocakBelirsiz?.some(x => x.startsWith(k.slice(0, 8))), no + ' ' + k);
  }
});
