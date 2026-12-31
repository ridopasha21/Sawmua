// Projenin metre ölçekli taşıtlarını çevrimdışı çiziciye aktar.
import { writeFileSync } from 'node:fs';
import { TASITLAR, govde } from '../../modules/yolculuk.js';
for (const [i, { olcek, y }] of TASITLAR.entries()) {
  const { ag } = govde(i);
  const f = new Float32Array(ag);
  for (let j = 0; j < f.length; j += 6) {
    f[j] /= olcek;
    f[j+1] = (f[j+1] - y) / olcek;
    f[j+2] /= olcek;
    if (f[j+3] !== 10000) {
      f[j+3] /= olcek;
      f[j+4] = (f[j+4] - y) / olcek;
    }
  }
  writeFileSync('model'+i, Buffer.from(ag));
}
