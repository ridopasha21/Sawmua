import { test, expect } from './ortak.js';

test('Araştırma: bira ÖTV hesabı bağımsız; asgari maktu seçilir', async ({ page }) => {
  await page.goto('/kart/?gtip=220300100000');
  const otv = page.locator('#vergiler .vergi-ozel').filter({ hasText: 'III sayılı liste' });
  await expect(otv).toContainText('17,8270');
  await otv.getByText('Hızlı ÖTV hesapla', { exact: true }).click();
  await otv.getByLabel('ÖTV hariç ithalat KDV matrahı (TL)').fill('60');
  await otv.getByLabel('Toplam hacim (L)').fill('0,5');
  await otv.getByLabel('Alkol derecesi (%)').fill('5');
  await otv.getByRole('button', { name: 'Hesapla', exact: true }).click();
  await expect(otv.locator('.hizli-otv-tutarlar dd').last()).toHaveText('44,57 TL');
  await otv.getByLabel('Alkol derecesi (%)').fill('8');
  await expect(otv.locator('.hizli-otv-tutarlar')).toHaveCount(0);
});

test('Sörf: üç sigara satırında özel ÖTV rozeti, detay ve hızlı hesap', async ({ page }) => {
  await page.goto('/sorf/#240220');
  for (const kod of ['240220100000','240220900012','240220900018']) {
    const row = page.locator('.sorf-satir[data-gtip="' + kod + '"]');
    await expect(row.locator('.sorf-vergi.v-ozel')).toHaveText('ÖTV özel', { timeout: 20000 });
    await expect(row.locator('.sorf-otv-neden')).toContainText('23,7404');
  }
  const row = page.locator('.sorf-satir[data-gtip="240220900018"]');
  await row.locator(':scope > summary').click();
  await row.getByText('Hızlı ÖTV hesapla', { exact: true }).click();
  await row.getByLabel('Toplam perakende satış fiyatı (TL)').fill('100');
  await row.getByLabel('Toplam miktar (adet)').fill('20');
  await row.getByRole('button', { name: 'Hesapla', exact: true }).click();
  await expect(row.locator('.hizli-otv-tutarlar dd').last()).toHaveText('69,65 TL');
});

test('Akaryakıt: neden özel olduğu yazar, litreyle hesaplanır, gümrükte ödenmediği söylenir', async ({ page }) => {
  await page.goto('/sorf/#271012');
  const row = page.locator('.sorf-satir[data-gtip="271012450011"]');
  await expect(row.locator('.sorf-vergi.v-ozel')).toHaveText('ÖTV özel', { timeout: 20000 });
  await expect(row.locator('.sorf-otv-neden')).toContainText('maktu tutardır');
  await page.goto('/kart/?gtip=271012450011');
  const otv = page.locator('#vergiler .hizli-otv');
  await otv.getByText('Hızlı ÖTV hesapla', { exact: true }).click();
  await expect(otv).toContainText('16,2777 TL/litre');
  await expect(otv).toContainText('gümrükte ödenmez');
  await otv.getByLabel('Toplam miktar (litre)').fill('1000');
  await otv.getByRole('button', { name: 'Hesapla', exact: true }).click();
  await expect(otv.locator('.hizli-otv-tutarlar dd').last()).toHaveText('16.277,70 TL');
  await page.goto('/kart/?gtip=271019440012');
  await expect(page.locator('#vergiler .hizli-otv-yok')).toContainText('Doğrulanmadı');
  await expect(page.locator('#vergiler .hizli-otv')).toHaveCount(0);
});

test('Taşıt: alanlar cevaba göre açılır; dilim ve asgari maktu uygulanır', async ({ page }) => {
  await page.goto('/kart/?gtip=870323191100');
  const otv = page.locator('#vergiler .hizli-otv');
  await otv.getByText('Hızlı ÖTV hesapla', { exact: true }).click();
  await expect(otv.getByLabel('Motor silindir hacmi (cm³)')).toHaveCount(0);
  await otv.getByLabel('Taşıtın türü').selectOption('binek');
  await otv.getByLabel('Motor silindir hacmi (cm³)').fill('1598');
  await otv.getByLabel(/^Araç sınıfı/).selectOption('diger');
  await otv.getByLabel('Bir taşıtın ÖTV matrahı (TL)').fill('850000');
  await otv.getByRole('button', { name: 'Hesapla', exact: true }).click();
  await expect(otv.locator('.hizli-otv-tutarlar dd').last()).toHaveText('637.500,00 TL');
  await expect(otv).toContainText('tescilden önce vergi dairesine');
});

test('Telefon: cihaz başına en az tutar uygulanır', async ({ page }) => {
  await page.goto('/kart/?gtip=851713000019');
  const otv = page.locator('#vergiler .hizli-otv');
  await otv.getByText('Hızlı ÖTV hesapla', { exact: true }).click();
  await otv.getByLabel('Bir cihazın ÖTV matrahı (TL)').fill('1000');
  await otv.getByLabel('Adet').fill('2');
  await otv.getByRole('button', { name: 'Hesapla', exact: true }).click();
  await expect(otv.locator('.hizli-otv-tutarlar dd').last()).toHaveText('912,00 TL');
  await expect(otv.locator('.hizli-otv-tutarlar dt').last()).toHaveText('Ön hesap ÖTV (kod eşleşmesi doğrulanmadı)');
});

test('Takip listem: sigarada eski oran farklıysa haber verir, aynıysa vermez', async ({ page }) => {
  await page.goto('/kart/?gtip=240220900018');
  await page.getByRole('button', { name: 'Takibe al' }).click();
  const liste = page.locator('#takip-liste');
  await expect(liste).toContainText('2402.20.90.00.18');
  const eski = oran => page.evaluate(o => {
    const t = JSON.parse(localStorage.getItem('sawmua-takip-v1'));
    t['240220900018'].son.ÖTV = o; localStorage.setItem('sawmua-takip-v1', JSON.stringify(t));
  }, oran);
  await eski('%50'); await page.goto('/kart/');
  await expect(liste.locator('.degisim-liste li')).toHaveText('ÖTV: %50 → %42');
  await eski('%42'); await page.reload();
  await expect(liste).toContainText('2402.20.90.00.18');
  await expect(liste.locator('.degisim-liste')).toHaveCount(0);
});

test('2207.20 alkollü içkide hesabın yanında ithal edilemeyeceği yazar', async ({ page }) => {
  await page.goto('/kart/?gtip=220720001015');
  await page.locator('#vergiler').getByText('Hızlı ÖTV hesapla', { exact: true }).click();
  await expect(page.locator('#vergiler .hizli-otv-ithal')).toContainText('ithal edilemeyecek ürünler');
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

test('Sörf: 2207.20 alkollü içki kodlarının ikisinde de ithal notu hesabın içinde görünür', async ({ page }) => {
  await page.goto('/sorf/#220720');
  for (const kod of ['220720001015', '220720009015']) {
    const row = page.locator('.sorf-satir[data-gtip="' + kod + '"]');
    await expect(row.locator('.sorf-vergi.v-ozel').filter({ hasText: 'ÖTV özel' })).toBeVisible({ timeout: 20000 });
    await row.locator(':scope > summary').click();
    await row.getByText('Hızlı ÖTV hesapla', { exact: true }).click();
    await expect(row.locator('.hizli-otv-ithal')).toBeVisible();
    await expect(row.locator('.hizli-otv-ithal')).toContainText('ithal edilemeyecek ürünler');
  }
});

test('2027: telefonda en az 582 TL; (IV) listedeki koşullu diskte seçim, aksamda kapsam dışı', async ({ page }) => {
  await page.goto('/kart/?gtip=851713000019&tarih=2027-01-04');
  const otv = page.locator('#vergiler');
  await otv.getByText('Hızlı ÖTV hesapla', { exact: true }).click();
  await otv.getByLabel('Bir cihazın ÖTV matrahı (TL)').fill('1000');
  await otv.getByLabel('Adet').fill('1');
  await expect(otv).toContainText('582');
  await page.goto('/kart/?gtip=852349100000&tarih=2027-01-04');
  await expect(otv).toContainText('Hariç tutulmayan disk (ör. film) · %6,7');
  await page.goto('/kart/?gtip=950430900000&tarih=2027-01-04');
  await expect(otv).toContainText('aksam ve parçalar kapsam dışı');
});

test('4 Ocak 2027: sigarada %40 ve 28,05 TL; karma kodda satır yalnız sigaraya ait; alkolde eski tutar taşınmaz', async ({ page }) => {
  await page.goto('/kart/?gtip=240220900018&tarih=2027-01-04');
  const otv = page.locator('#vergiler .vergi-ozel').filter({ hasText: 'III sayılı liste' });
  await expect(otv).toContainText('28,0500');
  await otv.getByText('Hızlı ÖTV hesapla', { exact: true }).click();
  await otv.getByLabel('Toplam perakende satış fiyatı (TL)').fill('150');
  await otv.getByLabel('Toplam miktar (adet)').fill('20');
  await otv.getByRole('button', { name: 'Hesapla', exact: true }).click();
  await expect(otv.locator('.hizli-otv-tutarlar dd').last()).toHaveText('88,05 TL');
  await page.goto('/kart/?gtip=240290000000&tarih=2027-01-04');
  await otv.getByText('Hızlı ÖTV hesapla', { exact: true }).click();
  await expect(otv.locator('.hizli-otv-form')).toHaveCount(0);
  await otv.getByLabel('Eşya türü').selectOption({ label: 'Tütün yerine geçen maddelerden yapılmış purolar, uçları açık purolar ve sigarillolar' });
  await expect(otv.locator('.hizli-otv-govde')).toContainText('tutarı bu tarih için doğrulanmadı');
  await expect(otv.locator('.hizli-otv-form')).toHaveCount(0);
  await otv.getByLabel('Eşya türü').selectOption({ label: 'Tütün yerine geçen maddelerden yapılmış sigaralar' });
  await expect(otv.locator('.hizli-otv-form')).toHaveCount(1);
  await page.goto('/kart/?gtip=220830300000&tarih=2027-01-04');
  await expect(page.locator('#vergiler')).toContainText('ÖTV');
  await expect(page.locator('#vergiler')).not.toContainText('2.227,9277');
});

test('(I) liste: listede olmayan kodda ÖTV uygulanmaz, karşılığı kesinleşmeyen kod doğrulanmadı yazar', async ({ page }) => {
  for (const tarih of ['2026-12-20', '2027-01-04']) {
    await page.goto('/kart/?gtip=290919900011&tarih=' + tarih);
    await expect(page.locator('#vergiler')).toContainText('yalnız 2909.19.90.00.13 (MTBE) var');
    await page.goto('/kart/?gtip=290110009014&tarih=' + tarih);
    await expect(page.locator('#vergiler')).toContainText('14,6633');
    await page.goto('/kart/?gtip=271019440012&tarih=' + tarih);
    await expect(page.locator('#vergiler')).toContainText('Doğrulanmadı');
  }
});
