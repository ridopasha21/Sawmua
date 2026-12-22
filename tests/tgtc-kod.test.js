import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';

const py = kod => JSON.parse(execFileSync('python3', ['-B', '-c', `import json,sys\nsys.path.insert(0,'scripts')\nfrom tgtc_kod import *\n${kod}`], { encoding: 'utf8', cwd: new URL('..', import.meta.url) }));

test('TGTC kodu: Bakanlığın farklı yazdığı hücreler okunur, okunamayan kod sessizce düşmez', () => {
  assert.deepEqual(py("print(json.dumps([kod_oku(x) for x in ['8462.29.00.00.00','8462.29 00 00 00','0105.13.','85.16','1101.00','','Notlar','2 adet']]))"),
    ['846229000000', '846229000000', '010513', '8516', '110100', '', '', '']);
  assert.equal(py("try:\n    kod_oku('8462.29.0'); r='geçti'\nexcept ValueError: r='durdu'\nprint(json.dumps(r))"), 'durdu');
});
test('TGTC paketi: klasördeki yıl istenen yıl olmalı; dosya adındaki yıl farklı olabilir', () => {
  assert.deepEqual(py("d=fasil_deseni(2027)\nprint(json.dumps([bool(d.fullmatch(x)) for x in ['2027 TGTC/2027 TGTC/85 fasıl 2027.xls','2027 TGTC/02 fasıl 2022.xls','2026 TGTC/2026 TGTC/85 fasıl 2027.xls','2027 TGTC/2027 FASIL NOTLARI/Fasıl 1.xls']]))"), [true, true, false, false]);
});
