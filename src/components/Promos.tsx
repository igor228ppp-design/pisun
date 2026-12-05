import {useCatalogVersion} from '../catalog-state';
import {useEffect,useState} from 'react';
import {ArrowUpRight,Copy} from 'lucide-react';
import {Reveal,SectionHead} from './ui';
import {useStore} from '../store';
type Offer={code:string;type:'percent'|'fixed';value:number;minOrder:number};
export function Promos({onGoMenu}:{onGoMenu:()=>void}){
 const version=useCatalogVersion();
 const [offers,setOffers]=useState<Offer[]>([]);const {notify}=useStore();
 useEffect(()=>{let active=true;fetch('./order.php?action=promos',{cache:'no-store'}).then(r=>r.ok?r.json():[]).then(v=>{if(active&&Array.isArray(v))setOffers(v);}).catch(()=>{});return()=>{active=false;};},[version]);
 return <section id="promo" className="bg-cream py-16 sm:py-20"><div className="container-x"><Reveal><SectionHead index="03" label="Специальные предложения" title={<>Вкуснее <span className="serif-accent text-tomato">с выгодой.</span></>} subtitle={offers.length?'Примените один из действующих промокодов в корзине. Условия проверяются при оформлении.':'Актуальные предложения появятся здесь. Выбирайте любимые блюда в меню.'}/></Reveal><div className="mt-8 grid gap-4 sm:grid-cols-2">{offers.map(o=><article key={o.code} className="rounded-3xl bg-plum p-7 text-cream"><h3 className="font-display text-4xl font-bold">−{o.value}{o.type==='percent'?'%':' ₽'}</h3><p className="mt-3">При сумме товаров от {o.minOrder} ₽. Один код на заказ.</p><button type="button" className="mt-5 flex items-center gap-3 rounded-xl border border-cream/30 p-3 font-mono" onClick={async()=>{try{await navigator.clipboard.writeText(o.code);notify('Промокод скопирован');}catch{notify(`Промокод: ${o.code}`,'info');}}}>{o.code}<Copy size={18}/></button></article>)}</div><button type="button" className="btn btn-outline mt-6" onClick={onGoMenu}>Выбрать блюда <ArrowUpRight size={18}/></button></div></section>;
}
