import { test, expect } from '@playwright/test';

test('Yargı kontrolü: yönlendirme, dört durum, resmî emsal ve kıyas',async ({page})=>{
  await page.setViewportSize({width:390,height:844});
  await page.goto('/kargo/#ceza');
  await page.getByRole('link',{name:'Hukuki Güvence ve Yargı Denetimi'}).click();
  await expect(page.locator('#profil')).toHaveValue('241');
  await expect(page.locator('#sonuc')).toHaveAttribute('data-durum','gri');
  await page.locator('#olay-tarihi').fill('2026-12-20');
  const checks=page.locator('#kontrol-listesi select');
  for(const x of await checks.all())await x.selectOption('evet');
  await page.locator('#ictihat').selectOption('uygun');
  await expect(page.locator('#sonuc')).toHaveAttribute('data-durum','yesil');
  await page.getByLabel(/Doğrudan kanuni yükümlülük/).selectOption('hayir');
  await expect(page.locator('#sonuc')).toHaveAttribute('data-durum','kirmizi');
  await page.getByLabel(/Doğrudan kanuni yükümlülük/).selectOption('risk');
  await expect(page.locator('#sonuc')).toHaveAttribute('data-durum','turuncu');
  await page.locator('#karar-ara').fill('2025/7');
  await expect(page.locator('#kararlar')).toContainText('Transit eşyanın gümrüklenmiş değerinin ispatı');
  await page.locator('#karar-a').selectOption('d-kartus');
  await page.locator('#karar-b').selectOption('d-atv');
  await expect(page.locator('#karsilastirma')).toContainText('Başka dosyada uygulanma sınırı');
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
});

test('Yargı kontrolü: TXT içerikleri yalnız cihazda, hükmü doğrulanmayan aday ayrıdır',async ({page})=>{
  await page.goto('/hukuki-guvence/');
  await page.locator('#karar-filtre').selectOption('dogrulanmadi');
  const aday=page.locator('#karar-uyap-tasit-aday');
  await aday.locator('summary').click();
  await expect(aday).toContainText('Doğrulanmadı');
  await expect(aday).not.toContainText('Mahkemenin kendi değerlendirmesi');
  const requests=[];
  page.on('request',r=>requests.push(r.url()));
  await page.locator('#belge-dosya').setInputFiles({name:'ornek.txt',mimeType:'text/plain',buffer:Buffer.from('GK m.237; beyanname ve tutanak.')});
  await page.locator('#belge-tara').click();
  await expect(page.locator('#belge-bulgular')).toContainText('Mevcut delil ve kaynağı · İz var');
  await expect(page.locator('#belge-bulgular')).toContainText('Tebliğ, başvuru mercii ve süre · İz bulunamadı');
  await page.locator('#belge-temizle').click();
  await expect(page.locator('#belge-metin')).toHaveValue('');
  expect(requests).toEqual([]);
});
