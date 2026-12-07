import chromium from '@sparticuz/chromium';
import {chromium as pw} from 'playwright';
import assert from 'node:assert/strict';
const base=process.env.TEST_URL||'http://localhost:24682';
const browser=await pw.launch({executablePath:await chromium.executablePath(),args:chromium.args,headless:true});
try{for(const width of [320,390,768,1440]){
 const p=await browser.newPage({viewport:{width,height:1000}});const errors=[];p.on('pageerror',e=>errors.push(e.message));p.on('dialog',d=>d.accept());
 await p.route('https://*.wp.com/**',r=>r.abort());
 await p.goto(base);await p.locator('#menu article').first().waitFor();
 assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
 const prices=await p.locator('#menu article span.whitespace-nowrap').evaluateAll(els=>els.map(el=>({height:el.getBoundingClientRect().height,line:parseFloat(getComputedStyle(el).lineHeight),width:el.getBoundingClientRect().width,parent:el.closest('article').getBoundingClientRect().width})));
 assert(prices.length);assert(prices.every(x=>x.height<x.line*1.5&&x.width<x.parent));
 const overlaps=await p.locator('#categories button[aria-label]').evaluateAll(els=>els.map(el=>{const image=el.querySelector('img').getBoundingClientRect();return [...el.querySelectorAll('span')].filter(s=>s.childElementCount===0&&s.textContent.trim()).some(s=>{const t=s.getBoundingClientRect();return t.left<image.right&&t.right>image.left&&t.top<image.bottom&&t.bottom>image.top;});}));
 assert(overlaps.every(x=>!x),'category text must not overlap photos');
 if(width===390){
  assert.equal((await p.request.post(base+'/admin.php?action=createproduct',{data:{}})).status(),403);
  await p.goto(base+'/?admin');await p.locator('input[type=password]').fill(process.env.TEST_ADMIN_PASSWORD);await p.getByRole('button',{name:'Войти',exact:true}).click();
  await p.getByRole('button',{name:'+ Добавить блюдо',exact:true}).click();
  await p.getByLabel('Название блюда',{exact:true}).fill('Тестовое новое блюдо');await p.locator('.admin-editor select').selectOption('snacks');await p.getByLabel('Вес / объём').fill('250 г');await p.getByLabel('Цена, ₽',{exact:true}).fill('321');await p.getByLabel('Описание',{exact:true}).fill('Тест добавления блюда');
  await p.getByLabel('Выбрать новое фото').setInputFiles('public/images/hero-sushi.jpg');await p.waitForFunction(()=>document.querySelector('.admin-editor img')?.getAttribute('src')?.startsWith('images/uploads/'));
  const response=p.waitForResponse(r=>r.url().includes('action=createproduct'));await p.getByRole('button',{name:'Сохранить изменения',exact:true}).click();assert.equal((await response).status(),200);await p.getByText('Сохранено. Новая цена уже на сайте.').waitFor();
  const rows=(await(await p.request.get(base+'/order.php?action=catalog')).json()).records;const added=rows.find(x=>x.name==='Тестовое новое блюдо');assert(added&&added.category==='snacks'&&added.price===321&&added.weight==='250 г');
  await p.getByRole('button',{name:'← К списку блюд'}).click();assert.equal(await p.getByRole('button',{name:'Реквизиты',exact:true}).count(),0);
  await p.getByRole('button',{name:'Настройки — реквизиты, заказы и интеграции',exact:true}).click();await p.getByRole('button',{name:'Реквизиты',exact:true}).waitFor();assert.equal(await p.getByRole('button',{name:'+ Добавить блюдо',exact:true}).count(),0);
  await p.getByRole('button',{name:'Меню — блюда и цены',exact:true}).click();await p.getByRole('button',{name:'+ Добавить блюдо',exact:true}).waitFor();assert.equal(await p.getByRole('button',{name:'Реквизиты',exact:true}).count(),0);
 }
 assert.deepEqual(errors,[]);console.log('PASS: price nowrap, category photo separation, responsive layout; editor/tabs at 390:',width);await p.close();
}}finally{await browser.close();}
