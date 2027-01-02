import { test, expect } from './ortak.js';

test('Vergi Masası · 2024–2026: hurdada KDV boş kalır, istisna açıklanır; düzeltilen oran dolar', async ({ page }) => {
  await page.goto('/hesap/');
  await page.locator('#ek-alan summary').click();
  const kod = page.locator('#kalem [name=gtip]');
  const oran = page.getByLabel('KDV oranı (%)', { exact:true });
  await page.locator('#kalem [name=kiymet]').fill('10000');
  for (const tarih of ['2024-12-02', '2025-06-30', '2026-12-31']) {
    await page.locator('#kalem [name=tarih]').fill(tarih);
    for (const [d, beklenen] of [['550340000011','20'],['720449100000',''],['391510100000',''],['470710000000',''],['420292150000','20'],['590210100000',''],['271119000011','20'],['490199000011',''],['870191100000',''],['294200000029',''],['530110000000',''],['281410000000','']]) {
      await kod.fill(d);
      await expect(oran).toHaveValue(beklenen);
    }
    await kod.fill('590220100000');
    await expect(oran).toHaveValue('');
    await page.getByRole('button', { name:/özelgedeki ürün dışındaki mensucat/ }).click();
    await expect(oran).toHaveValue('10');
    await page.getByRole('button', { name:/otomobil lastiği kord bezi/ }).click();
    await expect(oran).toHaveValue('20');
    await kod.fill('420212500000');
    await expect(oran).toHaveValue('');
    await page.getByRole('button', { name:/Bavul, valiz veya çanta/ }).click();
    await expect(oran).toHaveValue('10');
    await kod.fill('740400100000');
    await expect(page.locator('#vergiler')).toContainText('ithali KDV’den istisnadır');
  }
});
