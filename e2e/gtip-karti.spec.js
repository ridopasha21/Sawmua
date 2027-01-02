import { test, expect } from './ortak.js';

test('GTİP kartı: vergiler, komşu kod, takip listesi ve arama', async ({ page }) => {
  await page.goto('/kart/?gtip=851632000011');
  await expect(page.locator('#tanim')).toHaveText('Saç kıvırma cihazları');
  await expect(page.locator('#kod-serit')).toContainText('0011');
  const vergiler = page.locator('#vergiler');
  await expect(vergiler).toContainText('%2,7');
  await expect(vergiler).toContainText('%6,7');
  await page.getByRole('button', { name: 'Takibe al' }).click();
  await expect(page.locator('#takip-liste')).toContainText('8516.32.00.00.11');
  await page.locator('#sonraki').click();
  await expect(page).toHaveURL(/gtip=851632000012/);
  await expect(page.getByRole('button', { name: 'Takibe al' })).toBeVisible();
  await page.fill('#q', 'tansiyon');
  await page.locator('#oneriler button').first().click();
  await expect(page.locator('#vergiler')).toContainText('Seçim gerekir');
});

test('Takip listem: önlem ve vergi değişikliği, cetvelden çıkan kod, “Gördüm”', async ({ page }) => {
  await page.goto('/kart/?gtip=700529250000#tum-bilgiler');
  await page.getByRole('button', { name: 'Takibe al' }).click();
  const liste = page.locator('#takip-liste');
  await expect(liste).toContainText('Önlemler: Gözetim, Damping');
  await expect(page.locator('#takip-sayi')).toBeHidden();
  // Kayıt eski bir güne çevrilir: damping yoktu, KDV başkaydı; ayrıca bölünmüş bir kod izleniyor.
  await page.evaluate(() => {
    const t = JSON.parse(localStorage.getItem('sawmua-takip-v1'));
    t['700529250000'].onlem.damping = []; t['700529250000'].son.KDV = '%18';
    t['285000200000'] = { eklendi: '2026-01-05', son: {} };
    localStorage.setItem('sawmua-takip-v1', JSON.stringify(t));
  });
  await page.goto('/kart/#takip-bolum');
  await expect(page.locator('#takip-sayi')).toHaveText('2');
  await expect(liste).toContainText('KDV: %18 → %20');
  await expect(liste).toContainText('Damping ve telafi edici vergi: eklendi: Cam- Renksiz Düzcam');
  await expect(liste).toContainText('2850.00.20.00.11');
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await liste.getByRole('button', { name: 'Gördüm' }).click();
  await expect(page.locator('#takip-sayi')).toHaveText('1');
  await liste.getByRole('button', { name: 'Takipten çıkar' }).click();
  await expect(page.locator('#takip-sayi')).toBeHidden();
  await expect(liste.locator('li')).toHaveCount(1);
});

test('GTİP kartı: tarife izahnamesi kodla değişir, izahnamede olmayan fasılda bunu yazar', async ({ page }) => {
  await page.goto('/kart/?gtip=640399930000#kod-ayrinti');
  const izahname = page.locator('#izahname');
  await expect(izahname.locator('details[open] summary')).toHaveText('64.03 pozisyonunun açıklaması');
  await expect(izahname).toContainText('deriden yapılmış ve dış tabanı');
  await izahname.getByText('Fasıl 64 genel açıklamaları').click();
  await expect(izahname.getByText('Astar oluşturan maddelerin sınıflandırmada herhangi bir etkisi yoktur.')).toBeVisible();
  await expect(izahname.locator('summary')).toHaveText(['64.03 pozisyonunun açıklaması', 'Fasıl 64 genel açıklamaları', 'Genel Yorum Kuralları ve açıklamaları']);
  await page.goto('/kart/?gtip=851632000011#kod-ayrinti');
  await izahname.getByText('Bölüm XVI genel açıklamaları').click();
  await expect(izahname.getByText('(II) AKSAM VE PARÇALAR')).toBeVisible();
  await izahname.getByText('Genel Yorum Kuralları ve açıklamaları').click();
  await expect(izahname.getByText('KURAL 3(b)', { exact: true })).toBeVisible();
  await page.goto('/kart/?gtip=990500000000');
  await expect(izahname).toContainText('99. fasıl için pozisyon açıklaması bulunmuyor');
});

test('474 kanuni had ayrı gösterilir; tarih değişince değişiklik satırı güncellenir', async ({page}) => {
  await page.goto('/kart/?gtip=391732008000&tarih=2026-07-10');
  const had = page.locator('#vergi-haddi');
  await expect(had).toContainText('474 vergi haddi: %50');
  await expect(had).toContainText('üst sınırı: %75');
  await expect(had).toContainText('ayrı bir vergi değildir');
  await expect(page.locator('#vergiler')).not.toContainText('474 vergi haddi');
  await page.locator('#tarih').fill('2026-07-11');
  await expect(had).toContainText('474 vergi haddi: %150');
  await expect(had).toContainText('üst sınırı: %225');
  await page.locator('#tarih').fill('2027-01-01');
  await expect(had).toContainText('474 vergi haddi: %150');
  await expect(had).toContainText('12174');
  await expect(had).toContainText('üst sınırı doğrulanmadı');
  await expect(had).not.toContainText('%225');
});

test('11507 öncesi kaldırılan GTİP kartı ve eski tanımı açılır; yürürlükten sonra açılmaz', async ({ page }) => {
  for (const [kod, tanim, had] of [
    ['391732002000', 'Sosis,sucuk,salam için suni kılıflar', '%50'],
    ['285000200000', 'Hidrürler; nitrürler', '%15'],
  ]) {
    await page.goto('/kart/?gtip=' + kod + '&tarih=2026-07-10');
    await expect(page.locator('#icerik')).toBeVisible();
    await expect(page.locator('#tanim')).toHaveText(tanim);
    await expect(page.locator('#eski-donem')).toContainText('11507 öncesi');
    await expect(page.locator('#vergi-haddi')).toContainText('474 vergi haddi: ' + had);
    await page.locator('#tarih').fill('2026-07-11');
    await expect(page.locator('#icerik')).toBeHidden();
    await expect(page.locator('#bos')).toContainText('kaldırıldı');
    await page.locator('#tarih').fill('2026-07-10');
    await expect(page.locator('#tanim')).toHaveText(tanim);
    await expect(page.locator('#icerik')).toBeVisible();
  }
});
