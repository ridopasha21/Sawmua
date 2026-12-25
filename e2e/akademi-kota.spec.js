import { test, expect } from './ortak.js';

for (const [ad, adet, ortak] of [['Gümrük Müdürü', 80, 32], ['Gümrük Müdür Yardımcısı', 40, 16]]) {
  test(`${ad}: deneme ortak ve göreve özel kotaları korur`, async ({ page }) => {
    await page.goto('/akademi/#/kadro');
    await page.getByRole('button', { name: ad, exact: true }).click();
    await page.goto('/akademi/#/deneme');
    await expect(page.getByText(`${ortak} ortak · ${adet - ortak} göreve özel`, { exact: true })).toBeVisible();
    await page.getByRole('button', { name: `${adet} soru, ${adet * 1.5} dakika`, exact: true }).click();
    const sonuc = await page.evaluate(async () => {
      const ilan = (await (await fetch('../data/akademi/kadrolar.json')).json()).ilanlar.find(x => x.id === '2025');
      const ortak = new Set(ilan.ortakKonular.map(k => k.ders).filter(Boolean));
      const ids = JSON.parse(localStorage.getItem('sawmua-akademi-v1')).acik.sorular;
      const sayi = ids.filter(id => ortak.has(id.split('-')[0])).length;
      return [sayi, ids.length - sayi];
    });
    expect(sonuc).toEqual([ortak, adet - ortak]);
  });
}
