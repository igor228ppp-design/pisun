import {catalogCommitted,type OperatingState} from './catalog-state';
import {applySiteSettings} from './data';
import { defaultSeller, seller } from './legal';
import { PRODUCTS } from './catalog';
import type { Product } from './data';
let csrf = '';
export async function api<T = {ok: boolean}>(url: string, body?: unknown, _method = 'POST'): Promise<T> {
  const action = url.split('/').pop();
  const response = await fetch(`./admin.php?action=${action}`, body === undefined
    ? {signal: AbortSignal.timeout(15000), cache:'no-store'}
    : {signal: AbortSignal.timeout(30000), method:'POST', headers:{'X-CSRF-Token':csrf, ...(body instanceof FormData ? {} : {'Content-Type':'application/json'})}, body:body instanceof FormData ? body : JSON.stringify(body)});
  let result;
  try { result = await response.json(); }
  catch { throw new Error('Нет ответа PHP. Проверьте PHP-хостинг и лимит загрузки файлов.'); }
  if (!response.ok) throw new Error(result.error || 'Сервер недоступен. Попробуйте позже.');
  if (result.csrf) csrf = result.csrf;
  return result;
}
export async function loadCatalog() {
  const response = await fetch('./order.php?action=catalog', {cache:'no-store',signal:AbortSignal.timeout(10000)});
  if(!response.ok) throw new Error('Не удалось загрузить menu.json');
  const payload = await response.json() as OperatingState & {records:unknown};
  const records=payload.records;
  if (!Array.isArray(records)) throw new Error("Повреждён menu.json");
  const meta = records.find((p:{id:string})=>p.id==="__site");

  const menu: Product[] = records.filter((p:{id:string})=>p.id!=="__site");
  if(!Array.isArray(menu) || !menu.length || menu.some(p=>!p.id || !p.name || !Number.isFinite(p.price))) throw new Error('Повреждён menu.json');
  Object.assign(seller,defaultSeller,meta?.seller||{});
  seller.hours='Ежедневно 10:00–22:50';
  applySiteSettings(seller);
  PRODUCTS.splice(0, PRODUCTS.length, ...menu);
  catalogCommitted(payload);
}
