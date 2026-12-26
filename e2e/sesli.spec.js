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
