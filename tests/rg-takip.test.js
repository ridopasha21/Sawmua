import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';

// Betik ağsız çalıştırılır: urlopen yerine verilen Python gövdesi konur.
const calistir = govde => spawnSync('python3', ['-B', '-c', `
import importlib.util, io, sys, urllib.error, urllib.request
s = importlib.util.spec_from_file_location('rg', 'scripts/rg-takip.py'); rg = importlib.util.module_from_spec(s); s.loader.exec_module(rg)
def ac(istek, timeout=0):
    url = istek.full_url
${govde.split('\n').map(x => '    ' + x).join('\n')}
urllib.request.urlopen = ac
sys.argv = ['rg-takip.py', '--gun', '2026-12-30', '--geri', '0']
sys.exit(rg.main())
`], { encoding: 'utf8', cwd: new URL('..', import.meta.url) });
const yok = "raise urllib.error.HTTPError(url, 404, 'yok', {}, None)";
const sayfa = baslik => `return io.BytesIO('<title>Resmî Gazete</title><a href="x.pdf">${baslik}</a>'.encode())`;

test('Resmî Gazete takibi: siteye ulaşılamazsa “ilgili başlık yok” denmez', () => {
  const r = calistir("raise urllib.error.URLError('kapalı')");
  assert.equal(r.status, 2, r.stderr);
  assert.doesNotMatch(r.stdout, /başlık yok/);
  assert.match(r.stderr, /ULAŞILAMADI/);
});
test('Resmî Gazete takibi: mükerrer okunamazsa bulunanlar yazılır, sonuç eksik sayılır', () => {
  const r = calistir(`if 'M1' in url: raise urllib.error.HTTPError(url, 503, 'x', {}, None)\nif 'M' in url.rsplit('/', 1)[1]: ${yok}\n${sayfa('İthalat Rejimi Kararında Değişiklik')}`);
  assert.equal(r.status, 2, r.stderr);
  assert.match(r.stdout, /İthalat rejimi ve GV/);
  assert.match(r.stderr, /M1\.htm: HTTP 503/);
});
test('Resmî Gazete takibi: okunan sayıda kayıt yoksa ve sayı yayımlanmamışsa ayrı bildirilir', () => {
  const temiz = calistir(`if 'M' in url.rsplit('/', 1)[1]: ${yok}\n${sayfa('Başka bir konuda yönetmelik')}`);
  assert.equal(temiz.status, 0, temiz.stderr); assert.match(temiz.stdout, /^İlgili başlık yok\./); assert.equal(temiz.stderr, '');
  const erken = calistir(yok);
  assert.equal(erken.status, 0); assert.match(erken.stderr, /YAYIMLANMAMIŞ: 2026-12-30/);
});
test('Resmî Gazete takibi: yılbaşı yayınları konusuna bağlanır, insan kaynakları kontenjanı eşleşmez', () => {
  const dene = b => calistir(`if 'M' in url.rsplit('/', 1)[1]: ${yok}\n${sayfa(b)}`).stdout;
  for (const [baslik, konu] of [
    ['Tehlikeli Kimyasalların İthalatına Dair Tebliğ (İthalat: 2026/20)', /Diğer ithalat tebliği/],
    ['Kullanılmış veya Yenileştirilmiş Eşya İthalatına İlişkin Tebliğ (İthalat: 2026/9)', /Kullanılmış eşya/],
    ['Genelleştirilmiş Tercihler Sistemine İlişkin Tebliğ (İthalat: 2026/6)', /Serbest ticaret ve menşe/],
    ['Harçlar Kanunu Genel Tebliği (Seri No: 98)', /Yıllık harç ve ceza/],
    ['Fikir ve Sanat Eserlerinin Çoğaltılmasına Yarayan Teknik Cihazlar', /kültür kesintisi/],
    ['Bazı Sanayi Ürünlerinin İthalatında Tarife Kontenjanı Uygulanması Hakkında Karar', /Tarife kontenjanı/],
  ]) assert.match(dene(baslik), konu, baslik);
  assert.match(dene('Üniversite Engelli Kontenjanı Hakkında Yönetmelik'), /İlgili başlık yok/);
});
