import {readFile} from 'node:fs/promises';
import chromium from '@sparticuz/chromium';
import {chromium as pw} from 'playwright';
import assert from 'node:assert/strict';
const browser=await pw.launch({executablePath:await chromium.executablePath(),args:chromium.args,headless:true});
try{
 for(const width of [390,768,1440]){
  const page=await browser.newPage({viewport:{width,height:1000}}),errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  // Network-restricted environment: official banners use a local image fixture only in this test.
  await page.route('**/promo-image.php?*',async route=>route.fulfill({contentType:'image/jpeg',body:await readFile('public/images/hero-sushi.jpg')}));
  await page.goto(process.env.TEST_URL||'http://localhost:24678/');
  await page.locator('#promo').scrollIntoViewIfNeeded();await page.waitForTimeout(1200);
  assert.equal(await page.locator('#top .arch-shape img').getAttribute('src'),'./images/hero-sushi.jpg');
  assert.equal(await page.locator('#top .arch-shape').innerText(),'');
  assert.equal(await page.locator('.hero-title').evaluate(el=>getComputedStyle(el).color),'rgb(128, 0, 32)');
  assert.equal(await page.locator('.hero-title .serif-accent').evaluate(el=>getComputedStyle(el).color),'rgb(226, 84, 44)');
  assert.equal(await page.locator('.gift-feature-art img').getAttribute('src'),'./promo-image.php?id=tenderness');
  assert.deepEqual(await page.locator('.gift-card-image img').evaluateAll(els=>els.map(el=>el.getAttribute('src'))),['./promo-image.php?id=any-roll','./promo-image.php?id=classic-top','./promo-image.php?id=dakota']);
  assert.equal(await page.locator('#reviews').count(),0);
  assert.equal(await page.locator('a[href="#reviews"]').count(),0);
  assert.equal(await page.locator('.gift-card').count(),3);
  assert((await page.locator('.gift-feature').innerText()).includes('900'));
  assert.equal(await page.locator('.gift-feature-art img').evaluate(img=>img.complete&&img.naturalWidth>0),true);
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
  assert.equal(await page.locator('#promo').evaluate(el=>getComputedStyle(el).backgroundColor),'rgb(242, 231, 216)');
  await page.locator('#promo').screenshot({path:`.runtime/promo-${width}.png`});
  await page.locator('.gift-card-link').first().click();
  await page.waitForTimeout(900);assert(await page.locator('#menu').evaluate(el=>el.getBoundingClientRect().top<200));
  assert.deepEqual(errors,[]);
  console.log('PASS: official banner mappings (offline image fixtures), restored clean hero, burgundy/orange title, CTA and responsive layout:',width);
  await page.close();
 }
}finally{await browser.close();}
