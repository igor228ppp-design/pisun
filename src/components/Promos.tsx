import {OfficialPromoImage} from './OfficialPromoImage';
import {useCatalogVersion} from '../catalog-state';
import {useEffect,useState} from 'react';
import {ArrowUpRight,Copy,Gift,Truck,ShoppingBag,Check} from 'lucide-react';
import {Reveal,SectionHead} from './ui';
import {useStore} from '../store';
import {ADDRESS,DELIVERY_FROM,formatPrice} from '../data';
type Offer={code:string;type:'percent'|'fixed';value:number;minOrder:number;featured?:boolean};
// Gift conditions from the shop's original /aktsii/ page, not invented coupon codes.
const GIFTS=[
 {name:'Любой ролл',minimum:1200,description:'Выберите любимый вкус — и сделайте ужин ещё приятнее.',image:'any-roll' as const,tone:'orange'},
 {name:'Классик Топ',minimum:1500,description:'Ещё больше любимых роллов для вашего вечера.',image:'classic-top' as const,tone:'green'},
 {name:'Сет «Дакота»',minimum:1500,description:'Когда собираетесь вместе — подарок к большому заказу.',image:'dakota' as const,tone:'plum'},
];
export function Promos({onGoMenu}:{onGoMenu:()=>void}){
 const version=useCatalogVersion();
 const [offers,setOffers]=useState<Offer[]>([]),[unavailable,setUnavailable]=useState(false),[copied,setCopied]=useState('');
 const {notify}=useStore();
 useEffect(()=>{let active=true;fetch('./order.php?action=promos',{cache:'no-store'}).then(r=>{if(!r.ok)throw new Error('promos');return r.json();}).then(v=>{if(active){setOffers(Array.isArray(v)?v:[]);setUnavailable(false);}}).catch(()=>{if(active)setUnavailable(true);});return()=>{active=false;};},[version]);
 const todayOffer=offers.find(o=>o.featured)||offers[0];
 const chooseGift=(name:string)=>{notify(`Подарок: ${name}. Укажите пожелание в комментарии к заказу — оператор подтвердит акцию.`,'info');onGoMenu();};
 const copy=async(code:string)=>{try{await navigator.clipboard.writeText(code);setCopied(code);notify('Промокод скопирован');}catch{notify(`Промокод: ${code}`,'info');}};
 return <section id="promo" className="promotions-section relative overflow-hidden py-16 sm:py-20 lg:py-24">
  <div className="container-x relative">
   <Reveal><SectionHead index="03" label="Промокоды и акции" title={<>Вкуснее<br/><span className="serif-accent text-tomato">с выгодой.</span></>} subtitle="Собирайте любимые блюда, выбирайте подарок — и пусть приятного будет чуть больше." action={<span className="promo-header-note"><Gift size={17}/> Маленькие поводы для большого ужина</span>}/></Reveal>
   <Reveal>
    <article className="gift-feature mt-9">
     <div className="gift-feature-art" aria-hidden="true"><OfficialPromoImage id="tenderness" alt="Официальная акция: ролл Нежность в подарок при заказе от 900 рублей"/></div>
     <div className="gift-feature-content">
      <div className="flex flex-wrap items-center gap-2"><span className="promo-pill promo-pill-orange">Подарок к заказу</span><span className="promo-pill promo-pill-outline">От 900 ₽</span></div>
      <h3 className="gift-feature-title">РОЛЛ «НЕЖНОСТЬ»<span className="serif-accent">в подарок.</span></h3>
      <p className="gift-feature-description">Ваши любимые блюда — и ещё один приятный повод собраться за столом. При заказе от 900 ₽ дарим ролл «Нежность».</p>
      <div className="gift-feature-actions"><div className="gift-condition"><span>Условие акции</span><strong>ЗАКАЗ ОТ 900 ₽</strong></div><button type="button" className="btn btn-tomato" onClick={()=>chooseGift('ролл «Нежность»')}>Выбрать блюда <ArrowUpRight size={17}/></button></div>
      <div className="today-coupon">{todayOffer?<><span className="today-coupon-label">Промокод сегодня</span><div className="today-coupon-row"><button type="button" onClick={()=>void copy(todayOffer.code)} aria-label={`Скопировать сегодняшний промокод ${todayOffer.code}`}><strong>{todayOffer.code}</strong>{copied===todayOffer.code?<Check size={16}/>:<Copy size={16}/>}</button><span className="today-coupon-discount">−{todayOffer.value}{todayOffer.type==='percent'?'%':' ₽'}</span></div><p>На товары от {formatPrice(todayOffer.minOrder)}. Введите код в корзине; совмещение с подарком подтвердит оператор.</p></>:<><span className="today-coupon-label">Промокод сегодня</span><p>{unavailable?'Не удалось проверить действующий код.':'Действующий промокод пока не опубликован.'}</p></>}</div><p className="gift-fineprint">Сообщите о подарке в комментарии. Наличие и условия подтвердит оператор.</p>
     </div>
     <div className="gift-feature-caption">Вкусный вечер<br/><span>начинается здесь</span></div>
     <div className="gift-feature-bottom"><span><Truck size={16}/>Бесплатная доставка от {formatPrice(DELIVERY_FROM)}</span><span><ShoppingBag size={16}/>Самовывоз · {ADDRESS}</span><span><Gift size={16}/>Подарок на ваш вкус</span></div>
    </article>
   </Reveal>
   <div className="gift-grid">
    {GIFTS.map((gift,i)=><Reveal key={gift.name} delay={i*70}><article className={`gift-card gift-card-${gift.tone}`}>
     <div className="gift-card-top"><span className="promo-pill">Подарок № 0{i+2}</span><span className="gift-card-number">0{i+2}</span></div>
     <div className="gift-card-image"><OfficialPromoImage id={gift.image} alt={`Официальная акция: ${gift.name} в подарок от ${gift.minimum} рублей`}/></div>
     <div className="gift-card-body"><p className="gift-card-eyebrow">При заказе от {formatPrice(gift.minimum)}</p><h3>{gift.name}<span className="serif-accent">в подарок.</span></h3><p className="gift-card-description">{gift.description}</p><button type="button" className="gift-card-link" onClick={()=>chooseGift(gift.name)}>Выбрать подарок <span><ArrowUpRight size={19}/></span></button></div>
    </article></Reveal>)}
   </div>
   <div className="gift-terms"><Gift size={21}/><p>Подарки не добавляются в корзину автоматически. Напишите выбранную акцию в комментарии — оператор подтвердит её применимость и наличие. Возможность совмещения уточняйте при подтверждении заказа. Изображения акций — с официального сайта магазина.</p></div>
   <div className="coupon-heading"><div><p className="mono-label text-muted">Ещё немного выгоды</p><h3>Есть промокод?</h3></div><p>Введите его в корзине перед оформлением заказа.</p></div>
   {offers.length>0?<div className="coupon-grid">{offers.map(o=><article key={o.code} className="coupon-card"><div><span className="mono-label">Скидка по промокоду</span><h4>−{o.value}{o.type==='percent'?'%':' ₽'}</h4><p>На товары от {formatPrice(o.minOrder)}. Один код на заказ.</p></div><button type="button" onClick={()=>void copy(o.code)} aria-label={`Скопировать промокод ${o.code}`}><span>{o.code}</span>{copied===o.code?<Check size={18}/>:<Copy size={18}/>}</button></article>)}</div>:<p className="coupon-empty">{unavailable?'Не удалось проверить действующие коды. Попробуйте обновить страницу позже.':'Сейчас опубликованных кодов нет. Подарочные акции выше доступны для согласования с оператором.'}</p>}
  </div>
 </section>;
}
