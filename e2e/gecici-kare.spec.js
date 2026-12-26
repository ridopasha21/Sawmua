import { writeFileSync, readFileSync, existsSync } from 'node:fs';
import { test } from './ortak.js';
// Geçici: kareleri hata iletisi olarak gösterir; onaydan önce kaldırılır.
test.describe.configure({ mode: 'default', timeout: 60000 });
const ac = async (page, yol, en = 390, boy = 664) => { await page.addInitScript(() => { delete window.sahneKapali; let n = 0; const f = () => { n++; requestAnimationFrame(f); }; requestAnimationFrame(f); window.kareSay = () => n; }); await page.setViewportSize({ width: en, height: boy }); await page.goto(yol); };
const PARCA = 3600, KARE = ['cekici', 'gecis', 'varis'];
const yaz = async (page, ad) => {
  const s = await page.screenshot({ type: 'jpeg', quality: 60 });
  const b = await page.evaluate(async v => { const i = new Image(); i.src = 'data:image/jpeg;base64,' + v; await i.decode(); const c = document.createElement('canvas'), k = 230 / i.width; c.width = 230; c.height = i.height * k; const x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(i, 0, 0, c.width, c.height); let q = .6, u; do { u = c.toDataURL('image/webp', q); q -= .08; } while (u.length > 10600 && q > .05); return u.split(',')[1]; }, s.toString('base64'));
  writeFileSync('/tmp/kare-' + ad, b);
};
test('al cekici', async ({ page }) => { await ac(page, '/'); await page.waitForTimeout(2600); await yaz(page, 'cekici'); });
test('al gecis', async ({ page }) => { await ac(page, '/mevzuat/'); await page.waitForTimeout(1500); await page.locator('a[href="../kart/"]:visible').first().click({ noWaitAfter: true }); await page.evaluate(() => { for (let i = 0; i < 9999; i++) clearTimeout(i); document.getAnimations().forEach(a => { a.pause(); a.currentTime = 330; }); }); await yaz(page, 'gecis'); });
test('al varis', async ({ page }) => { await ac(page, '/mevzuat/'); await page.waitForTimeout(1500); await page.addInitScript(() => addEventListener('pagereveal', e => { window.vt = !!e.viewTransition; e.viewTransition?.ready.then(() => { const h = document.getAnimations(); window.vtler = h.map(a => a.effect.pseudoElement + ':' + a.animationName); h.forEach(a => { a.pause(); a.currentTime = 260; }); }); })); await page.locator('a[href="../kart/"]:visible').first().click({ noWaitAfter: true }); await page.waitForTimeout(3500); writeFileSync('/tmp/bilgi', JSON.stringify(await page.evaluate(() => [location.pathname, window.vt, window.vtler]))); await yaz(page, 'varis'); });
test('yenile', async ({ page }) => {
  const log = []; page.on('console', m => log.push(m.text().slice(0, 200))); page.on('pageerror', e => log.push('HATA ' + e.message));
  await page.addInitScript(() => { const ek = DOMTokenList.prototype.remove; window.iz = []; DOMTokenList.prototype.remove = function (...a) { if (this === document.documentElement.classList) window.iz.push(Math.round(performance.now()) + ' -' + a.join()); return ek.apply(this, a); }; });
  await ac(page, '/'); await page.waitForTimeout(2000); await page.keyboard.press('Escape'); await page.locator('.yolculuk').waitFor({ state: 'detached', timeout: 20000 });
  await page.reload(); const o = []; for (let i = 0; i < 5; i++) { o.push(await page.evaluate(() => [Math.round(performance.now()), document.documentElement.className, document.querySelectorAll('.yolculuk').length, window.kareSay(), window.iz])); await page.waitForTimeout(700); }
  const gl = await page.evaluate(() => !!document.createElement('canvas').getContext('webgl2'));
  throw new Error('YENILE ' + JSON.stringify({ o, gl, log }).slice(0, 2500) + (existsSync('/tmp/bilgi') ? readFileSync('/tmp/bilgi', 'utf8') : ''));
});
for (const ad of KARE) for (let i = 0; i < 3; i++) test(`p ${ad} ${i}`, () => { const b = existsSync('/tmp/kare-' + ad) ? readFileSync('/tmp/kare-' + ad, 'utf8') : ''; if (b.length > i * PARCA) throw new Error(`KARE ${ad} ${i} ${b.slice(i * PARCA, (i + 1) * PARCA)} SON`); });
