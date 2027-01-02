import { test, expect } from './ortak.js';

for (const width of [390, 1366]) {
  test('Vergi Masası → GTİP kartı · 2027/18 · ' + width, async ({ page }, info) => {
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
    await page.setViewportSize({width, height: 844});
    await page.clock.setFixedTime(new Date('2027-01-02T12:00:00+03:00'));
    await page.goto('/hesap/');
    await page.locator('#kalem [name=gtip]').fill('640110000000');
    await page.getByText('Araştırma’da aç', {exact:true}).click();
    await page.locator('a.view-tumu').first().click();
    const row = page.locator('#belgeler .onlem-satir').filter({hasText:'Ürün güvenliği ve denetimi'});
    await row.waitFor({state:'attached', timeout:15000});
    for (const metin of ['(2027/18)', 'Ek-1, sıra 201', 'fitalat', 'Metalden koruyucu burunlu', '20 iş günü', '28.02.2027']) {
      await expect(row).toContainText(metin);
    }
    await expect(row).not.toContainText('(2026/18)');
    await expect(row.getByRole('link',{name:/2027\/18/})).toHaveAttribute('href',/20261231M4-44[.]pdf$/);
    for (const theme of ['light','dark']) {
      await page.evaluate(t => document.documentElement.dataset.theme = t, theme);
      await expect(row).toBeVisible();
      await row.screenshot({path:info.outputPath(theme+'.png')});
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    }
    expect(errors).toEqual([]);
  });
}

test('Tarihli kart · ayakkabı arşivi ve 2027/18 başvuru sınırı', async ({page})=>{
  const row=page.locator('#belgeler .onlem-satir').filter({hasText:'Ürün güvenliği ve denetimi'});
  for(const tarih of ['2026-12-31','2027-02-28','2027-03-01']) {
    await page.goto('/kart/?gtip=640110000000&tarih='+tarih+'#tum-bilgiler');
    await expect(row).toContainText('('+tarih.slice(0,4)+'/18)',{timeout:15000});
    if(tarih==='2027-03-01') await expect(row).toContainText('Yeni başvurular için süre doldu');
    else await expect(row).not.toContainText('Yeni başvurular için süre doldu');
  }
});

test('Sörf · koruyucu ayakkabının iki denetimi birlikte görünür', async ({page})=>{
  await page.clock.setFixedTime(new Date('2027-01-02T12:00:00+03:00'));
  await page.goto('/sorf/#64');
  const row=page.locator('.sorf-satir',{hasText:'6401.10.00.00.00'});
  await expect(row.locator('.sorf-rozet',{hasText:'2027/18'})).toContainText('2027/11',{timeout:20000});
});
