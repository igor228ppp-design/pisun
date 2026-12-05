import {loadCatalog} from './admin';
import {useCatalogVersion} from './catalog-state';
import {shopRequest} from "./shop";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import {
  PRODUCTS, getSizes,
  DELIVERY_FROM,
  DELIVERY_PRICE,
  PROMOS,
  type CartItem,
  type Product,
} from "./data";

type ToastTone = "success" | "error" | "info";
export interface ToastMsg {
  id: number;
  message: string;
  tone: ToastTone;
}

interface AddOptions {
  size?: string;
  price?: number;
  qty?: number;
  silent?: boolean;
}

export interface CartChange {name:string;before:number;after:number;removed:boolean}
interface StoreValue {
  refreshCatalog:()=>Promise<void>;
  catalogChanges:CartChange[];
  dismissCatalogChanges:()=>void;
  cart: CartItem[];
  cartCount: number;
  subtotal: number;
  discount: number;
  deliveryFee: number;
  total: number;
  promoCode: string | null;
  promoInfo: (typeof PROMOS)[string] | null;
  freeFrom: number;
  addItem: (product: Product, options?: AddOptions) => void;
  removeItem: (key: string) => void;
  setQty: (key: string, qty: number) => void;
  clearCart: () => void;
  applyPromo: (raw: string) => Promise<{ ok: boolean; message: string }>;
  removePromo: () => void;
  favorites: string[];
  toggleFavorite: (id: string) => void;
  isFavorite: (id: string) => boolean;
  cartOpen: boolean;
  setCartOpen: (open: boolean) => void;
  menuOpen: boolean;
  setMenuOpen: (open: boolean) => void;
  activeProduct: Product | null;
  openProduct: (product: Product) => void;
  closeProduct: () => void;
  toasts: ToastMsg[];
  notify: (message: string, tone?: ToastTone) => void;
  dismissToast: (id: number) => void;
}

const StoreContext = createContext<StoreValue | null>(null);
const CART_KEY = "mega73_cart_v2";
const FAV_KEY = "mega73_favorites_v2";

function readStorage<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    return parsed ?? fallback;
  } catch {
    return fallback;
  }
}

export function StoreProvider({ children }: { children: ReactNode }) {
  const catalogVersion=useCatalogVersion();
  const [catalogChanges,setCatalogChanges]=useState<CartChange[]>([]);
  const [cart, setCart] = useState<CartItem[]>(() => {
    const saved = readStorage<CartItem[]>(CART_KEY, []);
    return Array.isArray(saved) ? saved.filter((item) => item && item.key && item.qty > 0) : [];
  });
  const cartRef=useRef(cart);cartRef.current=cart;
  const [favorites, setFavorites] = useState<string[]>(() => {
    const saved = readStorage<string[]>(FAV_KEY, []);
    return Array.isArray(saved) ? saved : [];
  });
  const [cartOpen, setCartOpenState] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeProduct, setActiveProduct] = useState<Product | null>(null);
  const [remotePromo, setRemotePromo] = useState<(typeof PROMOS)[string] | null>(null);
  const [promoCode, setPromoCode] = useState<string | null>(null);
  const [toasts, setToasts] = useState<ToastMsg[]>([]);
  const toastId = useRef(0);

  useEffect(() => {
    try {
      window.localStorage.setItem(CART_KEY, JSON.stringify(cart));
    } catch {
      /* ignore storage errors */
    }
  }, [cart]);

  useEffect(() => {
    try {
      window.localStorage.setItem(FAV_KEY, JSON.stringify(favorites));
    } catch {
      /* ignore storage errors */
    }
  }, [favorites]);

  const notify = useCallback((message: string, tone: ToastTone = "success") => {
    toastId.current += 1;
    const id = toastId.current;
    setToasts((prev) => [...prev.slice(-2), { id, message, tone }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((toast) => toast.id !== id));
    }, 3400);
  }, []);

  const dismissToast = useCallback((id: number) => {
    setToasts((prev) => prev.filter((toast) => toast.id !== id));
  }, []);

  const addItem = useCallback(
    (product: Product, options: AddOptions = {}) => {
      const current=PRODUCTS.find(p=>p.id===product.id);if(!current||current.available===false){notify('Блюдо временно недоступно','error');return;}
      const price = options.price ?? current.price;
      const size = options.size;
      const qty = Math.max(1, options.qty ?? 1);
      const key = size ? `${product.id}__${size}` : product.id;
      setCart((prev) => {
        const found = prev.find((item) => item.key === key);
        if (found) {
          return prev.map((item) =>
            item.key === key ? { ...item, qty: Math.min(99, item.qty + qty) } : item,
          );
        }
        const item: CartItem = {
          key,
          id: product.id,
          name: product.name,
          image: product.image,
          price,
          qty,
          size,
        };
        return [...prev, item];
      });
      if (!options.silent) {
        notify(`${product.name}${size ? ` · ${size}` : ""} — в корзине`);
      }
    },
    [notify],
  );

  const removeItem = useCallback((key: string) => {
    setCart((prev) => prev.filter((item) => item.key !== key));
  }, []);

  const setQty = useCallback((key: string, qty: number) => {
    setCart((prev) =>
      prev
        .map((item) => (item.key === key ? { ...item, qty: Math.min(99, Math.max(1, qty)) } : item))
        .filter((item) => item.qty > 0),
    );
  }, []);

  const clearCart = useCallback(() => {
    setCart([]);
    setPromoCode(null);
  }, []);

  const subtotal = useMemo(
    () => cart.reduce((sum, item) => sum + item.price * item.qty, 0),
    [cart,catalogVersion],
  );
  const cartCount = useMemo(() => cart.reduce((sum, item) => sum + item.qty, 0), [cart]);
  const promoInfo = promoCode ? remotePromo : null;
  const promoApplies = Boolean(promoInfo && subtotal >= promoInfo.minOrder);
  const discount = useMemo(() => {
    if (!promoInfo || !promoApplies) return 0;
    const raw =
      promoInfo.type === "percent" ? (subtotal * promoInfo.value) / 100 : promoInfo.value;
    const capped = promoInfo.maxDiscount ? Math.min(raw, promoInfo.maxDiscount) : raw;
    return Math.min(Math.round(capped), subtotal);
  }, [promoInfo, promoApplies, subtotal,catalogVersion]);

  const deliveryFee =
    cart.length === 0 || subtotal >= DELIVERY_FROM ? 0 : DELIVERY_PRICE;
  const total = Math.max(0, subtotal - discount + deliveryFee);

  const applyPromo = useCallback(async (raw: string) => {
    const key=raw.trim().toUpperCase();
    try {
      const result=await shopRequest<{discount:number,subtotal:number,promoDetails:{type:'percent'|'fixed',value:number,minOrder:number}}> ('quote',{items:cart,promo:key,method:'delivery'});
      setRemotePromo({code:key,title:`Скидка по коду ${key}`,note:'',...result.promoDetails});setPromoCode(key);
      return {ok:true,message:'Промокод применён'};
    }catch(e){return {ok:false,message:(e as Error).message};}
  },[cart]);

  const removePromo = useCallback(() => {
    setPromoCode(null);
    notify("Промокод снят", "info");
  }, [notify]);

  const toggleFavorite = useCallback(
    (id: string) => {
      setFavorites((prev) => {
        const found = prev.includes(id);
        notify(found ? "Убрали из избранного" : "Сохранили в избранном", found ? "info" : "success");
        return found ? prev.filter((item) => item !== id) : [...prev, id];
      });
    },
    [notify],
  );

  const isFavorite = useCallback((id: string) => favorites.includes(id), [favorites]);

  const setCartOpen = useCallback((open: boolean) => {
    setCartOpenState(open);
    if (open) setMenuOpen(false);
  }, []);

  const openProduct = useCallback((product: Product) => {
    setActiveProduct(product);
    setMenuOpen(false);
  }, []);

  const closeProduct = useCallback(() => setActiveProduct(null), []);

  const refreshCatalog=useCallback(async()=>{
    await loadCatalog();
    const changes:CartChange[]=[];
    const next=cartRef.current.map(item=>{
      const p=PRODUCTS.find(p=>p.id===item.id);const sizes=p?getSizes(p):[];
      const option=sizes.find(s=>s.label===item.size);
      const unavailable=!p||p.available===false||(sizes.length>0&&!option)||(!sizes.length&&!!item.size);
      const price=p?(option?.price??p.price):item.price;
      if(price!==item.price||unavailable!==!!item.unavailable)changes.push({name:p?.name||item.name,before:item.price,after:price,removed:unavailable});
      return {...item,name:p?.name||item.name,image:p?.image||item.image,price,unavailable};
    });
    setCart(next);setCatalogChanges(changes);
    setActiveProduct(previous=>previous?PRODUCTS.find(p=>p.id===previous.id)||null:null);
    if(promoCode){try{const r=await shopRequest<{promoDetails:(typeof PROMOS)[string]}>('quote',{items:next,promo:promoCode,method:'delivery'});setRemotePromo({...r.promoDetails,code:promoCode,title:`Скидка по коду ${promoCode}`,note:''});}catch{setPromoCode(null);setRemotePromo(null);notify('Промокод нужно применить заново после обновления меню','info');}}
  },[promoCode,notify]);
  const value: StoreValue = {
    refreshCatalog,catalogChanges,dismissCatalogChanges:()=>setCatalogChanges([]),
    cart,
    cartCount,
    subtotal,
    discount,
    deliveryFee,
    total,
    promoCode,
    promoInfo,
    freeFrom: DELIVERY_FROM,
    addItem,
    removeItem,
    setQty,
    clearCart,
    applyPromo,
    removePromo,
    favorites,
    toggleFavorite,
    isFavorite,
    cartOpen,
    setCartOpen,
    menuOpen,
    setMenuOpen,
    activeProduct,
    openProduct,
    closeProduct,
    toasts,
    notify,
    dismissToast,
  };

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useStore must be used inside StoreProvider");
  return ctx;
}
