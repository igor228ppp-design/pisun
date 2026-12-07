import {useEffect,useState,type FormEvent} from 'react';
import {api} from '../admin';
type Mail={ORDER_EMAILS:string;MAIL_FROM:string;MAIL_MODE:string;SMTP_HOST:string;SMTP_PORT:string;SMTP_USER:string;SMTP_PASSWORD:string;SMTP_ENCRYPTION:string;SMTP_PASSWORD_SET?:boolean;clearSmtpPassword?:boolean};
const defaults:Mail={ORDER_EMAILS:'',MAIL_FROM:'',MAIL_MODE:'auto',SMTP_HOST:'',SMTP_PORT:'587',SMTP_USER:'',SMTP_PASSWORD:'',SMTP_ENCRYPTION:'tls'};
export function MailSettings({onDirty}:{onDirty:(v:boolean)=>void}){
 const [s,setS]=useState<Mail>(defaults),[busy,setBusy]=useState(false),[message,setMessage]=useState(''),[error,setError]=useState('');
 useEffect(()=>{let active=true;api<Partial<Mail>>('/api/settings').then(r=>{if(active)setS({...defaults,...Object.fromEntries(Object.entries(r).filter(([k])=>k in defaults||k==='SMTP_PASSWORD_SET')),SMTP_PASSWORD:''});}).catch(()=>{if(active)setError('Не удалось загрузить почтовые настройки');});return()=>{active=false;};},[]);
 const change=(k:keyof Mail,v:string|boolean)=>{setS(p=>({...p,[k]:v}));onDirty(true);};
 const save=async(e:FormEvent)=>{e.preventDefault();setBusy(true);setError('');setMessage('');try{await api('/api/settings',s);setS(p=>({...p,SMTP_PASSWORD:'',SMTP_PASSWORD_SET:p.clearSmtpPassword?false:!!p.SMTP_PASSWORD||p.SMTP_PASSWORD_SET,clearSmtpPassword:false}));onDirty(false);setMessage('Почтовые настройки сохранены');}catch(e){setError((e as Error).message);}finally{setBusy(false);}};
 return <section className="admin-mail-settings"><h3>Почта для новых заказов</h3><p className="admin-hint">Сначала сохраняем заказ, затем сразу отправляем письмо. Сбой почты не удаляет заказ. Адреса получателей не показываются покупателям.</p><form onSubmit={e=>void save(e)}>
 <label>Email для приёма заказов<input value={s.ORDER_EMAILS} onChange={e=>change('ORDER_EMAILS',e.target.value)} placeholder="orders@example.ru, manager@example.ru" maxLength={1500}/><span className="admin-hint">До 5 адресов через запятую. Это почта магазина, не покупателя.</span></label>
 <label>Email отправителя<input type="email" value={s.MAIL_FROM} onChange={e=>change('MAIL_FROM',e.target.value)} placeholder="orders@ваш-домен.ru"/><span className="admin-hint">Ваш подтверждённый ящик, обычно совпадает с SMTP-логином.</span></label>
 <label>Способ отправки<select value={s.MAIL_MODE} onChange={e=>change('MAIL_MODE',e.target.value)}><option value="auto">Автоматически: SMTP, если указан хост; иначе PHP mail()</option><option value="smtp">Только SMTP</option><option value="mail">PHP mail() хостинга</option></select></label>
 <div className="admin-hint">При ошибке настроенного SMTP перехода на mail() нет: это защищает от неожиданных дублей и подмены отправителя.</div>
 <label>SMTP-хост<input value={s.SMTP_HOST} onChange={e=>change('SMTP_HOST',e.target.value)} placeholder="smtp.example.ru"/></label>
 <label>Шифрование<select value={s.SMTP_ENCRYPTION} onChange={e=>{change('SMTP_ENCRYPTION',e.target.value);change('SMTP_PORT',e.target.value==='ssl'?'465':'587');}}><option value="tls">TLS / STARTTLS (обычно порт 587)</option><option value="ssl">SSL / TLS при подключении (обычно порт 465)</option></select></label>
 <label>SMTP-порт<input type="number" min={1} max={65535} value={s.SMTP_PORT} onChange={e=>change('SMTP_PORT',e.target.value)}/></label>
 <label>SMTP-логин<input autoComplete="off" value={s.SMTP_USER} onChange={e=>change('SMTP_USER',e.target.value)}/></label>
 <label>SMTP-пароль {s.SMTP_PASSWORD_SET?'(уже сохранён)':''}<input type="password" autoComplete="new-password" value={s.SMTP_PASSWORD} onChange={e=>change('SMTP_PASSWORD',e.target.value)}/><span className="admin-hint">Пустое поле сохраняет прежний пароль. Для некоторых сервисов нужен пароль приложения.</span></label>
 <label className="admin-check"><input type="checkbox" checked={!!s.clearSmtpPassword} onChange={e=>change('clearSmtpPassword',e.target.checked)}/>Удалить сохранённый SMTP-пароль</label>
 <button disabled={busy}>Сохранить настройки почты</button></form>
 <button type="button" className="admin-secondary" disabled={busy} onClick={async()=>{setBusy(true);setError('');setMessage('');try{const r=await api<{results:Record<string,string>}>('/api/testemail',{});setMessage(Object.entries(r.results).map(([to,result])=>`${to}: ${result}`).join(' · '));}catch(e){setError((e as Error).message);}finally{setBusy(false);}}}>Отправить тестовое письмо</button>
 <p className="admin-hint">Тест использует сохранённые настройки. «Сервер принял» не означает доставку во «Входящие». Проверьте ящик и «Спам». Для домена нужны SPF, DKIM и DMARC — SMTP сам по себе не гарантирует отсутствие спама.</p>{message&&<p role="status" className="admin-success">{message}</p>}{error&&<p role="alert" className="admin-error">{error}</p>}</section>;
}
