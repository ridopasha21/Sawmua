import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const kok = fileURLToPath(new URL('..', import.meta.url));
const sinifla = (belgeler, iliski = [], metin = {}, eski = {}) => JSON.parse(execFileSync('python3', ['-c', `
import json, sys
sys.path.insert(0, 'scripts')
import mevzuat_is as M
b, il, m, e = json.loads(sys.argv[1])
print(json.dumps(M.sinifla({'konular': ['Gümrük işlemleri', 'Gözetim'], 'belgeler': b}, il, lambda i: m[i], e)))`, JSON.stringify([belgeler, iliski, metin, eski])], { cwd: kok, encoding: 'utf8' }));
const g = (i, a, ek = {}) => ({ i, t: 'genelge', a, k: 0, ...ek });

test('belge adından ve konusundan sınıflanır; birden çok başlıkta olabilir', () => {
  assert.deepEqual(sinifla([g('a', 'Antrepolarda Teminat Uygulaması'), g('b', 'Dahilde İşleme İzni'), { i: 'c', t: 'teblig', a: 'Tebliğ', k: 1 }]),
    { a: ['esyam/antrepo', 'vergi/odeme'], b: ['ithalat/dahilde', 'ihracat/dahilde'], c: ['onlem/gozetim'] });
});

test('adı söylemeyen belge Kanun maddesinden, değişiklik genelgesi değiştirdiği genelgeden sınıflanır', () => {
  const B = [{ i: '1.5.4458', t: 'kanun', a: 'Gümrük Kanunu', k: 0 }, g('a', 'Uygulama Hk'), g('b', 'ATA Karnesi', { n: '2014/1' }), g('c', '2014/01 Sayılı Genelgede Değişiklik')];
  assert.deepEqual(sinifla(B, [[1, 'a', '', 0, '235'], [3, 'a', '', 0, '235']]), { '1.5.4458': ['*'], a: ['ceza/ceza'], b: ['ithalat/gecici'], c: ['ithalat/gecici'] });
});

test('konusu belli olmayan belge sınıflanmaz; metni sitede olmayan belge önceki sınıfını korur', () => {
  const metin = { a: [{ t: 'Bilgi edinilmesini rica ederim.' }], b: [{ t: 'Uzlaşma komisyonu. Uzlaşma talebi. Uzlaşma tutanağı.' }] };
  assert.deepEqual(sinifla([g('a', 'Uygulama Hk', { x: 1 }), g('b', 'Uygulama Hk', { x: 1 }), g('c', 'Uygulama Hk', { o: 1 })], [], metin, { c: ['yolcu/tasit'] }), { b: ['ceza/itiraz'], c: ['yolcu/tasit'] });
});
