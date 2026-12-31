import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { cpSync, existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { DONEMLER } from '../data/donemler.js';
import { DONEMLER as GUMRUK } from '../data/gumruk-donemleri.js';
import { donemBul } from '../modules/donem.js';

const kok = new URL('..', import.meta.url).pathname;

test('dönemler sıralı ve bitişik; her tabloda kendi yılının aralığı var', () => {
  DONEMLER.forEach((d, i) => {
    assert.deepEqual([d.baslangic, d.bitis], [d.yil + '-01-01', d.yil + '-12-31']);
    if (i) assert.equal(d.yil, DONEMLER[i - 1].yil + 1);
    for (const t of ['gv', 'igv']) assert.ok(d.gumruk.META[t].baslangic >= d.baslangic && d.gumruk.META[t].bitis <= d.bitis);
    assert.ok(d.otvKdv.KONTROL.checkedThrough <= d.bitis);
    for (const [alan, m] of [['ulkeler', 'gv'], ['igvUlkeler', 'igv']])
      assert.equal(JSON.parse(readFileSync(join(kok, 'data', d[alan]))).meta.sha256, d.gumruk.META[m].sha256, d.yil + ' ' + alan);
  });
});

test('GV/İGV dosyası olan her yılın dönem kaydı da açılmıştır', () => assert.deepEqual(DONEMLER.map(d => { const { onceki, sonraki, tarimPayi, ozgulGv, ...g } = d.gumruk; return g; }), GUMRUK.map(g => ({ ...g }))));

test('dönem seçimi: tarih yoksa en yeni, ilk dönemden önceyse ilk dönem', () => {
  assert.equal(donemBul(), DONEMLER.at(-1));
  assert.equal(donemBul('2020-01-01'), DONEMLER[0]);
  assert.equal(donemBul('2026-12-31').yil, 2026);
});

// Yıl geçişinin provası: depo kopyasında arşiv betiği çalışır, uydurma bir sonraki yıl eklenir. Gerçek veriye dokunulmaz.
test('yeni yıl eklenince eski yılın tarihli işlemi kendi oranıyla hesaplanır, yeni yılınki yeni oranla', async t => {
  const son = DONEMLER.at(-1).yil, yeni = son + 1, dizin = mkdtempSync(join(tmpdir(), 'sawmua-donem-'));
  t.after(() => rmSync(dizin, { recursive: true, force: true }));
  for (const x of ['modules', 'kemt', 'karsilastir-tarih', 'hesaplama.js', 'package.json', 'scripts/donem-arsivle.mjs']) cpSync(join(kok, x), join(dizin, x), { recursive: true });
  cpSync(join(kok, 'data'), join(dizin, 'data'), { recursive: true, filter: y => !/\/(btb|ebti|cross|tarife|tgtc)$/.test(y) });
  const yol = f => join(dizin, 'data', f), degis = (f, fn) => writeFileSync(yol(f), fn(readFileSync(yol(f), 'utf8')));
  // Son yıl depoda zaten arşivdeyse (yeni yılın verisi gelmeden önce yapılan 0. adım) yeniden arşivlenmez.
  if (!existsSync(join(dizin, 'data', 'arsiv', String(son)))) execFileSync('node', [join(dizin, 'scripts/donem-arsivle.mjs'), String(son)], { stdio: 'pipe' });
  assert.throws(() => execFileSync('node', [join(dizin, 'scripts/donem-arsivle.mjs'), String(son)], { stdio: 'pipe' }), 'arşivin üzerine yazılmaz');

  // Uydurma yeni yıl: 8516.29.99.00.12 GV 9, KDV genel oranı aynı; 8516.32.00.00.19 cetvelden kalkmış.
  const kod = '851629990012', kalkan = '8516:', yilla = s => s.replaceAll(/"(baslangic|bitis)": ?"\d{4}(-\d\d-\d\d)"/g, (_, a) => `"${a}":"${yeni}-${a === 'bitis' ? '12-31' : '01-01'}"`);
  writeFileSync(yol(`gumruk-${yeni}.js`), yilla(readFileSync(yol(`gumruk-${son}.js`), 'utf8')).replace(new RegExp(kod + '\\|[^|]+\\|'), kod + '|9|'));
  degis('gumruk-donemleri.js', s => s.replace('\nexport', `import * as y${yeni} from './gumruk-${yeni}.js';\n\nexport`).replace(']);', `, y${yeni}]);`));   // import-gv-igv.py’nin yazdığı
  for (const f of ['gumruk/ulkeler.json', 'gumruk/igv-ulkeler.json']) degis(f, yilla);
  degis('ithalat-otv-kdv.js', s => s.replace(/checkedThrough: '\d{4}/, `checkedThrough: '${yeni}`));
  degis('tgtc-kodlari.js', s => s.replace(new RegExp('(\\|' + kalkan + '[^|]*?),32000019'), '$1'));
  degis('tgtc-degisiklik.js', () => 'export const TGTC_DEGISIKLIK = {"karar":"","rg":"","yururluk":"","url":"","kaldirilan":{},"eklenen":[]};\n');
  degis('donemler.js', s => s.replace('\nexport const DONEMLER', `
import { TGTC_KODLARI as kodlar${yeni} } from './tgtc-kodlari.js';
import { TGTC_DEGISIKLIK as degisiklik${yeni} } from './tgtc-degisiklik.js';
import * as otvKdv${yeni} from './ithalat-otv-kdv.js?v=kulce-kdv';
export const DONEMLER`).replace(/\]\);\s*$/, `  { yil: ${yeni}, baslangic: '${yeni}-01-01', bitis: '${yeni}-12-31', gumruk: gumruk(${yeni}), kodlar: kodlar${yeni}, degisiklik: degisiklik${yeni}, otvKdv: otvKdv${yeni}, ulkeler: 'gumruk/ulkeler.json', igvUlkeler: 'gumruk/igv-ulkeler.json' },\n]);\n`));

  const al = m => import(pathToFileURL(join(dizin, m)));
  const { gtipTaxes } = await al('modules/gtip-tax.js'), { kapsamUyarisi } = await al('modules/veri-kapsami.js');
  const { kalemHesapla, bosGirdi } = await al('modules/hesap-motoru.js'), { kontrolGirdisi } = await al('modules/muayene-kontrol.js');
  const { tarihKarsilastir } = await al('karsilastir-tarih/degisim.js');
  const simdi = await import('../modules/gtip-tax.js');
  const eskiGun = son + '-12-31', yeniGun = yeni + '-01-01', g = '8516.29.99.00.12';
  assert.equal(kapsamUyarisi(eskiGun), ''); assert.equal(kapsamUyarisi(yeniGun), '');
  assert.match(kapsamUyarisi((yeni + 1) + '-01-01'), new RegExp('31\\.12\\.' + yeni + ' tarihine kadar'));
  assert.deepEqual(gtipTaxes(g, eskiGun), simdi.gtipTaxes(g, eskiGun));   // eski yıl birebir aynı kalır
  const oran = (kod, gun) => gtipTaxes(kod, gun).find(r => r.kind === 'GV')?.percent;
  assert.equal(oran(g, yeniGun), '9'); assert.notEqual(oran(g, eskiGun), '9');
  // Cetvelden kalkan kod: eski tarihte hesaplanır, yeni tarihte “cetvelde yok” der.
  const kalem = tarih => kalemHesapla({ ...bosGirdi(tarih), ad: 'x', gtip: '8516.32.00.00.19', kiymet: '1000' });
  assert.ok(!kalem(eskiGun).notlar.some(n => n.includes('tarife cetvelinde yok')));
  assert.equal(kalem('2026-12-31').tamam, true);
  assert.equal(kalem(yeniGun).tamam, false); assert.ok(kalem(yeniGun).notlar.some(n => n.includes(yeni + ' tarife cetvelinde yok')));
  assert.equal(kontrolGirdisi('851632000019', eskiGun).kapsandi, true);
  assert.match(kontrolGirdisi('851632000019', yeniGun).hata, new RegExp(yeni + ' cetvelinde'));
  // Aynı kod iki ayrı yılın cetvelinde karşılaştırılmaz; aynı yıl içinde karşılaştırılır.
  assert.match(tarihKarsilastir('851629990012', eskiGun, yeniGun).notlar[0], new RegExp(son + ' cetveli kapsamında'));
  assert.deepEqual(tarihKarsilastir('851629990012', yeniGun, yeni + '-02-01').eksikVergi, []);
});
