import { writeFileSync, readFileSync, existsSync } from 'node:fs';
import { test } from './ortak.js';
// Geçici: kareleri hata iletisi olarak gösterir; onaydan önce kaldırılır.
test.describe.configure({ mode: 'default', timeout: 60000 });
const ac = async (page, yol) => { await page.addInitScript(() => { delete window.sahneKapali; }); await page.setViewportSize({ width: 390, height: 780 }); await page.goto(yol); };
const PARCA = 3600, KARE = ['dunyaA', 'rontgenA', 'rontgenB'];
const yaz = async (page, ad) => {
  const s = await page.screenshot({ type: 'jpeg', quality: 70 });
  const b = await page.evaluate(async v => { const i = new Image(); i.src = 'data:image/jpeg;base64,' + v; await i.decode(); const c = document.createElement('canvas'), k = 260 / i.width; c.width = 260; c.height = i.height * k; const x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(i, 0, 0, c.width, c.height); let q = .6, u; do { u = c.toDataURL('image/webp', q); q -= .08; } while (u.length > 10600 && q > .05); return u.split(',')[1]; }, s.toString('base64'));
  writeFileSync('/tmp/kare-' + ad, b);
};
const git = (page, b) => page.evaluate(b => document.querySelector(`a[href="../${b}/"]`).click(), b), dur = page => page.evaluate(() => { for (let i = 0; i < 9999; i++) clearTimeout(i); });
const ikinci = page => page.addInitScript(() => addEventListener('pagereveal', e => { e.viewTransition?.ready.then(() => document.getAnimations().forEach(a => { a.pause(); a.currentTime = 420; })); }));
test('al dunyaA', async ({ page }) => { await ac(page, '/kart/'); await page.waitForTimeout(1500); await git(page, 'hesap'); await page.waitForTimeout(2300); await dur(page); await yaz(page, 'dunyaA'); });
test('al rontgenA', async ({ page }) => { await ac(page, '/hesap/'); await page.waitForTimeout(1500); await git(page, 'kart'); await page.waitForFunction(() => document.querySelector('.gecis canvas')); await page.waitForTimeout(2300); await dur(page); await yaz(page, 'rontgenA'); });
test('al rontgenB', async ({ page }) => { await ac(page, '/hesap/'); await page.waitForTimeout(1500); await ikinci(page); await git(page, 'kart'); await page.waitForURL(/kart/, { timeout: 30000 }); await page.waitForTimeout(2500); await yaz(page, 'rontgenB'); });
for (const ad of KARE) for (let i = 0; i < 3; i++) test(`p ${ad} ${i}`, () => { const b = existsSync('/tmp/kare-' + ad) ? readFileSync('/tmp/kare-' + ad, 'utf8') : ''; if (b.length > i * PARCA) throw new Error(`KARE ${ad} ${i} ${b.slice(i * PARCA, (i + 1) * PARCA)} SON`); });
