import {test,expect} from '@playwright/test';
import {mkdir} from 'node:fs/promises';

const sizes=[[1440,900],[1024,768],[390,844],[360,800]];
for(const [width,height] of sizes)test('полная страница, услуга и контакты '+width+'×'+height,async({page})=>{
 await page.setViewportSize({width,height});
 await page.emulateMedia({reducedMotion:'reduce'});
 await mkdir('reports/screenshots',{recursive:true});
 for(const [path,name,title] of [['/','home','Три Дантиста Плюс'],['/services/implantation','service','Имплантация'],['/contacts','contacts','Контакты'],['/admin/login','admin-login','Вход в панель']]){
  const response=await page.goto(path);
  expect(response?.status()).toBe(200);
  await expect(page.getByRole('heading',{level:1})).toHaveText(title);
  await expect(page.locator('body')).toBeVisible();
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
  await page.evaluate(async()=>{
   await document.fonts.ready;
   for(const img of document.images)img.loading='eager';
   await Promise.all(Array.from(document.images,img=>img.decode()));
  });
  await page.screenshot({path:'reports/screenshots/'+width+'-'+name+'.png',fullPage:true,animations:'disabled'});
 }
});
test('мобильное меню, клавиатура, навигация и режим без анимации',async({browser})=>{
 const context=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,reducedMotion:'reduce'});
 const page=await context.newPage();
 await page.goto('/');
 await expect(page.getByRole('button',{name:'Смотреть в 3D'})).toHaveCount(0);
 const header=page.getByRole('banner');
 await expect(header.getByRole('link',{name:'Написать в WhatsApp'})).toHaveAttribute('href','https://wa.me/79285531550');
 await expect(header.getByRole('link',{name:'Позвонить в клинику'})).toHaveAttribute('href','tel:+79285531550');
 await expect(header.getByRole('link',{name:'Записаться на приём'})).toHaveAttribute('href','/contacts');
 const menu=page.getByRole('button',{name:'Открыть меню'});
 await menu.focus();await page.keyboard.press('Enter');
 await expect(page.getByRole('dialog')).toBeVisible();
 await page.screenshot({path:'reports/screenshots/390-menu.png',animations:'disabled'});
 await page.keyboard.press('Escape');
 await expect(menu).toBeFocused();
 await menu.tap();
 await page.getByRole('dialog').getByRole('link',{name:'Контакты'}).tap();
 await expect(page).toHaveURL(/\/contacts$/);
 await expect(page.locator('main a[href^="tel:"]')).toHaveCount(2);
 await page.goto('/technology');
 const tab=page.getByRole('tab',{name:'КТ-диагностика'});
 await tab.focus();await page.keyboard.press('ArrowRight');
 await expect(page.getByRole('tab',{name:'Микроскоп'})).toBeFocused();
 await expect(page.getByRole('tabpanel')).toContainText('Работа под увеличением');
 await context.close();
});
test('SSR, ссылки, noindex и отсутствие вымышленных материалов',async({page,request})=>{
 const host={'Host':'demo.example.test','X-Forwarded-Host':'demo.example.test'};
 const response=await request.get('/',{headers:host});
 expect(response.status()).toBe(200);
 expect(response.headers()['www-authenticate']).toBeUndefined();
 expect(response.headers()['x-robots-tag']).toContain('noindex');
 const admin=await request.get('/admin',{headers:host,maxRedirects:0});
 expect(admin.status()).toBe(307);
 expect(admin.headers()['location']).toBe('/admin/login');
 const exportResponse=await request.get('/admin/leads/export',{headers:host});
 expect(exportResponse.status()).toBe(401);
 expect(await response.text()).toContain('Преимущества клиники');
 expect(await (await request.get('/robots.txt')).text()).toContain('Disallow: /');
 expect(await (await request.get('/doctors/nonexistent')).status()).toBe(404);
 await page.goto('/services');
 for(const link of await page.locator('main a[href^="/services/"]').all()){
  const href=await link.getAttribute('href');
  expect((await request.get(href!)).ok()).toBeTruthy();
 }
 await page.setViewportSize({width:1440,height:900});
 const header=page.getByRole('banner');
 await expect(header.getByRole('link',{name:'+7 (928) 553-15-50'})).toHaveAttribute('href','tel:+79285531550');
 await expect(header.getByRole('link',{name:'+7 (963) 417-03-03'})).toHaveAttribute('href','tel:+79634170303');
 await header.getByRole('button',{name:'Открыть меню'}).click();
 await expect(page.getByRole('dialog').getByRole('link',{name:'Услуги'})).toHaveAttribute('aria-current','page');
 await page.getByRole('dialog').getByRole('button',{name:'Закрыть меню'}).click();
 await header.getByRole('link',{name:'Записаться на приём'}).click();
 await expect(page).toHaveURL(/\/contacts$/);
});
test('3D загружается по запросу и переключает положение деталей',async({page})=>{
 await page.setViewportSize({width:1440,height:900});
 await page.goto('/');
 await expect(page.locator('canvas')).toHaveCount(0);
 const toggle=page.getByRole('button',{name:'Смотреть в 3D'});
 await toggle.scrollIntoViewIfNeeded();
 await expect(toggle).toBeVisible();
 await toggle.click();
 await expect(page.locator('canvas')).toBeVisible();
 const separate=page.getByRole('button',{name:'Собрать модель'});
 await expect(separate).toBeVisible();
 await page.waitForTimeout(400);
 await page.screenshot({path:'reports/screenshots/1440-model.png',animations:'disabled'});
 await separate.click();
 await expect(page.getByRole('button',{name:'Разнести детали'})).toBeVisible();
 await page.getByRole('button',{name:'Показать постер'}).click();
 await expect(page.locator('canvas')).toHaveCount(0);
});
test('узкие экраны сохраняют заголовок, сетку и доступные кнопки',async({browser})=>{
 for(const [width,height] of [[320,568],[360,640],[390,844],[430,932],[667,375],[760,1024]]){
  const context=await browser.newContext({viewport:{width,height},isMobile:true,hasTouch:true});
  try{
   const page=await context.newPage();
   await page.goto('/');
   await page.evaluate(()=>document.fonts.ready);
   const layout=await page.evaluate(()=>{
    const rect=(selector:string)=>document.querySelector(selector)!.getBoundingClientRect();
    const title=document.querySelector('h1')!;
    const text=document.createRange();
    text.selectNodeContents(title);
    const headline=text.getBoundingClientRect();
    const heroAction=rect('.hero-cta');
    const actions=[...document.querySelectorAll('.mobile-contact-bar a')].map(link=>link.getBoundingClientRect());
    return{
     width:document.documentElement.scrollWidth,
     titleRight:headline.right,
     imageHeight:rect('.direction-grid .implantation figure').height,
     posterBottom:rect('.hero-art').bottom,
     captionTop:rect('.hero-caption').top,
     actionHeight:Math.min(heroAction.height,...actions.map(r=>r.height)),
     barBottom:rect('.mobile-contact-bar').bottom,
     actionsAligned:Math.abs(actions[0].top-actions[1].top)<1
    };
   });
   expect(layout.width).toBeLessThanOrEqual(width);
   expect(layout.titleRight).toBeLessThanOrEqual(width);
   expect(layout.imageHeight).toBeGreaterThan(150);
   expect(layout.captionTop).toBeGreaterThanOrEqual(layout.posterBottom-1);
   expect(layout.actionHeight).toBeGreaterThanOrEqual(44);
   expect(layout.actionsAligned).toBe(true);
   expect(Math.abs(layout.barBottom-height)).toBeLessThan(2);
   for(const path of ['/services','/services/implantation','/technology','/contacts']){
    await page.goto(path);
    expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    const bar=page.getByRole('navigation',{name:'Быстрая связь с клиникой'});
    await expect(bar.getByRole('link',{name:'Позвонить'})).toHaveAttribute('href','tel:+79285531550');
    await expect(bar.getByRole('link',{name:'Написать'})).toHaveAttribute('href','https://wa.me/79285531550');
    await expect(bar.getByRole('link',{name:'Маршрут'})).toHaveAttribute('href','https://yandex.ru/maps/?mode=routes&rtext=~42.032808%2C48.294822');
   }
   await page.goto('/');
   if(width===320){
    await page.addStyleTag({content:'html { font-size: 200%; }'});
    expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    await expect(page.getByRole('link',{name:'Связаться с клиникой'}).last()).toBeVisible();
   }
  }finally{await context.close();}
 }
});
