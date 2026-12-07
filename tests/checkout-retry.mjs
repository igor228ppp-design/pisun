// Existing disposable, configured shop only. Does not submit an order.
import chromium from '@sparticuz/chromium';import {chromium as pw} from 'playwright';import assert from 'node:assert/strict';
const base=process.env.TEST_URL||'http://localhost:24680',b=await pw.launch({executablePath:await chromium.executablePath(),args:chromium.args,headless:true});
try{const p=await b.newPage({viewport:{width:390,height:740}});const catalog=await(await p.request.get(base+'/order.php?action=catalog')).json();const item=catalog.records.find(p=>p.price&&!p.pizza&&!p.options?.length);
 await p.addInitScript(i=>{localStorage.setItem('mega73_cart_v2',JSON.stringify([{id:i.id,key:i.id,name:i.name,price:i.price,image:i.image,qty:1}]));localStorage.setItem('mega73_cookie_notice','1');},item);
 let fail=true;await p.route('**/order.php?action=quote',r=>fail?r.fulfill({status:503,contentType:'application/json',body:JSON.stringify({error:'Не удалось проверить сумму: тестовый сбой связи'})}):r.continue());
 await p.goto(base);await p.locator('button[aria-label*="орзин"]').first().click();const cart=p.getByRole('dialog',{name:'Корзина и оформление заказа'});await cart.getByRole('button',{name:/Оформить заказ/}).click();await p.locator('#checkout-name').fill('Имя сохранено');await p.locator('#checkout-phone').fill('79990000000');await p.locator('#checkout-address').fill('Ульяновск, адрес сохранён');await cart.locator('input[type=checkbox]').nth(0).check();await cart.locator('input[type=checkbox]').nth(1).check();
 await p.locator('#checkout-block-reason').getByText('Не удалось проверить сумму:',{exact:false}).waitFor();assert(await p.getByTestId('submit-order').isDisabled());fail=false;await cart.getByRole('button',{name:'Повторить проверку',exact:true}).click();
 if(catalog.accepting)await p.waitForFunction(()=>!document.querySelector('[data-testid=submit-order]').disabled);
 assert.equal(await p.locator('#checkout-name').inputValue(),'Имя сохранено');assert.equal(await p.locator('#checkout-address').inputValue(),'Ульяновск, адрес сохранён');
 await cart.locator('input[type=checkbox]').nth(0).uncheck();assert(await p.getByTestId('submit-order').isDisabled());await p.locator('#checkout-block-reason').getByText('Отметьте согласие',{exact:false}).waitFor();
 console.log('PASS: failed quote explains disabled button, retry preserves inputs and enables valid checkout, missing consent clearly explained');
}finally{await b.close();}
