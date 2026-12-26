import { writeFileSync, readFileSync, existsSync } from 'node:fs';
import { test } from './ortak.js';
// GEÇİCİ: açılışın karelerini hata iletisi olarak gösterir; birleşmeden silinir.
test.describe.configure({ mode: 'default', timeout: 60000 });
const L = [];
for (const koyu of [0, 1]) test('kare al ' + koyu, async ({ page }) => {
  await page.addInitScript(() => { delete window.sahneKapali; });
  await page.addInitScript(k => { if (k) localStorage.setItem('saw-gumruk-theme', 'dark'); addEventListener('pagereveal', e => e.viewTransition?.ready.then(() => { window.G = document.getAnimations(); G.forEach(a => a.pause()); })); }, koyu);
  await page.setViewportSize({ width: 390, height: 844 }); await page.goto('/mevzuat/'); await page.waitForTimeout(3000);
  await page.evaluate(() => document.querySelector('a[href="../kart/"]').click()); await page.waitForTimeout(150); const l = [await page.screenshot({ type: 'jpeg', quality: 80 })];
  await page.waitForURL(/kart/); await page.waitForTimeout(1500);
  for (const t of koyu ? [170] : [90, 170, 260]) { await page.evaluate(t => G.forEach(a => { a.currentTime = t; }), t); l.push(await page.screenshot({ type: 'jpeg', quality: 80 })); }
  L.push(...l.map(b => b.toString('base64'))); if (!koyu) return writeFileSync('/tmp/kare-l', JSON.stringify(L));
  const hepsi = L.length === 6 ? L : [...JSON.parse(readFileSync('/tmp/kare-l', 'utf8')), ...L.slice(-2)];
  writeFileSync('/tmp/kare-acilis', await page.evaluate(async l => { const W = 150, H = 325, c = document.createElement('canvas'); c.width = W * l.length; c.height = H; const x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; for (const [i, b] of l.entries()) { const m = new Image(); m.src = 'data:image/jpeg;base64,' + b; await m.decode(); x.drawImage(m, i * W, 0, W, H); } let q = .6, u; do { u = c.toDataURL('image/webp', q); q -= .06; } while (u.length > 17000 && q > .05); return u.split(',')[1]; }, hepsi));
});
for (let i = 0; i < 5; i++) test(`p ${i}`, () => { const b = existsSync('/tmp/kare-acilis') ? readFileSync('/tmp/kare-acilis', 'utf8') : ''; if (b.length > i * 3600) throw new Error(`KARE acilis ${i} ${b.slice(i * 3600, (i + 1) * 3600)} SON`); });
