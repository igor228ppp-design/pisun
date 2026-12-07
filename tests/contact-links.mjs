import chromium from '@sparticuz/chromium';
import {chromium as pw} from 'playwright';
import assert from 'node:assert/strict';
const browser=await pw.launch({executablePath:await chromium.executablePath(),args:chromium.args,headless:true});
try{
 for(const width of [390,1440]){
  const page=await browser.newPage({viewport:{width,height:900}});
  // External services are not available in this test environment.
  await page.context().route('https://yandex.ru/**',r=>r.fulfill({status:200,body:'Route destination'}));
  await page.goto(process.env.TEST_URL||'http://localhost:24678/');
  assert.equal(await page.getByRole('button',{name:'Смотреть сеты',exact:true}).count(),0);
  await page.locator('#contacts').scrollIntoViewIfNeeded();await page.waitForTimeout(1100);
  const call=page.locator('#contacts').getByRole('link',{name:'Позвонить',exact:true});
  await call.click({trial:true});assert((await call.getAttribute('href')).startsWith('tel:+'));
  const route=page.locator('#contacts').getByRole('link',{name:'Маршрут',exact:true}).first();
  assert((await route.getAttribute('href')).includes('rtext=~'));
  const opened=page.waitForEvent('popup');await route.click();const tab=await opened;
  await tab.waitForLoadState();assert(tab.url().includes('yandex.ru'));await tab.close();
  const social=page.locator('footer').getByRole('button',{name:'ВКонтакте',exact:true});
  if(await social.count()){await social.click();await page.getByText('Ссылка на ВКонтакте пока не указана магазином.',{exact:false}).waitFor();}
  else{const link=page.locator('footer').getByRole('link',{name:'ВКонтакте',exact:true});await link.click({trial:true});assert((await link.getAttribute('href')).startsWith('https://vk.com/'));}
  assert((await page.locator('#promo').innerText()).toLowerCase().includes('промокоды и акции'));
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
  console.log('PASS: contacts clickable, route opens, social responds, promo section, hero CTA; width',width);
  await page.close();
 }
}finally{await browser.close();}
