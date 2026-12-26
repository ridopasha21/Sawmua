// GEÇİCİ: internetsiz açılış neden ara sıra düşüyor?
import { test } from './ortak.js';
for (let i = 0; i < 16; i++) test('çevrimdışı ' + i, async ({ page, context }) => {
  const iz = [], bas = Date.now(), yaz = x => iz.push((Date.now() - bas) + ' ' + x);
  if (i % 2) await (await context.newCDPSession(page)).send('Emulation.setCPUThrottlingRate', { rate: 4 });
  page.on('requestfailed', r => yaz('KALDI ' + r.url().split('/').slice(-2).join('/') + ' ' + r.failure()?.errorText)); page.on('pageerror', e => yaz('HATA ' + e.message)); page.on('console', m => yaz('K ' + m.text().slice(0, 150)));
  await page.goto('/akademi/#/'); await page.locator('.ak-bolum').first().waitFor(); yaz('acik'); await page.evaluate(() => navigator.serviceWorker.ready);
  await page.waitForFunction(async () => (await caches.match(new URL('../data/akademi/sorular/5607.json', location.href))) !== undefined); yaz('kasada');
  await context.setOffline(true); await page.goto('/akademi/#/ders/5607/suc'); yaz('gitti'); await page.reload(); yaz('yenilendi');
  const tamam = await page.getByRole('heading', { name: 'Kaçakçılık suçları', level: 1 }).waitFor({ timeout: 6000 }).then(() => true, () => false);
  if (tamam) return;
  const durum = await page.evaluate(async () => { const l = []; for (const k of await caches.keys()) for (const r of await (await caches.open(k)).keys()) l.push(r.url.split('/').slice(-2).join('/')); return [navigator.serviceWorker.controller?.state, document.querySelector('#ekran').innerText.slice(0, 160).replaceAll('\n', ' '), l.join(' ')]; });
  throw new Error('OLCUM x' + (i % 2 ? 4 : 1) + ' ' + (iz.join(' ; ') + ' || ' + durum.join(' | ')).slice(0, 3000));
});
