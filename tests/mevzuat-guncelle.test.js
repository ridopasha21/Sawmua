import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const kok = fileURLToPath(new URL('..', import.meta.url));
const py = kod => JSON.parse(execFileSync('python3', ['-c', `
import importlib.util, json, sys
sys.path.insert(0, 'scripts')
def yukle(ad, yol):
    s = importlib.util.spec_from_file_location(ad, yol); m = importlib.util.module_from_spec(s); s.loader.exec_module(m); return m
G = yukle('guncelle', 'scripts/mevzuat-guncelle.py'); K = yukle('kur', 'scripts/mevzuat-kur.py')
${kod}`], { cwd: kok, encoding: 'utf8' }));

test('sıralama: eski belge yerinde kalır, yeni belge boş yere ya da sona gelir', () => {
  const s = (eski, yeni) => py(`print(json.dumps([b['i'] for b in K.sirala({'belgeler': [{'i': x} for x in ${JSON.stringify(eski)}]}, [{'i': x} for x in ${JSON.stringify(yeni)}])]))`);
  assert.deepEqual(s(['a', 'b', 'c'], ['d', 'c', 'b', 'a']), ['a', 'b', 'c', 'd']);
  assert.deepEqual(s(['a', 'b', 'c'], ['d', 'c', 'a']), ['a', 'd', 'c']);
  assert.deepEqual(s(['a', 'b', 'c', 'd'], ['c', 'd']), ['d', 'c']);
  assert.deepEqual(s([], ['x']), ['x']);
});

test('resmî siteden çıkan belge silinmez, durumu “Güncel listeden çıkmış” olur', () => {
  const [b, durum] = py(`
eski = {'konular': ['Gümrük işlemleri'], 'belgeler': [{'i': '9.5.1', 't': 'teblig', 'a': 'Deneme Tebliği', 'k': 0, 'v': 3, 'x': 1}, {'i': '9.5.2', 't': 'teblig', 'a': 'Kapsam dışı', 'k': 0}]}
b = K.cikanlar(eski, {}, {'9.5.2': {}}, '2027-01-05')
print(json.dumps([b, G.yururluk.belirle(b[0], b[0]['k'], [], set(), '', set(), set(), '2027-01-05')]))`);
  assert.deepEqual(b.map(x => [x.i, x.z, x.k]), [['9.5.1', '2027-01-05', 'Gümrük işlemleri']]);
  assert.deepEqual(durum, ['cikti', '2027-01-05']);
});

test('resmî sitede türü değişen belge aynı belgedir; adı ya da tarihi tutmayan ayrı belgedir', () => {
  const r = py(`
b = lambda i, a, g: {'i': i, 'a': a, 'g': g}
eski = {'belgeler': [b('7.5.1', 'A Tebliği', '2026-12-23'), b('7.5.2', 'B Tebliği', '2026-12-23'), b('7.5.3', 'C', '2020-01-01'), b('7.5.4', 'D', '2020-01-01'), b('gnl-2020-1', 'E', '2020-01-01')]}
yeni = [b('9.5.1', 'A Tebliği', '2026-12-23'), b('9.5.2', 'Başka Tebliğ', '2026-12-23'), b('9.5.3', 'C', '2021-01-01'), b('7.5.4', 'D', '2020-01-01'), b('9.5.4', 'D', '2020-01-01')]
print(json.dumps(K.turu_degisenler(eski, yeni)))`);
  assert.deepEqual(r, { '7.5.1': '9.5.1' });
});

test('denetim: eksik inen veri sitenin verisinin yerine geçmez', () => {
  const r = py(`
import copy
T = list(G.TEMEL)
eski = {'sta': ['efta', 'fas', 'katar', 'sili'], 'belgeler': [{'i': i, 'x': 1} for i in T] + [{'i': f'9.5.{n}'} for n in range(100)]}
d = lambda f, il=1000, boy=lambda n, i: 100: (lambda y: (f(y), G.denetle(eski, y, 1000, il, boy))[1])(copy.deepcopy(eski))
def z(y):
    for b in y['belgeler'][-80:]: b['z'] = '2027-01-01'
print(json.dumps({
  'ayni': d(lambda y: None), 'cikan': d(z), 'dusen': d(lambda y: y['belgeler'].__delitem__(slice(-50, None))),
  'bag': d(lambda y: None, 900), 'metin': d(lambda y: y['belgeler'][0].pop('x')), 'kisa': d(lambda y: None, boy=lambda n, i: 100 - 20 * n),
  'sta': d(lambda y: y.update(sta=['efta']))}))`);
  assert.deepEqual(r.ayni, []);
  for (const k of ['cikan', 'dusen', 'bag', 'metin', 'kisa', 'sta']) assert.ok(r[k].length, k);
});

test('indirme seçimi: kanun ve yönetmelik her seferinde, eski tebliğ yalnız haftalık tam indirmede', () => {
  const r = py(`
eski = {'belgeler': [{'i': '1.5.4458', 'g': '1999-11-04'}, {'i': '9.5.1', 'g': '2009-01-01'}, {'i': '9.5.2', 'g': '2026-12-01'}]}
k = ['1.5.4458', '9.5.1', '9.5.2', '9.5.3']
print(json.dumps([sorted(G.indirilecekler(eski, k, '2026-12-23', t)) for t in (False, True)]))`);
  assert.deepEqual(r, [['1.5.4458', '9.5.2', '9.5.3'], ['1.5.4458', '9.5.1', '9.5.2', '9.5.3']]);
});

test('madde ayırma: önceki maddenin kendi satırı sonrakinin başlığı olmaz, iki satırlık başlık birleşir', () => {
  const m = py(`print(json.dumps(K.metni.maddeler(['Boşaltma', 'Madde 42 – (Mülga: 18/6/2009-5911/68 md.)', 'Madde 45 – 1. Eşya boşaltılabilir.', 'Miktar Kararla belirlenir', 'Eşyaya İşlem veya', 'Kullanım Belirlenmesi', 'Madde 46 – Kısa hüküm', 'Madde 47 – Son.'])))`);
  assert.deepEqual(m.map(x => [x.n, x.b]), [['42', 'Boşaltma'], ['45', ''], ['46', 'Eşyaya İşlem veya Kullanım Belirlenmesi'], ['47', '']]);
  assert.equal(m[0].t, '(Mülga: 18/6/2009-5911/68 md.)');
  assert.equal(m[2].t, 'Kısa hüküm');
});

test('kaldırma hükmü: numara listesi ve “İlgide kayıtlı Genelge” okunur, madde kaldıran hüküm belgeyi kaldırmaz', () => {
  const [liste, ilgi, kismi, bagla] = py(`
import mevzuat_kaldirma as Q
h = lambda s: [n for _, n in Q.hukumler(s)]
g = lambda no, gun, i=None, s='': {'i': i or 'gnl-' + no.replace('/', '-'), 't': 'genelge', 'n': no, 'g': gun, '_seri': s}
B = [g('2025/6', '2025-03-10'), g('2001/33', '2001-10-30'), g('2004/8', '2004-03-18'), g('2012/6', '2012-02-01'), g('2016/59', '2016-10-11', 'gnl-2016-59-r', 'r'),
     g('2014/17', '2014-07-18'), g('2014/17', '2014-07-18', 'gnl-2014-17-2'), g('2026/12', '2026-10-27'), g('2020/1', '2020-01-10')]
M = {'gnl-2025-6': '2001/33 sayılı ve 2004/8 sayılı Genelgeler yürürlükten kaldırılmıştır.',
     'gnl-2016-59-r': '2012/6 sayılı Genelge yürürlükten kaldırılmıştır.',
     'gnl-2026-12': '18.07.2014 tarihli ve 2014/17 sayılı Genelge yürürlükten kaldırılmıştır.',
     'gnl-2020-1': '05.06.2001 tarihli ve 2001/33 sayılı Genelge yürürlükten kaldırılmıştır.'}
print(json.dumps([h(M['gnl-2025-6']), h('İlgi : 12.04.2005 tarihli, 2005/9 sayılı Genelge. Bilindiği üzere işlemler sürmektedir. İlgide kayıtlı Genelge yürürlükten kaldırılmıştır.'),
  h('2009/67 sayılı Genelgenin 3 üncü maddesi yürürlükten kaldırılmıştır.'), sorted([a, c] for a, _, _, c, _ in Q.bagla(B, M))]))`);
  assert.deepEqual(liste.sort(), ['2001/33', '2004/8']);
  assert.deepEqual(ilgi, ['2005/9']);
  assert.deepEqual(kismi, []);
  // Risk genelgesinin tarihsiz “2012/6”sı başka dizideki genelgeye bağlanmaz; tarihi tutmayan numara da bağlanmaz.
  assert.deepEqual(bagla, [['gnl-2025-6', 'gnl-2001-33'], ['gnl-2025-6', 'gnl-2004-8'], ['gnl-2026-12', 'gnl-2014-17'], ['gnl-2026-12', 'gnl-2014-17-2']]);
});

test('“Hizmete özel” ibaresi yalnız üst yazıda aranır; metni bilerek tutulmayan genelge denetimde eksik sayılmaz', () => {
  const r = py(`
o = lambda s: bool(K.HIZMETE_OZEL.search(s.replace('Ö', 'ö')))
b = [{'i': i, 'x': 1} for i in G.TEMEL]
d = lambda son: G.denetle({'belgeler': b + [{'i': 'g', 'x': 1}]}, {'belgeler': b + [{'i': 'g', **son}]}, 10, 10, lambda n, i: 100)
print(json.dumps([o('HİZMETE ÖZEL\\nT.C.'), o('T.C.\\nHizmete Özel Dumlupınar Bulvarı'), o('değerlendirilemeyecek hizmete özel yazılar'), d({'o': 1}), len(d({}))]))`);
  assert.deepEqual(r, [true, true, false, [], 1]);
});

test('madde ayırma: dipnotla biten cümle sonraki maddenin başlığı sayılmaz', () => {
  const m = py(`print(json.dumps(K.metni.maddeler(['Madde 1 – Eşya satılır.', 'Usul yönetmelikle belirlenir.[105][106]', 'Madde 2 – Süre on gündür.', 'Şartlar Cumhurbaşkanınca belirlenir.96', 'Yürürlük:[3]', 'Madde 3 – Yürürlüğe girer.'])))`);
  assert.deepEqual(m.map(x => x.b), ['', '', 'Yürürlük:[3]']);
  assert.match(m[0].t, /yönetmelikle belirlenir/); assert.match(m[1].t, /Cumhurbaşkanınca belirlenir/);
});

test('madde ayırma: işlenemeyen hükümler ve dipnotlar son maddenin metni olmaz', () => {
  const m = py(`print(json.dumps(K.metni.maddeler(['Yürürlük', 'Madde 1 – Yürürlüğe girer.[1]', 'Madde 2 – Bakan yürütür.', '1/1/1999 TARİHLİ VE 1 SAYILI KANUNA İŞLENEMEYEN HÜKÜMLER', 'Geçici Madde 1 – Eski hüküm.', '[1] Dipnot bir.', '[2] Dipnot iki.'])))`);
  assert.deepEqual(m.map(x => [x.n, x.b]), [['1', 'Yürürlük'], ['2', ''], ['', 'İşlenemeyen hükümler ve değişiklik listesi'], ['', 'Dipnotlar']]);
  assert.equal(m[1].t, 'Bakan yürütür.');
  assert.match(m[2].t, /Geçici Madde 1/);
});

test('elle işlenen kaldırma kaydı, belge resmî listeden çıkınca da korunur', () => {
  const durum = (gun, ...idler) => py(`
import tempfile, shutil
k = tempfile.mkdtemp() + '/mevzuat'; shutil.copytree('data/mevzuat', k); idler = ${JSON.stringify(idler)}
d = json.load(open(k + '/dizin.json'))
for b in d['belgeler']:
    if b['i'] in idler: b['z'] = '${gun}'
json.dump(d, open(k + '/dizin.json', 'w'))
d = G.yururluk.calistir(k, '${gun}'); s = {b['i']: [d['yururluk'][b['v']]['kod'], b.get('kl')] for b in d['belgeler']}
print(json.dumps([s[i] for i in idler]))`);
  // Kaldıran hükmü bulunamayan iki belge kaldırılmış sayılmaz; listeden çıktığı bilgisi ve notu kalır.
  assert.deepEqual(durum('2027-01-02', '9.5.42867', '9.5.42902', '9.5.46305'), [['kalkti', 1], ['cikti', 1], ['cikti', 1]]);
  // Kaldırma günü gelmeden kayıt uygulanmaz.
  assert.deepEqual(durum('2026-12-31', '9.5.42867'), [['cikti', null]]);
});
