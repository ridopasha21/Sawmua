import { writeFileSync, readFileSync, existsSync } from 'node:fs';
import { test } from './ortak.js';
// Geçici: kareleri hata iletisi olarak gösterir; onaydan önce kaldırılır.
test.describe.configure({ mode: 'default', timeout: 60000 });
const ac = async (page, yol, en = 390, boy = 664) => { await page.addInitScript(() => { delete window.sahneKapali; let n = 0; const f = () => { n++; requestAnimationFrame(f); }; requestAnimationFrame(f); window.kareSay = () => n; }); await page.setViewportSize({ width: en, height: boy }); await page.goto(yol); };
const PARCA = 3600, KARE = ['gemi', 'son', 'bitti'];
const yaz = async (page, ad) => {
  const s = await page.screenshot({ type: 'jpeg', quality: 60 });
  const b = await page.evaluate(async v => { const i = new Image(); i.src = 'data:image/jpeg;base64,' + v; await i.decode(); const c = document.createElement('canvas'), k = 230 / i.width; c.width = 230; c.height = i.height * k; const x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(i, 0, 0, c.width, c.height); let q = .6, u; do { u = c.toDataURL('image/webp', q); q -= .08; } while (u.length > 10600 && q > .05); return u.split(',')[1]; }, s.toString('base64'));
  writeFileSync('/tmp/kare-' + ad, b);
};
test('al gemi', async ({ page }) => { await ac(page, '/', 640, 400); await page.waitForTimeout(6200); await yaz(page, 'gemi'); });
test('al son', async ({ page }) => { await ac(page, '/'); await page.waitForTimeout(3500); await page.evaluate(() => { let n = 0; const r = requestAnimationFrame.bind(window); window.requestAnimationFrame = f => document.querySelector('.donuyor') && ++n > 34 ? 0 : r(f); }); await page.keyboard.press('Escape'); await page.waitForTimeout(4000); await yaz(page, 'son'); });
test('al bitti', async ({ page }) => { await ac(page, '/'); await page.waitForTimeout(3000); await page.keyboard.press('Escape'); await page.waitForFunction(() => document.querySelector('.yolculuk.bitti'), null, { polling: 5 }); await page.evaluate(() => document.getAnimations().forEach(a => { a.pause(); a.currentTime = 60; })); await yaz(page, 'bitti'); });
for (const ad of KARE) for (let i = 0; i < 3; i++) test(`p ${ad} ${i}`, () => { const b = existsSync('/tmp/kare-' + ad) ? readFileSync('/tmp/kare-' + ad, 'utf8') : ''; if (b.length > i * PARCA) throw new Error(`KARE ${ad} ${i} ${b.slice(i * PARCA, (i + 1) * PARCA)} SON`); });
