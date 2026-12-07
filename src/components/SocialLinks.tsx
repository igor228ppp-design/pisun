import {MessageCircle,Send} from 'lucide-react';
import {seller} from '../legal';
import {useStore} from '../store';
export function SocialLinks({className}:{className:string}){
 const {notify}=useStore();
 return <>{[{label:'ВКонтакте',icon:MessageCircle,url:seller.vkUrl},{label:'Telegram',icon:Send,url:seller.telegramUrl}].map(s=>s.url?<a key={s.label} href={s.url} target="_blank" rel="noopener noreferrer" aria-label={s.label} className={className}><s.icon className="h-4 w-4"/></a>:<button type="button" key={s.label} aria-label={s.label} className={className} onClick={()=>notify(`Ссылка на ${s.label} пока не указана магазином. Позвоните нам, чтобы уточнить контакты.`,'info')}><s.icon className="h-4 w-4"/></button>)}</>;
}
