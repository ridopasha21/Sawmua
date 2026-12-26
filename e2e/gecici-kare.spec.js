import { writeFileSync, readFileSync, existsSync } from 'node:fs';
import { test } from './ortak.js';
// Geçici: kareleri hata iletisi olarak gösterir; onaydan önce kaldırılır.
test.describe.configure({ mode: 'default', timeout: 60000 });
const ac = async (page, yol) => { await page.addInitScript(() => { delete window.sahneKapali; }); await page.setViewportSize({ width: 390, height: 780 }); await page.goto(yol); };
const PARCA = 3600, KARE = [];
const yaz = async (page, ad) => {
  const s = await page.screenshot({ type: 'jpeg', quality: 70 });
  const b = await page.evaluate(async v => { const i = new Image(); i.src = 'data:image/jpeg;base64,' + v; await i.decode(); const c = document.createElement('canvas'), k = 260 / i.width; c.width = 260; c.height = i.height * k; const x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(i, 0, 0, c.width, c.height); let q = .6, u; do { u = c.toDataURL('image/webp', q); q -= .08; } while (u.length > 10600 && q > .05); return u.split(',')[1]; }, s.toString('base64'));
  writeFileSync('/tmp/kare-' + ad, b);
};
const git = (page, b) => page.evaluate(b => document.querySelector(`a[href="../${b}/"]`).click(), b), dur = page => page.evaluate(() => { for (let i = 0; i < 9999; i++) clearTimeout(i); });
const olc = async (page, ad, kur) => { const l = []; let t0 = 0; const t = () => t0 ? Date.now() - t0 : '-';
  page.on('pageerror', e => l.push('HATA ' + e.message.slice(0, 60))); page.on('request', r => { if (r.isNavigationRequest()) { t0 = Date.now(); l.push('|ist ' + new URL(r.url()).pathname); } }); page.on('domcontentloaded', () => l.push('dcl' + t())); page.on('load', () => l.push('load' + t()));
  page.on('console', m => { if (/^VT/.test(m.text())) l.push(m.text() + t()); });
  await page.addInitScript(() => addEventListener('pagereveal', e => { const v = e.viewTransition; console.log('VT ' + (v ? 'var ' : 'yok ')); v?.ready.then(() => console.log('VT hazir ')); v?.finished.then(() => console.log('VT bitti ')); }));
  if (kur) await kur(page);
  await ac(page, '/kart/'); for (const to of ['hesap', 'kart', 'hesap', 'kart', 'hesap']) { await page.waitForTimeout(1500); await git(page, to); await page.waitForTimeout(4500); }
  throw new Error('YENILE ' + ad + ' ' + l.join(' ')); };
test('olc asil', async ({ page }) => { await olc(page, 'asil'); });
test('olc dur', async ({ page }) => { await olc(page, 'dur', p => p.addInitScript(() => { const a = window.requestAnimationFrame; let bas = 0; window.requestAnimationFrame = f => { if (document.querySelector('.gecis-dunya')) { bas ||= performance.timeOrigin; window.sayac = (window.sayac || 0) + 1; } return a.call(window, f); }; setInterval(() => { const g = document.querySelector('.gecis-dunya'); if (g && !window.z) window.z = setTimeout(() => { window.requestAnimationFrame = () => 0; }, 1700); }, 30); })); });
test('olc ici', async ({ page }) => { await olc(page, 'ici', p => p.route(/\/(hesap|kart)\/$/, async r => { const y = await r.fetch(); await r.fulfill({ response: y, body: (await y.text()).replace('<head>', '<head><style>@view-transition{navigation:auto}</style>') }); })); });
for (const ad of KARE) for (let i = 0; i < 3; i++) test(`p ${ad} ${i}`, () => { const b = existsSync('/tmp/kare-' + ad) ? readFileSync('/tmp/kare-' + ad, 'utf8') : ''; if (b.length > i * PARCA) throw new Error(`KARE ${ad} ${i} ${b.slice(i * PARCA, (i + 1) * PARCA)} SON`); });
