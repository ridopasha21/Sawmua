import { cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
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

try {
  for (const name of ['package.json', 'hesaplama.js', 'modules', 'kemt', 'data',
    'tests/hesap-motoru.test.js', 'tests/mense-belgesi.test.js']) {
    cpSync(name, join(dir, name), { recursive: true });
  }
  for (const [, file,,, prefix] of cases) {
    if (await check(file, prefix) !== 'geçti') throw Error('Referans geçmedi: ' + prefix);
  }
  const counts = { yakalanan: 0, 'sağ kalan': 0, geçersiz: 0 };
  for (const [label, file, before, after, prefix, matches] of cases) {
    const path = join(dir, file);
    const source = readFileSync(path, 'utf8');
    let status = 'geçersiz';
    if (source.split(before).length === 2) {
      writeFileSync(path, source.replace(before, after));
      status = await check(file, prefix, matches);
      writeFileSync(path, source);
    }
    counts[status]++;
    console.log(label, '→', status, '(' + prefix + '…)');
  }
  console.log({ 'test edilen': cases.length, ...counts });
  if (counts.yakalanan !== cases.length) process.exitCode = 1;
} finally {
  rmSync(dir, { recursive: true, force: true });
}
