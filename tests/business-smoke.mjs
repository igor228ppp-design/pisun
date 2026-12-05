// DISPOSABLE build only: modifies seller/promos/orders. Never run against a customer site.
import assert from 'node:assert/strict';import {randomUUID} from 'node:crypto';
const base=process.env.TEST_URL||'http://localhost:24678';let cookie='',adminCsrf='',orderCsrf='';
async function request(file,action,body,csrf){const r=await fetch(`${base}/${file}${action?'?action='+action:''}`,{method:body===undefined?'GET':'POST',headers:{cookie,...(body===undefined?{}:{'Content-Type':'application/json','X-CSRF-Token':csrf||''})},body:body===undefined?undefined:JSON.stringify(body)});if(r.headers.get('set-cookie'))cookie=r.headers.get('set-cookie').split(';')[0];return{status:r.status,data:await r.json()};}
const admin=(action,body)=>request('admin.php',action,body,adminCsrf);const order=(action,body)=>request('order.php',action,body,orderCsrf);
adminCsrf=(await admin('session')).data.csrf;assert.equal((await admin('login',{password:process.env.TEST_ADMIN_PASSWORD})).status,200);
const testPassword='Disposable-test-password-123!';
assert.equal((await admin('password',{currentPassword:process.env.TEST_ADMIN_PASSWORD,newPassword:testPassword})).status,200);
assert.equal((await admin('settings')).data.ADMIN_PASSWORD_HASH,undefined);
const menuBefore=await(await fetch(base+'/menu.json')).json();const products=menuBefore.filter(p=>p.id!=='__site');const item=products.find(p=>!p.options?.length&&!p.pizza);
assert.equal((await admin('seller',{name:'Тестовый продавец',inn:'123456789012',ogrn:'123456789012345',address:'г. Ульяновск, тестовый адрес',phone:'+79990000000',email:'test@example.invalid',siteUrl:'https://example.invalid',hours:'10–23',deliveryArea:'Ульяновск',deliveryTime:'60 минут',retentionDays:'30'})).status,200);
const after=await(await fetch(base+'/menu.json')).json();assert.deepEqual(after.filter(p=>p.id!=='__site'),products);
assert.equal((await admin('settings',{ALFA_USER:'',ALFA_PASSWORD:'',ALFA_TEST_MODE:true,TG_BOT_TOKEN:'',TG_CHAT_ID:''})).status,200);
assert.equal((await admin('settings')).data.ALFA_PASSWORD,undefined);
assert.equal((await admin('promocodes',{code:'TEST20',type:'percent',value:20,minOrder:0,active:true})).status,200);
assert.equal((await admin('promocodes',{code:'BAD',type:'percent',value:101,minOrder:0,active:true})).status,400);
orderCsrf=(await order('')).data.csrf;
const payload={items:[{id:item.id,qty:2,price:1}],method:'delivery',promo:'TEST20'};
let q=await order('quote',payload);assert.equal(q.status,200);assert.equal(q.data.subtotal,item.price*2);assert.equal(q.data.discount,Math.round(item.price*2*.2));
assert.equal((await order('quote',{...payload,promo:'NOTVALID'})).status,400);
assert.equal((await admin('promocodes',{code:'FIXED150',type:'fixed',value:150,minOrder:0,active:true})).status,200);
const fixed=await order('quote',{...payload,promo:'FIXED150'});assert.equal(fixed.status,200);assert.equal(fixed.data.discount,Math.min(item.price*2,150));
assert.equal((await admin('promocodes',{code:'FIXED150',type:'fixed',value:150,minOrder:0,active:false})).status,200);
assert.equal((await order('quote',{...payload,promo:'FIXED150'})).status,400);
assert.equal((await admin('promocodes',{code:'FIXED150',delete:true})).status,200);
assert.equal((await order('quote',{...payload,promo:'FIXED150'})).status,400);

const b={...payload,name:'Тест',phone:'+79990000000',address:'Ульяновск, тестовый адрес',comment:'',payment:'cash',time:'asap',consent:true,offer:true,requestId:randomUUID(),expectedTotal:q.data.total};
assert([400,403].includes((await order('create',{...b,consent:false})).status));
assert([403,409].includes((await order('create',{...b,expectedTotal:1})).status));
assert([403,409].includes((await order('create',{...b,payment:'card'})).status));
const operating=await(await fetch(base+'/order.php?action=state')).json();
if(!operating.accepting){const closed=await order('create',b);assert.equal(closed.status,403);assert.equal(closed.data.code,'CLOSED');}else{
let r=await order('create',b);assert.equal(r.status,200,JSON.stringify(r));const number=r.data.number;assert.equal(r.data.status,'Оплата при получении');
r=await order('create',b);assert.equal(r.status,200);assert.equal(r.data.number,number);
const all=await admin('orders');const saved=all.data.find(o=>o.number===number);assert(saved);assert.equal(saved.total,q.data.total);assert.equal(saved.consent.personalData,true);assert.equal(saved.returnToken,undefined);assert.equal(saved.notification,'not_configured');
}
assert.equal((await fetch(base+'/orders.json')).status,404);assert.equal((await fetch(base+'/settings.json')).status,404);assert.equal((await fetch(base+'/shop-lib.php')).status,404);
console.log('PASS: seller/catalog, masked secrets, percent/fixed promos, server totals, private storage; '+(operating.accepting?'open-hours order flow':'closed-hours server rejection (open-hours cases covered by operations.php)'));
