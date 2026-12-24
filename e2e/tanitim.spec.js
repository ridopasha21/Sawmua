import { expect, test } from './ortak.js';
test.beforeEach(async ({ page }) => { page.hatalar = []; page.on('pageerror', e => page.hatalar.push(e.message)); });
test.afterEach(async ({ page }) => { expect(page.hatalar).toEqual([]); });

test('Tanıtım: eşya adıyla aranır; sekiz bölüm ve dört anlatım düzeyi açılır', async ({ page }) => {
  await page.goto('/tanitim/');
  await expect(page.locator('.vitrin-kart')).toHaveCount(15);
  await page.locator('#sorgu').fill('piston yüzüğü');
  await page.locator('#oneriler a').first().click();
  await expect(page.locator('#esya-ad')).toHaveText('Piston yüzüğü (segman)');
  await expect(page.locator('#uyari')).toContainText('Görsel benzerlik yetmez');
  await expect(page.locator('#sekmeler [role=tab]')).toHaveCount(8);
  const ilk = await page.locator('.seviye-metin').textContent();
  await page.getByRole('button', { name: 'Uzman' }).click();
  await expect(page.locator('.seviye-metin')).toContainText('GYK 1 ve 6');
  expect(await page.locator('.seviye-metin').textContent()).not.toBe(ilk);
  for (const [ad, metin] of [['GTİP özeti', 'Segmanlar'], ['Görsel tanıtım', 'Temsilî eğitim görselidir'], ['Ayırt edici özellikler', 'Esas karakter'], ['Benzer eşyalar', 'O-ring'], ['Karıştırılan GTİP’ler', 'Neden farklı?'], ['Muayenede neye bakılır?', 'Ticari ad yanıltır mı?'], ['Dayanak', 'TR350000260019']]) {
    await page.getByRole('tab', { name: ad }).click();
    await expect(page.locator('#sekme-panel')).toContainText(metin);
  }
  await page.goBack();
  await expect(page.locator('.vitrin-kart').first()).toBeVisible();
});
test('Tanıtım: 12 haneli kod, yakın plan ve diğer modüllere geçiş', async ({ page }) => {
  await page.goto('/tanitim/?gtip=8517.13.00.00.19');
  await expect(page.locator('#esya-ad')).toContainText('Cep telefonu');
  for (const y of ['../hesap/?gtip=851713000019', '../avci/?gtip=851713000019', '../muayene-kontrol/?gtip=851713000019', '../yolcu/']) await expect(page.locator('#gecisler a[href="' + y + '"]')).toHaveCount(1);
  await page.getByRole('tab', { name: 'Görsel tanıtım' }).click();
  const svg = page.locator('.etiketli svg');
  await page.locator('.parcalar button').first().click();
  await expect(svg).not.toHaveAttribute('viewBox', '0 0 240 180');
  await page.getByRole('button', { name: 'Tamamını göster' }).click();
  await expect(svg).toHaveAttribute('viewBox', '0 0 240 180');
});
test('Tanıtım: anlatımı olmayan kodda çizim varmış gibi gösterilmez', async ({ page }) => {
  await page.goto('/tanitim/?gtip=840110000000');
  await expect(page.locator('#kimlik')).toContainText('çizim henüz yok');
  await expect(page.locator('#kimlik svg')).toHaveCount(0);
  await expect(page.locator('#sekmeler [role=tab]')).toHaveCount(2);
  await expect(page.locator('.cetvel-yolu .son')).toContainText('8401.10');
});
test('Tanıtım: fasıl ve pozisyondan seçim, on karşılaştırma', async ({ page }) => {
  await page.goto('/tanitim/');
  await page.locator('#agac > summary').click();
  await page.locator('#sec-fasil').selectOption('71');
  await page.locator('#sec-poz').selectOption('7113');
  await expect(page.locator('.agac-kodlar em').first()).toHaveText('görselli');
  await page.locator('.agac-kodlar a', { hasText: '7113.19.00.00.11' }).click();
  await expect(page.locator('#esya-ad')).toHaveText('Altın bilezik');
  await page.locator('#vitrine').click();
  await expect(page.locator('.karsi')).toHaveCount(10);
  await page.locator('#karsi-ziynet-yatirim > summary').click();
  await expect(page.locator('#karsi-ziynet-yatirim tbody tr')).toHaveCount(5);
});
test('Araştırma ve Sörf: hazır anlatımı olan kodda küçük kart, olmayanda hiçbir şey', async ({ page }) => {
  await page.goto('/kart/?gtip=847170989000');
  await expect(page.locator('#tanitim-kart .tanit-kart')).toHaveAttribute('href', '../tanitim/?gtip=847170989000');
  await page.goto('/kart/?gtip=840110000000');
  await expect(page.locator('#tanim')).not.toBeEmpty();
  await expect(page.locator('.tanit-kart')).toHaveCount(0);
  await page.goto('/sorf/#851632');
  await page.locator('.sorf-satir summary').first().click();
  await expect(page.locator('.sorf-satir .tanit-kart').first()).toContainText('Saç şekillendirme');
});
test('Tanıtım: telefonda hiçbir eşya ve bölüm yatay taşmaz', async ({ page }) => {
  test.slow();
  await page.setViewportSize({ width: 320, height: 700 });
  await page.goto('/tanitim/');
  const tasma = () => page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
  expect(await tasma()).toBeLessThanOrEqual(0);
  const kimlikler = await page.locator('.vitrin-kart').evaluateAll(l => l.map(a => a.dataset.esya));
  for (const id of kimlikler) { await page.goto('/tanitim/?esya=' + id); for (const s of ['nedir', 'gorsel', 'ozellik', 'benzer', 'karisan', 'muayene']) { await page.locator('#sekme-' + s).click(); expect(await tasma(), id + ' ' + s).toBeLessThanOrEqual(0); } }
});
test('Tanıtım: anlatımı olmayan ama hazır listede bulunan eşya çizimiyle gelir', async ({ page }) => {
  await page.goto('/tanitim/');
  await page.locator('#sorgu').fill('durbun');
  await page.locator('#oneriler a', { hasText: 'Dürbün' }).first().click();
  await expect(page.locator('#kimlik')).toContainText('Bu kodda örnek eşya: ');
  await expect(page.locator('#kimlik .ilk-ornek svg')).toBeVisible();
  await expect(page.locator('#uyari')).toBeVisible();
  // Çizim oyunlar/gorsel.svg'den ayrıca yüklenir; yüklenene kadar genişlik 0 okunur, bu yüzden tek seferde değil bekleyerek ölçülür.
  await expect.poll(() => page.locator('#kimlik .ilk-ornek use').evaluate(u => u.getBoundingClientRect().width)).toBeGreaterThan(40);
});
