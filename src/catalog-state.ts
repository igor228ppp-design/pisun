import {useSyncExternalStore} from 'react';
export interface OperatingState {orderingReady?:boolean;orderingMessage?:string;setupIssues?:string[];accepting:boolean;paused:boolean;inHours:boolean;timezone:string;serverTime:string;schedule:string;message:string;revision:string}
let version=0,revision='';
let status:OperatingState={accepting:false,paused:false,inHours:false,timezone:'Europe/Samara',serverTime:'',schedule:'Ежедневно 10:00–22:50 (Ульяновск)',message:'Проверяем возможность заказа…',revision:''};
const listeners=new Set<()=>void>(),statusListeners=new Set<()=>void>();
export const currentRevision=()=>revision;
export const useCatalogVersion=()=>useSyncExternalStore(fn=>{listeners.add(fn);return()=>{listeners.delete(fn);};},()=>version);
export const useShopStatus=()=>useSyncExternalStore(fn=>{statusListeners.add(fn);return()=>{statusListeners.delete(fn);};},()=>status);
export function updateOperatingState(value:OperatingState){status=value;statusListeners.forEach(fn=>fn());}
export function catalogCommitted(value:OperatingState){revision=value.revision;version++;updateOperatingState(value);listeners.forEach(fn=>fn());}
export function markStatusUnknown(){status={...status,accepting:false,message:'Нет связи с сервером. Проверьте соединение.'};statusListeners.forEach(fn=>fn());}
export async function fetchLiveState(){const r=await fetch('./order.php?action=state',{cache:'no-store',signal:AbortSignal.timeout(12000)});if(!r.ok)throw new Error('Не удалось проверить обновления');return await r.json() as OperatingState;}
