import { test, expect } from './ortak.js';

const sigar = page => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth);

test('Kullanılmış makine: adla bulunur, yalnız gereken sorular sorulur, asgari kıymet ve başvuru yolu görünür', async ({ page }) => {
  const hatalar = [], istekler = [];
  page.on('pageerror', e => hatalar.push(e.message));
  page.on('console', m => { if (m.type() === 'error') hatalar.push(m.text()); });
  page.on('request', r => { if (r.method() !== 'GET') istekler.push(r.url()); });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/kullanilmis/');
  await expect(page.locator('#kaynak-satiri')).toContainText('İthalat: 2026/9');
  await expect(page.locator('#sonuc')).toContainText('Önce makineyi seç');
  await expect(page.locator('#soru-kap')).toBeHidden();

  await page.fill('#kod', 'ikinci el biçerdöver');
  await expect(page.locator('#oneriler button').first()).toBeVisible();
  await page.fill('#kod', '8433.51.00.00.29');
  await expect(page.locator('#oneriler button')).toHaveCount(1);
  await expect(page.locator('#oneriler .kul-ozet')).toHaveText('30 $/kg · en çok 10 yaş');
  expect(await sigar(page)).toBe(true);
  await page.locator('#oneriler button').click();
  await expect(page.locator('#kod-sec')).toBeHidden();
  await expect(page).toHaveURL(/\?gtip=843351000029$/);

  // Teşvik cevabı gelmeden ağırlık sorulmaz, tutar gösterilmez
  await expect(page.locator('[data-soru=uretim]')).toBeVisible();
  await expect(page.locator('[data-soru=agirlik]')).toBeHidden();
  await expect(page.locator('.kul-tutar')).toHaveCount(0);
  await page.fill('[name=uretim]', '2018');
  await page.locator('[data-ad=tesvik][data-deger=hayir]').click();
  await expect(page.locator('#sonuc')).toContainText('Bir makinenin ağırlığı (kg)');
  await page.fill('[name=agirlik]', '12.000');
  await expect(page.locator('.kul-tutar')).toHaveText('En az 360.000 $');
  await expect(page.locator('#sonuc .sonuc-baslik')).toHaveText('0970 izni için başvurabilirsin');
  await expect(page.locator('#sonuc')).toContainText('İthalat Belge İşlemleri');
  await expect(page.locator('#sonuc')).toContainText('İthalat: 2026/9 seç');
  expect(await sigar(page)).toBe(true);

  await page.fill('[name=beyan]', '300.000');
  await expect(page.locator('#sonuc .sonuc-baslik')).toHaveText('Bu hâliyle 0970 izni düzenlenemez');
  await expect(page.locator('#sonuc')).toContainText('60.000 $ düşük');

  // Teşvik belgesi kıymet şartını kaldırır, yaş sınırını kaldırmaz
  await page.locator('[data-ad=tesvik][data-deger=evet]').click();
  await expect(page.locator('[data-soru=beyan]')).toBeHidden();
  await expect(page.locator('#sonuc .sonuc-baslik')).toHaveText('0970 izni için başvurabilirsin');
  await expect(page.locator('.kul-tutar')).toHaveCount(0);
  await page.fill('[name=uretim]', '2014');
  await expect(page.locator('#sonuc')).toContainText('teşvik belgesi yaş sınırını kaldırmaz');

  // 2027 tarihinde 2026 listesi kullanılmaz
  await page.fill('#tarih', '2027-01-05');
  await expect(page.locator('#sonuc .sonuc-baslik')).toHaveText('Bu tarih için liste henüz işlenmedi');
  await expect(page.locator('#soru-kap')).toBeHidden();
  await expect(page.locator('#sonuc')).not.toContainText('$');

  await page.locator('button[type=reset]').click();
  await expect(page.locator('#kod')).toBeFocused();
  await expect(page.locator('#tarih')).toHaveValue('2026-12-22');
  expect(hatalar).toEqual([]); expect(istekler).toEqual([]);
});

test('Kullanılmış makine: liste dışı kod 0962, havacılık sorusu; dar telefonda ve koyu temada taşma yok', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 720 });
  await page.emulateMedia({ colorScheme: 'dark' });
  await page.goto('/kullanilmis/?gtip=842952100000');
  await expect(page.locator('#sonuc .sonuc-baslik')).toHaveText('İzin gerekir: 0962 (liste dışı)');
  expect(await sigar(page)).toBe(true);
  await page.goto('/kullanilmis/?gtip=841869009919');
  await expect(page.locator('#amac-soru')).toContainText('Sivil hava taşıtı');
  await page.locator('[data-ad=amac][data-deger=evet]').click();
  await expect(page.locator('#sonuc .sonuc-baslik')).toHaveText('Önce uygunluk yazısı, sonra 0970');
  await page.locator('#sonuc details summary').click();
  expect(await sigar(page)).toBe(true);
  const dugme = await page.locator('[data-ad=amac][data-deger=evet]').boundingBox();
  expect(dugme.height).toBeGreaterThanOrEqual(43);
});

test('Kullanılmış makine: Araştırma’dan konuyla ve GTİP kartından ulaşılır', async ({ page }) => {
  await page.goto('/kart/');
  await page.fill('#q', 'kullanılmış makine');
  await page.locator('#oneriler a[href="../kullanilmis/"]').first().click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Kullanılmış Makine İthalatı');
  await page.goto('/kart/?gtip=843351000029');
  await page.locator('#belgeler a[href*="kullanilmis/?gtip=843351000029"]').click();
  await expect(page.locator('#secili')).toContainText('8433.51.00.00.29');
});
