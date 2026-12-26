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
  await cevap(p, 'gecisVar', 'hayir').click();
  // Teşvik cevabı gelmeden ağırlık sorulmaz, tutar gösterilmez
  // Listede bu kod için yaş sınırı yok: üretim yılı sorulmaz
  await expect(cevap(p, 'tesvik', 'hayir')).toBeVisible();
  await expect(p.locator('[name=kul-uretim]')).toBeHidden();
  await expect(p.locator('[name=kul-agirlik]')).toBeHidden();
  await expect(p.locator('.kul-tutar')).toHaveCount(0);
  await cevap(p, 'tesvik', 'hayir').click();
  await expect(p.locator('.kul-sonuc')).toContainText('Bir makinenin ağırlığı (kg)');
  await p.locator('[name=kul-agirlik]').fill('12.000');
  await expect(p.locator('.kul-tutar')).toHaveText('Bir eşya için en az 180.000 $');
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
  await cevap(p, 'gecisVar', 'hayir').click();
  await p.locator('[name=kul-uretim]').fill('2018');
  await cevap(p, 'tesvik', 'hayir').click();
  await p.locator('[name=kul-agirlik]').fill('12.000');
  await expect(p.locator('.kul-tutar')).toHaveText('Bir eşya için en az 360.000 $');
  await page.goto('/kart/?gtip=843351000029&tarih=2027-01-05');
  await p.locator('summary').first().click();
  await expect(p.locator('.kul-baslik')).toHaveText('Bu tarih için liste henüz işlenmedi');
  await expect(p.locator('.kul-sorular')).toBeHidden();
  await expect(p.locator('.kul-sonuc')).not.toContainText('$');
});

test('Araştırma: liste dışı kod ve havacılık sorusu; dar telefonda ve koyu temada taşma yok', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 720 });
  await page.emulateMedia({ colorScheme: 'dark' });
  // Liste dışı kodda başvuru bölümü konuyla arayana açık gelir
  await page.goto('/kart/');
  await page.fill('#q', 'ikinci el 8429.52.10');
  await page.locator('#oneriler button', { hasText: '8429.52.10.00.00' }).click();
  const p = page.locator('#belgeler .kul-panel');
  await expect(p.locator('summary', { hasText: 'Kullanılmışsa nasıl başvurulur?' })).toBeVisible({ timeout: 15000 });
  await cevap(p, 'gecisVar', 'hayir').click();
  await expect(p.locator('.kul-baslik')).toHaveText('İzin gerekir: 0962 (liste dışı)');
  for (const s of await p.locator('.kul-kat > summary').all()) await s.click();
  expect(await sigar(page)).toBe(true);
  await page.goto('/kart/?gtip=841869009919');
  await p.locator('summary').first().click();
  await cevap(p, 'gecisVar', 'hayir').click();
  await expect(p).toContainText('Sivil hava taşıtı');
  await cevap(p, 'amac', 'evet').click();
  await expect(p.locator('.kul-baslik')).toHaveText('Önce uygunluk yazısı, sonra 0970');
  // 500 gramın altı listedeki satırın dışında: sorulmadan izin yolu gösterilmez
  await page.goto('/kart/?gtip=880622900000');
  await p.locator('summary').first().click();
  await cevap(p, 'gecisVar', 'hayir').click();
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
  await cevap(p, 'gecisVar', 'hayir').click();
  await cevap(p, 'tesvik', 'hayir').click();
  await p.locator('[name=kul-agirlik]').fill('12.000');
  await expect(p.locator('.kul-tutar')).toHaveText('Bir eşya için en az 180.000 $');
  expect(await sigar(page)).toBe(true);
  // Eşya adı yazılmadan yalnız listedeki satırlar kalır
  await page.fill('#ara', 'kullanılmış makine');
  await expect(page.locator('#durum')).toContainText(/Tüm cetvel: [\d.]+ GTİP/, { timeout: 20000 });
  await expect(page.locator('.sorf-satir').first().locator('.sorf-rozet', { hasText: 'Kullanılmış' })).toBeVisible();
  expect(hatalar).toEqual([]);
});

test('Araştırma: liste dışında yalnız tek cümle, gıdada satır yok; “ikinci el” diye arayan ikisinde de başvuru yolunu bulur', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  const satir = page.locator('#belgeler .onlem-satir', { hasText: 'Kullanılmış veya yenileştirilmiş eşya' });
  await page.goto('/kart/?gtip=847710000000');
  await expect(satir.locator('.kul-panel > summary')).toHaveText('Kullanılmışsa izni ve asgari kıymeti hesapla', { timeout: 15000 });
  await page.goto('/kart/?gtip=630900000000');
  await expect(satir.locator('.onlem-metin')).toHaveText(/^Kullanılmış veya yenileştirilmiş ise ithalatı izne tabidir: beyannamede “0962-[^.]*” aranır\.$/, { timeout: 15000 });
  await expect(page.locator('.kul-panel')).toHaveCount(0);
  await page.goto('/kart/?gtip=040610300000');
  await expect(page.locator('#belgeler .onlem-satir').first()).toBeVisible({ timeout: 15000 });
  await expect(satir).toHaveCount(0);
  for (const [aranan, kod] of [['ikinci el 6309', '6309.00.00.00.00'], ['ikinci el 0406.10.30', '0406.10.30.00.00']]) {
    await page.fill('#q', aranan);
    await page.locator('#oneriler button', { hasText: kod }).click();
    await expect(satir.locator('.kul-panel')).toHaveAttribute('open', '', { timeout: 15000 });
    await cevap(satir, 'gecisVar', 'hayir').click();
    await expect(satir.locator('.kul-baslik')).toHaveText('İzin gerekir: 0962 (liste dışı)');
    expect(await sigar(page)).toBe(true);
  }
});

test('İki ekranda “ikinci el torna” araması: tornanın soruları açık gelir', async ({ page }) => {
  await page.goto('/kart/');
  await page.fill('#q', 'ikinci el torna');
  await page.locator('#oneriler button', { hasText: /^8458\./ }).first().click();
  await expect(page.locator('#belgeler .kul-panel')).toHaveAttribute('open', '', { timeout: 15000 });
  await page.goto('/sorf/#84');
  await expect(page.locator('.sorf-satir').first()).toBeVisible({ timeout: 20000 });
  await page.fill('#ara', 'ikinci el torna tezgahı');
  const satir = page.locator('.sorf-satir[data-gtip^="8458"]').first();
  await expect(satir).toBeVisible({ timeout: 60000 });
  await satir.locator('summary').first().click();
  await expect(satir.locator('.kul-panel')).toHaveAttribute('open', '');
});

test('Sörf: listede sorular, liste dışında tek cümle, gıdada satır yok; konuyla aranınca başvuru yolu açılır', async ({ page }) => {
  const ac = async (kod, ara) => {
    await page.goto('about:blank'); await page.goto('/sorf/#' + kod.slice(0, 4));
    const satir = page.locator(`.sorf-satir[data-gtip="${kod}"]`);
    await expect(satir).toBeVisible({ timeout: 20000 });
    if (ara) { await page.fill('#ara', ara); await expect(page.locator('#durum')).toContainText('Kullanılmış eşya', { timeout: 60000 }); }
    await satir.locator('summary').first().click();
    await expect(satir.locator('.sorf-ayrinti')).toBeVisible();
    return satir;
  };
  await expect((await ac('847710000000')).locator('.kul-panel > summary')).toHaveText('Kullanılmışsa izni ve asgari kıymeti hesapla');
  const giysi = await ac('630900000000');
  await expect(giysi).toContainText('Kullanılmış veya yenileştirilmiş ise ithalatı izne tabidir');
  await expect(giysi.locator('.kul-panel')).toHaveCount(0);
  await expect(await ac('040610300000')).not.toContainText('yenileştirilmiş');
  const listeDisi = await ac('040610300000', 'ikinci el 0406.10.30');
  await cevap(listeDisi, 'gecisVar', 'hayir').click();
  await expect(listeDisi.locator('.kul-baslik')).toHaveText('İzin gerekir: 0962 (liste dışı)');
});

test('Araştırma: adet toplamı birim eşiğinin yerine geçmez; eski izin ayrı gösterilir', async ({ page }) => {
  await page.goto('/kart/?gtip=860900100000&tarih=2026-03-01');
  const p = page.locator('#belgeler .kul-panel');
  await p.locator('summary').first().click();
  await expect(p.locator('.kul-baslik')).toHaveText('Sonuç için gerekenler');
  await cevap(p, 'gecisVar', 'hayir').click();
  await cevap(p, 'tesvik', 'hayir').click();
  await p.locator('[name=kul-adet]').fill('2');
  await p.locator('[name=kul-beyan]').fill('900');
  await expect(p.locator('.kul-tutar')).toHaveText('Bir eşya için en az 1.000 $');
  await expect(p).toContainText('hesaplanan toplam: 2.000 $');
  await expect(p.locator('.kul-baslik')).toHaveText('Bu hâliyle 0970 izni düzenlenemez');
  await p.locator('[name=kul-beyan]').fill('1.000');
  await expect(p.locator('.kul-baslik')).toHaveText('0970 izni için başvurabilirsin');
  await cevap(p, 'gecisVar', 'evet').click();
  await cevap(p, 'eskiIzin', 'evet').click();
  await expect(p.locator('.kul-baslik')).toHaveText('Önceki izin belgesini kontrol et (Geçici m.1/1)');
  await expect(p.locator('.kul-tutar')).toHaveCount(0);
  await expect(p.locator('summary', { hasText: 'Nereye, nasıl başvurulur?' })).toHaveCount(0);
});
