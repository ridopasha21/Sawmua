import { appendFileSync, cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { run } from 'node:test';

const motor = 'modules/hesap-motoru.js';
const hesap = 'kemt/calculate.js';
const belge = 'modules/mense-belgesi.js';
const cases = [
  ['Tarihi sabitle', motor, 'tarih = g.tarih;', "tarih = '2026-12-22';", 'bilinmeyen oran',
    (a, e) => a === true && e === false],
  ['Belge teyidini atla', belge, 'if (!g.belgeOnay)', 'if (false)', 'belge yoksa ya da',
    (a, e) => e?.[0] > 0 && a?.[0] === 0],
  ['Sıfır EMY’yi boş say', motor, 'if (dolu(e.tutar))', "if (dolu(e.tutar) && !(key === 'emy' && e.tutar === '0'))", 'çayda dipnottaki',
    (a, e) => a === false && e === true],
  ['KDV matrahından ÖTV’yi çıkar', hesap, 'basis+=taxAmounts.otvTotal??0n;', '', 'tek girişte altı',
    (a, e) => a?.[3] === '2.919,40' && e?.[3] === '3.115,00'],
  ['KDV matrahından EMY’yi çıkar', hesap, 'basis+=taxAmounts.otvTotal??0n;', 'basis+=(taxAmounts.otvTotal??0n)-(taxAmounts.emy??0n);', 'dipnot dışı EMY',
    (a, e) => a?.[1] === '26.000,00' && e?.[1] === '30.000,00'],
];

const dir = mkdtempSync(join(tmpdir(), 'ork26-'));
const suite = file => file === belge ? 'mense-belgesi' : 'hesap-motoru';
async function check(file, prefix, matches) {
  const path = join(dir, 'tests', suite(file) + '.test.js');
  const results = [];
  for await (const { type, data } of run({ files: [path], testNamePatterns: ['^' + prefix] })) {
    if (type === 'test:fail' || (type === 'test:pass' && !data.skip)) results.push(data);
  }
  if (results.length !== 1 || !results[0].name.startsWith(prefix)) return 'geçersiz';
  const error = results[0].details.error;
  if (!error) return matches ? 'sağ kalan' : 'geçti';
  const cause = error.cause;
  if (cause?.code !== 'ERR_ASSERTION' || !['strictEqual', 'deepStrictEqual'].includes(cause.operator)
      || !cause.stack?.includes(path) || !matches?.(cause.actual, cause.expected)) {
    console.error(error);
    return 'geçersiz';
  }
  console.log(cause.message);
  return 'yakalanan';
}

// Koşu yarıda kesilse de dosyada başarısız bir rapor kalır.
const rapor = { sha: process.env.MUTASYON_SHA || null, prSha: process.env.MUTASYON_PR_SHA || null, basarili: false, hata: null,
  testEdilen: 0, yakalanan: 0, sagKalan: 0, gecersiz: 0, denemeler: [] };
const ALAN = { yakalanan: 'yakalanan', 'sağ kalan': 'sagKalan', geçersiz: 'gecersiz' };
const raporYaz = () => process.env.MUTASYON_RAPOR && writeFileSync(process.env.MUTASYON_RAPOR, JSON.stringify(rapor, null, 2) + '\n');
raporYaz();

try {
  for (const name of ['package.json', 'hesaplama.js', 'modules', 'kemt', 'data',
    'tests/hesap-motoru.test.js', 'tests/mense-belgesi.test.js']) {
    cpSync(name, join(dir, name), { recursive: true });
  }
  for (const [, file,,, prefix] of cases) {
    if (await check(file, prefix) !== 'geçti') throw Error('Referans geçmedi: ' + prefix);
  }
  for (const [label, file, before, after, prefix, matches] of cases) {
    const path = join(dir, file);
    const source = readFileSync(path, 'utf8');
    let status = 'geçersiz';
    if (source.split(before).length === 2) {
      writeFileSync(path, source.replace(before, after));
      status = await check(file, prefix, matches);
      writeFileSync(path, source);
    }
    rapor.testEdilen++;
    rapor[ALAN[status]]++;
    rapor.denemeler.push({ ad: label, sonuc: status });
    console.log(label, '→', status, '(' + prefix + '…)');
  }
  rapor.basarili = rapor.yakalanan === cases.length;
} catch (e) {
  rapor.hata = e.message;
  console.error(e);
} finally {
  rmSync(dir, { recursive: true, force: true });
}

const { testEdilen, yakalanan, sagKalan, gecersiz } = rapor;
console.log({ 'test edilen': testEdilen, yakalanan, 'sağ kalan': sagKalan, geçersiz: gecersiz });
if (!rapor.basarili) process.exitCode = 1;
raporYaz();
if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, [
  '## Vergi mutasyon testi: ' + (rapor.basarili ? 'geçti' : 'kaldı'), '',
  '| Test edilen | Yakalanan | Sağ kalan | Geçersiz | Test edilen commit | PR commit’i |', '| --- | --- | --- | --- | --- | --- |',
  `| ${testEdilen} / ${cases.length} | ${yakalanan} | ${sagKalan} | ${gecersiz} | ${rapor.sha ?? '-'} | ${rapor.prSha ?? '-'} |`, '',
  ...rapor.denemeler.map(d => `- ${d.ad}: ${d.sonuc}`),
  ...(rapor.hata ? ['', 'Hata: ' + rapor.hata] : []), '',
].join('\n'));
