// Disposable PHP site/storage only. Creates, edits and removes test promo codes.
import chromium from '@sparticuz/chromium';
import {chromium as pw} from 'playwright';
import assert from 'node:assert/strict';
const base=process.env.TEST_URL||'http://localhost:24680';
const browser=await pw.launch({executablePath:await chromium.executablePath(),args:chromium.args,headless:true});
try{for(const width of [390,1440]){
 const page=await browser.newPage({viewport:{width,height:1000}});page.on('dialog',d=>d.accept());
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto(base+'/?admin');await page.locator('input[type=password]').fill(process.env.TEST_ADMIN_PASSWORD);await page.getByRole('button',{name:'Войти',exact:true}).click();
 await page.getByRole('button',{name:'Промокоды — добавить / изменить',exact:true}).click();
 await page.getByRole('heading',{name:'Добавить или изменить промокод',exact:true}).waitFor();
 await page.getByRole('button',{name:'Добавить новый промокод',exact:true}).click();
 const code='UITEST'+width;await page.locator('#admin-promo-code').fill(code);await page.getByLabel('Скидка',{exact:true}).fill('12');await page.getByLabel('Минимальная сумма товаров, ₽',{exact:true}).fill('700');
 const save=async()=>{const response=page.waitForResponse(r=>r.url().includes('admin.php?action=promocodes')&&r.request().method()==='POST');await page.getByRole('button',{name:'Создать / обновить код',exact:true}).click();assert.equal((await response).status(),200);await page.getByRole('button',{name:'Создать / обновить код',exact:true}).waitFor({state:'visible'});};
 await save();const row=page.locator('article.admin-row').filter({hasText:code});await row.getByRole('button',{name:'Изменить',exact:true}).click();await page.getByLabel('Скидка',{exact:true}).fill('18');await save();
 const active=await(await page.request.get(base+'/order.php?action=promos')).json();assert.equal(active.find(p=>p.code===code).value,18);
 await row.getByRole('button',{name:'Удалить',exact:true}).click();await page.waitForResponse(r=>r.url().includes('admin.php?action=promocodes')&&r.request().method()==='GET');
 assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);assert.deepEqual(errors,[]);
 console.log('PASS: prominent admin shortcut, create/edit/delete promo, server persistence, mobile layout:',width);await page.close();
}}finally{await browser.close();}
