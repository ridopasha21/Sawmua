import { test, expect } from './ortak.js';

// 2025 tarihli işlem: oranlar o yılın kayıtlarından gelir, güncel hâli olan listeler 2025 için sonuç vermez.
test('Araştırma: 2025 tarihinde o yılın oranı, ülke sütunu ve ek mali yükümlülük açıklaması görünür', async ({ page }) => {
  const hatalar = []; page.on('pageerror', e => hatalar.push(e.message));
  await page.goto('/kart/?gtip=151211910000&tarih=2025-09-21');
  await expect(page.locator('#vergiler dd').first()).toContainText('%36');
  await expect(page.locator('#vergiler')).toContainText('Menşe ABD ise');
  await page.locator('#tarih').fill('2025-10-01');
  await expect(page.locator('#vergiler dd').first()).toContainText('%30');
  await expect(page.locator('#vergiler')).not.toContainText('Menşe ABD ise');
  expect(hatalar).toEqual([]);
});
