import { test, expect } from './ortak.js';

test('Araştırma: vergi dayanağındaki madde atfı ve rehber atfı metni yerinde açar', async ({ page }) => {
  const hatalar = [];
  page.on('pageerror', e => hatalar.push(e.message));
  await page.goto('/kart/?gtip=240220900018#tum-bilgiler');
  const kk = page.locator('[data-ref="KKDF:m.4"]').first();
  await expect(kk).toBeAttached({ timeout: 15000 });
  await kk.evaluate(x => x.closest('details')?.setAttribute('open', ''));
  await kk.click();
  await expect(page.locator('.atif-panel[data-ref="KKDF:m.4"] .resmi-metin-govde')).toContainText('% 6');
  const r = page.locator('[data-ref="KDV:m.21"]').first();
  await r.evaluate(x => x.closest('details')?.setAttribute('open', ''));
  await r.click();
  await expect(page.locator('.atif-panel[data-ref="KDV:m.21"]')).toContainText('İthalatta, verginin matrahı');
  expect(hatalar).toEqual([]);
});
