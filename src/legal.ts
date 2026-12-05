export interface Seller { name:string; inn:string; ogrn:string; address:string; phone:string; email:string; siteUrl:string; hours:string; deliveryArea:string; deliveryTime:string; retentionDays:string }
export const seller: Seller = {name:'',inn:'',ogrn:'',address:'',phone:'',email:'',siteUrl:'',hours:'Ежедневно 10:00–23:00',deliveryArea:'Ульяновск, в пределах согласованной зоны доставки',deliveryTime:'Обычно 45–60 минут; точное время подтверждается при заказе',retentionDays:'30'};
export type LegalDoc = 'privacy'|'offer'|'consent';
export function openLegal(doc:LegalDoc){window.dispatchEvent(new CustomEvent('shop-legal',{detail:doc}));}
