// Disposable PHP site + private storage only. Configures demo seller and saves an order.
import chromium from '@sparticuz/chromium';import {chromium as pw} from 'playwright';import assert from 'node:assert/strict';
const base=process.env.TEST_URL||'http://localhost:24680';const browser=await pw.launch({executablePath:await chromium.executablePath(),args:chromium.args,headless:true});
try{
 const page=await browser.newPage({viewport:{width:390,height:844}}),errors=[];page.on('pageerror',e=>errors.push(e.message));
 const catalog=await(await page.request.get(base+'/order.php?action=catalog')).json();const item=catalog.records.find(p=>p.price&&!p.pizza&&!p.options?.length);
 await page.addInitScript(item=>{localStorage.setItem('mega73_cart_v2',JSON.stringify([{id:item.id,key:item.id,name:item.name,image:item.image,price:item.price,qty:2}]));localStorage.setItem('mega73_cookie_notice','1');},item);
 await page.goto(base);await page.locator('button[aria-label*="орзин"]').first().click();const cart=page.getByRole('dialog',{name:'Корзина и оформление заказа'});await cart.getByRole('button',{name:/Оформить заказ/}).click();
 await page.locator('#checkout-name').fill('Проверка');await page.locator('#checkout-phone').fill('79990000000');await cart.getByRole('button',{name:/Самовывоз/}).click();await cart.locator('input[type=checkbox]').nth(0).check();await cart.locator('input[type=checkbox]').nth(1).check();
 await page.locator('#checkout-block-reason').getByText('Магазин ещё не завершил настройку приёма заказов.',{exact:false}).waitFor();assert(await page.getByTestId('submit-order').isDisabled());
 let session=await(await page.request.get(base+'/admin.php?action=session')).json();const post=async(action,data)=>{const r=await page.request.post(base+'/admin.php?action='+action,{headers:{'X-CSRF-Token':session.csrf},data});assert.equal(r.status(),200,await r.text());return r.json();};
 await post('login',{password:process.env.TEST_ADMIN_PASSWORD});let control=await(await page.request.get(base+'/admin.php?action=control')).json();assert(control.setupIssues.some(s=>s.includes('Наименование')));
 await post('password',{currentPassword:process.env.TEST_ADMIN_PASSWORD,newPassword:'Checkout-fixture-pass-123!'});
 await post('seller',{name:'Тестовый продавец',inn:'123456789012',ogrn:'123456789012345',address:'Тестовый адрес','phone':'+79990000000',email:'test@example.invalid',siteUrl:'https://example.invalid',hours:'10:00–22:50',retentionDays:'30'});
 await post('settings',{ORDER_EMAILS:'',TG_BOT_TOKEN:'',TG_CHAT_ID:''});
 const state=await(await page.request.get(base+'/order.php?action=state')).json();assert.equal(state.orderingReady,true);
 await cart.getByRole('button',{name:'Проверить возможность заказа и сумму ещё раз',exact:true}).click();
 // Menu changes need explicit acknowledgement; preserve name/phone across refresh.
 const acknowledge=cart.getByRole('button',{name:'Изменения понятны',exact:true});if(await acknowledge.count())await acknowledge.click();
 assert.equal(await page.locator('#checkout-name').inputValue(),'Проверка');assert.equal(await page.locator('#checkout-phone').inputValue().then(s=>s.replace(/\D/g,'')),'79990000000');
 if(state.accepting){
  await page.waitForFunction(()=>!document.querySelector('[data-testid=submit-order]').disabled);await page.getByTestId('submit-order').click();await page.getByText('Заказ сохранён. Дождитесь подтверждения времени готовности и адреса самовывоза.',{exact:true}).waitFor();
  const all=await(await page.request.get(base+'/admin.php?action=orders')).json();assert.equal(all.length,1);assert.equal(all[0].method,'pickup');assert.equal(all[0].emailNotification.state,'not_configured');console.log('PASS: ready shop enables submission; real PHP order saved once with pickup and mail disabled');
 }else{assert(await page.getByTestId('submit-order').isDisabled());console.log('PASS: readiness fixed, current closed hours still respected');}
 assert.deepEqual(errors,[]);assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
 console.log('PASS: missing seller clearly explained, admin setup checklist, refresh preserves inputs, mobile no overflow');
}finally{await browser.close();}
