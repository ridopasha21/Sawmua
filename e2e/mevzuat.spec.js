import { test, expect } from './ortak.js';

test('Mevzuatta GTİP ile değişiklik bulunur; yayın, yürürlük ve uygulama ayrı görünür', async ({ page }) => {
  await page.clock.setFixedTime(new Date('2026-12-21T15:00:00+03:00'));
  await page.goto('/mevzuat/?q=060110901000');
  await page.locator('#results').getByRole('link', {name: 'Doğal çiçek soğanlarının 2027 yılı ihracat listesi · değişiklik kaydı', exact: true}).click();
  const card = page.locator('#degisiklik-2026-32-2026-12-17');
  await expect(card).toContainText('17.12.2026');
  await expect(card).toContainText('01.01.2027 · Henüz yürürlükte değil');
  await expect(card).toContainText('İthalat kapsamı dışında');
  await expect(card.getByRole('link', {name: 'Resmî kaynak'})).toHaveAttribute('href', 'https://www.resmigazete.gov.tr/eskiler/2026/12/20261217-3.htm');
  await page.getByRole('searchbox', {name: 'Ara'}).fill('12131');
  await page.locator('#results').getByRole('link', {name: 'Akaryakıt ürünlerinde maktu ÖTV değişikliği · değişiklik kaydı', exact: true}).click();
  const fuel = page.locator('#degisiklik-12131-2026-12-16');
  await expect(fuel).toContainText('Elle kontrol');
  await expect(fuel).toContainText('otomatik maktu ÖTV hesabı doğrulanmadı');
});

test('Mevzuat menüde; belgede dayanak haritası, madde bağları ve belge içi arama çalışır', async ({ page }) => {
  const hatalar = []; page.on('pageerror', e => hatalar.push(String(e)));
  await page.goto('/mevzuat/');
  await expect(page.getByRole('status').first()).toContainText('belge, en çok anılanlar üstte');
  await page.getByRole('searchbox', {name: 'Ara'}).fill('gk 235');
  await page.getByRole('link', {name: /Gümrük Kanunu, madde 235/}).click();
  await expect(page.getByRole('heading', {name: 'Gümrük Kanunu', level: 1})).toBeVisible();
  const madde = page.locator('[id="m-235"]');
  await expect(madde).toBeInViewport();
  await expect(madde).toContainText('gümrüklenmiş değer');
  await expect(madde.locator('.mvz-bag:not(.mvz-eski)')).toHaveAttribute('open', '');
  await madde.locator('.mvz-bag summary', {hasText: 'Uygulamasını anlatan genelge ve yazılar'}).click();
  await expect(madde.locator('.mvz-bag li a').first()).toBeVisible();

  const harita = page.getByRole('region', {name: 'İlişki haritası'});
  await harita.locator('summary', {hasText: 'Buna dayanarak çıkarılanlar'}).click();
  await harita.getByRole('link', {name: 'Gümrük Yönetmeliği', exact: true}).click();
  await expect(page.getByRole('heading', {name: 'Gümrük Yönetmeliği', level: 1})).toBeVisible();
  await expect(harita.locator('.mvz-katman').first()).toContainText('Gümrük Kanunu');
  await page.getByLabel(/Belge içinde ara/).fill('madde 181');
  await expect(page.locator('.mvz-madde:visible')).toHaveCount(1);
  await page.getByRole('link', {name: '‹ Mevzuat listesi'}).click();
  await expect(page.getByRole('searchbox', {name: 'Ara'})).toBeVisible();
  expect(hatalar).toEqual([]);
});

test('Mevzuatta metin içi arama alıntı gösterir; tür süzgeci ve kaldırılmış işareti; yatay taşma yok', async ({ page }) => {
  await page.goto('/mevzuat/?q=antrepo%20teminat');
  await expect(page.locator('#maddeler mark').first()).toBeVisible();
  await page.locator('#kutuphane li').first().scrollIntoViewIfNeeded();   // alıntı, satır ekrana gelince yüklenir
  await expect(page.locator('#kutuphane mark').first()).toBeVisible();
  await expect(page.locator('#kutuphane li', {hasText: 'Antrepolarda Teminat Uygulaması'}).first()).toContainText('Yürürlükten kaldırılmış');
  await page.locator('#suzgec > summary').click();
  await page.getByRole('button', {name: 'Uluslararası'}).click();
  await expect(page.locator('#kutuphane small').first()).toContainText('Uluslararası anlaşma');
  await page.goto('/mevzuat/#belge=soz-tir');
  await expect(page.getByRole('region', {name: 'İlişki haritası'})).toContainText('Onay, ek ve ortak komite kararları');
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
});

test('Mevzuat rejime ve yürürlüğe göre süzülür; belge durumunu ve dayanağını yazar', async ({ page }) => {
  await page.goto('/mevzuat/');
  await page.locator('#suzgec > summary').click();
  await page.getByRole('group', {name: 'Gümrük rejimi'}).getByRole('button', {name: /Dahilde işleme/}).click();
  await expect(page).toHaveURL(/#rejim=3$/);
  await expect(page.locator('#rejim-kutu')).toContainText('Gümrük Kanunu m.108–122');
  await expect(page.locator('#count')).toContainText('belge');
  const hepsi = parseInt(await page.locator('#count').textContent(), 10);
  await page.getByLabel('Yalnız yürürlükte olanlar').check();
  await expect.poll(async () => parseInt(await page.locator('#count').textContent(), 10)).toBeLessThan(hepsi);
  await expect(page.locator('#kutuphane .d-yok')).toHaveCount(0);
  await page.locator('#rejim-kutu').getByRole('link', {name: 'Gümrük Kanunu m.108–122'}).click();
  await expect(page.locator('.mvz-yururluk')).toContainText('Yürürlükte');
  await page.getByRole('link', {name: '‹ Mevzuat listesi'}).click();
  await expect(page.locator('#rejim-kutu')).toContainText('Dahilde işleme rejimi');
  await page.goto('/mevzuat/#belge=9.5.14605');
  await expect(page.locator('.mvz-yururluk')).toContainText('Yürürlükten kaldırılmış');
  await expect(page.locator('.mvz-yururluk a')).toContainText('Seri No: 149');
});

test('Mevzuat son güncelleme gününü yazar, güncelleme gecikirse uyarır', async ({ page }) => {
  const { kontrol } = await (await page.request.get('/data/mevzuat/dizin.json')).json();
  const gun = n => new Date(Date.parse(kontrol) + n * 864e5 + 36e5);
  await page.clock.setFixedTime(gun(1));
  await page.goto('/mevzuat/');
  await expect(page.locator('#guncel')).toHaveText('Son güncelleme: ' + kontrol.split('-').reverse().join('.'));
  await page.clock.setFixedTime(gun(20));
  await page.reload();
  await expect(page.locator('#guncel.stale')).toContainText('20 gündür güncellenmedi');
});

test('Mevzuatta konu yazılınca ilgili madde çıkar; belgeden dönünce arama ve yer korunur', async ({ page }) => {
  await page.goto('/mevzuat/');
  await page.getByRole('searchbox', {name: 'Ara'}).fill('yolcu muafiyeti');
  const maddeler = page.getByRole('list', {name: 'Maddeler'});
  await maddeler.getByRole('link', {name: /m\.59 Yolcu beraberi eşya/}).click();
  await expect(page.locator('[id="m-59"]')).toBeInViewport();
  await page.goBack();
  await expect(maddeler.getByRole('link', {name: /m\.59/})).toBeInViewport();
  await page.reload();
  await expect(page.getByRole('searchbox', {name: 'Ara'})).toHaveValue('yolcu muafiyeti');
  // Alıntılar madde satırı görüş alanına girince yüklenir; üstteki kayıt sayısı değişebilir.
  await maddeler.locator('li').first().scrollIntoViewIfNeeded();
  await expect(maddeler.locator('mark').first()).toBeVisible();
  await page.goto('/mevzuat/#belge=7.5.13472&m=10');
  await expect(page.locator('.mvz-metin .warning')).toContainText('m.3 ile m.22 arasındaki maddeler yok');
});

test('Mevzuatta içindekiler listesinden maddeye gidilir; telefonda süzgeçler kapalı başlar', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 780 });
  await page.goto('/mevzuat/?q=numune%20alma');
  await expect(page.getByRole('button', {name: 'Kanun', exact: true})).toBeHidden();
  await expect(page.getByRole('list', {name: 'Maddeler'}).locator('li').first()).toBeInViewport();
  await page.locator('#suzgec > summary').click();
  await page.getByRole('button', {name: 'Kanun', exact: true}).click();
  await expect(page.locator('#suz-ozet')).toHaveText('Kanun');
  await page.goto('/mevzuat/#belge=1.5.4458');
  await page.getByText('İçindekiler', {exact: true}).click();
  await page.locator('.mvz-icindekiler summary', {hasText: 'Geri Gelen Eşya'}).click();
  await page.locator('.mvz-icindekiler').getByRole('link', {name: /^m\.169/}).click();
  await expect(page.locator('[id="m-169"]')).toBeInViewport();
  await expect(page.locator('.mvz-bolum', {hasText: 'Geri Gelen Eşya'})).toHaveCount(1);
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
});
