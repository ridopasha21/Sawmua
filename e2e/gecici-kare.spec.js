import { writeFileSync, readFileSync, existsSync } from 'node:fs';
import { test } from './ortak.js';
// Geçici: kareleri hata iletisi olarak gösterir; onaydan önce kaldırılır.
test.describe.configure({ mode: 'default', timeout: 60000 });
const ac = async (page, yol) => { await page.addInitScript(() => { delete window.sahneKapali; }); await page.setViewportSize({ width: 390, height: 780 }); await page.goto(yol); };
const PARCA = 3600, KARE = ['dunyaA', 'rontgenA', 'rontgenB'];
const yaz = async (page, ad) => {
  const s = await page.screenshot({ type: 'jpeg', quality: 70 });
  const b = await page.evaluate(async v => { const i = new Image(); i.src = 'data:image/jpeg;base64,' + v; await i.decode(); const c = document.createElement('canvas'), k = 230 / i.width; c.width = 230; c.height = i.height * k; const x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(i, 0, 0, c.width, c.height); let q = .6, u; do { u = c.toDataURL('image/webp', q); q -= .08; } while (u.length > 10600 && q > .05); return u.split(',')[1]; }, s.toString('base64'));
  writeFileSync('/tmp/kare-' + ad, b);
};
const git = (page, b) => page.evaluate(b => document.querySelector(`a[href="../${b}/"]`).click(), b), dur = page => page.evaluate(() => { for (let i = 0; i < 9999; i++) clearTimeout(i); });
const ikinci = page => page.addInitScript(() => addEventListener('pagereveal', e => { e.viewTransition?.ready.then(() => document.getAnimations().forEach(a => { a.pause(); a.currentTime = 420; })); }));
test('al dunyaA', async ({ page }) => { await ac(page, '/kart/'); await page.waitForTimeout(1500); await git(page, 'hesap'); await page.waitForTimeout(2300); await dur(page); await yaz(page, 'dunyaA'); });
test('al rontgenA', async ({ page }) => { await ac(page, '/hesap/'); await page.waitForTimeout(1500);
  const r = await page.evaluate(async () => { const m = await import('/modules/gecis-rontgen.js'), y = new Image(); y.src = '/ay.webp'; await y.decode(); const t0 = performance.now(), c = document.createElement('canvas'), f = m.rontgen(c, innerWidth, innerHeight, 2, { ay: y }), t1 = performance.now(), l = []; for (const s of [0, .5, 1, 1.4, 1.7, 1.9, 2, 2.1]) { const t = performance.now(); f(s); l.push(performance.now() - t | 0); } c.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;z-index:99'; document.body.append(c); return `kurulum ${t1 - t0 | 0} kareler ${l}`; });
  await yaz(page, 'rontgenA'); throw new Error('YENILE ' + r); });
test('al rontgenB', async ({ page }) => { await ac(page, '/hesap/'); await page.waitForTimeout(1500); await ikinci(page); await git(page, 'kart'); await page.waitForURL(/kart/, { timeout: 30000 }); await page.waitForTimeout(2500); await yaz(page, 'rontgenB'); });
for (const ad of KARE) for (let i = 0; i < 5; i++) test(`p ${ad} ${i}`, () => { const b = existsSync('/tmp/kare-' + ad) ? readFileSync('/tmp/kare-' + ad, 'utf8') : ''; if (b.length > i * PARCA) throw new Error(`KARE ${ad} ${i} ${b.slice(i * PARCA, (i + 1) * PARCA)} SON`); });
