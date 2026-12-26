import { writeFileSync, readFileSync, existsSync } from 'node:fs';
import { test } from './ortak.js';
// Geçici: kareleri hata iletisi olarak gösterir; onaydan önce kaldırılır.
test.describe.configure({ mode: 'default', timeout: 60000 });
const ac = async (page, yol) => { await page.addInitScript(() => { delete window.sahneKapali; }); await page.setViewportSize({ width: 390, height: 780 }); await page.goto(yol); };
const PARCA = 3600, KARE = ['dunyaB'];
const yaz = async (page, ad) => {
  const s = await page.screenshot({ type: 'jpeg', quality: 70 });
  const b = await page.evaluate(async v => { const i = new Image(); i.src = 'data:image/jpeg;base64,' + v; await i.decode(); const c = document.createElement('canvas'), k = 260 / i.width; c.width = 260; c.height = i.height * k; const x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(i, 0, 0, c.width, c.height); let q = .6, u; do { u = c.toDataURL('image/webp', q); q -= .08; } while (u.length > 10600 && q > .05); return u.split(',')[1]; }, s.toString('base64'));
  writeFileSync('/tmp/kare-' + ad, b);
};
const git = (page, b) => page.evaluate(b => document.querySelector(`a[href="../${b}/"]`).click(), b), dur = page => page.evaluate(() => { for (let i = 0; i < 9999; i++) clearTimeout(i); });
test('al dunyaB', async ({ page }) => { const l = [];
  for (const [from, to] of [['kart', 'hesap'], ['mevzuat', 'akademi'], ['hesap', 'kart']]) {
  await ac(page, '/' + from + '/'); await page.waitForTimeout(1500);
  await page.addInitScript(() => addEventListener('pagereveal', e => { const v = e.viewTransition, t = performance.now(); sessionStorage.v = 'reveal ' + (v ? 'var' : 'yok') + ' ' + (t | 0); v?.ready.then(() => { const a = document.getAnimations(); sessionStorage.v += ' ready ' + (performance.now() | 0) + ' ' + a.map(x => x.animationName + x.effect.pseudoElement).join(); if (!window.dur) { window.dur = 1; a.forEach(x => { x.pause(); x.currentTime = 340; }); } }, h => { sessionStorage.v += ' ret ' + h.message; }); v?.finished.then(() => { sessionStorage.v += ' bitti ' + (performance.now() | 0); }); }));
  await git(page, to); await page.waitForTimeout(3600); if (to === 'hesap') await yaz(page, 'dunyaB'); await page.waitForTimeout(600); l.push(to + ': ' + await page.evaluate(() => sessionStorage.v)); }
  throw new Error('YENILE ' + l.join(' || ')); });
for (const ad of KARE) for (let i = 0; i < 3; i++) test(`p ${ad} ${i}`, () => { const b = existsSync('/tmp/kare-' + ad) ? readFileSync('/tmp/kare-' + ad, 'utf8') : ''; if (b.length > i * PARCA) throw new Error(`KARE ${ad} ${i} ${b.slice(i * PARCA, (i + 1) * PARCA)} SON`); });
