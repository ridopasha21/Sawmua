import {expect,test} from '@playwright/test';

test('Yazdırma aktarılan arşiv kaleminde engeli ve hesap kısayolunu gösterir',async({page})=>{
  await page.addInitScript(()=>{
    localStorage.setItem('saw-gumruk-tax-recipes-v1',JSON.stringify([{
      id:'uyari-test',name:'Arşiv test eşyası',date:'2026-12-21',gtip:'6205.20.00.00.18',unitValue:'3.500,00',valueBasis:'CIF',
      rates:{gv:{rate:'0'},igv:{rate:'0'},otvTotal:{rate:'0'},kdv:{rate:'0'}}
    }]));
    window.printCalls=0;
    window.print=()=>window.printCalls++;
  });
  await page.goto('/kemt/');
  await page.locator('#tax-bank > summary').click();
  await page.locator('#bank-date').fill('2026-12-22');
  await page.getByRole('button',{name:'Arşiv test eşyası sepete ekle'}).click();
  await page.getByRole('button',{name:'Sepeti belgeye aktar'}).click();
  await page.locator('#print').click();
  await expect(page.locator('#print-action-message')).toContainText('PDF yazdırılmadı. 1. kalem');
  await expect(page.locator('#print-action-detail')).toContainText('Doğrulanmış CIF olarak kullan');
  await expect(page.locator('#print-action')).toBeFocused();
  await expect(page.locator('#print-browser-help')).toBeHidden();
  expect(await page.evaluate(()=>window.printCalls)).toBe(0);
  await page.emulateMedia({media:'print'});
  await expect(page.locator('#print-action')).toBeHidden();
  await expect(page.locator('#kemt-print-blocker')).toBeVisible();
  await page.emulateMedia({media:'screen'});
  await page.getByRole('button',{name:'1. kalemin hesabını aç'}).click();
  await expect(page.locator('#row-dialog')).toBeVisible();
  const d=page.locator('#row-dialog');
  await d.getByRole('button',{name:'Doğrulanmış CIF olarak kullan'}).click();
  await d.locator('#all-taxes').check();
  await d.getByRole('button',{name:'Hesapla',exact:true}).click();
  await d.getByRole('button',{name:'Kaydet ve kapat',exact:true}).click();
  await page.locator('#print').click();
  await expect(page.locator('#print-action')).toBeHidden();
  await expect(page.locator('#print-browser-help')).toBeVisible();
  expect(await page.evaluate(()=>window.printCalls)).toBe(1);
});

test('Boş belge yazdırılmaz; görünür uyarı kalem eklemeyi tarif eder',async({page})=>{
  await page.goto('/kemt/');
  await page.locator('#print').click();
  await expect(page.locator('#print-action-message')).toContainText('PDF yazdırılmadı.');
  await expect(page.locator('#print-action-detail')).toContainText('Kalem ekle');
  await expect(page.locator('#print-action-open')).toBeHidden();
});

test('Yazdırma tüm bekleyen kalemleri gösterir ve CIF girilmiş kalemde yeniden CIF istemez',async({page})=>{
  await page.addInitScript(()=>{
    const date='2026-12-21',rates={gv:{rate:'2.2'},igv:{rate:'0'},otvTotal:{rate:'0'},kdv:{rate:'20'}};
    localStorage.setItem('saw-gumruk-tax-recipes-v1',JSON.stringify([
      {id:'uyari-sac',name:'A saç örneği',date,gtip:'6704.11.00.00.00',unitValue:'1.650,00',valueBasis:'CIF',rates},
      {id:'uyari-altin',name:'B altın örneği',date,gtip:'7113.19.00.00.11',unit:'gram',unitValue:'6.150,00',valueBasis:'CIF',rates}
    ]));
    window.printCalls=0;window.print=()=>window.printCalls++;
  });
  await page.goto('/kemt/');
  await page.locator('#event-date').fill('2026-12-22');
  await page.locator('#tax-bank > summary').click();
  await page.getByRole('button',{name:'A saç örneği sepete ekle'}).click();
  await page.getByRole('button',{name:'B altın örneği sepete ekle'}).click();
  await page.getByRole('button',{name:'Sepeti belgeye aktar'}).click();
  await page.getByRole('button',{name:'1. kalemi yeniden hesapla'}).click();
  const d=page.locator('#row-dialog');
  await d.getByRole('button',{name:'Doğrulanmış CIF olarak kullan'}).click();
  await d.getByRole('button',{name:'Hesapla',exact:true}).click();
  await d.getByRole('button',{name:'Kaydet ve kapat',exact:true}).click();
  await page.locator('#print').click();
  await expect(page.locator('#print-action-message')).toContainText('2 arşiv kalemi kontrol bekliyor');
  await expect(page.locator('#print-action-detail')).toContainText('Vergilerin tamamını girdim');
  await expect(page.locator('#print-action-detail')).not.toContainText('CIF');
  await expect(page.locator('#print-action-rest')).toContainText('Doğrulanmış CIF olarak kullan');
  await expect(page.locator('#print-action-rest')).toContainText('Külçe düşümü');
  await page.getByRole('button',{name:'1. kalemin hesabını aç'}).click();
  await d.locator('#all-taxes').check();
  await d.getByRole('button',{name:'Hesapla',exact:true}).click();
  await d.getByRole('button',{name:'Kaydet ve kapat',exact:true}).click();
  await page.locator('#print').click();
  await expect(page.locator('#print-action-message')).toContainText('2. kalem');
  await expect(page.locator('#print-action-rest li')).toHaveCount(0);
  await expect(page.getByRole('button',{name:'2. kalemin hesabını aç'})).toBeVisible();
  expect(await page.evaluate(()=>window.printCalls)).toBe(0);
});
