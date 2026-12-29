import { test, expect } from './ortak.js';

test('Kontrol masası: özet, sabit bağlam ve yalnız seçili bölüm', async ({page}) => {
  await page.setViewportSize({width:1440,height:900});
  await page.goto('/kart/?gtip=851632000011');
  const nav=page.getByRole('navigation',{name:'Araştırma bölümleri'});
  await expect(page.locator('#ozet')).toBeVisible();
  await expect(page.locator('#vergiler')).toBeVisible();
  await expect(page.locator('#ozet-vergiler .ozet-vergi')).toHaveCount(4);
  await expect(page.locator('#ozet-vergiler')).toContainText('%2,7');
  expect(await page.evaluate(()=>scrollY)).toBe(0);
  await expect(page.locator('#belge-bolum')).toBeHidden();
  await expect(page.locator('#btb-kap')).toBeHidden();
  await expect(page.locator('#kart-baglam-kod')).toHaveText('8516.32.00.00.11');
  await nav.getByRole('link',{name:'Belgeler ve izinler',exact:true}).click();
  await expect(page.locator('#belge-bolum')).toBeVisible();
  await expect(page.locator('#vergi-bolum')).toBeHidden();
  await expect(page.locator('#ozet')).toBeHidden();
  await expect(nav.getByRole('link',{name:'Belgeler ve izinler',exact:true})).toHaveAttribute('aria-current','location');
  await page.locator('#mense').selectOption('Çin');
  await expect(page.locator('#kart-baglam-mense')).toHaveText('Çin');
  await expect(page.locator('#belge-bolum')).toBeVisible();
  await nav.getByRole('link',{name:'Vergiler',exact:true}).click();
  await expect(page.locator('#vergi-bolum')).toBeVisible();
  await expect(page.locator('#belge-bolum')).toBeHidden();
  await expect(page.locator('#mense-kap')).toBeHidden();
  await nav.getByRole('link',{name:'Menşe karşılaştırma',exact:true}).click();
  await expect(page.locator('#mense-kap')).toBeVisible();
  await expect(page.locator('#vergi-bolum')).toBeHidden();
  await nav.getByRole('link',{name:'Tüm bilgiler',exact:true}).click();
  await expect(page.locator('#vergi-bolum')).toBeVisible();
  await expect(page.locator('#belge-bolum')).toBeVisible();
  await expect(page.locator('#takip-bolum')).toBeVisible();
  await page.goBack();
  await expect(page.locator('#mense-kap')).toBeVisible();
  await expect(page.locator('#belge-bolum')).toBeHidden();
});

test('Kontrol masası: mobilde konu geçişi ve doğrudan detay adresi', async ({page}) => {
  await page.setViewportSize({width:390,height:844});
  await page.goto('/kart/?gtip=851632000011#kod-ayrinti');
  const nav=page.getByRole('navigation',{name:'Araştırma bölümleri'});
  await expect(page.locator('#kod-ayrinti')).toBeVisible();
  await expect(page.locator('#kod-ayrinti')).toHaveAttribute('open','');
  await expect(page.locator('#vergi-bolum')).toBeHidden();
  await expect(nav.getByRole('link',{name:'Fasıl, pozisyon ve alt pozisyon notları',exact:true})).toHaveAttribute('aria-current','location');
  await nav.getByRole('link',{name:'Özet',exact:true}).click();
  await expect(page.locator('#ozet')).toBeVisible();
  const [o,k] = await Promise.all([page.locator('#ozet').boundingBox(),page.locator('.kart-bas').boundingBox()]);
  expect(o.y).toBeLessThan(k.y);
  await page.locator('#ozet').getByRole('link',{name:/Gözetim ve önlemler/}).click();
  await expect(page.locator('#onlem-bolum')).toBeVisible();
  await expect(page.locator('#vergi-bolum')).toBeHidden();
  await expect(page.locator('#kart-yeni-ara')).toBeVisible();
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
  await page.locator('#kart-yeni-ara').click();
  await expect(page.locator('#q')).toBeFocused();
});

test('Kontrol masası: kod seçilmeden bağımsız araçlar erişilir', async ({page}) => {
  await page.goto('/kart/#takip-bolum');
  await expect(page.locator('#takip-bolum')).toBeVisible();
  await expect(page.locator('#bos')).toBeHidden();
  await page.getByRole('navigation',{name:'Araştırma bölümleri'}).getByRole('link',{name:'Özet',exact:true}).click();
  await expect(page.locator('#bos')).toBeVisible();
  await expect(page.locator('#takip-bolum')).toBeHidden();
});
