export interface Seller { vkUrl:string;telegramUrl:string; name:string; inn:string; ogrn:string; address:string; phone:string; email:string; siteUrl:string; hours:string; deliveryArea:string; deliveryTime:string; retentionDays:string; pickupAddress:string; deliveryFrom:string; deliveryPrice:string }
export const defaultSeller: Seller = {vkUrl:'',telegramUrl:'',name:'',inn:'',ogrn:'',address:'',phone:'',email:'',siteUrl:'',hours:'Ежедневно 10:00–22:50',deliveryArea:'Ульяновск, в пределах согласованной зоны доставки',deliveryTime:'Обычно 45–60 минут; точное время подтверждается при заказе',retentionDays:'30',pickupAddress:'Ульяновск, ул. Водопроводная, 4',deliveryFrom:'700',deliveryPrice:'149'};
export const seller:Seller={...defaultSeller};
export type LegalDoc = 'privacy'|'offer'|'consent';
export function openLegal(doc:LegalDoc){window.dispatchEvent(new CustomEvent('shop-legal',{detail:doc}));}
