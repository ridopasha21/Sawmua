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
