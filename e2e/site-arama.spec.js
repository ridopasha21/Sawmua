import { test, expect } from './ortak.js';

const alan = page => page.getByRole('searchbox', { name: 'Ne arıyorsun?' });
const sonuclar = page => page.getByRole('list', { name: 'Arama sonuçları' }).getByRole('link');

test('Ana sayfada “tev” yazıp Enter’a basınca TEV hesap formu açılır; arama kodu önceden inmez', async ({ page }) => {
  const inen = []; page.on('request', r => inen.push(new URL(r.url()).pathname));
  await page.goto('/'); await page.waitForLoadState('networkidle');
  expect(inen.filter(y => /site-arama(-ekran)?\.js|sss\.js|dizin\.json|tgtc/.test(y))).toEqual([]);
  await expect(alan(page)).toBeInViewport();
  await alan(page).fill('tev');
  await expect(sonuclar(page).nth(0)).toContainText('TEV tutarını hesapla');
  await expect(sonuclar(page).nth(1)).toContainText('TEV doğar mı?');
  expect(inen.filter(y => /dizin\.json|tgtc/.test(y))).toEqual([]);
  await alan(page).press('Enter');
  await expect(page).toHaveURL(/\/muayene-kontrol\/.*#tev-form$/);
  await expect(page.locator('#tev-form')).toBeInViewport();
  // Formun başı görünür: sayfa sonradan dolsa da ekran sonuna kaymaz.
  await expect.poll(() => page.locator('#tev-form').evaluate(f => { const t = f.getBoundingClientRect().top; return t > -5 && t < innerHeight * .8; })).toBe(true);
});

test('Hızlı yazılıp hemen Enter’a basılınca da son yazılan aranır; GTİP Araştırma’da açılır', async ({ page }) => {
  await page.goto('/');
  await alan(page).fill('8516.32'); await alan(page).press('Enter');
  await expect(page).toHaveURL(/\/kart\/\?q=8516\.32/);
});

test('Sonuçlarda oklarla gezilir, Esc kapatır, bulunamayan söz açıkça söylenir', async ({ page }) => {
  await page.goto('/');
  await alan(page).fill('transit');
  await expect(sonuclar(page).first()).toBeVisible();
  await alan(page).press('ArrowDown'); await expect(sonuclar(page).nth(0)).toBeFocused();
  await page.keyboard.press('ArrowDown'); await expect(sonuclar(page).nth(1)).toBeFocused();
  await page.keyboard.press('Escape'); await expect(sonuclar(page)).toHaveCount(0); await expect(alan(page)).toBeFocused();
  await alan(page).fill('zxqwv');
  await expect(page.locator('.site-arama [role=status]')).toContainText('sitede bulunamadı');
  await expect(sonuclar(page).first()).toContainText('GTİP ara');
});

test('Diğer sayfalarda üstteki “Ara” ile soru doğrudan açılır; aynı sayfadaki sekmeye de gider', async ({ page }) => {
  await page.goto('/yolcu/');
  await page.getByRole('button', { name: 'Sitede ara' }).click();
  await expect(alan(page)).toBeFocused();
  await alan(page).fill('telefon getirmek');
  await sonuclar(page).filter({ hasText: 'cep telefonu' }).first().click();
  await expect(page.getByRole('dialog', { name: 'Sitede ara' })).toBeHidden();
  await expect(page.locator('#sss-b1')).toHaveAttribute('open', '');
  await expect(page.locator('#sss-b1')).toBeInViewport();
  await page.keyboard.press('Control+k');
  await alan(page).fill('yolcu vergisi'); await alan(page).press('Enter');
  await expect(page.locator('#t-vergi')).toHaveAttribute('aria-selected', 'true');
});

// Kapalı sekme, açılır bölüm ya da sonradan çizilen soru içindeki yerler adresinden açılır.
for (const [yol, secici] of [['/mense/#tev', '#t-tev[aria-selected=true]'], ['/mense/#belge-atr', '#belge-atr[open]'], ['/mense/#katma-form', '#katma-form'], ['/hesap/#kkdf', '#kkdf'], ['/kiymet/#ceza-form', '#ceza-form'], ['/kargo/#mv-form', '#mv-form'], ['/tasit/#sss-c1', '#sss-c1[open]'], ['/kart/#takip-bolum', '#takip-bolum'], ['/gtip/#btb', '#btb'], ['/muayene-rehber/?mod=transit#islem', '#islem']])
  test(`${yol} doğrudan açılır`, async ({ page }) => {
    await page.goto(yol);
    await expect(page.locator(secici)).toBeVisible();
    await expect(page.locator(secici)).toBeInViewport();
  });

test('“muayene” kapalı Muayene başlığını açar', async ({ page }) => {
  await page.goto('/');
  await alan(page).fill('muayene yapıyorum'); await alan(page).press('Enter');
  await expect(page.locator('.mua-grup')).toHaveAttribute('open', '');
  await expect(page.locator('#muayene')).toBeInViewport();
  await page.goto('/hesap/'); await page.keyboard.press('Control+k');
  await alan(page).fill('muayene'); await alan(page).press('Enter');
  await expect(page).toHaveURL(/\/#muayene$/); await expect(page.locator('.mua-grup')).toHaveAttribute('open', '');
});

test('Önlem aramasından GTİP sörfü o önlemin süzgeciyle açılır', async ({ page }) => {
  await page.goto('/sorf/?onlem=damping');
  await expect(page.locator('#kapsam')).toHaveValue('hepsi');
});

test('320 piksel telefonda arama alanı, düğmesi ve sonuçları taşmaz', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  const tasmaz = async () => expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBeTruthy();
  await page.goto('/'); await alan(page).fill('gözetim'); await expect(sonuclar(page).first()).toBeVisible(); await tasmaz();
  for (const s of ['/hesap/', '/kart/', '/muayene-rehber/?mod=ihracat', '/kiymet/']) {
    await page.goto(s); await tasmaz();
    await page.getByRole('button', { name: 'Sitede ara' }).click();
    await alan(page).fill('gümrük yönetmeliği'); await expect(sonuclar(page).first()).toBeVisible(); await tasmaz();
  }
});

test('Araştırma’nın üst düğmeleri telefonda başlığın üstüne binmez', async ({ page }) => {
  for (const width of [390, 360, 320]) {
    await page.setViewportSize({ width, height: 700 }); await page.goto('/kart/');
    await expect(page.getByRole('button', { name: 'Menü' })).toBeVisible(); await expect(page.getByRole('button', { name: 'Sitede ara' })).toBeVisible();
    const pay = await page.evaluate(() => { const r = document.createRange(); r.selectNodeContents(document.querySelector('.kart-ust-baslik')); return document.querySelector('.kart-ust-eylemler').getBoundingClientRect().left - r.getBoundingClientRect().right; });
    expect(pay, String(width)).toBeGreaterThanOrEqual(0);
  }
});
