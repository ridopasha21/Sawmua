import {expect,test} from '@playwright/test';

test('KEMT: birim kıymet × miktar kıymeti verir; hazır ibare nota eklenir ve çıktıda görünür',async({page})=>{
  await page.goto('/kemt/');
  await page.locator('#event-date').fill('2026-12-21');
  await page.getByRole('button',{name:'Kalem ekle',exact:true}).click();
  const dialog=page.locator('#row-dialog'), field=n=>dialog.locator('input[name="'+n+'"]');
  await field('description').fill('Altın bilezik');
  await field('quantity').fill('163.6');
  await field('unit').fill('gram');
  await field('unitValue').fill('6.150,0000');
  await expect(field('directValue')).toHaveValue('1006140.00');
  await expect(dialog.locator('#unit-value-note')).toContainText('163,6 gram × 6.150,0000 TL = 1.006.140,00 TL');
  await field('quantity').fill('174.3');
  await expect(field('directValue')).toHaveValue('1071945.00');
  await field('manualTariff').check();
  for(const key of ['gv','igv','otvTotal','kdv','trt','culture']) await field(key+'-amount').fill(key==='gv'?'100':'0');
  await dialog.locator('#all-taxes').check();
  await dialog.getByRole('button',{name:'Hesapla',exact:true}).click();
  await dialog.getByRole('button',{name:'Kaydet ve kapat',exact:true}).click();
  await page.locator('.sheet-notes summary').click();
  await page.locator('#ibare-ekle').click();
  await expect(page.locator('#notes')).toHaveValue(/^21\.12\.2026 tarih ve …… sayılı tutanağa istinaden; eşyanın ayarı bilinmediğinden .*24 ayar altının 1 gram fiyatı 6\.150,0000 TL/);
  await page.locator('#preview').click();
  await expect(page.locator('#lines tbody')).toContainText('174,3 × 6.150,0000');
  await expect(page.locator('#notes-text')).toContainText('24 ayar altının 1 gram fiyatı');
});
