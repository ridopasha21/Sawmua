import { test, expect } from './ortak.js';

test('Kontrol masası: özet, sabit bağlam ve yalnız seçili bölüm', async ({page}) => {
  await page.setViewportSize({width:1440,height:900});
  await page.goto('/kart/?gtip=851632000011');
  const nav=page.getByRole('navigation',{name:'Araştırma bölümleri'});
  await expect(page.locator('#ozet')).toBeVisible();
  await expect(page.locator('#vergiler')).toBeVisible();
  await expect(page.locator('#ozet-vergiler .ozet-vergi')).toHaveCount(4);
  await expect(page.locator('#ozet-vergiler')).toContainText('%2,7');
  expect(await page.evaluate(()=>scrollY)).toBe(0);
  await expect(page.locator('#belge-bolum')).toBeHidden();
  await expect(page.locator('#btb-kap')).toBeHidden();
  await expect(page.locator('#kart-baglam-kod')).toHaveText('8516.32.00.00.11');
  await nav.getByRole('link',{name:'Belgeler ve izinler',exact:true}).click();
  await expect(page.locator('#belge-bolum')).toBeVisible();
  await expect(page.locator('#vergi-bolum')).toBeHidden();
  await expect(page.locator('#ozet')).toBeHidden();
  await expect(nav.getByRole('link',{name:'Belgeler ve izinler',exact:true})).toHaveAttribute('aria-current','location');
  await page.locator('#mense').selectOption('Çin');
  await expect(page.locator('#kart-baglam-mense')).toHaveText('Çin');
  await expect(page.locator('#belge-bolum')).toBeVisible();
  await nav.getByRole('link',{name:'Vergiler',exact:true}).click();
  await expect(page.locator('#vergi-bolum')).toBeVisible();
  await expect(page.locator('#belge-bolum')).toBeHidden();
  await expect(page.locator('#mense-kap')).toBeHidden();
  await nav.getByRole('link',{name:'Menşe karşılaştırma',exact:true}).click();
  await expect(page.locator('#mense-kap')).toBeVisible();
  await expect(page.locator('#vergi-bolum')).toBeHidden();
  await nav.getByRole('link',{name:'Tüm bilgiler',exact:true}).click();
  await expect(page.locator('#vergi-bolum')).toBeVisible();
  await expect(page.locator('#belge-bolum')).toBeVisible();
  await expect(page.locator('#takip-bolum')).toBeVisible();
  await page.goBack();
  await expect(page.locator('#mense-kap')).toBeVisible();
  await expect(page.locator('#belge-bolum')).toBeHidden();
});

test('Kontrol masası: mobilde konu geçişi ve doğrudan detay adresi', async ({page}) => {
  await page.setViewportSize({width:390,height:844});
  await page.goto('/kart/?gtip=851632000011#kod-ayrinti');
  const nav=page.getByRole('navigation',{name:'Araştırma bölümleri'});
  await expect(page.locator('#kod-ayrinti')).toBeVisible();
  await expect(page.locator('#kod-ayrinti')).toHaveAttribute('open','');
  await expect(page.locator('#vergi-bolum')).toBeHidden();
  await expect(nav.getByRole('link',{name:'Fasıl, pozisyon ve alt pozisyon notları',exact:true})).toHaveAttribute('aria-current','location');
  await nav.getByRole('link',{name:'Özet',exact:true}).click();
  await expect(page.locator('#ozet')).toBeVisible();
  const [o,k] = await Promise.all([page.locator('#ozet').boundingBox(),page.locator('.kart-bas').boundingBox()]);
  expect(o.y).toBeLessThan(k.y);
  await page.locator('#ozet').getByRole('link',{name:/Gözetim ve önlemler/}).click();
  await expect(page.locator('#onlem-bolum')).toBeVisible();
  await expect(page.locator('#vergi-bolum')).toBeHidden();
  await expect(page.locator('#kart-yeni-ara')).toBeVisible();
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
  await page.locator('#kart-yeni-ara').click();
  await expect(page.locator('#q')).toBeFocused();
});

test('Kontrol masası: kod seçilmeden bağımsız araçlar erişilir', async ({page}) => {
  await page.goto('/kart/#takip-bolum');
  await expect(page.locator('#takip-bolum')).toBeVisible();
  await expect(page.locator('#bos')).toBeHidden();
  await page.getByRole('navigation',{name:'Araştırma bölümleri'}).getByRole('link',{name:'Özet',exact:true}).click();
  await expect(page.locator('#bos')).toBeVisible();
  await expect(page.locator('#takip-bolum')).toBeHidden();
});

test('Canlı kod listesi: 8, 851 ve 8516.32 eşleşmeleri tam sayılır; sayfa değişir ve satır kartı açar', async ({page})=>{
  await page.goto('/kart/');
  const q=page.locator('#q'), ol=page.locator('#oneriler');
  const rows=(await (await page.request.get('/data/tgtc/8.json')).json());
  const hits=p=>rows.filter(r=>r[0].length===12&&r[0].startsWith(p)).sort((a,b)=>a[0].localeCompare(b[0])).map(r=>r[0]);
  const shown=()=>ol.locator('button[data-gtip]').evaluateAll(a=>a.map(b=>b.dataset.gtip));
  await q.fill('8');await expect(ol.locator('.kod-liste-durum')).toHaveAttribute('data-toplam',String(hits('8').length),{timeout:15000});
  expect(await shown()).toEqual(hits('8').slice(0,50));
  await ol.getByRole('combobox',{name:'Sonuç sayfası'}).selectOption('1');
  await expect(ol.locator('button[data-gtip]').first()).toHaveAttribute('data-gtip',hits('8')[50]);
  expect(await shown()).toEqual(hits('8').slice(50,100));
  await q.fill('851');await expect(ol.locator('.kod-liste-durum')).toHaveAttribute('data-toplam',String(hits('851').length));
  expect(await shown()).toEqual(hits('851').slice(0,50));
  await q.fill('8516.32');await expect(ol.locator('.kod-liste-durum')).toHaveAttribute('data-toplam',String(hits('851632').length));
  expect(await shown()).toEqual(hits('851632'));
  await expect(ol.locator('.kod-grup-poz')).toContainText('85.16');
  await expect(ol.locator('.kod-grup-alt')).toContainText('8516.32');
  await expect(ol.locator('button[data-gtip="851632000019"]')).toContainText('%2,7');
  await ol.locator('button[data-gtip="851632000019"]').click();
  await expect(page.locator('#tanim')).toHaveText('Diğerleri');
  await expect(ol).toBeHidden();
  await expect(page.locator('#ozet')).toBeVisible();
});

test('Canlı kod listesi: telefonda bir rakam, boş ve harf araması; eski oran uydurmaz', async ({page})=>{
  await page.setViewportSize({width:390,height:844});await page.goto('/kart/?gtip=851');
  const q=page.locator('#q'),ol=page.locator('#oneriler');
  await expect(ol.locator('button[data-gtip]').first()).toBeVisible();
  await q.fill('851632');await expect(ol.locator('.kod-liste-durum')).toHaveAttribute('data-toplam','3');
  await page.locator('#tarih').fill('2027-01-01');await page.locator('#tarih').dispatchEvent('change');
  const gv = ol.locator('button[data-gtip="851632000019"] .kod-liste-vergi').first();
  await expect(gv).toContainText('%2,7'); // 2027 GV artık doğrulandı.
  await page.locator('#tarih').fill('2028-01-01');await page.locator('#tarih').dispatchEvent('change');
  await expect(gv).toContainText('Kayıt yok'); // Henüz doğrulanmamış yıl.
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
  await q.fill('851698');await expect(ol.locator('.kod-liste-durum')).toHaveAttribute('data-toplam','0');
  await q.fill('');await expect(ol).toBeHidden();
  await q.fill('yolcu');await expect(ol.locator('.oneri-mevzuat').first()).toBeVisible();
  await expect(ol).not.toHaveClass(/kod-listesi/);
});

test('İki bölmeli araştırma: solda yalnız tarife ağacı, sağda vergiler ve izin sekmesi', async ({page})=>{
  await page.setViewportSize({width:1440,height:900});
  await page.goto('/kart/');
  await page.locator('#q').fill('851632');
  await expect(page.locator('#agac-arama')).toBeVisible();
  await expect(page.locator('#kod-sonuc-yeri .kod-liste-durum')).toHaveAttribute('data-toplam','3');
  await expect(page.locator('#agac-arama button[data-tree-gtip]')).toHaveCount(3);
  const l=await page.locator('.kart-yan').boundingBox(),r=await page.locator('#kart').boundingBox();
  expect(l.x+l.width).toBeLessThan(r.x);
  await expect(page.locator('.kart-yan #bolum-kisayollari')).toHaveCount(0);
  await page.locator('#agac-arama button[data-tree-gtip="851632000019"]').click();
  await expect(page.locator('#kart #ozet')).toBeVisible();
  await expect(page.locator('#agac-arama button[data-tree-gtip="851632000019"]')).toHaveAttribute('aria-current','true');
  const nav=page.getByRole('navigation',{name:'Araştırma bölümleri'});
  await nav.getByRole('link',{name:'Belgeler ve izinler',exact:true}).click();
  await expect(page.locator('#belge-bolum')).toBeVisible();
  await expect(page.locator('#agac-arama')).toBeVisible();
  await page.locator('#agac-sonuclara-don').click();
  await expect(page.locator('#kod-sonuc-yeri .kod-liste-durum')).toHaveAttribute('data-toplam','3');
  await expect(page.locator('#q')).toHaveValue('851632');
});
