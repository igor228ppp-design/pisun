import {AdminOperations} from './AdminOperations';
import {currentRevision,useCatalogVersion} from '../catalog-state';
import {AdminBusiness} from "./AdminBusiness";
import { useEffect, useState, type FormEvent } from 'react';
import { CATEGORIES, PRODUCTS, getSizes, type Product } from '../data';
import { api } from '../admin';

export function Admin() {
  useCatalogVersion();
  const [businessDirty,setBusinessDirty]=useState(false);
  const [promoRequest,setPromoRequest]=useState(0);
  const [campaignRequest,setCampaignRequest]=useState(0);
  const openPromos=()=>{if((dirty||businessDirty)&&!confirm('Перейти к промокодам без сохранения текущих изменений?'))return;setSelected(null);setDraft(null);setBusinessDirty(false);setCampaignRequest(0);setPromoRequest(n=>n+1);};
  const openCampaigns=()=>{if((dirty||businessDirty)&&!confirm('Перейти к акциям без сохранения текущих изменений?'))return;setSelected(null);setDraft(null);setBusinessDirty(false);setPromoRequest(0);setCampaignRequest(n=>n+1);};
  const [authenticated, setAuthenticated] = useState(false);
  const [checking, setChecking] = useState(true);
  const [password, setPassword] = useState('');
  const [show, setShow] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('all');
  const [selected, setSelected] = useState<Product | null>(null);
  const [draft, setDraft] = useState<Product | null>(null);
  const dirty = JSON.stringify(selected) !== JSON.stringify(draft);
  useEffect(() => {
    api<{authenticated:boolean}>('/api/session').then(r => setAuthenticated(r.authenticated)).catch(() => setError('Сервер недоступен. Обновите страницу.')).finally(() => setChecking(false));
  }, []);
  useEffect(() => {
    const leave = (e: BeforeUnloadEvent) => { if(dirty||businessDirty) { e.preventDefault(); e.returnValue = ''; } };
    window.addEventListener('beforeunload', leave);
    return () => window.removeEventListener('beforeunload', leave);
  }, [dirty,businessDirty]);
  const login = async (e: FormEvent) => {
    e.preventDefault(); setBusy(true); setError('');
    try { await api('/api/login', {password}); setPassword(''); setAuthenticated(true); }
    catch(e) {setError((e as Error).message);} finally {setBusy(false);}
  };
  const choose = (p: Product | null) => {
    if((dirty||businessDirty) && !window.confirm('Изменения не сохранены. Закрыть без сохранения?')) return;
    setSelected(p); setDraft(p ? structuredClone(p) : null); setError(''); setMessage('');
  };
  const save = async (e: FormEvent) => {
    e.preventDefault(); if(!draft) return;
    if(!window.confirm(`Сохранить изменения блюда «${draft.name}»? Новые цены увидят посетители сайта.`))return;
    setBusy(true); setError(''); setMessage('');
    try {
      await api('/api/product', {...draft, options: draft.options || []}, 'PUT');
      Object.assign(PRODUCTS.find(p=>p.id===draft.id)!, draft);
      setSelected(structuredClone(draft)); setMessage('Сохранено. Новая цена уже на сайте.');
    }catch(e){setError((e as Error).message);}finally{setBusy(false);}
  };
  const upload = async (file: File | undefined) => {
    if (!file || !draft) return;
    setError(''); setMessage('');
    if (!['image/jpeg','image/png','image/webp'].includes(file.type) || file.size > 5*1024*1024) {
      setError('Выберите фото JPG, PNG или WebP размером до 5 МБ.'); return;
    }
    setBusy(true);
    try {
      const form = new FormData();
      form.append('photo',file);
      const result=await api<{image:string}>('/api/upload',form);
      setDraft({...draft,image:result.image});
      setMessage('Фото загружено. Нажмите «Сохранить изменения», чтобы показать его на сайте.');
    } catch(e) {setError((e as Error).message);} finally {setBusy(false);}
  };
  const filtered = PRODUCTS.filter(p => (category === 'all' || p.category === category || p.categories?.includes(category as Product['category'])) && p.name.toLocaleLowerCase().includes(search.toLocaleLowerCase()));
  return <div className="admin-page">
    <header className="admin-top"><div><p>МЕГА СУШИ 73</p><h1>Управление магазином</h1></div><a href="./">← Вернуться на сайт</a></header>
    <main className="admin-main">
      {checking ? <p>Проверяем вход…</p> : !authenticated ? <form className="admin-card admin-login" onSubmit={login}>
        <h2>Вход администратора</h2><p>Введите пароль, чтобы управлять блюдами, промокодами и заказами.</p>
        <label>Пароль<input autoComplete="current-password" required type={show ? 'text' : 'password'} value={password} onChange={e=>setPassword(e.target.value)} /></label>
        <label className="admin-check"><input type="checkbox" checked={show} onChange={e=>setShow(e.target.checked)} />Показать пароль</label>
        {error && <p role="alert" className="admin-error">{error}</p>}
        <button disabled={busy}>{busy?'Подождите…':'Войти'}</button>
        <p className="admin-hint">Забыли пароль? Обратитесь к человеку, который обслуживает сайт.</p>
      </form> : <>
        <section className="admin-card admin-promo-shortcut"><div><h2>Промокоды и акции</h2><p>Добавляйте промокоды и карточки акций, меняйте описания и фотографии.</p></div><div className="admin-actions"><button type="button" disabled={busy} onClick={openPromos}>Промокоды — добавить / изменить</button><button type="button" disabled={busy} onClick={openCampaigns}>Акции — добавить / изменить</button></div></section>
        <div className="admin-intro"><div><h2>Цены и блюда</h2><p>1. Найдите блюдо → 2. Измените данные → 3. Нажмите «Сохранить».</p></div><button className="admin-secondary" disabled={busy} onClick={async()=>{if((dirty||businessDirty)&&!confirm('Выйти без сохранения изменений?'))return;try{await api('/api/logout',{});setAuthenticated(false);setSelected(null);setDraft(null);}catch(e){setError((e as Error).message);}}}>Выйти из кабинета</button></div>
        {message && <p role="status" className="admin-success">✓ {message}</p>}
        {error && <p role="alert" className="admin-error">{error}</p>}
        {!draft && <><AdminOperations/><AdminBusiness onDirty={setBusinessDirty} promoRequest={promoRequest} campaignRequest={campaignRequest}/></>}
        {!currentRevision()&&<p className="admin-error">Актуальное меню не загружено. Не редактируйте старые цены. Восстановите меню из копии выше и обновите страницу.</p>}
        {draft ? <form onSubmit={save} className="admin-card admin-editor">
          <button type="button" className="admin-secondary" onClick={()=>choose(null)}>← К списку блюд</button>
          <h2>{selected?.name}</h2>
          <label className="admin-check"><input type="checkbox" checked={draft.available!==false} onChange={e=>setDraft({...draft,available:e.target.checked})}/>Блюдо в наличии (снимите галочку, если закончилось)</label>
          <label>Название блюда<input required maxLength={180} value={draft.name} onChange={e=>setDraft({...draft,name:e.target.value})}/></label>
          <label>{draft.options?.length ? 'Основная цена / цена «от», ₽' : 'Цена, ₽'}<input required type="number" min="1" max="1000000" step="1" value={draft.price || ''} onChange={e=>setDraft({...draft,price:Number(e.target.value)})}/></label>
          {draft.options?.map((o,i)=><label key={o.label}>Цена: {o.label}, ₽<input type="number" min="1" max="1000000" step="1" required value={o.price || ''} onChange={e=>setDraft({...draft,options:draft.options!.map((v,j)=>j===i?{...v,price:Number(e.target.value)}:v)})}/></label>)}
          {draft.pizza && !draft.options?.length && <p>Размер 25 см — {draft.price} ₽, 30 см — {getSizes(draft)[1]?.price} ₽ (на 400 ₽ больше).</p>}
          <div><p><strong>Фото блюда</strong></p><img src={draft.image} alt={draft.name} style={{width:240,height:180,objectFit:'contain',borderRadius:12,marginTop:12}}/><label>Выбрать новое фото<input type="file" accept="image/jpeg,image/png,image/webp" disabled={busy} onChange={e=>{void upload(e.target.files?.[0]);e.target.value='';}} /></label><p className="admin-hint">JPG, PNG или WebP, до 5 МБ. После выбора нажмите «Сохранить изменения».</p></div>
          <label>Описание<textarea maxLength={3000} rows={4} value={draft.desc} onChange={e=>setDraft({...draft,desc:e.target.value})}/></label>
          <p className="admin-hint">{dirty ? 'Есть несохранённые изменения.' : 'Все изменения сохранены.'}</p>
          <div className="admin-actions"><button disabled={busy || !dirty}>{busy?'Сохраняем…':'Сохранить изменения'}</button><button type="button" className="admin-secondary" disabled={busy} onClick={()=>choose(null)}>Отмена</button></div>
        </form> : <>
          <div className="admin-card admin-filters"><label>Поиск по названию<input type="search" placeholder="Например, Филадельфия" value={search} onChange={e=>setSearch(e.target.value)}/></label><label>Раздел меню<select value={category} onChange={e=>setCategory(e.target.value)}><option value="all">Все разделы</option>{CATEGORIES.map(c=><option key={c.id} value={c.id}>{c.name}</option>)}</select></label></div>
          <p>Найдено блюд: {filtered.length}</p>
          <div className="admin-list">{filtered.map(p=><article className="admin-card admin-row" key={p.id}><div><h3>{p.name}</h3>{p.available===false&&<p style={{color:"#a11"}}>Нет в наличии</p>}<p>{CATEGORIES.find(c=>c.id===p.category)?.name} · {p.price.toLocaleString('ru-RU')} ₽{p.options?.length ? ' (есть варианты)' : ''}</p></div><button disabled={!currentRevision()} onClick={()=>choose(p)}>Изменить</button></article>)}</div>
          {!filtered.length&&<p>Ничего не найдено. Попробуйте другое название или выберите «Все разделы».</p>}
        </>}
      </>}
    </main>
  </div>;
}
