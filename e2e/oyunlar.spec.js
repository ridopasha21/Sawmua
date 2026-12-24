import { expect, test } from './ortak.js';

test.beforeEach(async ({ page }) => {
  page.hatalar = [];
  page.on('pageerror', e => page.hatalar.push(e.message));
  await page.goto('/oyunlar/');
  await expect(page.locator('.oyun-kart')).toHaveCount(14);
});
test.afterEach(async ({ page }) => { expect(page.hatalar).toEqual([]); });

const ac = (page, k) => page.locator('[data-oyun=' + k + ']').click();
async function turuBitir(page) {
  for (let i = 0; i < 10; i++) {
    await page.locator('.secenekler button').first().click();
    await expect(page.locator('.secenekler .dogru')).toHaveCount(1);
    await page.locator('.cevap button').click();
  }
  await expect(page.locator('.oyun-sonuc h3')).toHaveText(/^\d+ \/ 10 doğru$/);
}
test('Oyunlar: GTİP Avcısı on soruda biter ve en iyi sonuç saklanır', async ({ page }) => {
  await ac(page, 'gtip');
  await page.getByRole('button', { name: 'Tanımlı' }).click();
  await expect(page.locator('.secenekler button')).toHaveCount(4);
  await turuBitir(page);
  await page.reload();
  await expect(page.locator('[data-oyun=gtip] small')).toHaveText(/En iyi: \d+ doğru/);
});
test('Oyunlar: Hangisi, neden? gerekçeyi ve dayanağı gösterir', async ({ page }) => {
  await ac(page, 'ayrim');
  await expect(page.locator('.konular button')).toHaveCount(6);
  await page.locator('[data-konu="0"]').click();
  await expect(page.locator('.secenekler button')).toHaveCount(2);
  await page.locator('.secenekler button').first().click();
  await expect(page.locator('.cevap')).toContainText('Dayanak:');
  await page.locator('.cevap button').click();
  for (let i = 1; i < 10; i++) { await page.locator('.secenekler button').first().click(); await page.locator('.cevap button').click(); }
  const dogru = Number((await page.locator('.oyun-sonuc h3').textContent()).split(' ')[0]);
  await page.getByRole('button', { name: 'Yeniden oyna' }).click();
  await expect(page.locator('[data-konu="0"]')).toContainText(dogru + ' bildiğin');
});
test('Oyunlar: vergi sorusu doğrulanmış tarihte sorulur, aralık dışında kapalıdır', async ({ page }) => {
  await page.clock.setFixedTime(new Date('2026-12-22T09:00:00Z'));
  await page.reload();
  await ac(page, 'vergi');
  await turuBitir(page);
  await page.clock.setFixedTime(new Date('2027-02-01T09:00:00Z'));
  await page.reload();
  await ac(page, 'vergi');
  await expect(page.locator('#alan')).toContainText('oyun şimdilik kapalı');
});
test('Oyunlar: fasıl eşleştirme ve yapboz sonuna kadar oynanır', async ({ page }) => {
  await ac(page, 'fasil');
  await expect(page.locator('.sutun.ad button:enabled')).toHaveCount(6); // Kartlar yüklenmeden sayılırsa turlar kayar.
  for (let i = 0; i < 6; i++) {
    const no = page.locator('.sutun.no button:enabled').first(), ad = page.locator('.sutun.ad button:enabled'), n = await ad.count();
    for (let j = 0; j < n; j++) {
      await no.click(); await ad.nth(j).click();
      if (await page.locator('.oyun-sonuc').count() || await page.locator('.sutun.no button:enabled').count() === 5 - i) break;
    }
  }
  await expect(page.locator('.oyun-sonuc h3')).toContainText('hamlede bitti');
  await page.getByRole('button', { name: 'Bütün oyunlar' }).last().click();
  await ac(page, 'yapboz');
  for (let y = 0; y < 5; y++) {
    await expect(page.locator('#durum')).toContainText('Yapboz ' + (y + 1));
    await expect(page.locator('.kod')).toHaveText(/^\d\d··\./);
    while (!await page.locator('.cevap button').count()) await page.locator('.secenekler button:enabled').first().click();
    await expect(page.locator('.kod')).toHaveText(/^\d{4}(\.\d\d){4}$/);
    await page.locator('.cevap button').click();
  }
  await expect(page.locator('.oyun-sonuc h3')).toContainText('/ 5 yapboz hatasız');
});
test('Oyunlar: eşya çizimi soruda ve vergi seçeneklerinde gerçekten çizilir', async ({ page }) => {
  await page.clock.setFixedTime(new Date('2026-12-22T09:00:00Z'));
  await page.reload();
  const cizildi = yer => expect.poll(() => yer.evaluate(u => u.getBBox().width)).toBeGreaterThan(5);
  await ac(page, 'gtip');
  await page.getByRole('button', { name: 'Tanımlı' }).click();
  await cizildi(page.locator('.soru-bas .gorsel use'));
  await page.locator('#geri').click();
  await ac(page, 'vergi');
  await expect(page.locator('.secenekler .gorsel')).toHaveCount(2);
  await cizildi(page.locator('.secenekler .gorsel use').first());
  await page.locator('#geri').click();
  await ac(page, 'yapboz');
  await cizildi(page.locator('.soru-bas .gorsel use'));
});
test('Oyunlar: telefonda yatay taşma yok', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 780 });
  const tasma = () => page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
  const cek = ad => process.env.SHOT ? page.screenshot({ path: process.env.SHOT + ad + '.png' }) : null;
  await cek('liste'); expect(await tasma()).toBeLessThanOrEqual(0);
  for (const k of ['gtip', 'ayrim', 'vergi', 'fasil', 'yapboz']) {
    await ac(page, k);
    if (k === 'gtip') await page.getByRole('button', { name: 'Tanımlı' }).click();
    await expect(page.locator('.secenekler button, .kart').first()).toBeVisible();
    if (k === 'ayrim') { await page.locator('[data-konu="-1"]').click(); await page.locator('.secenekler button').first().click(); await expect(page.locator('.cevap')).toContainText('Dayanak:'); }
    expect(await tasma(), k).toBeLessThanOrEqual(0);
    await page.evaluate(() => scrollTo(0, 0)); await cek(k);
    await page.locator('#geri').click();
  }
});

test('Mevzuat oyunları: ikilem alıntı ve madde bağlantısı gösterir, tur biter', async ({ page }) => {
  await expect(page.locator('#liste h2')).toHaveText(['Yarışma', 'Nöbet', 'GTİP ve vergi', 'Mevzuat']);
  await ac(page, 'madde');
  await expect(page.locator('.konular button')).toHaveCount(6);
  await page.locator('[data-konu="0"]').click();
  await expect(page.locator('.secenekler button')).toHaveCount(2);
  await page.locator('.secenekler button').first().click();
  await expect(page.locator('.cevap blockquote')).toBeVisible();
  await expect(page.locator('.cevap a')).toHaveAttribute('href', /mevzuat\/#belge=1\.5\.4458&m=\d+/);
  await page.locator('.cevap button').click();
  for (let i = 1; i < 10; i++) { await page.locator('.secenekler button').first().click(); await page.locator('.cevap button').click(); }
  await expect(page.locator('.oyun-sonuc h3')).toHaveText(/ \/ 10 doğru$/);
});
test('Mevzuat oyunları: süre soruları ve Dayanak Avcısı sonuna kadar oynanır', async ({ page }) => {
  await ac(page, 'sure');
  await page.locator('[data-konu="-1"]').click();
  await expect(page.locator('.secenekler button')).toHaveCount(4);
  await turuBitir(page);
  await page.getByRole('button', { name: 'Bütün oyunlar' }).last().click();
  await ac(page, 'dayanak');
  await expect(page.locator('.secenekler button')).toHaveCount(4);
  await turuBitir(page);
});
test('Madde Madde: belge ve bölüm seçilir, alıntı görünür, bilinen soru sayılır', async ({ page }) => {
  await ac(page, 'tek');
  await expect(page.locator('.konular button')).toHaveCount(3);
  await page.locator('[data-konu="1"]').click();
  await expect(page.locator('.konular button')).toHaveCount(19);
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
  await page.locator('[data-konu="2"]').click();
  await expect(page.locator('#alan > .muted')).toHaveText(/^Gümrük Yönetmeliği m\.\d/);
  await expect(page.locator('.secenekler button')).toHaveCount(2);
  await page.locator('.secenekler button').first().click();
  await expect(page.locator('.cevap blockquote')).toBeVisible();
  await expect(page.locator('.cevap a')).toHaveAttribute('href', /mevzuat\/#belge=7\.5\.13472&m=\d+/);
  await page.locator('.cevap button').click();
  for (let i = 1; i < 10; i++) { await page.locator('.secenekler button').first().click(); await page.locator('.cevap button').click(); }
  await expect(page.locator('.oyun-sonuc h3')).toHaveText(/ \/ 10 doğru$/);
  const bilinen = Number((await page.locator('.oyun-sonuc h3').textContent()).split(' ')[0]);
  await page.getByRole('button', { name: 'Yeniden oyna' }).click();
  await expect(page.locator('[data-konu="1"] span')).toHaveText('552 soru · ' + bilinen + ' bildiğin');
});
for (const [oyun, konu, belge] of [['rejim', 11, /m\./], ['genelge', 9, /^\d{4}\/\d+ sayılı Genelge$/]]) test('Kısa bilgi, alıntı ve tur sonu notları görünür: ' + oyun, async ({ page }) => {
  await ac(page, oyun);
  await expect(page.locator('.konular button')).toHaveCount(konu);
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
  await page.locator('[data-konu="-1"]').click();
  for (let i = 0; i < 10; i++) {
    await expect(page.locator('.secenekler button')).toHaveCount(2);
    await page.locator('.secenekler button').first().click();
    if (!i) { await expect(page.locator('.cevap p').first()).not.toBeEmpty(); await expect(page.locator('.cevap blockquote')).toBeVisible(); await expect(page.locator('.cevap a')).toHaveText(belge); }
    await page.locator('.cevap button').click();
  }
  await expect(page.locator('.oyun-sonuc h3')).toHaveText(/ \/ 10 doğru$/);
  const dogru = Number((await page.locator('.oyun-sonuc h3').textContent()).split(' ')[0]);
  await expect(page.locator('.oyun-sonuc li')).toHaveCount(10);
  if (dogru) await expect(page.locator('.oyun-sonuc summary')).toHaveText('Bildiklerinin kısa notları (' + dogru + ')');
});

test('Genelge oyunu: girişe kadarki belgeli navlun kıymete eklenir ve güncel dayanak gösterilir', async ({page}) => {
  await ac(page, 'genelge');
  await page.getByRole('button', {name: /Kargo, posta ve numune/}).click();
  const prompt = page.locator('#alan h3.soru');
  let found = false;
  for (let i = 0; i < 10 && await prompt.isVisible(); i++) {
    const text = await prompt.textContent();
    expect(text).not.toMatch(/Aynı satıcı, aynı kişiye, aynı gün|Sınıra bakarken kargo ücreti/);
    if (text.includes('Belgelenen bu navlun gideri')) {
      found = true;
      const dogru = page.getByRole('button', {name:/^Evet, gümrük kıymetine ilave edilir/});
      await dogru.click();
      await expect(dogru).toHaveClass(/(^|\s)dogru(\s|$)/);
      await expect(page.locator('.cevap blockquote')).toContainText('eşyanın kıymetine ilave edilir');
      await expect(page.locator('.cevap a')).toHaveText('2024/23 sayılı Genelge');
      await expect(page.locator('.cevap a')).toHaveAttribute('href', /mevzuat\/#belge=gnl-2024-23$/);
    } else {
      await page.locator('.secenekler button').first().click();
    }
    await page.locator('.cevap button').click();
  }
  expect(found).toBe(true);
});

test('Kapı Nöbeti: sahne açılır, üç yanlışta biter, çıkınca sahne kapanır', async ({ page }) => {
  test.slow(); // Tur üç yanlışa kadar sürer, soru sayısı rastgeledir; ekran kartı olmayan sunucuda uzun tur 30 saniyeyi aşar.
  await ac(page, 'nobet');
  await expect(page.locator('.sahne canvas')).toHaveCount(1);
  const gorulen = new Set();
  for (let i = 0; i < 60 && await page.locator('.balon').count(); i++) {
    gorulen.add(await page.locator('.soran').textContent()); await expect(page.locator('.secenekler button')).toHaveCount(2);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
    await page.locator('.secenekler button').first().click(); await page.locator('.cevap button').click();
  }
  await expect(page.locator('.oyun-sonuc h3')).toHaveText(/: \d+ geçiş$/); expect(gorulen.size).toBeGreaterThan(2);
  await expect(page.locator('.sahne')).toHaveCount(0); await expect(page.locator('.hero')).toBeVisible();
});
test('Kapı Nöbeti: üç boyutlu çizim yoksa sorular yine gelir', async ({ page }) => {
  await page.addInitScript(() => { HTMLCanvasElement.prototype.getContext = () => null; }); await page.reload();
  await ac(page, 'nobet');
  await expect(page.locator('.sahne.bos')).toHaveCount(1);
  await page.locator('.secenekler button').first().click(); await expect(page.locator('.cevap strong')).toBeVisible();
});
test('Bavul Röntgeni: eşya seçilir, dayanak görünür, tur biter', async ({ page }) => {
  await ac(page, 'rontgen');
  await page.getByRole('button', { name: 'Süresiz oyna' }).click();
  for (let i = 0; i < 10; i++) {
    await expect(page.locator('.r-esya')).toHaveCount(6);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
    await page.locator(i % 2 ? '.temiz' : '.r-esya >> nth=0').click(); await expect(page.locator('.dogru')).toHaveCount(1);
    await expect(page.locator('.cevap a')).toHaveAttribute('href', /m=58$/); await page.locator('.cevap button').click();
  }
  await expect(page.locator('.oyun-sonuc h3')).toHaveText(/ \/ 10 doğru$/);
});

// GTİP Arena: ilk “dogru” soru bilinir, kalanı bilerek yanlış cevaplanır.
// On soru gerçek bekleme süreleriyle oynanır ve test makinesinde ekran kartı yoktur; bu yüzden süre uzun tutulur.
const SAHNE = { timeout: 30000 };
async function arenaOyna(page, dogru) {
  test.setTimeout(90000);
  const cevap = await page.evaluate(() => import('/modules/oyunlar-arena.js').then(m => Object.fromEntries(m.havuz.map(x => [x.soru, x.dogru]))));
  await page.locator('.arena-basla').click();
  for (let i = 0; i < 10; i++) {
    await expect(page.locator('#durum')).toHaveText('Soru ' + (i + 1) + ' / 10'); await expect(page.locator('.arena-sec button')).toHaveCount(4);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
    const d = cevap[await page.locator('.soru').textContent()], sira = await page.locator('.arena-sec button').evaluateAll((b, [d, iyi]) => b.findIndex(x => (x.dataset.deger === d) === iyi), [d, i < dogru]);
    await page.locator('.arena-sec button').nth(sira).click(); await expect(page.locator('.arena-adimlar li').nth(i)).toHaveClass(i < dogru ? 'bildi' : 'bilemedi');
  }
}
test('GTİP Arena: 10’da 10 ÜSTAD; sahne atlanır, kart iner, cevaplar incelenir, rekor kalır', async ({ page }) => {
  await ac(page, 'arena'); await arenaOyna(page, 10);
  const final = page.locator('dialog.final'); await expect(final).toBeVisible(SAHNE); await page.getByRole('button', { name: 'Atla', exact: true }).click();
  await expect(final).toHaveAttribute('data-asama', 'son', SAHNE); await expect(final.locator('h2')).toHaveText('ÜSTAD'); await expect(final).toContainText('TARİFENİN EFENDİSİ'); await expect(final.locator('.final-puan strong')).toHaveText('10'); await expect(final).toContainText('resmî rütbe ya da yeterlilik değildir');
  await page.evaluate(() => { navigator.canShare = () => false; }); const [dosya] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'Sonucu paylaş' }).click()]); expect(dosya.suggestedFilename()).toBe('gtip-arena-10.png');
  await page.getByRole('button', { name: 'Cevapları incele' }).click(); await expect(final).toHaveCount(0); await expect(page.locator('.arena-incele article.bildi')).toHaveCount(10);
  await page.getByRole('button', { name: 'Bütün oyunlar' }).first().click(); await expect(page.locator('[data-oyun=arena]')).toContainText('En iyi: 10 doğru'); await expect(page.locator('.hero')).toBeVisible();
});
test('GTİP Arena: hareket azaltılınca sonuç kartı doğrudan gelir; yanlışlar dayanağıyla listelenir', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' }); await ac(page, 'arena'); await arenaOyna(page, 6);
  const final = page.locator('dialog.final'); await expect(final).toHaveAttribute('data-asama', 'son', SAHNE); await expect(final.locator('h2')).toHaveText('UZMAN MUAYENE'); await expect(final).toContainText('BAŞMUAYENE için 3 doğru kaldı');
  await page.getByRole('button', { name: 'Yanlışları incele' }).click();
  const y = page.locator('.arena-incele article.bilemedi'); await expect(y).toHaveCount(4); for (let i = 0; i < 4; i++) { await expect(y.nth(i)).toContainText('Senin cevabın'); await expect(y.nth(i)).toContainText('Doğru cevap'); await expect(y.nth(i)).toContainText('Dayanak: '); }
  await page.getByRole('button', { name: 'Yeniden oyna' }).click(); await expect(page.locator('.arena-en')).toHaveText('En iyi derecen: UZMAN MUAYENE (6/10). BAŞMUAYENE için 3 doğru daha gerekiyor.');
});
test('GTİP Arena: üç boyutlu çizim yoksa simge gösterilir, sonuç ve kart yine gelir', async ({ page }) => {
  await page.addInitScript(() => { const g = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (t, ...a) { return /webgl/.test(t) ? null : g.call(this, t, ...a); }; }); await page.reload();
  await page.emulateMedia({ reducedMotion: 'reduce' }); await ac(page, 'arena'); await arenaOyna(page, 0);
  await expect(page.locator('dialog.final h2')).toHaveText('YENİ BAŞLAYAN', SAHNE); await expect(page.locator('.final-simge')).toHaveText('🐣', SAHNE); await page.keyboard.press('Escape'); await expect(page.locator('.arena-incele article.bilemedi')).toHaveCount(10);
});
test('GTİP Arena: süreli oyunda vakit dolunca soru yanlış sayılır', async ({ page }) => {
  await ac(page, 'arena'); await page.clock.install(); await page.getByLabel('Soru başına 30 saniye').check(); await page.locator('.arena-basla').click();
  await expect(page.locator('.sure')).toHaveCount(1); await page.clock.runFor(30100); await expect(page.locator('#durum')).toHaveText('Soru 1 / 10 · Süre doldu'); await page.clock.runFor(1500); await expect(page.locator('#durum')).toHaveText('Soru 2 / 10');
});
test('GTİP Arena: telefonda unvan sahnesi atlanmadan sırasıyla oynar', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 664 });
  await page.addInitScript(() => { window.asamalar = []; new MutationObserver(l => l.forEach(m => { if (m.target.dataset?.asama) window.asamalar.push(m.target.dataset.asama); })).observe(document, { subtree: true, attributes: true, attributeFilter: ['data-asama'] }); }); await page.reload();
  await ac(page, 'arena'); await arenaOyna(page, 9); const final = page.locator('dialog.final'); await expect(final).toHaveAttribute('data-asama', 'son', { timeout: 60000 });
  expect(await page.evaluate(() => window.asamalar)).toEqual(['karar', 'puan', 'unvan', 'rozet', 'ad', 'son']); await expect(final.locator('h2')).toHaveText('BAŞMUAYENE'); await expect(final).toContainText('Üstad olmana yalnızca bir doğru kaldı!'); await expect(page.getByRole('button', { name: 'Yeniden oyna' })).toBeInViewport();
});
