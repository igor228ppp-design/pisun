import { StrictMode, Component, type ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import App from './App';
import { loadCatalog } from './admin';

class ErrorBoundary extends Component<{children: ReactNode}, {failed: boolean}> {
  state = {failed: false};
  static getDerivedStateFromError() { return {failed: true}; }
  render() {
    if(this.state.failed) return <div style={{padding:32,fontFamily:'sans-serif'}}><h1>Не удалось открыть страницу</h1><p>Попробуйте очистить сохранённую корзину и открыть сайт снова.</p><button onClick={()=>{localStorage.removeItem('mega73_cart_v2');localStorage.removeItem('mega73_favorites_v2');window.location.reload();}}>Очистить корзину и обновить</button></div>;
    return this.props.children;
  }
}
async function start() {
  try { await loadCatalog(); }
  catch(error) { console.error('Не удалось обновить меню:',error); }
  createRoot(document.getElementById('root')!).render(<StrictMode><ErrorBoundary><App /></ErrorBoundary></StrictMode>);
}
void start();
