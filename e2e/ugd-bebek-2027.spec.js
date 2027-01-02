import { test, expect } from './ortak.js';

for (const width of [390, 1366]) {
  test('Vergi Masası → GTİP kartı · 2027/17 · ' + width, async ({ page }, info) => {
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
    await page.setViewportSize({width, height: 844});
    await page.clock.setFixedTime(new Date('2027-01-02T12:00:00+03:00'));
    await page.goto('/hesap/');
    await page.locator('#kalem [name=gtip]').fill('392410000021');
    await page.getByText('Araştırma’da aç', {exact:true}).click();
    await page.locator('a.view-tumu').first().click();
    const row = page.locator('#belgeler .onlem-satir').filter({hasText:'Ürün güvenliği ve denetimi'});
    await row.waitFor({state:'attached', timeout:15000});
    for (const metin of ['(2027/17)', 'Ek-2, sıra 8', 'AB Uygunluk Beyanı', 'Biberonlar', '20 iş günü', '28.02.2027']) {
      await expect(row).toContainText(metin);
    }
    await expect(row).not.toContainText('(2026/17)');
    await expect(row.getByRole('link',{name:/2027\/17/})).toHaveAttribute('href',/20261231M4-43.pdf$/);
    for (const theme of ['light','dark']) {
      await page.evaluate(t => document.documentElement.dataset.theme = t, theme);
      await expect(row).toBeVisible();
      await row.screenshot({path:info.outputPath(theme+'.png')});
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    }
    expect(errors).toEqual([]);
  });
}

test('Tarihli kart · biberon arşivi ve 2027/17 başvuru sınırı', async ({page})=>{
  const row=page.locator('#belgeler .onlem-satir').filter({hasText:'Ürün güvenliği ve denetimi'});
  for(const tarih of ['2026-12-31','2027-02-28','2027-03-01']) {
    await page.goto('/kart/?gtip=392410000021&tarih='+tarih+'#tum-bilgiler');
    await expect(row).toContainText('('+tarih.slice(0,4)+'/17)',{timeout:15000});
    if(tarih==='2027-03-01') await expect(row).toContainText('yeni başvuru süresi doldu');
    else await expect(row).not.toContainText('yeni başvuru süresi doldu');
  }
});
