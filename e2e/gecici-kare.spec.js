import { writeFileSync, readFileSync, existsSync } from 'node:fs';
import { test } from './ortak.js';
// GEÇİCİ: röntgen karelerini hata iletisi olarak gösterir; birleşmeden silinir.
test.describe.configure({ mode: 'default', timeout: 60000 });
test('kare al', async ({ page }) => {
  await page.goto('/mevzuat/');
  writeFileSync('/tmp/kare-rontgen', await page.evaluate(async () => {
    const { rontgen } = await import('/modules/gecis-rontgen.js'), t = document.createElement('canvas'), f = rontgen(t, 390, 844, 1, {}), z = [.1, .5, .9, 1.3, 1.7, 1.9], c = document.createElement('canvas'), W = 170, H = 200; c.width = W * 3; c.height = H * 2; const x = c.getContext('2d'); x.imageSmoothingQuality = 'high';
    z.forEach((s, i) => { f(s); x.drawImage(t, 0, 190, 390, 459, i % 3 * W, (i / 3 | 0) * H, W, H); });
    let q = .7, u; do { u = c.toDataURL('image/webp', q); q -= .06; } while (u.length > 14000 && q > .05); return u.split(',')[1];
  }));
});
for (let i = 0; i < 4; i++) test(`p ${i}`, () => { const b = existsSync('/tmp/kare-rontgen') ? readFileSync('/tmp/kare-rontgen', 'utf8') : ''; if (b.length > i * 3600) throw new Error(`KARE rontgen ${i} ${b.slice(i * 3600, (i + 1) * 3600)} SON`); });
