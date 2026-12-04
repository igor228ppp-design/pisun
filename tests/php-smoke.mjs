// Run against a DISPOSABLE build: php -S 127.0.0.1:24678 -t dist
import assert from 'node:assert/strict';
const base=process.env.TEST_URL||'http://localhost:24678';
const password=process.env.TEST_ADMIN_PASSWORD;
if(!password)throw Error('Set TEST_ADMIN_PASSWORD');
let cookie='';let csrf='';
async function request(action,body,token=csrf){
 const r=await fetch(`${base}/admin.php?action=${action}`,{method:body===undefined?'GET':'POST',headers:{...(cookie?{cookie}:{}),...(body===undefined?{}:{'X-CSRF-Token':token,...(body instanceof FormData?{}:{'Content-Type':'application/json'})})},body:body===undefined?undefined:body instanceof FormData?body:JSON.stringify(body)});
 if(r.headers.get('set-cookie'))cookie=r.headers.get('set-cookie').split(';')[0];
 return {status:r.status,data:await r.json()};
}
let r=await request('session');csrf=r.data.csrf;assert.equal(r.data.authenticated,false);
assert.equal((await request('product',{})).status,401);
assert.equal((await request('login',{password},'wrong')).status,403);
assert.equal((await request('login',{password:'wrong'})).status,401);
assert.equal((await request('login',{password})).status,200);
assert.equal((await request('session')).data.authenticated,true);
const original=(await (await fetch(base+'/menu.json')).json())[0];
assert.equal((await request('product',{...original,price:-1})).status,400);
const invalid=new FormData();invalid.append('photo',new Blob(['<?php echo 1; ?>'],{type:'image/png'}),'fake.png');
assert.equal((await request('upload',invalid)).status,400);
const form=new FormData();form.append('photo',new Blob([Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jRZkAAAAASUVORK5CYII=','base64')],{type:'image/png'}),'photo.png');
r=await request('upload',form);assert.equal(r.status,200);const image=r.data.image;
assert.equal((await fetch(base+'/'+image)).status,200);
assert.equal((await request('product',{...original,price:original.price+1,image,options:original.options||[]})).status,200);
let changed=(await (await fetch(base+'/menu.json')).json())[0];assert.equal(changed.price,original.price+1);assert.equal(changed.image,image);
assert.equal((await request('product',{...original,image:'../admin.php',options:original.options||[]})).status,400);
// Original remote photo cannot be reassigned after replacement; test rollback uses saved uploaded photo.
assert.equal((await request('product',{...changed,price:original.price,options:original.options||[]})).status,200);
assert.equal((await request('logout',{})).status,200);
assert.equal((await request('product',changed)).status,403);
console.log('PASS: session, CSRF, login, authorization, validation, multipart upload, public menu persistence, logout');
