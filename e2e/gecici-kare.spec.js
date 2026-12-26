import { writeFileSync, readFileSync, existsSync } from 'node:fs';
import { test } from './ortak.js';
// Geçici: kareleri hata iletisi olarak gösterir; onaydan önce kaldırılır.
test.describe.configure({ mode: 'default', timeout: 60000 });
const ac = async (page, yol) => { await page.addInitScript(() => { delete window.sahneKapali; }); await page.setViewportSize({ width: 390, height: 664 }); await page.goto(yol); };
const PARCA = 3600, KARE = ['dunyaB', 'rontgenA', 'ana'];
const yaz = async (page, ad) => {
  const s = await page.screenshot({ type: 'jpeg', quality: 70 });
  const b = await page.evaluate(async v => { const i = new Image(); i.src = 'data:image/jpeg;base64,' + v; await i.decode(); const c = document.createElement('canvas'), k = 260 / i.width; c.width = 260; c.height = i.height * k; const x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(i, 0, 0, c.width, c.height); let q = .6, u; do { u = c.toDataURL('image/webp', q); q -= .08; } while (u.length > 10600 && q > .05); return u.split(',')[1]; }, s.toString('base64'));
  writeFileSync('/tmp/kare-' + ad, b);
};
test('al dunyaB', async ({ page }) => { await ac(page, '/kart/'); await page.waitForTimeout(1500); await page.addInitScript(() => addEventListener('pagereveal', e => { e.viewTransition?.ready.then(() => document.getAnimations().forEach(a => { a.pause(); a.currentTime = 230; })); })); await page.locator('a[href="../hesap/"]:visible').first().click({ noWaitAfter: true }); await page.waitForTimeout(3500); await yaz(page, 'dunyaB'); });
test('al rontgenA', async ({ page }) => { await ac(page, '/hesap/'); await page.waitForTimeout(1500); await page.locator('a[href="../kart/"]:visible').first().click({ noWaitAfter: true }); await page.evaluate(() => { for (let i = 0; i < 9999; i++) clearTimeout(i); document.getAnimations().forEach(a => { a.pause(); a.currentTime = 640; }); }); await yaz(page, 'rontgenA'); });
test('al ana', async ({ page }) => { await ac(page, '/'); await page.getByRole('button', { name: 'Animasyonları kapat', exact: true }).click(); await page.waitForTimeout(1200); await yaz(page, 'ana'); });
for (const ad of KARE) for (let i = 0; i < 3; i++) test(`p ${ad} ${i}`, () => { const b = existsSync('/tmp/kare-' + ad) ? readFileSync('/tmp/kare-' + ad, 'utf8') : ''; if (b.length > i * PARCA) throw new Error(`KARE ${ad} ${i} ${b.slice(i * PARCA, (i + 1) * PARCA)} SON`); });
