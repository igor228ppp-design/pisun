const KEY='mega73_pending_order';
let memoryAttempt:{fingerprint:string;id:string}|null=null;
export async function prepareOrderAttempt(payload:unknown){
 const digest=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(JSON.stringify(payload)));
 const fingerprint=Array.from(new Uint8Array(digest),b=>b.toString(16).padStart(2,'0')).join('');
 let old=memoryAttempt;try{old=JSON.parse(sessionStorage.getItem(KEY)||'null')||old;}catch{/* unavailable storage */}
 if(old?.fingerprint===fingerprint)return old.id;
 if(old&&!window.confirm('Предыдущая отправка могла создать заказ. Вы уже уточнили у продавца, что можно оформить новый с изменёнными данными?'))throw new Error('Новый заказ не отправлен. Уточните статус предыдущего у продавца.');
 const id=crypto.randomUUID();memoryAttempt={fingerprint,id};try{sessionStorage.setItem(KEY,JSON.stringify({fingerprint,id}));}catch{/* still protected during this request */}return id;
}
export function finishOrderAttempt(){memoryAttempt=null;try{sessionStorage.removeItem(KEY);}catch{/* storage unavailable */}}
