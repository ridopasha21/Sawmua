import { test, expect } from './ortak.js';

for (const width of [390, 1366]) {
  test('Vergi Masası → GTİP kartı · 2027/14 · ' + width, async ({ page }, info) => {
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
    await page.setViewportSize({width, height: 844});
    await page.clock.setFixedTime(new Date('2027-01-02T12:00:00+03:00'));
    await page.goto('/hesap/');
    await page.locator('#kalem [name=gtip]').fill('721499790011');
    await page.getByText('Araştırma’da aç', {exact:true}).click();
    await page.locator('a.view-tumu').first().click();
    const row = page.locator('#belgeler .onlem-satir').filter({hasText:'Ürün güvenliği ve denetimi'});
    await row.waitFor({state:'attached', timeout:15000});
    for (const metin of ['(2027/14)', 'Ek-1 · CE', 'Ek-2 · CE', 'TS EN ISO 4957', '20 iş günü', '28.02.2027']) {
      await expect(row).toContainText(metin);
    }
    await expect(row).not.toContainText('(2026/14)');
    await expect(row.getByRole('link',{name:/2027\/14/})).toHaveAttribute('href',/20261231M4-40.pdf$/);
    for (const theme of ['light','dark']) {
      await page.evaluate(t => document.documentElement.dataset.theme = t, theme);
      await expect(row).toBeVisible();
      await row.screenshot({path:info.outputPath(theme+'.png')});
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    }
    expect(errors).toEqual([]);
  });

  test('ÜGD 2027/14 · arşiv, silindirler ve liste dışı kod · ' + width, async ({ page }) => {
    await page.setViewportSize({width, height: 844});
    const row = page.locator('#belgeler .onlem-satir').filter({hasText:'Ürün güvenliği ve denetimi'});
    test.setTimeout(60000);
    const yukle = async url => { await page.goto(url); await row.waitFor({state:"attached", timeout:15000}); };
    const kart = (k, t) => yukle('/kart/?gtip='+k+'&tarih='+t+'#tum-bilgiler');
    await kart('252329000011','2026-12-31');
    await expect(row).toContainText('2026/14');
    await expect(row).not.toContainText('2027/14');
    await kart('830160000019','2027-12-31');
    await expect(row).toContainText('yalnızca kilidi olmayan silindirler');
    await expect(row).not.toContainText('PDDDS');
    await kart('850610110000','2027-01-01');
    await expect(row).toContainText('(2027/15)');
    await expect(row).not.toContainText('(2027/14)');
  });
}
