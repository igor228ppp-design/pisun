// Run against an isolated PHP document root and SHOP_PRIVATE_DIR, never production.
import assert from 'node:assert/strict';
const base=process.env.TEST_URL||'http://localhost:24680';let cookie='',csrf='';
async function admin(action,body){const r=await fetch(`${base}/admin.php?action=${action}`,{method:body===undefined?'GET':'POST',headers:{cookie,...(body===undefined?{}:{'Content-Type':'application/json','X-CSRF-Token':csrf})},body:body===undefined?undefined:JSON.stringify(body)});if(r.headers.get('set-cookie'))cookie=r.headers.get('set-cookie').split(';')[0];return{status:r.status,data:await r.json()};}
csrf=(await admin('session')).data.csrf;assert.equal((await admin('login',{password:process.env.TEST_ADMIN_PASSWORD})).status,200);
const initial=await(await fetch(base+'/order.php?action=catalog')).json();const item=initial.records.find(p=>p.id!=='__site'&&!p.options?.length&&!p.pizza);
const save=async p=>{const r=await admin('product',{...p,options:p.options||[]});assert.equal(r.status,200,JSON.stringify(r));};
await save({...item,price:item.price+25,available:false});
const changed=await(await fetch(base+'/order.php?action=state')).json();assert.notEqual(changed.revision,initial.revision);
const backups=(await admin('backups')).data;assert(backups.length>0);
let r=await admin('control',{paused:true});assert(r.data.paused);assert.equal(r.data.accepting,false);
r=await admin('control',{paused:false});assert.equal(r.data.accepting,r.data.inHours&&r.data.orderingReady);
assert.equal((await admin('restore',{id:'../../settings.json'})).status,400);
assert.equal((await admin('restore',{id:backups[0].id})).status,200);
const restored=await(await fetch(base+'/order.php?action=catalog')).json();assert.equal(restored.records.find(p=>p.id===item.id).price,item.price);assert.equal(restored.records.find(p=>p.id===item.id).available,item.available);
const before=(await(await fetch(base+'/order.php?action=state')).json()).revision;assert.equal((await admin('publish',{})).status,200);assert.notEqual((await(await fetch(base+'/order.php?action=state')).json()).revision,before);
assert.equal((await fetch(base+'/admin.php?action=backups')).status,401);
assert.equal((await fetch(base+'/maintenance.php')).status,404);
console.log('PASS: immediate revisions, pause/resume respects schedule, protected backups API, traversal rejection, rollback, update announcement, HTTP cron rejection');
