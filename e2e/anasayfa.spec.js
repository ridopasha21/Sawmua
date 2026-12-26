import { test, expect } from './ortak.js';

test('Kullanım anlatımı kendiliğinden ilerler, durdurulur, adım ve iş seçilir', async ({ page }) => {
  await page.goto('/');
  const kutu = page.getByRole('region', { name: 'Nasıl kullanılır?' }), hesap = page.locator('#sahne-hesap');
  await kutu.scrollIntoViewIfNeeded();
  await expect(hesap).toHaveAttribute('data-adim', '2', { timeout: 8000 });
  await kutu.getByRole('button', { name: 'Durdur' }).click();
  await expect(kutu.getByRole('button', { name: 'Oynat' })).toBeVisible();
  await kutu.getByRole('button', { name: /Sonucu al/ }).click();
  await expect(hesap).toHaveAttribute('data-adim', '4');
  await expect(hesap.locator('.e-sonuc')).toHaveCSS('opacity', '1');
  await kutu.getByRole('tab', { name: 'Vergi hesapla' }).press('ArrowRight');
  await expect(kutu.getByRole('tab', { name: 'Kod araştır' })).toBeFocused();
  await expect(hesap).toBeHidden();
  await kutu.getByRole('tab', { name: 'KEMT hazırla' }).click();
  await kutu.getByRole('link', { name: 'KEMT varakasını aç' }).click();
  await expect(page).toHaveURL(/\/kemt\/$/);
});

test('Hareketi azalt açıkken anlatım oynamaz ve bütün adımlar görünür', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await page.locator('#nasil').scrollIntoViewIfNeeded();
  await page.waitForTimeout(3200);
  await expect(page.locator('#sahne-hesap')).toHaveAttribute('data-adim', '4');
  await expect(page.locator('#sahne-hesap .e-sonuc')).toHaveCSS('opacity', '1');
});

test('Dar telefonda geniş yazı tipiyle de örnek ekranlar taşmaz', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 720 });
  await page.goto('/');
  // Yazı tipi cihazdan cihaza değişir; harf aralığı geniş bir yazı tipini taklit eder.
  await page.addStyleTag({ content: '*{letter-spacing:2px!important}' });
  for (const ad of ['hesap', 'kart', 'kemt']) {
    await page.locator(`#sekme-${ad}`).click();
    const tasan = await page.locator('.anlatim-sahne:visible .ekran').evaluate(ekran => {
      const sinir = ekran.getBoundingClientRect().right + .5;
      return [...ekran.querySelectorAll('*')].filter(el => el.getBoundingClientRect().right > sinir).map(el => el.className || el.tagName);
    });
    expect(tasan, ad).toEqual([]);
  }
  expect(await page.locator('#workspace').evaluate(el => el.scrollWidth <= el.clientWidth)).toBeTruthy();
});

test('Her işin maskotu ayrı, duruşu adıma uyar; ekran okuyucuya okunmaz', async ({ page }) => {
  await page.goto('/');
  const maskot = ad => page.locator(`#nasil [data-maskot="${ad}"]`), git = (is, adim) => page.locator(`#sahne-${is} [data-git="${adim}"]`).click();
  await expect(page.locator('.maskot[aria-hidden="true"]')).toHaveCount(3);
  await git('hesap', 3);
  await expect(maskot('hesap').locator('.m-kol')).toHaveCSS('rotate', '-106deg');
  await expect(maskot('hesap').locator('.m-damga')).toHaveCSS('opacity', '0');
  await git('hesap', 4);
  await expect(maskot('hesap').locator('.m-damga')).toHaveCSS('opacity', '1');
  for (const ad of ['kart', 'kemt', 'hesap']) {
    await page.locator(`#sekme-${ad}`).click();
    await expect(page.locator('#nasil .maskot:visible')).toHaveCount(1);
    await expect(maskot(ad)).toBeVisible();
  }
  await page.locator('#sekme-kemt').click();
  await git('kemt', 4);
  await expect(maskot('kemt').locator('.m-iz')).toHaveCSS('opacity', '1');
});

test('“Ne yapmak istiyorsun?” işe götürür; Muayene satırı kapalı başlığı açar', async ({ page }) => {
  for (const [genislik, yukseklik] of [[320, 640], [390, 844], [1280, 800]]) {
    await page.setViewportSize({ width: genislik, height: yukseklik });
    await page.goto('/');
    const satirlar = page.getByRole('region', { name: 'Ne yapmak istiyorsun?' }).getByRole('link');
    await expect(satirlar).toHaveCount(8);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), String(genislik)).toBeTruthy();
    for (const kutu of await satirlar.evaluateAll(l => l.map(a => a.getBoundingClientRect().height))) expect(kutu).toBeGreaterThanOrEqual(44);
  }
  await expect(page.locator('.mua-grup')).not.toHaveAttribute('open', '');
  await page.getByRole('link', { name: 'Muayene yapıyorum' }).click();
  await expect(page.locator('.mua-grup')).toHaveAttribute('open', '');
  await expect(page.locator('.mua-grup a[href="./kemt/"]')).toBeVisible();
  await page.goto('/');
  await page.getByRole('link', { name: 'Yabancı plakalı araçla geliyorum' }).click();
  await expect(page).toHaveURL(/\/tasit\/#kim$/);
  await expect(page.getByRole('tab', { name: 'Kim Getirebilir / Getiremez' })).toHaveAttribute('aria-selected', 'true');
});
