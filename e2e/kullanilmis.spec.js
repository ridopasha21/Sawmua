import { test, expect } from './ortak.js';

// Kullanılmış makine soruları ayrı sayfada değil, Araştırma kartının ve Sörf satırının içindedir.
const sigar = page => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth);
const cevap = (p, soru, deger) => p.locator(`[data-soru=${soru}][data-deger=${deger}]`);

test('Araştırma: ikinci el makine adla aranır, kartta sorular ve asgari kıymet çıkar', async ({ page }) => {
  const hatalar = [], istekler = [];
  page.on('pageerror', e => hatalar.push(e.message));
  page.on('console', m => { if (m.type() === 'error') hatalar.push(m.text()); });
  page.on('request', r => { if (r.method() !== 'GET') istekler.push(r.url()); });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/kart/');
  await page.fill('#q', 'kullanılmış makine');
  await expect(page.locator('#oneriler .oneri-kul-kutu')).toContainText('Makinenin adını da yaz');
  await page.locator('#oneriler .oneri-kul-kutu button', { hasText: 'enjeksiyon makinesi' }).click();
  await expect(page.locator('#oneriler .oneri-kul').first()).toContainText('Kullanılmışsa:');
  expect(await sigar(page)).toBe(true);
  await page.locator('#oneriler button', { hasText: '8477.10.00.00.00' }).click();

  const p = page.locator('#belgeler .kul-panel');
  await expect(p).toHaveAttribute('open', '', { timeout: 15000 });
  await expect(p.locator('summary').first()).toBeInViewport();
  // Teşvik cevabı gelmeden ağırlık sorulmaz, tutar gösterilmez
  // Listede bu kod için yaş sınırı yok: üretim yılı sorulmaz
  await expect(cevap(p, 'tesvik', 'hayir')).toBeVisible();
  await expect(p.locator('[name=kul-uretim]')).toBeHidden();
  await expect(p.locator('[name=kul-agirlik]')).toBeHidden();
  await expect(p.locator('.kul-tutar')).toHaveCount(0);
  await cevap(p, 'tesvik', 'hayir').click();
  await expect(p.locator('.kul-sonuc')).toContainText('Bir makinenin ağırlığı (kg)');
  await p.locator('[name=kul-agirlik]').fill('12.000');
  await expect(p.locator('.kul-tutar')).toHaveText('En az 180.000 $');
  await expect(p.locator('.kul-baslik')).toHaveText('0970 izni için başvurabilirsin');
  await p.locator('summary', { hasText: 'Nereye, nasıl başvurulur?' }).click();
  await expect(p).toContainText('İthalat Belge İşlemleri');
  await expect(p).toContainText('İthalat: 2026/9 seç');
  expect(await sigar(page)).toBe(true);
  expect((await cevap(p, 'tesvik', 'hayir').boundingBox()).height).toBeGreaterThanOrEqual(43);

  await p.locator('[name=kul-beyan]').fill('150.000');
  await expect(p.locator('.kul-baslik')).toHaveText('Bu hâliyle 0970 izni düzenlenemez');
  // Teşvik belgesi kıymet şartını kaldırır, yaş sınırını kaldırmaz
  await cevap(p, 'tesvik', 'evet').click();
  await expect(p.locator('[name=kul-beyan]')).toBeHidden();
  await expect(p.locator('.kul-tutar')).toHaveCount(0);
  await expect(p.locator('.kul-baslik')).toHaveText('0970 izni için başvurabilirsin');
  expect(hatalar).toEqual([]); expect(istekler).toEqual([]);
});

test('Araştırma: 2027 tarihinde 2026 kıymeti hesaplanmaz; cevaplar tarih değişince kaybolmaz', async ({ page }) => {
  await page.goto('/kart/?gtip=843351000029');
  const p = page.locator('#belgeler .kul-panel');
  await expect(p).not.toHaveAttribute('open', '');
  await p.locator('summary').first().click();
  await p.locator('[name=kul-uretim]').fill('2018');
  await cevap(p, 'tesvik', 'hayir').click();
  await p.locator('[name=kul-agirlik]').fill('12.000');
  await expect(p.locator('.kul-tutar')).toHaveText('En az 360.000 $');
  await page.goto('/kart/?gtip=843351000029&tarih=2027-01-05');
  await p.locator('summary').first().click();
  await expect(p.locator('.kul-baslik')).toHaveText('Bu tarih için liste henüz işlenmedi');
  await expect(p.locator('.kul-sorular')).toBeHidden();
  await expect(p.locator('.kul-sonuc')).not.toContainText('$');
});

test('Araştırma: liste dışı kod ve havacılık sorusu; dar telefonda ve koyu temada taşma yok', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 720 });
  await page.emulateMedia({ colorScheme: 'dark' });
  await page.goto('/kart/?gtip=842952100000');
  const p = page.locator('#belgeler .kul-panel');
  await p.locator('summary', { hasText: 'Kullanılmışsa nasıl başvurulur?' }).click();
  await expect(p.locator('.kul-baslik')).toHaveText('İzin gerekir: 0962 (liste dışı)');
  for (const s of await p.locator('.kul-kat > summary').all()) await s.click();
  expect(await sigar(page)).toBe(true);
  await page.goto('/kart/?gtip=841869009919');
  await p.locator('summary').first().click();
  await expect(p).toContainText('Sivil hava taşıtı');
  await cevap(p, 'amac', 'evet').click();
  await expect(p.locator('.kul-baslik')).toHaveText('Önce uygunluk yazısı, sonra 0970');
  // 500 gramın altı listedeki satırın dışında: sorulmadan izin yolu gösterilmez
  await page.goto('/kart/?gtip=880622900000');
  await p.locator('summary').first().click();
  await cevap(p, 'amac', 'evet').click();
  await expect(p.locator('.kul-baslik')).toHaveText('Sonuç için gerekenler');
  await cevap(p, 'hafif', 'evet').click();
  await expect(p.locator('.kul-baslik')).toHaveText('İzin gerekir: 0962 (liste dışı)');
  expect(await sigar(page)).toBe(true);
});

test('Sörf: ikinci el makine aranır; rozet kıymeti ve yaşı, satırın içi soruları gösterir', async ({ page }) => {
  const hatalar = [];
  page.on('pageerror', e => hatalar.push(e.message));
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/sorf/#84');
  await expect(page.locator('.sorf-satir').first()).toBeVisible({ timeout: 20000 });
  await page.fill('#ara', 'ikinci el 8477.10');
  const satir = page.locator('.sorf-satir', { hasText: '8477.10.00.00.00' });
  await expect(satir.locator('.sorf-rozet', { hasText: 'Kullanılmış' })).toContainText('15 $/kg', { timeout: 60000 });
  await expect(page.locator('#durum')).toContainText('Kullanılmış eşya');
  await satir.locator('summary').first().click();
  const p = satir.locator('.kul-panel');
  await expect(p).toHaveAttribute('open', '');
  await cevap(p, 'tesvik', 'hayir').click();
  await p.locator('[name=kul-agirlik]').fill('12.000');
  await expect(p.locator('.kul-tutar')).toHaveText('En az 180.000 $');
  expect(await sigar(page)).toBe(true);
  // Eşya adı yazılmadan yalnız listedeki satırlar kalır
  await page.fill('#ara', 'kullanılmış makine');
  await expect(page.locator('#durum')).toContainText(/Tüm cetvel: [\d.]+ GTİP/, { timeout: 20000 });
  await expect(page.locator('.sorf-satir').first().locator('.sorf-rozet', { hasText: 'Kullanılmış' })).toBeVisible();
  expect(hatalar).toEqual([]);
});
