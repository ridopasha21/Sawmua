import { test, expect } from '@playwright/test';

test('Ana sayfa Gündemi: resmî kaynak, tarih ve muayene kontrolü; araştırma bağlantısı yok', async ({page}) => {
  await page.clock.setFixedTime(new Date('2026-12-21T18:00:00+03:00'));
  await page.goto('/');
  await page.getByRole('link', {name: 'Gümrük Gündemi ↓'}).click();
  const g = page.getByRole('region', {name:'Gümrük Gündemi'});
  await expect(g.getByRole('article')).toHaveCount(4);
  const future = g.getByRole('region', {name:'Henüz yürürlükte olmayanlar'});
  await expect(future).toContainText('01.01.2027');
  await expect(future).toContainText('Latince türü');
  await expect(future.getByRole('link', {name:'Resmî Gazete'})).toHaveAttribute('href', 'https://www.resmigazete.gov.tr/eskiler/2026/12/20261217-3.htm');
  await expect(future.getByRole('link', {name:/GTİP/})).toHaveCount(0);
  const current = g.getByRole('region', {name:'Yürürlüğe girenler', exact:true});
  await expect(current.getByRole('article')).toHaveCount(3);
  await expect(current).toContainText('12131');
  await expect(current).toContainText('12129');
  await expect(current).toContainText('Marmaraereğlisi');
  await expect(current.getByRole('link', {name:'Mevzuat kaydı'})).toHaveCount(3);
  await expect(g.locator('a[href*="/kart/"]')).toHaveCount(0);
});

test('Gündem telefonda taşmaz; yürürlük günü gelecek başlığı kapanır', async ({page}) => {
  await page.setViewportSize({width:390,height:844});
  await page.clock.setFixedTime(new Date('2027-01-01T00:15:00+03:00'));
  await page.goto('/');
  const g = page.getByRole('region', {name:'Gümrük Gündemi'});
  await expect(g.getByRole('region', {name:'Yürürlüğe girenler', exact:true}).getByRole('article')).toHaveCount(3);
  await expect(g.getByRole('region', {name:'Henüz yürürlükte olmayanlar'})).toBeHidden();
  expect(await g.evaluate(e => e.scrollWidth <= e.clientWidth)).toBeTruthy();
});
