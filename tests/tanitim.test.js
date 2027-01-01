import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { EK_GORSEL, GRUPLAR, KARSILASTIRMA, KRITER, TANITIM } from '../data/tanitim.js';
import { btbOrnekleri, cetvelYolu, esyaAra, hazirGorsel, hazirOneri, karsilastirmalar, koddanEsya, kodOrnekleri, noktali, tamKodEsya } from '../modules/tanitim.js';
import { CIZIM, SAHNE, cizim, olcekCizimi } from '../tanitim/cizim.js';
import { ESYA_GORSEL } from '../data/oyun-gorsel.js';
import { hazirListe } from '../modules/hazir-esya.js';

const oku = y => JSON.parse(readFileSync(new URL('../data/' + y, import.meta.url), 'utf8'));
const agac = k => oku('tarife/agac/' + k.slice(0, 2) + '.json').satirlar;
const hepsi = JSON.stringify([TANITIM, KARSILASTIRMA]);

test('İçerikteki her 12 haneli kod 2027 cetvelinde vardır; kapsam önekleri boş değildir', () => {
  for (const k of new Set([...hepsi.matchAll(/"(\d{12})"/g)].map(m => m[1]))) assert.ok(agac(k).some(s => s[0] === k), k);
  for (const x of TANITIM) { for (const k of x.kapsam) assert.ok(agac(k).some(s => s[0].startsWith(k) && s[0].length === 12), x.id + ' ' + k); assert.ok(koddanEsya(x.ornek).includes(x), x.id); }
});
test('2027 powerbank örneği, muhafazasız tekil hücrelere genellenmez', () => {
  const x = TANITIM.find(t => t.id === 'telefon-aksesuari');
  assert.equal(x.ornek, '850760900005');
  assert.ok(!koddanEsya('850760100005').includes(x));
  assert.ok(!koddanEsya('850760000005').includes(x));
  assert.match(x.seviye.uzman, /21 mm çapında ve 70 mm/);
});
test('Metinde geçen noktalı alt pozisyonlar cetvelde vardır', () => {
  for (const k of new Set([...hepsi.matchAll(/(?<![\d.])(\d{4}(?:\.\d{2}){1,4}|\d{2}\.\d{2})(?![\d])/g)].map(m => m[1]))) {
    const d = k.replaceAll('.', ''); if (d.length === 4 && !/^\d{2}\.\d{2}$/.test(k)) continue;
    assert.ok(agac(d).some(s => s[0].startsWith(d)), k);
  }
});
test('Anılan BTB kayıtları sitedeki listede vardır ve söylenen koda aittir', () => {
  const btb = new Map(readdirSync(new URL('../data/btb/', import.meta.url)).filter(f => /^\d\d\.json$/.test(f)).flatMap(f => oku('btb/' + f)).map(r => [r[0], r]));
  const no = new Set([...hepsi.matchAll(/TR\d{12}/g)].map(m => m[0])); assert.ok(no.size >= 10);
  for (const n of no) assert.ok(btb.has(n), n);
  for (const [n, k] of [['TR340000220136', '847170989000'], ['TR340000250126', '851631000019'], ['TR340000250154', '850760000005'], ['TR060000250016', '190532110000'], ['TR350000260019', '820559800019']]) assert.equal(btb.get(n)[1], k);
});
test('Her eşyanın bütün bölümleri, dört anlatım düzeyi, en az üç karışanı ve çizimi var', () => {
  assert.equal(new Set(TANITIM.map(x => x.id)).size, TANITIM.length);
  for (const x of TANITIM) {
    assert.ok(GRUPLAR.includes(x.grup) && CIZIM[x.cizim] && SAHNE[x.sahne], x.id);
    for (const s of ['basit', 'memur', 'teknik', 'uzman']) assert.ok(x.seviye[s].length > 60, x.id + s);
    for (const a of ['esas', 'islev', 'bilesim', 'amac', 'teknik', 'parca']) assert.ok(x.ozellik[a], x.id + a);
    for (const a of ['nasil', 'fiziksel', 'etiket', 'katalog', 'ayrim', 'ticari', 'foto']) assert.ok(x.muayene[a], x.id + a);
    assert.ok(x.karisan.length >= 3 && x.hata.length >= 3 && x.dayanak.length >= 2 && x.parcalar.length >= 3, x.id);
    for (const k of x.karisan) assert.ok(CIZIM[k.cizim] && k.benzer && k.fark && k.baska, x.id + k.ad);
    for (const [a, b] of x.parcalar) assert.ok(a > 8 && a < 232 && b > 8 && b < 172, x.id);
    // Basit anlatımda kod ve jargon olmaz.
    assert.doesNotMatch(x.seviye.basit, /\d{2}\.\d{2}|GYK|GTİP/, x.id);
  }
});
test('On karşılaştırma aynı beş kriterle doludur', () => {
  assert.equal(KARSILASTIRMA.length, 10);
  for (const k of KARSILASTIRMA) { assert.equal(k.satirA.length, KRITER.length); assert.equal(k.satirB.length, KRITER.length); assert.ok(CIZIM[k.a[1]] && CIZIM[k.b[1]] && k.not); }
  assert.deepEqual(karsilastirmalar(['711319000011']).map(k => k.id), ['ziynet-yatirim']);
});
test('Arama: istenen örnek gruplar halk arasındaki adıyla bulunur', () => {
  for (const [q, id] of [['hard disk', 'sabit-disk'], ['oyun cdsi', 'oyun-cd'], ['tuşlu telefon', 'tuslu-telefon'], ['tester', 'parfum'], ['BİBLO', 'biblo'], ['motor bloğu', 'motor-blogu'], ['piston yüzüğü', 'piston-yuzugu'], ['saç şekillendirme cihazı', 'sac-sekillendirici'], ['altın bilezik', 'altin-bilezik'], ['elektronik aksesuar', 'telefon-aksesuari'], ['cep telefonu', 'cep-telefonu'], ['boş parfüm şişesi', 'bos-parfum-sisesi'], ['çikolata', 'cikolata'], ['paketli gıda', 'cikolata'], ['hediyelik eşya', 'hediyelik']]) assert.equal(esyaAra(q)[0]?.id, id, q);
  assert.deepEqual(esyaAra('x'), []); assert.deepEqual(esyaAra('traktör'), []);
});
test('Anlatımı olmayan kod için kart üretilmez; cetvel yolu ve BTB örneği yine bulunur', () => {
  assert.equal(tamKodEsya('640399930000'), null); assert.equal(tamKodEsya('8517'), null);
  const y = cetvelYolu(agac('84'), '847170509000'); assert.equal(y[0].kod, '8471'); assert.ok(y.some(s => s.metin === 'Hard disk sürücü'));
  assert.equal(btbOrnekleri(oku('btb/84.json'), '847170989000').duzey, 12);
  assert.equal(btbOrnekleri([], '847170989000').toplam, 0);
  assert.equal(noktali('847170509000'), '8471.70.50.90.00'); assert.equal(noktali('8471'), '84.71');
});
test('Çizimler: her SVG’nin kimlikleri ayrıdır, dış kaynak ve betik içermez', () => {
  const a = cizim('hdd'), b = cizim('hdd'); assert.notEqual(a.match(/id="(c\d+-)/)[1], b.match(/id="(c\d+-)/)[1]);
  for (const k of [...Object.keys(CIZIM), ...Object.keys(SAHNE)]) { const s = cizim(k, { ad: 'x' }); assert.doesNotMatch(s, /<script|<image|href=|NaN|undefined|#z-/, k); }
  assert.match(olcekCizimi(102, 147), /banka kartı/);
});
test('Hazır eşya listesindeki 400 eşyanın hepsinin çizimi var; her çizim bir kez eşlenir', () => {
  const svg = readFileSync(new URL('../oyunlar/gorsel.svg', import.meta.url), 'utf8');
  for (const x of hazirListe) { const g = hazirGorsel(x.no); assert.ok(g, x.no + ' ' + x.ad); assert.ok(g.tur === 'cizim' ? CIZIM[g.id] : svg.includes('id="' + g.id + '"'), x.ad); }
  const nolar = [...Object.values(EK_GORSEL), ...Object.values(ESYA_GORSEL)].flat(); assert.equal(nolar.length, new Set(nolar).size);
  assert.doesNotMatch(hepsi, /cizimYok/);
});
test('Kod örneği: önce aynı 12 hane, sonra aynı alt pozisyon; daha uzak kodda örnek yok', () => {
  const x = hazirListe.find(k => k.ad === 'Dürbün'), d = x.gtip.replaceAll('.', '');
  assert.equal(kodOrnekleri(d).duzey, 12); assert.ok(kodOrnekleri(d).liste.includes(x));
  assert.deepEqual(kodOrnekleri('840110000000'), { duzey: 0, liste: [] }); assert.deepEqual(kodOrnekleri('9005'), { duzey: 0, liste: [] });
  assert.ok(hazirOneri('durbun').includes(x));
});
