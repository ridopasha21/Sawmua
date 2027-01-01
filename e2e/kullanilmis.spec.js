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

test('Araştırma: 2027 tarihinde yeni dönem, 2028 için doğrulama uyarısı', async ({ page }) => {
  await page.goto('/kart/?gtip=843351000029#tum-bilgiler');
  const p = page.locator('#belgeler .kul-panel');
  await expect(p).not.toHaveAttribute('open', '');
  await p.locator('summary').first().click();
  await p.locator('[name=kul-uretim]').fill('2018');
  await cevap(p, 'tesvik', 'hayir').click();
  await p.locator('[name=kul-agirlik]').fill('12.000');
  await expect(p.locator('.kul-tutar')).toHaveText('En az 360.000 $');
  await page.goto('/kart/?gtip=843351000029&tarih=2027-01-05#tum-bilgiler');
  await p.locator('summary').first().click();
  await expect(p).toContainText('15.02.2027');
  await expect(p.locator('[name=kul-uretim]')).toBeVisible();
  await page.goto('/kart/?gtip=843351000029&tarih=2028-01-05#tum-bilgiler');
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
  await expect(p.locator('.kul-baslik')).toHaveText('İzin gerekir: 0962 (liste dışı)');
  for (const s of await p.locator('.kul-kat > summary').all()) await s.click();
  const tasma = await page.evaluate(() => ({ genislik: innerWidth, belge: document.documentElement.scrollWidth, elemanlar: [...document.querySelectorAll('body *')].filter(e => { const r=e.getBoundingClientRect(); return r.width && !e.closest('.kisayol-liste,.kart-agac') && (r.right>innerWidth+1 || e.scrollWidth>e.clientWidth+2 && r.right>innerWidth-36); }).map(e=>[e.id||e.className||e.tagName, Math.round(e.getBoundingClientRect().right),e.clientWidth,e.scrollWidth]).slice(-25) }));
  expect(await sigar(page), JSON.stringify(tasma, null, 2)).toBe(true);
  await page.goto('/kart/?gtip=841869009919#tum-bilgiler');
  await p.locator('summary').first().click();
  await expect(p).toContainText('Sivil hava taşıtı');
  await cevap(p, 'amac', 'evet').click();
  await expect(p.locator('.kul-baslik')).toHaveText('Önce uygunluk yazısı, sonra 0970');
  // 500 gramın altı listedeki satırın dışında: sorulmadan izin yolu gösterilmez
  await page.goto('/kart/?gtip=880622900000#tum-bilgiler');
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

test('Araştırma: liste dışında yalnız tek cümle, gıdada satır yok; “ikinci el” diye arayan ikisinde de başvuru yolunu bulur', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  const satir = page.locator('#belgeler .onlem-satir', { hasText: 'Kullanılmış veya yenileştirilmiş eşya' });
  await page.goto('/kart/?gtip=847710000000#tum-bilgiler');
  await expect(satir.locator('.kul-panel > summary')).toHaveText('Kullanılmışsa izni ve asgari kıymeti hesapla', { timeout: 15000 });
  await page.goto('/kart/?gtip=630900000000#tum-bilgiler');
  await expect(satir.locator('.onlem-metin')).toHaveText(/^Kullanılmış veya yenileştirilmiş ise ithalatı izne tabidir: beyannamede “0962-[^.]*” aranır\.$/, { timeout: 15000 });
  await expect(page.locator('.kul-panel')).toHaveCount(0);
  await page.goto('/kart/?gtip=040610300000#tum-bilgiler');
  await expect(page.locator('#belgeler .onlem-satir').first()).toBeVisible({ timeout: 15000 });
  await expect(satir).toHaveCount(0);
  for (const [aranan, kod] of [['ikinci el 6309', '6309.00.00.00.00'], ['ikinci el 0406.10.30', '0406.10.30.00.00']]) {
    await page.fill('#q', aranan);
    await page.locator('#oneriler button', { hasText: kod }).click();
    await expect(satir.locator('.kul-panel')).toHaveAttribute('open', '', { timeout: 15000 });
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
  await expect((await ac('040610300000', 'ikinci el 0406.10.30')).locator('.kul-baslik')).toHaveText('İzin gerekir: 0962 (liste dışı)');
});

test('Türkiye yılbaşında dişli kutusu dipnotu, belgeler ve belirsiz satır', async ({page})=>{
  const kart='/kart/?gtip=848340519029#tum-bilgiler';
  const row=page.locator('#belgeler .onlem-satir').filter({hasText:'Kullanılmış veya yenileştirilmiş eşya'}).last();
  await page.clock.setFixedTime(new Date('2026-12-31T20:59:59Z'));
  await page.goto(kart);
  await expect(row).toContainText('İthalat: 2026/9');
  await page.clock.setFixedTime(new Date('2026-12-31T21:00:01Z'));
  await page.reload();
  await expect(row).toContainText('İthalat: 2027/9');
  await expect(row).toContainText('15.02.2027');
  await expect(row.locator('a').first()).toHaveAttribute('href',/20261231M3-17.pdf$/);
  const p=row.locator('.kul-panel');
  await p.locator('summary').first().click();
  await cevap(p,'tesvik','hayir').click();
  await p.locator('[name=kul-agirlik]').fill('15000');
  await expect(p.locator('.kul-tutar')).toHaveText('En az 225.000 $');
  await expect(p).toContainText('beş iş gününde');
  await page.goto('/kart/?gtip=392690979024&tarih=2027-01-01#tum-bilgiler');
  await expect(row).toContainText('Doğrulanmadı');
  await expect(row).not.toContainText('0970-TPS');
  await expect(row.locator('.kul-panel')).toHaveCount(0);
});
