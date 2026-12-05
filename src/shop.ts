let csrfPromise:Promise<string>|null=null;
export async function shopRequest<T>(action:string,body:unknown):Promise<T>{
 if(!csrfPromise)csrfPromise=fetch('./order.php',{cache:'no-store'}).then(async r=>{if(!r.ok)throw new Error('Сервер заказов недоступен');return (await r.json()).csrf as string;}).catch(e=>{csrfPromise=null;throw e;});
 const csrf=await csrfPromise;
 const r=await fetch(`./order.php?action=${action}`,{method:'POST',headers:{'Content-Type':'application/json','X-CSRF-Token':csrf},body:JSON.stringify(body),signal:AbortSignal.timeout(60000)});
 let value;try{value=await r.json();}catch{throw new Error('Нет ответа сервера. Не повторяйте оплату, уточните статус у продавца.');}
 if(!r.ok){if(r.status===403)csrfPromise=null;throw new Error(value.error||'Не удалось выполнить запрос');}return value;
}
