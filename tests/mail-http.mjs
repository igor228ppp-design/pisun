// Disposable site/storage only; changes mail settings, never sends to real SMTP.
import assert from 'node:assert/strict';
const base=process.env.TEST_URL||'http://localhost:24680';let cookie='',csrf='';
async function admin(action,data){const r=await fetch(`${base}/admin.php?action=${action}`,{method:data===undefined?'GET':'POST',headers:{cookie,...(data===undefined?{}:{'Content-Type':'application/json','X-CSRF-Token':csrf})},body:data===undefined?undefined:JSON.stringify(data)});if(r.headers.get('set-cookie'))cookie=r.headers.get('set-cookie').split(';')[0];return{status:r.status,data:await r.json()};}
csrf=(await admin('session')).data.csrf;assert.equal((await admin('login',{password:process.env.TEST_ADMIN_PASSWORD})).status,200);
assert.equal((await admin('settings',{ORDER_EMAILS:'orders@example.test, owner@example.test',MAIL_FROM:'shop@example.test',MAIL_MODE:'smtp',SMTP_HOST:'localhost',SMTP_PORT:'1',SMTP_USER:'test-user',SMTP_PASSWORD:'not-a-real-secret',SMTP_ENCRYPTION:'tls'})).status,200);
let s=(await admin('settings')).data;assert(s.SMTP_PASSWORD_SET);assert.equal(s.SMTP_PASSWORD,undefined);assert.equal(s.ALFA_USER,undefined);
assert.equal((await admin('settings',{SMTP_PASSWORD:''})).status,200);assert((await admin('settings')).data.SMTP_PASSWORD_SET);
assert.equal((await admin('settings',{ORDER_EMAILS:'a@example.test\r\nBcc: b@example.test'})).status,400);
assert.equal((await admin('settings',{SMTP_HOST:'ssl://localhost'})).status,400);
const test=await admin('testemail',{});assert.equal(test.status,200);assert(Object.values(test.data.results).every(v=>v.includes('не удалось подключиться')));assert.equal((await admin('testemail',{})).status,400);
const orders=(await admin('orders')).data;if(orders.length){const number=orders[0].number;assert.equal((await admin('emailorder',{number})).status,200);const fresh=(await admin('orders')).data.find(o=>o.number===number);assert.equal(fresh.emailNotification.state,'failed');assert(fresh.emailHistory.length);assert(fresh.total>0);}
assert.equal((await admin('checkpayment',{number:'x'})).status,404);assert.equal((await fetch(base+'/alfa-callback.php')).status,410);
assert.equal((await fetch(base+'/admin.php?action=settings')).status,401);
assert.equal((await admin('promocodes',{code:'TODAY15',type:'percent',value:15,minOrder:900,active:true,featured:true})).status,200);
const promos=await(await fetch(base+'/order.php?action=promos')).json();assert.equal(promos.filter(p=>p.featured).length,1);assert.equal(promos.find(p=>p.featured).code,'TODAY15');
assert.equal((await admin('settings',{clearSmtpPassword:true})).status,200);assert.equal((await admin('settings')).data.SMTP_PASSWORD_SET,false);
console.log('PASS: authenticated mail config, masked/password preservation/clear, injection rejection, test-email failure reporting and rate limit, saved order email journal, resend, removed bank endpoints');
