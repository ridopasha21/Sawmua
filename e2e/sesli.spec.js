import { test, expect } from './ortak.js';

// Test tarayıcısında ses yoktur; konuşma motorunun yerine söyleneni kaydeden bir taklit konur.
const taklit = (page, diller = ['tr-TR']) => page.addInitScript(diller => {
  window.soylenen = [];
  const s = { speaking: false, pending: false, getVoices: () => diller.map(lang => ({ lang, name: lang, voiceURI: lang })), speak(u) { s.speaking = true; window.soylenen.push({ metin: u.text, hiz: u.rate, dil: u.lang }); window.soz = u; u.onstart?.(); }, cancel() { s.speaking = false; }, addEventListener() {} };
  Object.defineProperty(window, 'speechSynthesis', { value: s }); window.SpeechSynthesisUtterance = class { constructor(t) { this.text = t; } };
  window.bitir = () => { s.speaking = false; window.soz.onend(); };
}, diller);
const son = page => page.evaluate(() => window.soylenen.at(-1));

test('Mevzuat: madde dinlenir, hız seçilir, duraklatılır; belge değişince ses susar', async ({ page }) => {
  const hata = []; page.on('pageerror', e => hata.push(e.message)); await taklit(page);
  await page.goto('/mevzuat/#belge=1.5.4458&m=235'); await page.getByRole('button', { name: 'm.235 metninden başlayarak dinle' }).click();
  const cubuk = page.getByRole('region', { name: 'Sesli anlatım' }); await expect(cubuk).toBeVisible(); await expect(cubuk).toContainText('m.235');
  expect((await son(page)).metin).toBe('Madde 235'); await expect(page.locator('#m-235 h3')).toHaveClass(/sesli-okunan/);
  await page.evaluate(() => window.bitir()); expect((await son(page)).metin).toContain('28 Mart 2013'); await expect(page.locator('#m-235 .mvz-yazi p').first()).toHaveClass(/sesli-okunan/);
  await cubuk.getByLabel('Okuma hızı').selectOption('2'); await expect.poll(async () => (await son(page)).hiz).toBe(2);
  expect(await cubuk.getByLabel('Okuma hızı').locator('option').allTextContents()).toEqual(['0,5x', '0,75x', '1x', '1,25x', '1,5x', '1,75x', '2x']);
  await cubuk.getByRole('button', { name: 'Duraklat' }).click(); expect(await page.evaluate(() => speechSynthesis.speaking)).toBe(false); await expect(cubuk.getByRole('button', { name: 'Oynat' })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await page.getByRole('link', { name: '‹ Mevzuat listesi' }).click(); await expect(cubuk).toBeHidden();
  await page.goto('/mevzuat/#belge=1.5.4458&m=235'); await page.getByRole('button', { name: 'Metni dinle' }).click(); await expect(cubuk.getByLabel('Okuma hızı')).toHaveValue('2'); expect(hata).toEqual([]);
});

test('Akademi: ders dinlenir; şema, düğme ve sorular okunmaz', async ({ page }) => {
  await taklit(page); await page.goto('/akademi/#/ders/657/odev'); await page.getByRole('button', { name: 'Dersi dinle' }).click();
  await expect(page.getByRole('region', { name: 'Sesli anlatım' })).toBeVisible();
  await page.evaluate(() => { for (let i = 0; i < 600 && speechSynthesis.speaking; i++) window.bitir(); });
  const hepsi = (await page.evaluate(() => window.soylenen.map(x => x.metin))).join('\n');
  expect(hepsi).toContain('Konunun amacı'); expect(hepsi).toContain('Sınav tuzakları'); expect(hepsi).not.toMatch(/Adım adım oynat|Örnek 1:|Testi başlat|m\.\d|metnini oku/);
  await expect(page.getByRole('region', { name: 'Sesli anlatım' })).toContainText('Bitti');
});

test('Türkçe ses yoksa metin yabancı sesle okunmaz, ne yapılacağı yazar', async ({ page }) => {
  await taklit(page, ['en-US']); await page.goto('/akademi/#/ders/657/odev'); await page.getByRole('button', { name: 'Dersi dinle' }).click();
  await expect(page.getByRole('region', { name: 'Sesli anlatım' })).toContainText('Türkçe ses yüklü değil'); expect(await page.evaluate(() => window.soylenen.length)).toBe(0);
});

const rehberler = [
  '/muayene-kontrol/',
  '/muayene-rehber/?mod=ihracat',
  '/muayene-rehber/?mod=transit',
  '/kiymet/',
  '/mense/#temel',
  '/kargo/#muayene',
  '/yolcu/#sss',
  '/tasit/',
];
for (const yol of rehberler) {
  test(`Rehber sesi: ${yol}`, async ({ page }) => {
    await taklit(page);
    await page.goto(yol);
    const dinle = page.getByRole('button', { name: 'Rehber metnini dinle' });
    await dinle.first().click();
    await expect.poll(async () => (await son(page))?.metin?.length ?? 0).toBeGreaterThan(2);
    await expect(page.getByRole('region', { name: 'Sesli anlatım' })).toBeVisible();
    await page.getByRole('button', { name: 'Sesli anlatımı kapat' }).click();
    expect(await page.evaluate(() => speechSynthesis.speaking)).toBe(false);
  });
}

test('Rehber sesi: form değeri, sonuç bölümü, gizli kutu ve düğme okunmaz', async ({ page }) => {
  await taklit(page); await page.goto('/kiymet/');
  await page.locator('#dersler').evaluate(el => {
    const f = document.createElement('form'), p = document.createElement('p'), i = document.createElement('input'), b = document.createElement('button');
    p.textContent = 'GİZLİ_FORM_NOTU'; i.value = 'GİZLİ_MİKTAR'; b.textContent = 'GİZLİ_BUTON';
    f.append(p, i, b); el.append(f);
    for (const attr of ['aria-live', 'hidden']) {
      const d = document.createElement('div'), p = document.createElement('p');
      d.setAttribute(attr, attr === 'aria-live' ? 'polite' : '');
      p.textContent = 'GİZLİ_SONUÇ'; d.append(p); el.append(d);
    }
  });
  await page.getByRole('button', { name: 'Rehber metnini dinle' }).first().click();
  await page.evaluate(() => { for (let i = 0; i < 700 && speechSynthesis.speaking; i++) window.bitir(); });
  const okunan = await page.evaluate(() => window.soylenen.map(x => x.metin).join(' '));
  expect(okunan.length).toBeGreaterThan(30);
  expect(okunan).not.toContain('GİZLİ');
});

test('Hukuki Güvence: iki ses kaydı ve metinleri yerel ve erişilebilir', async ({ page, request }) => {
  await page.goto('/hukuki-guvence/#dinle');
  const s = page.getByRole('region', { name: 'Ceza ve denetim: dinle' });
  await expect(s).toBeVisible();
  await expect(s.locator('audio[controls][preload="none"]')).toHaveCount(2);
  await expect(s.getByRole('link', { name: 'Kayıt metni' })).toHaveCount(2);
  for (const ses of await s.locator('audio').all()) {
    const r = await request.get('/hukuki-guvence/' + (await ses.getAttribute('src')).replace('./', ''));
    expect(r.ok()).toBe(true);
    expect(r.headers()['content-type']).toContain('audio/');
    expect((await r.body()).length).toBeGreaterThan(50000);
  }
});

test('Rehber sesi: sekme değiştiğinde önceki rehber susar', async ({ page }) => {
  await taklit(page); await page.goto('/kiymet/');
  await page.getByRole('button', { name: 'Rehber metnini dinle' }).first().click();
  await expect(page.getByRole('region', { name: 'Sesli anlatım' })).toBeVisible();
  await page.locator('#t-hesapla').click();
  await expect(page.getByRole('region', { name: 'Sesli anlatım' })).toBeHidden();
  expect(await page.evaluate(() => speechSynthesis.speaking)).toBe(false);
});

test('Gümrük Kanunu: 8. maddedeki mülga notu ekranda görünür, seste atlanır', async ({ page }) => {
  await taklit(page);
  await page.goto('/mevzuat/#belge=1.5.4458&m=8');
  const madde = page.locator('#m-8');
  await expect(madde.getByText('(Mülga ikinci paragraf: 18/6/2009-5911/68 md.)', { exact: true })).toBeVisible();
  await madde.getByRole('button', { name: 'm.8 metninden başlayarak dinle' }).click();
  await page.evaluate(() => {
    for (let i = 0; i < 10; i++) {
      if (!speechSynthesis.speaking || window.soylenen.some(x => x.metin.includes('ücretsiz olarak verilir'))) break;
      window.bitir();
    }
  });
  const duyulan = (await page.evaluate(() => window.soylenen)).map(x => x.metin).join(' ');
  expect(duyulan).toMatch(/bilgi talep edebilirler.*ücretsiz olarak verilir/);
  expect(duyulan).not.toMatch(/mülga|5911/i);
  await expect(madde.locator('.mvz-yazi p').nth(2)).toHaveClass(/sesli-okunan/);
  await page.goto('/mevzuat/#belge=1.5.4458&m=43');
  await expect(page.locator('#m-43').getByRole('link', { name: 'Madde 43', exact: true })).toBeVisible();
  await expect(page.locator('#m-43').getByRole('button', { name: 'm.43 metninden başlayarak dinle' })).toHaveCount(0);
});

test('Supertonic Erkek 1: Mevzuat bağlantısı Akademi eğitim kaydını açar', async ({ page, request }) => {
  await page.goto('/mevzuat/#belge=1.5.4458&m=8');
  await page.locator('#m-8').getByRole('link', { name: 'Akademi’de Erkek 1 ile dinle' }).click();
  await expect(page.getByRole('heading', { name: 'Supertonic Erkek 1' })).toBeVisible();
  await expect(page.locator('audio[controls][preload="none"]')).toHaveCount(9);
  for (const kayit of ['madde-8', 'madde-9', 'armonize-sistem', 'giris-muayene', 'giris-kiymet', 'giris-mense', 'giris-kargo', 'giris-yolcu', 'giris-tasit']) {
    const resp = await request.get(`/akademi/sesli-egitim/${kayit}.mp3`);
    expect(resp.ok()).toBe(true);
    expect(resp.headers()['content-type']).toContain('audio/');
    expect((await resp.body()).length).toBeGreaterThan(10000);
  }
});


test('Seçili rehberlerde Erkek 1 eğitim kaydına doğrudan geçilir', async ({ page }) => {
  await page.goto('/kargo/');
  await page.getByRole('link', { name: 'Akademi’de Erkek 1 ile konuya giriş' }).click();
  await expect(page).toHaveURL(/akademi\/sesli-egitim\/#giris-kargo$/);
  await expect(page.locator('#giris-kargo audio')).toBeVisible();
});
