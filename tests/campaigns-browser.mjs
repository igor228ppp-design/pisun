// Disposable server + private data only. Creates/edits/deletes campaign fixtures.
import chromium from '@sparticuz/chromium';import {chromium as pw} from 'playwright';import assert from 'node:assert/strict';
const base=process.env.TEST_URL||'http://localhost:24680';const browser=await pw.launch({executablePath:await chromium.executablePath(),args:chromium.args,headless:true});
try{for(const width of [390,1440]){
 const p=await browser.newPage({viewport:{width,height:1000}}),errors=[];p.on('pageerror',e=>errors.push(e.message));p.on('dialog',d=>d.accept());
 await p.addInitScript(()=>localStorage.setItem('mega73_cookie_notice','1'));
 await p.goto(base);const menu=(await(await p.request.get(base+'/order.php?action=catalog')).json()).records;
 const tender=p.locator('[data-campaign-id="tenderness"]');assert.equal(await tender.locator('img').getAttribute('src'),menu.find(i=>i.id==='wp-198').image);
 assert.equal(await p.locator('[data-campaign-id="any-roll"] img').getAttribute('src'),menu.find(i=>i.id==='wp-220').image);
 assert.equal(await p.locator('[data-campaign-id="dakota"] img').count(),0);assert.equal(await p.locator('[data-campaign-id="classic-top"] img').count(),0);
 assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
 assert.equal((await p.request.get(base+'/admin.php?action=campaigns')).status(),401);
 await p.goto(base+'/?admin');await p.locator('input[type=password]').fill(process.env.TEST_ADMIN_PASSWORD);await p.getByRole('button',{name:'Войти',exact:true}).click();await p.getByRole('button',{name:'Акции — добавить / изменить',exact:true}).click();await p.getByRole('button',{name:'Добавить акцию',exact:true}).click();
 const name='Тестовая акция '+width;await p.getByLabel('Название акции',{exact:true}).fill(name);await p.getByLabel('Описание и условия акции',{exact:true}).fill('Условия тестовой акции. Проверка без фото.');await p.getByLabel('Большая главная карточка',{exact:true}).check();
 const save=async()=>{const r=p.waitForResponse(r=>r.url().includes('admin.php?action=campaign')&&r.request().method()==='POST');await p.getByRole('button',{name:'Сохранить акцию',exact:true}).click();assert.equal((await r).status(),200);await p.getByText('Акция сохранена и уже действует на сайте.',{exact:false}).waitFor();};await save();
 const campaigns=await(await p.request.get(base+'/order.php?action=campaigns')).json();const c=campaigns.find(c=>c.title===name);assert(c&&c.featured&&!c.resolvedImage);
 const row=p.locator('.admin-campaign-list article').filter({hasText:name});await row.getByRole('button',{name:'Изменить акцию',exact:true}).click();await p.getByLabel('Фото блюда из меню',{exact:false}).selectOption('wp-198');await save();
 await p.goto(base);await p.locator(`[data-campaign-id="${c.id}"] img`).waitFor({state:'attached'});assert.equal(await p.locator(`[data-campaign-id="${c.id}"] img`).getAttribute('src'),menu.find(i=>i.id==='wp-198').image);assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
 await p.goto(base+'/?admin');await p.getByRole('button',{name:'Акции — добавить / изменить',exact:true}).click();const editRow=p.locator('.admin-campaign-list article').filter({hasText:name});await editRow.getByRole('button',{name:'Изменить акцию',exact:true}).click();await p.getByLabel('Или загрузить своё фото',{exact:false}).setInputFiles('public/images/hero-sushi.jpg');await p.waitForFunction(()=>document.querySelector('.admin-campaign-preview')?.getAttribute('src')?.startsWith('images/uploads/'));await save();const uploaded=(await(await p.request.get(base+'/order.php?action=campaigns')).json()).find(x=>x.id===c.id);assert(uploaded.resolvedImage.startsWith('images/uploads/'));assert.equal(uploaded.productId,'');
 // Test the real authenticated API's update and delete without touching menus.
 const session=await(await p.request.get(base+'/admin.php?action=session')).json();const req=async data=>{const r=await p.request.post(base+'/admin.php?action=campaign',{headers:{'X-CSRF-Token':session.csrf},data});assert.equal(r.status(),200);};
 await req({...c,active:false,productId:'wp-198'});assert(!(await(await p.request.get(base+'/order.php?action=campaigns')).json()).some(x=>x.id===c.id));await req({id:c.id,delete:true});
 assert.deepEqual(errors,[]);console.log('PASS: exact catalog photos, photo-free sets, admin shortcut, create/edit/link/hide/delete, responsive layout:',width);await p.close();
}}finally{await browser.close();}
