import chromium from '@sparticuz/chromium';
import {chromium as pw} from 'playwright';
import assert from 'node:assert/strict';
const base=process.env.TEST_URL||'http://localhost:24680';
const b=await pw.launch({executablePath:await chromium.executablePath(),args:chromium.args,headless:true});
try{
 for(const width of [390,1440]){
  const p=await b.newPage({viewport:{width,height:1000}}),errors=[];p.on('pageerror',e=>errors.push(e.message));
  await p.goto(base+'/?admin');await p.locator('input[type=password]').fill(process.env.TEST_ADMIN_PASSWORD);await p.getByRole('button',{name:'Войти',exact:true}).click();
  await p.getByRole('button',{name:'Настройки интеграций',exact:true}).click();await p.getByRole('heading',{name:'Почта для новых заказов',exact:true}).waitFor();
  await p.getByRole('button',{name:'Отправить тестовое письмо',exact:true}).click({trial:true});assert.equal(await p.getByLabel('SMTP-пароль',{exact:false}).first().inputValue(),'');
  assert.equal(await p.getByText('Логин подключения Альфа-Банка',{exact:true}).count(),0);
  await p.getByRole('button',{name:'Заказы',exact:true}).click();await p.getByRole('button',{name:'Отправить на почту повторно',exact:true}).first().waitFor();await p.getByText('Журнал почтовых отправок',{exact:true}).first().waitFor();
  assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
  await p.goto(base);await p.locator('.today-coupon').scrollIntoViewIfNeeded();await p.waitForTimeout(1000);await p.locator('.today-coupon-row strong').waitFor();
  const code=await p.locator('.today-coupon-row strong').innerText();assert(code.length>0);assert((await p.locator('.today-coupon-discount').innerText()).startsWith('−'));
  assert.equal(await p.locator('.today-coupon').evaluate(el=>el.scrollWidth>el.clientWidth),false);
  const catalog=await(await p.request.get(base+'/order.php?action=catalog')).json();const item=catalog.records.find(i=>i.price&&!i.options?.length&&!i.pizza);
  await p.evaluate(i=>localStorage.setItem('mega73_cart_v2',JSON.stringify([{id:i.id,key:i.id,name:i.name,image:i.image,price:i.price,qty:1}])),item);await p.reload();await p.locator('button[aria-label*="орзин"]').first().click();
  const cart=p.getByRole('dialog',{name:'Корзина и оформление заказа'});await cart.getByRole('button',{name:/Оформить заказ/}).click();
  for(const label of ['Наличные','Картой','Переводом'])await cart.getByRole('button',{name:new RegExp(label)}).click({trial:true});
  assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);assert.deepEqual(errors,[]);
  console.log('PASS: mail settings, masked password, order journal/resend, today promo, receipt-only checkout; width',width);await p.close();
 }
}finally{await b.close();}
