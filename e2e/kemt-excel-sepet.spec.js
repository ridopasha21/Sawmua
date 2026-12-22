import { expect, test } from '@playwright/test';
import { templateColumns } from '../kemt/model.js';
import { xlsxYaz } from '../modules/xlsx-mini.js';
import { rowsToBackup, exportRows } from '../modules/tax-bank.js';

const date='2026-12-17', name='Arşiv CIF örneği';
const fixture=['Excel örnek kalemi','','8516.32.00.00.19','2','adet','','1000','','','100','0','0','220','0','0'];
const zorunlu=page=>page.locator('#lines .customs-value');

test('KEMT: Excel dosyası ve yapıştırılan satır sepette kalır ve belgeye aktarılır',async({page})=>{
  await page.goto('/kemt/');
  const xlsx=xlsxYaz([templateColumns.map(([,label])=>label),fixture],'KEMT');
  await page.locator('#excel-cart-file').setInputFiles({name:'kalemler.xlsx',mimeType:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',buffer:Buffer.from(xlsx)});
  await expect(page.locator('#bank-badge')).toHaveText('Sepet: 1');
  await expect(page.locator('#bank-cart')).toContainText('Gümrüklenmiş değer: 1.320,00 TL');
  await page.locator('#paste').fill(['Eksik vergi',...fixture.slice(1,14),''].join('\t'));
  await page.getByRole('button',{name:'Excel kalemlerini sepete ekle',exact:true}).click();
  await expect(page.locator('#bank-badge')).toHaveText('Sepet: 2');
  await page.reload();
  await expect(page.locator('#bank-badge')).toHaveText('Sepet: 2');
  await page.locator('#bank-transfer').click();
  await expect(zorunlu(page)).toHaveText(['1.320,00','-']);
  await expect(page.locator('#bank-badge')).toHaveText('Sepet: 0');
  await expect(page.locator('#print-check')).toContainText('2. kalemi kontrol et');
});

test('KEMT: arşiv Excel dosyası tarihini ve doğrulanmış birim CIF’i sepette korur',async({page})=>{
  const rate=rate=>({rate,source:'Kullanıcı girişi'});
  const row={name,date,gtip:'8516.32.00.00.19',valueBasis:'CIF',unitValue:'1000,00',rates:{gv:rate('10'),igv:rate('0'),otvTotal:rate('0'),kdv:rate('20')}};
  const grid=exportRows({getItem:()=>JSON.stringify([{...row,id:'fixture'}])});
  expect(JSON.parse(rowsToBackup(grid)).entries[0].valueBasis).toBe('CIF');
  await page.goto('/kemt/');
  await page.locator('#tax-bank > summary').click();
  await page.locator('#bank-file').setInputFiles({name:'urun-arsivi.xlsx',mimeType:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',buffer:Buffer.from(xlsxYaz(grid,'Arşiv'))});
  await expect(page.locator('#bank-date')).toHaveValue(date);
  const catalog=page.locator('#bank-products');
  await catalog.getByRole('spinbutton',{name:name+' adedi'}).fill('2');
  await catalog.getByRole('button',{name:name+' sepete ekle'}).click();
  await expect(page.locator('#bank-cart')).toContainText('CIF: 2.000,00 TL');
  await page.locator('#bank-transfer').click();
  await expect(zorunlu(page)).toHaveText(['2.640,00']);
  await expect(page.locator('#lines tbody [data-value-column=unitValue]')).toHaveText('1.000,00');
  await expect(page.locator('#lines tbody [data-value-column=cif]')).toHaveText('2.000,00');
  await page.emulateMedia({media:'print'});
  await expect(page.locator('#lines tbody [data-value-column=unitValue]')).toBeVisible();
  await expect(page.locator('#lines tbody [data-value-column=cif]')).toBeVisible();
  await expect(page.locator('#print-check')).toHaveText('');
});

test('KEMT: CIF ile hesapla ve kaydet, havuzdan miktarı değiştirip doğrudan aktar',async({page})=>{
  await page.goto('/kemt/');
  await page.getByRole('button',{name:'Kalem ekle',exact:true}).click();
  const dialog=page.locator('#row-dialog'), f=x=>dialog.locator('[name="'+x+'"]');
  await f('description').fill('CIF ile kaydedilen test');
  await f('gtip').fill('8516.32.00.00.19');
  await f('quantity').fill('1');
  await f('unit').fill('adet');
  await f('taxDate').fill(date);
  await f('manualTariff').check();
  await dialog.getByText('Ayrıntılı kıymet girişi',{exact:true}).click();
  await f('cif').fill('1000');
  for(const [key,v] of Object.entries({gv:'10',igv:'0',otvTotal:'0',kdv:'20'}))await f(key+'-rate').fill(v);
  for(const key of ['trt','culture'])await f(key+'-amount').fill('0');
  await dialog.locator('#standard-import').check();
  await dialog.locator('#all-taxes').check();
  await dialog.getByRole('button',{name:'Hesapla',exact:true}).click();
  await dialog.getByRole('button',{name:'Kaydet ve kapat',exact:true}).click();
  await page.locator('#tax-bank > summary').click();
  await page.locator('#bank-date').fill(date);
  const catalog=page.locator('#bank-products');
  await catalog.getByRole('spinbutton',{name:'CIF ile kaydedilen test adedi'}).fill('3');
  await catalog.getByRole('button',{name:'CIF ile kaydedilen test sepete ekle'}).click();
  await page.locator('#bank-transfer').click();
  await expect(zorunlu(page)).toHaveText(['1.320,00','3.960,00']);
});
