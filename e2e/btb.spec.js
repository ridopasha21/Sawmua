import { test, expect } from './ortak.js';

test('Araştırma: BTB bölümü, gerekçe ve Bakanlık bağlantısı; görsel yalnız düğmeyle', async ({ page }) => {
  const hatalar = []; page.on('pageerror', e => hatalar.push(e.message));
  const gorsel = []; page.on('request', r => { if (r.url().includes('resim2.aspx')) gorsel.push(r.url()); });
  await page.route('**/resim2.aspx**', r => r.fulfill({ status: 200, contentType: 'image/svg+xml', body: '<svg xmlns="http://www.w3.org/2000/svg" width="10" height="10"/>' }));
  await page.goto('/kart/?gtip=401519000019#tum-bilgiler');
  await expect(page.locator('#btb-say')).toContainText('BTB');
  await page.locator('#btb-kap > summary').click();
  const kayit = page.locator('#btb .btb-kayit').first();
  await expect(kayit).toContainText('TR');
  await expect(kayit.locator('a')).toHaveAttribute('href', /uygulama\.gtb\.gov\.tr\/BTBBasvuru\/resim2\.aspx\?btbno=TR/);
  expect(gorsel).toEqual([]);
  await kayit.getByRole('button', { name: 'Görseli göster' }).click();
  await expect(kayit.locator('img')).toHaveCount(1);
  await expect.poll(() => gorsel.length).toBe(1);
  expect(hatalar).toEqual([]);
});

test('BTB: yürürlük sınırı ve tarama tarihi GTİP kartında ve araştırmada görünür', async ({ page }) => {
  const kod = '401519000019';
  await page.route('**/data/btb/index.json', route => route.fulfill({ json: {
    meta: { kontrol: '2026-12-21', tamTarama: true }, kodlar: { [kod]: 2 },
  } }));
  await page.route('**/data/btb/40.json', route => route.fulfill({ json: [
    ['TR160000260054', kod, '2026-12-11', 'Koruyucu eldiven', ''],
    ['TR340000250034', kod, '2025-01-27', 'Diğer eldiven', ''],
  ] }));
  await page.goto('/kart/?gtip=401519000019&tarih=2026-12-10#tum-bilgiler');
  await page.locator('#btb-kap > summary').click();
  const liste = page.locator('#btb');
  await expect(liste).toContainText('21.12.2026 tarihli Bakanlık geçerli kayıt taraması');
  await expect(liste).toContainText('tam BTB arşivi değildir');
  await expect(liste.getByText('TR340000250034', { exact: true })).toBeVisible();
  await expect(liste.getByText('TR160000260054', { exact: true })).toHaveCount(0);
  await page.locator('#tarih').fill('2026-12-11');
  await expect(liste.getByText('TR160000260054', { exact: true })).toBeVisible();
  await page.locator('#tarih').fill('2024-01-01');
  await expect(liste).toContainText('eşleşme bulunmadı');
  await expect(liste).not.toContainText('geçerli BTB yok');

  await page.goto('/gtip/');
  await page.locator('#tariff-date').fill('2026-12-10');
  await page.locator('#tariff-search').fill('401519000019');
  const btb = page.locator('#tariff-onlemler .onlem-satir').filter({ hasText: 'Bağlayıcı Tarife Bilgisi' });
  await expect(btb).toContainText('1 emsal kayıt');
  await page.locator('#tariff-date').fill('2026-12-11');
  await expect(btb).toContainText('2 emsal kayıt');
});

for (const width of [1280, 375]) {
  test(`BTB bağlantısı ağacı beklemez, fotoğraf hatası yeniden denenebilir (${width}px)`, async ({ page }) => {
    await page.clock.setFixedTime(new Date("2027-01-02T12:00:00+03:00"));
    await page.setViewportSize({ width, height: 800 });
    let istek = 0;
    await page.route('**/resim2.aspx**', route => ++istek === 1 ? route.abort() :
      route.fulfill({ contentType: 'image/svg+xml', body: '<svg xmlns="http://www.w3.org/2000/svg" width="10" height="10"/>' }));
    const agac = page.waitForRequest('**/tarife/agac/40.json');
    await page.route('**/tarife/agac/40.json', () => {});
    await page.goto('/kart/?gtip=401519000019#btb-kap', { waitUntil: 'domcontentloaded' });
    await agac;
    await expect(page.locator('a[href="#btb-kap"][aria-current="location"]')).toBeVisible();
    await expect(page.locator('#ozet')).toBeHidden();
    const kayit = page.locator('#btb .btb-kayit').filter({ hasText: 'TR160000260054' });
    const dugme = kayit.getByRole('button', { name: 'Görseli göster' });
    await expect(dugme).toBeVisible();
    expect((await dugme.boundingBox()).height).toBeGreaterThanOrEqual(44);
    expect(istek).toBe(0);
    await dugme.click();
    await expect(kayit.getByRole('status')).toContainText('Görsel yüklenemedi');
    await expect(kayit.getByRole('status').getByRole('link')).toHaveAttribute('href', 'https://uygulama.gtb.gov.tr/BTBBasvuru/Btbler');
    await expect(kayit.getByText('Görseli Bakanlıkta aç')).toHaveAttribute('href', /btbno=TR160000260054$/);
    await kayit.getByRole('button', { name: 'Görseli yeniden dene' }).click();
    await expect(kayit.locator('img')).toHaveJSProperty('naturalWidth', 10);
    await expect(kayit.getByRole('status')).toBeEmpty();
    expect(istek).toBe(2);
  });
}
