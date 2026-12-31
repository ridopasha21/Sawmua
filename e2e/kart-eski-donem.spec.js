import { test, expect } from './ortak.js';

// Yıl geçişinin provası: güncel cetvelden kalkmış kod, vergiye esas tarihin döneminde varsa kart o yılın kaydıyla açılır.
// Cetvelin yeni yıla geçtiği, kodun da oradan kalktığı durum, güncel cetvel dosyasından kod çıkarılarak taklit edilir.
test('Araştırma: güncel cetvelde olmayan kod, tarihin döneminde varsa o yılın kaydıyla açılır', async ({ page }) => {
  await page.route('**/data/tgtc/8.json', async route => {
    const r = await route.fetch(), satirlar = await r.json();
    await route.fulfill({ response: r, json: satirlar.filter(x => x[0] !== '851632000019') });
  });
  await page.goto('/kart/?gtip=851632000019&tarih=2026-12-31#tum-bilgiler');
  await expect(page.locator('#icerik')).toBeVisible();
  await expect(page.locator('#eski-donem')).toContainText('8516.32.00.00.19 2027 cetvelinde yok');
  await expect(page.locator('#eski-donem')).toContainText('31.12.2026 tarihli işlem için 2026 cetvelindeki kaydıyla');
  await expect(page.locator('#tanim')).toHaveText('Diğerleri');
  await expect(page.locator('#ust')).toContainText('Berber işlerine mahsus diğer cihazlar');
  await expect(page.locator('#vergiler')).toContainText('%');

  // Cetvelde bulunan koda geçince not kalkar.
  await page.goto('/kart/?gtip=851632000011&tarih=2026-12-31#tum-bilgiler');
  await expect(page.locator('#tanim')).toHaveText('Saç kıvırma cihazları');
  await expect(page.locator('#eski-donem')).toBeHidden();
});

test('12174 gerçek yıl sınırı: aynı kodun tanımı değişir, eski kod yalnız eski tarihte açılır', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/kart/?gtip=030289310000&tarih=2026-12-31#tum-bilgiler');
  await expect(page.locator('#tanim')).toContainText('Sebastes marinus');
  await page.locator('#tarih').fill('2027-01-01');
  await expect(page.locator('#tanim')).toContainText('Sebastes norvegicus');
  await expect(page.locator('#kapsam-uyari')).toContainText('31 Ocak 2027 dahil');
  await page.goto('/kart/?gtip=020130000000&tarih=2026-12-31#tum-bilgiler');
  await expect(page.locator('#eski-donem')).toContainText('2026 cetvelindeki kaydıyla');
  await expect(page.locator('#agac a[aria-current="true"]')).toContainText('0201.30.00.00.00');
  await page.locator('#tarih').fill('2027-01-01');
  await expect(page.locator('#bos')).toContainText('01.01.2027 tarihinde cetvelden kaldırıldı');
  await expect(page.locator('#icerik')).toBeHidden();
});
