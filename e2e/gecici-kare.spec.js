import { writeFileSync, readFileSync, existsSync } from 'node:fs';
import { test } from './ortak.js';
// Geçici: kareleri hata iletisi olarak gösterir; onaydan önce kaldırılır.
test.describe.configure({ mode: 'default', timeout: 60000 });
const ac = async (page, yol) => { await page.addInitScript(() => { delete window.sahneKapali; }); await page.setViewportSize({ width: 390, height: 780 }); await page.goto(yol); };
const PARCA = 3600, KARE = ['acikA', 'acikB', 'koyuA', 'sahne'];
const yaz = async (page, ad) => {
  const s = await page.screenshot({ type: 'jpeg', quality: 70 });
  const b = await page.evaluate(async v => { const i = new Image(); i.src = 'data:image/jpeg;base64,' + v; await i.decode(); const c = document.createElement('canvas'), k = 230 / i.width; c.width = 230; c.height = i.height * k; const x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(i, 0, 0, c.width, c.height); let q = .6, u; do { u = c.toDataURL('image/webp', q); q -= .08; } while (u.length > 10600 && q > .05); return u.split(',')[1]; }, s.toString('base64'));
  writeFileSync('/tmp/kare-' + ad, b);
};
const git = (page, b) => page.evaluate(b => document.querySelector(`a[href="../${b}/"]`).click(), b), dur = page => page.evaluate(() => { for (let i = 0; i < 9999; i++) clearTimeout(i); });
const ikinci = page => page.addInitScript(() => addEventListener('pagereveal', e => { e.viewTransition?.ready.then(() => document.getAnimations().forEach(a => { a.pause(); a.currentTime = 420; })); }));
const zaman = (page, t) => page.addInitScript(t => addEventListener('pagereveal', e => { e.viewTransition?.ready.then(() => document.getAnimations().forEach(a => { a.pause(); a.currentTime = t; })); }), t);
for (const [ad, t, koyu] of [['acikA', 380, 0], ['acikB', 600, 0], ['koyuA', 480, 1]]) test('al ' + ad, async ({ page }) => { if (koyu) await page.emulateMedia({ colorScheme: 'dark' }); await ac(page, '/kart/'); if (koyu) await page.evaluate(() => document.documentElement.dataset.theme = 'dark'); await page.waitForTimeout(1500); await zaman(page, t); await git(page, 'hesap'); await page.waitForURL(/hesap/, { timeout: 40000 }); await page.waitForTimeout(2500); await yaz(page, ad); });
test('al sahne', async ({ page }) => { await ac(page, '/hesap/'); const r = await page.evaluate(async () => { const m = await import('/modules/gecis-dunya.js'), t0 = performance.now(), c = document.createElement('canvas'), f = m.dunya(c, innerWidth, innerHeight, 2), t1 = performance.now(), l = []; for (const s of [1, 2, 3, 4, 5, 6, 7]) { const t = performance.now(); f(s); c.getContext('2d').getImageData(0, 0, 1, 1); l.push(performance.now() - t | 0); } f(5.2); c.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;z-index:99'; document.body.append(c); return `kurulum ${t1 - t0 | 0} kareler ${l}`; }); await yaz(page, 'sahne'); throw new Error('YENILE ' + r); });
for (const ad of KARE) for (let i = 0; i < 5; i++) test(`p ${ad} ${i}`, () => { const b = existsSync('/tmp/kare-' + ad) ? readFileSync('/tmp/kare-' + ad, 'utf8') : ''; if (b.length > i * PARCA) throw new Error(`KARE ${ad} ${i} ${b.slice(i * PARCA, (i + 1) * PARCA)} SON`); });
