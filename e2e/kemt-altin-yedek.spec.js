import {expect,test} from '@playwright/test';

const old={id:'gold-test',name:'Yedek test altın takısı',date:'2026-12-21',gtip:'7113.19.00.00.11',unit:'gram',unitValue:'6.150,00',valueBasis:'CIF',
  rates:{gv:{rate:'2.5'},igv:{rate:'47.5'},otvTotal:{rate:'0'},kdv:{rate:'20'}}};

async function deleteAndRestore(page,entry,kind){
  await page.addInitScript(recipe=>{const key='saw-gumruk-tax-recipes-v1'; if(!localStorage.getItem(key)) localStorage.setItem(key,JSON.stringify([recipe]));},entry);
  await page.goto('/kemt/');
  await page.locator('#tax-bank > summary').click();
  await page.locator('.archive-backup > summary').click();
  const [download]=await Promise.all([page.waitForEvent('download'),page.locator(kind==='xlsx'?'#bank-excel':'#bank-export').click()]);
  const path=await download.path();
  page.once('dialog',dialog=>dialog.accept());
  await page.getByRole('button',{name:entry.name+' kaydını sil'}).click();
  await expect(page.locator('#bank-products')).not.toContainText(entry.name);
  // Use original suggested name: the real restore path detects the format by extension.
  const {readFile}=await import('node:fs/promises');
  await page.locator('#bank-file').setInputFiles({name:'arsiv.'+kind,mimeType:kind==='xlsx'?'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet':'application/json',buffer:await readFile(path)});
  await expect(page.locator('#bank-backup-status')).toContainText('1 yeni ürün eklendi');
  await expect(page.locator('#bank-date')).toHaveValue(entry.date);
  await page.getByRole('spinbutton',{name:entry.name+' miktarı (gram)',exact:true}).fill('3');
  await page.getByRole('button',{name:entry.name+' sepete ekle'}).click();
  await page.getByRole('button',{name:'Sepeti belgeye aktar'}).click();
}

test('KEMT: geri yüklenen eski JSON ziyneti aynı tarihte taslak kalır; doğrulayınca kesin kaydolur',async({page})=>{
  await deleteAndRestore(page,old,'json');
  await expect(page.locator('#bank-status')).toContainText('kontrol bekleyen kalem');
  await expect(page.locator('#lines tbody [data-column=kdv]')).toHaveText('-');
  await expect(page.locator('#lines tbody td.customs-value')).toHaveText('-');
  await expect(page.locator('[data-archive-value-preview]')).toContainText('33.210,00 TL · külçe düşülmedi');
  await page.locator('#print').click();
  await expect(page.locator('#print-action-detail')).toContainText('Külçe düşümü bilgisini');
  await expect(page.locator('#print-action-detail')).not.toContainText('Doğrulanmış CIF olarak kullan');
  await page.getByRole('button',{name:'1. kalemin hesabını aç'}).click();
  const d=page.locator('#row-dialog'),f=n=>d.locator('input[name="'+n+'"]');
  await expect(f('taxDate')).toHaveValue('2026-12-21');
  await expect(f('cif')).toHaveValue('18450.00');
  await expect(f('gv-rate')).toHaveValue('2.5');
  await expect(f('kdv-rate')).toHaveValue('20');
  await d.getByRole('button',{name:'Hesapla',exact:true}).click();
  await expect(d.locator('#calc-result-lines')).toContainText('5535,00 TL');
  await d.getByRole('button',{name:'Taslak kaydet ve kapat'}).click();
  await expect(page.locator('#lines tbody [data-column=kdv]')).toHaveText('-');
  await page.getByRole('button',{name:'1. kalemi yeniden hesapla'}).click();
  await d.locator('#kulce-uygula').check();
  await f('kulceMilyem').fill('916');
  await f('kulceFiyat').fill('6000');
  await d.locator('#all-taxes').check();
  await d.getByRole('button',{name:'Hesapla',exact:true}).click();
  await d.getByRole('button',{name:'Kaydet ve kapat',exact:true}).click();
  await expect(page.locator('#lines tbody [data-column=kdv]')).toHaveText('2.237,40');
  await expect(page.locator('#lines tbody td.customs-value')).toHaveText('29.912,40');
});

test('KEMT: geri yüklenen eksiksiz Excel altın yedeği doğru tarihi, külçe fiyatını ve KDV’yi korur',async({page})=>{
  await deleteAndRestore(page,{...old,kulce:{milyem:'916',fiyat:'6000'}},'xlsx');
  await expect(page.locator('#lines tbody [data-column=kdv]')).toHaveText('2.237,40');
  await expect(page.locator('#lines tbody td.customs-value')).toHaveText('29.912,40');
  await page.getByRole('button',{name:'1. kalemi hesapla',exact:true}).click();
  const d=page.locator('#row-dialog');
  await expect(d.locator('[name=taxDate]')).toHaveValue(old.date);
  await expect(d.locator('#kulce-uygula')).toBeChecked();
  await expect(d.locator('[name=kulceMilyem]')).toHaveValue('916');
  await expect(d.locator('[name=kulceFiyat]')).toHaveValue('6000');
  await d.getByRole('button',{name:'Hesapla',exact:true}).click();
  await d.getByRole('button',{name:'Kaydet ve kapat',exact:true}).click();
  await expect(page.locator('#lines tbody td.customs-value')).toHaveText('29.912,40');
});
