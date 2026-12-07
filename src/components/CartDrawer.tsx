import {prepareOrderAttempt,finishOrderAttempt} from '../order-attempt';
import {currentRevision,updateOperatingState,type OperatingState,useShopStatus,useCatalogVersion} from '../catalog-state';
import {shopRequest,ShopRequestError} from "../shop";
import {openLegal,seller} from "../legal";
import { useEffect, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Check,
  ChevronDown,
  Clock3,
  MapPin,
  PackageCheck,
  Phone,
  Plus,
  ShieldCheck,
  ShoppingBag,
  Tag,
  Trash2,
  Truck,
  X,
} from "lucide-react";
import {
  ADDRESS,
  DELIVERY_FROM,
  DELIVERY_PRICE,
  PHONE,
  PHONE_RAW,
  PRODUCTS,
  formatPrice,
} from "../data";
import { useStore } from "../store";
import { LiveDot, QuantityControl, useBodyLock, useEscape } from "./ui";
import { cn } from "../utils/cn";

type Stage = "cart" | "checkout" | "success";
type Method = "delivery" | "pickup";

interface PlacedOrder {
  number: string;
  total: number;
  method: Method;
  eta: string;
  items: number;
}

const TIME_SLOTS = Array.from({ length: 25 }, (_, i) => {
  const hour = 10 + Math.floor(i / 2);
  return `${String(hour).padStart(2, "0")}:${i % 2 === 0 ? "00" : "30"}`;
}).filter((time) => time <= "22:30");

function formatPhone(input: string) {
  const digitsOnly = input.replace(/\D/g, "");
  if (!digitsOnly) return "";
  let digits = digitsOnly;
  if (digits.startsWith("8")) digits = `7${digits.slice(1)}`;
  if (!digits.startsWith("7")) digits = `7${digits}`;
  digits = digits.slice(0, 11);
  const rest = digits.slice(1);
  let result = "+7";
  if (rest.length) result += ` (${rest.slice(0, 3)}`;
  if (rest.length >= 3) result += ")";
  if (rest.length > 3) result += ` ${rest.slice(3, 6)}`;
  if (rest.length > 6) result += `-${rest.slice(6, 8)}`;
  if (rest.length > 8) result += `-${rest.slice(8, 10)}`;
  return result;
}

export function CartDrawer({ onGoMenu }: { onGoMenu: () => void }) {
  const {
    refreshCatalog,catalogChanges,dismissCatalogChanges,
    cart,
    cartCount,
    subtotal,
    discount,
    deliveryFee,
    total,
    freeFrom,
    setCartOpen,
    cartOpen,
    addItem,
    removeItem,
    setQty,
    clearCart,
    promoCode,
    promoInfo,
    applyPromo,
    removePromo,
    openProduct,
    notify,
  } = useStore();

  const [stage, setStage] = useState<Stage>("cart");
  const [promoInput, setPromoInput] = useState("");
  const [promoError, setPromoError] = useState("");
  const [order, setOrder] = useState<PlacedOrder | null>(null);
  const [method, setMethod] = useState<Method>("delivery");
  const [form, setForm] = useState({
    name: "",
    phone: "",
    address: "",
    time: "asap",
    payment: "cash",
    comment: "",
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [consent,setConsent]=useState(false),[offer,setOffer]=useState(false);
  const operating=useShopStatus();
  const catalogVersion=useCatalogVersion();
  const [quoteRetry,setQuoteRetry]=useState(0);
  const [priceConfirmed,setPriceConfirmed]=useState(false);
  const [quote,setQuote]=useState<{key:string,total:number,discount:number,subtotal:number,deliveryFee:number}|null>(null);
  const [quoteError,setQuoteError]=useState('');
  const [quotePending,setQuotePending]=useState(false);
  const quoteKey=JSON.stringify({items:cart,promo:promoCode||'',method});
  useEffect(()=>{if(!cartOpen||!cart.length)return;let active=true;setQuoteError('');setQuote(null);setQuotePending(true);
    setPriceConfirmed(false);
    shopRequest<{total:number,discount:number,subtotal:number,deliveryFee:number;operating?:OperatingState}>('quote',JSON.parse(quoteKey)).then(r=>{if(active){setQuote({...r,key:quoteKey});if(r.operating)updateOperatingState(r.operating);}}).catch(e=>{if(active){setQuote(null);setQuoteError(e.name==='TimeoutError'||e.name==='AbortError'?'Сервер не ответил при расчёте суммы. Нажмите «Повторить проверку».':e.message);}}).finally(()=>{if(active)setQuotePending(false);});return()=>{active=false;};
  },[quoteKey,cartOpen,cart.length,quoteRetry,catalogVersion]);
  const [submitting, setSubmitting] = useState(false);

  useBodyLock(cartOpen);
  useEscape(cartOpen, () => setCartOpen(false));

  useEffect(() => {
    if (!cartOpen) return;
    if (stage === "success") {
      setStage("cart");
      setOrder(null);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cartOpen]);

  const remaining = Math.max(0, DELIVERY_FROM - subtotal);
  const progress = Math.min(100, Math.round((subtotal / DELIVERY_FROM) * 100));
  const hasUnavailable=cart.some(item=>item.unavailable||PRODUCTS.find(p=>p.id===item.id)?.available===false||!PRODUCTS.some(p=>p.id===item.id));
  const pricesChanged=!!quote&&quote.key===quoteKey&&quote.subtotal!==subtotal;
  const orderTotal = quote?.key===quoteKey ? quote.total : method === "pickup" ? Math.max(0, subtotal - discount) : total;
  const suggestions = PRODUCTS.filter((p) => p.available!==false).filter((p) =>
    ["wp-4235", "wp-4243", "wp-24121"].includes(p.id),
  ).slice(0, 2);

  const readinessBlocked=operating.orderingReady===false||(operating.orderingReady===undefined&&!seller.name.trim());
  const blockingReasons=[
    submitting?'Отправляем заказ. Дождитесь ответа сервера.':null,
    readinessBlocked?(operating.orderingMessage||'Магазин не заполнил реквизиты продавца. Приём заказов пока недоступен.'):null,
    !operating.accepting&&!readinessBlocked?operating.message:null,
    hasUnavailable?'В корзине есть недоступные блюда. Вернитесь в корзину и удалите их.':null,
    catalogChanges.length>0?'Подтвердите изменения в корзине кнопкой «Изменения понятны».':null,
    pricesChanged&&!priceConfirmed?'Подтвердите новую стоимость блюд выше.':null,
    quoteError?quoteError:quotePending||!quote||quote.key!==quoteKey?'Проверяем итоговую сумму на сервере…':null,
    !consent?'Отметьте согласие на обработку персональных данных.':null,
    !offer?'Примите условия публичной оферты.':null,
  ].filter((reason):reason is string=>!!reason);

  if (!cartOpen) return null;

  const handlePromo = async () => {
    if (!promoInput.trim()) return;
    const result = await applyPromo(promoInput);
    setPromoError(result.ok ? "" : result.message);
    if (result.ok) setPromoInput("");
  };

  const goMenu = () => {
    setCartOpen(false);
    onGoMenu();
  };

  const validate = () => {
    const next: Record<string, string> = {};
    if (form.name.trim().length < 2) next.name = "Напишите, как к вам обращаться";
    if (form.phone.replace(/\D/g, "").length !== 11) next.phone = "Проверьте номер телефона";
    if (method === "delivery" && form.address.trim().length < 5)
      next.address = "Укажите улицу, дом и квартиру";
    if (form.time !== "asap" && !form.time) next.time = "Выберите время";
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const submitOrder = async (event: React.FormEvent) => {
    event.preventDefault();
    if (blockingReasons.length||!validate()||!quote) return;
    setSubmitting(true);setErrors({});
    try {
      const payload={items:cart.map(({id,qty,size})=>({id,qty,size})),method,promo:promoCode||'',...form,consent,offer,expectedTotal:quote.total};
      const requestId=await prepareOrderAttempt(payload);
      const result=await shopRequest<{number:string,total:number}>('create',{...payload,requestId});
      setOrder({number:result.number,total:result.total,method,eta:form.time==='asap'?seller.deliveryTime:form.time,items:cartCount});
      setStage('success');clearCart();setConsent(false);setOffer(false);finishOrderAttempt();notify('Заказ сохранён. Ожидайте подтверждения продавца.');
    }catch(e){if(e instanceof ShopRequestError&&['CLOSED','PRICE_CHANGED','UNAVAILABLE','INVALID','PAYMENT_DISABLED','NOT_READY'].includes(e.code))finishOrderAttempt();if(e instanceof ShopRequestError&&e.code==='PRICE_CHANGED'){setQuote(null);setPriceConfirmed(false);}setErrors({submit:(e as Error).message});}finally{setSubmitting(false);}
  };

  const reloadMenu=async()=>{try{await refreshCatalog();setErrors({});setQuoteRetry(v=>v+1);}catch{setErrors({submit:'Не удалось обновить меню. Контакты и адрес сохранены.'});}};

  const setField = (field: keyof typeof form, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => ({ ...prev, [field]: "" }));
  };

  return (
    <div className="fixed inset-0 z-[160] flex justify-end" role="presentation">
      <div
        className="animate-fade absolute inset-0 bg-ink/55 backdrop-blur-sm"
        onClick={() => setCartOpen(false)}
      />
      <aside
        role="dialog"
        aria-modal="true"
        aria-label="Корзина и оформление заказа"
        className="animate-drawer relative flex h-full w-full max-w-[480px] flex-col bg-paper shadow-2xl"
      >
        {/* header */}
        <div className="flex shrink-0 items-center justify-between gap-3 border-b border-ink/10 px-5 py-4 sm:px-6">
          <div className="flex items-center gap-3">
            {stage === "checkout" && (
              <button
                type="button"
                onClick={() => setStage("cart")}
                aria-label="Вернуться в корзину"
                className="grid h-9 w-9 place-items-center rounded-full border border-ink/12 transition-colors hover:bg-ink/5"
              >
                <ArrowLeft className="h-4 w-4" />
              </button>
            )}
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-ink font-display text-[25px] leading-none font-extrabold uppercase">
                  {stage === "cart" && "Корзина"}
                  {stage === "checkout" && "Оформление"}
                  {stage === "success" && "Заказ принят"}
                </h2>
                {stage === "cart" && cartCount > 0 && (
                  <span className="grid h-5 min-w-5 place-items-center rounded-full bg-tomato px-1.5 font-mono text-[10px] font-semibold text-white">
                    {cartCount}
                  </span>
                )}
              </div>
              <p className="mt-1 font-mono text-[9px] tracking-[0.1em] text-muted uppercase">
                {stage === "checkout" ? "Шаг 2 из 2" : "Мега Суши 73 · Ульяновск"}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setCartOpen(false)}
            aria-label="Закрыть корзину"
            className="grid h-10 w-10 place-items-center rounded-full border border-ink/12 transition-colors hover:bg-ink hover:text-cream"
          >
            <X className="h-4.5 w-4.5" />
          </button>
        </div>

        {/* CART */}
        {stage === "cart" && (
          <>
            <div className="hide-scrollbar flex-1 overflow-y-auto">
              {cart.length === 0 ? (
                <div className="flex h-full flex-col px-5 py-7 sm:px-6">
                  <div className="flex flex-col items-center text-center">
                    <div className="relative grid h-28 w-28 place-items-center rounded-full bg-blush/70">
                      <span className="absolute inset-2 rounded-full border border-dashed border-ink/15" />
                      <ShoppingBag className="h-9 w-9 text-ink/45" strokeWidth={1.5} />
                      <span className="absolute -right-1 bottom-1 grid h-8 w-8 place-items-center rounded-full bg-tomato font-display text-[14px] font-bold text-white">
                        73
                      </span>
                    </div>
                    <h3 className="text-ink mt-5 font-display text-[27px] leading-none font-extrabold uppercase">
                      Пока пусто,
                      <br />
                      но это поправимо
                    </h3>
                    <p className="mt-2.5 max-w-[280px] text-[13px] leading-relaxed text-muted">
                      Добавьте роллы, сеты или пиццу — и хороший вечер начнётся сам собой.
                    </p>
                    <button type="button" onClick={goMenu} className="btn btn-dark mt-5">
                      Выбрать в меню <ArrowUpRight className="h-4 w-4" />
                    </button>
                  </div>

                  <div className="mt-8 border-t border-ink/10 pt-5">
                    <p className="mono-label text-muted">Часто заказывают</p>
                    <div className="mt-3 space-y-2">
                      {suggestions.map((product) => (
                        <div
                          key={product.id}
                          className="flex items-center gap-3 rounded-2xl border border-ink/8 bg-cream p-2.5"
                        >
                          <img
                            src={product.image}
                            alt=""
                            className="h-12 w-12 rounded-xl bg-sand object-cover"
                            loading="lazy"
                          />
                          <div className="min-w-0 flex-1">
                            <p className="truncate text-[12.5px] font-semibold">{product.name}</p>
                            <p className="font-mono text-[10px] text-muted">
                              {formatPrice(product.price)}
                            </p>
                          </div>
                          <button
                            type="button"
                            disabled={product.available===false} onClick={() => ((product.pizza||product.options?.length) ? openProduct(product) : addItem(product))}
                            aria-label={`Добавить ${product.name}`}
                            className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-ink text-cream transition-colors hover:bg-tomato"
                          >
                            <Plus className="h-4 w-4" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="px-5 py-5 sm:px-6">
                  {operating.revision!==currentRevision()&&<div role="status" className="mb-4 rounded-xl border border-tomato p-3"><p>Меню обновилось. Обновите цены и наличие.</p><button type="button" className="btn btn-outline mt-2" onClick={()=>void reloadMenu()}>Обновить меню</button></div>}
                  {/* free delivery */}
                  <div className="rounded-2xl border border-ink/8 bg-cream p-3.5">
                    <div className="flex items-start gap-2.5">
                      <span className="mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-full bg-sage-light text-sage-deep">
                        {remaining === 0 ? (
                          <Check className="h-4 w-4" />
                        ) : (
                          <Truck className="h-3.5 w-3.5" />
                        )}
                      </span>
                      <div className="flex-1">
                        <p className="text-[12px] leading-tight font-medium">
                          {remaining === 0
                            ? "Доставка бесплатно — отличный выбор"
                            : `До бесплатной доставки — ${formatPrice(remaining)}`}
                        </p>
                        <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-ink/10">
                          <div
                            className="h-full rounded-full bg-tomato transition-[width] duration-500"
                            style={{ width: `${progress}%` }}
                          />
                        </div>
                        <div className="mt-1.5 flex justify-between font-mono text-[8.5px] text-muted">
                          <span>{formatPrice(quote?.key===quoteKey ? quote.subtotal : subtotal)}</span>
                          <span>от {formatPrice(freeFrom)}</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* items */}
                  <div className="mt-4 divide-y divide-ink/8">
                    {cart.map((item) => (
                      <div key={item.key} className="flex gap-3 py-3.5">
                        <button
                          type="button"
                          onClick={() => {
                            const product = PRODUCTS.find((p) => p.id === item.id);
                            if (product) openProduct(product);
                          }}
                          className="h-[70px] w-[70px] shrink-0 overflow-hidden rounded-xl bg-sand"
                        >
                          <img
                            src={item.image}
                            alt={item.name}
                            className="h-full w-full object-cover"
                          />
                        </button>
                        <div className="flex min-w-0 flex-1 flex-col">
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <p className="text-[13px] leading-tight font-semibold">{item.name}</p>
                              {(item.unavailable||PRODUCTS.find(p=>p.id===item.id)?.available===false)&&<p className="text-tomato text-sm">Нет в наличии — удалите из корзины</p>}
                              {item.size && (
                                <p className="mt-1 font-mono text-[9px] text-muted">{item.size}</p>
                              )}
                              <p className="mt-1 font-mono text-[9.5px] text-muted">
                                {formatPrice(item.price)} / шт.
                              </p>
                            </div>
                            <button
                              type="button"
                              onClick={() => removeItem(item.key)}
                              aria-label={`Удалить ${item.name}`}
                              className="grid h-7 w-7 shrink-0 place-items-center rounded-full text-muted transition-colors hover:bg-tomato/10 hover:text-tomato"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                          <div className="mt-auto flex items-center justify-between gap-2 pt-2">
                            <QuantityControl
                              small
                              value={item.qty}
                              onChange={(next) => setQty(item.key, next)}
                            />
                            <span className="font-display text-[17px] leading-none font-extrabold">
                              {formatPrice(item.price * item.qty)}
                            </span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>

                  <button
                    type="button"
                    onClick={goMenu}
                    className="mt-1 flex items-center gap-1.5 font-mono text-[9.5px] tracking-[0.1em] text-muted uppercase transition-colors hover:text-ink"
                  >
                    <Plus className="h-3.5 w-3.5" /> Добавить ещё
                  </button>

                  {/* promo */}
                  <div className="mt-5 border-t border-ink/10 pt-4">
                    {promoCode && promoInfo ? (
                      <div className="flex items-start justify-between gap-3 rounded-xl border border-sage/25 bg-sage-light/50 p-3">
                        <div className="flex items-start gap-2.5">
                          <span className="mt-0.5 grid h-6 w-6 place-items-center rounded-full bg-sage text-cream">
                            <Check className="h-3.5 w-3.5" />
                          </span>
                          <div>
                            <p className="font-mono text-[10.5px] font-semibold tracking-wide">{promoCode}</p>
                            <p className="text-[10.5px] text-muted">{promoInfo.title}</p>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={removePromo}
                          className="text-[10px] text-muted underline underline-offset-2 hover:text-tomato"
                        >
                          Убрать
                        </button>
                      </div>
                    ) : (
                      <div>
                        <div className="flex gap-2">
                          <div className="relative flex-1">
                            <Tag className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-muted" />
                            <input
                              value={promoInput}
                              onChange={(event) => {
                                setPromoInput(event.target.value.toUpperCase());
                                setPromoError("");
                              }}
                              onKeyDown={(event) => event.key === "Enter" && handlePromo()}
                              placeholder="Промокод"
                              aria-label="Промокод"
                              className={cn(
                                "field py-2.5 pr-3 pl-9 font-mono text-[12px] tracking-wide uppercase",
                                promoError && "field-error",
                              )}
                            />
                          </div>
                          <button
                            type="button"
                            onClick={handlePromo}
                            className="shrink-0 rounded-xl border border-ink/15 px-4 text-[12px] font-medium transition-colors hover:bg-ink hover:text-cream"
                          >
                            Применить
                          </button>
                        </div>
                        {promoError ? (
                          <p className="mt-1.5 text-[10.5px] text-tomato">{promoError}</p>
                        ) : (
                          <p className="mt-1.5 text-[10px] text-muted">
                            Действующие коды и условия — в разделе «Специальные предложения».
                          </p>
                        )}
                      </div>
                    )}
                  </div>

                  {/* totals */}
                  <div className="mt-5 space-y-2 border-t border-ink/10 pt-4 text-[12.5px]">
                    <div className="flex justify-between text-muted">
                      <span>Товары ({cartCount})</span>
                      <span className="text-ink">{formatPrice(quote?.key===quoteKey ? quote.subtotal : subtotal)}</span>
                    </div>
                    {(quote?.key===quoteKey ? quote.discount : discount) > 0 && (
                      <div className="flex justify-between text-sage">
                        <span>Скидка по промокоду</span>
                        <span>−{formatPrice(quote?.key===quoteKey ? quote.discount : discount)}</span>
                      </div>
                    )}
                    <div className="flex justify-between text-muted">
                      <span>Доставка</span>
                      <span className={deliveryFee === 0 ? "text-sage" : "text-ink"}>
                        {deliveryFee === 0 ? "Бесплатно" : formatPrice(deliveryFee)}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={clearCart}
                      className="mt-1 text-[10.5px] text-muted underline underline-offset-2 transition-colors hover:text-tomato"
                    >
                      Очистить корзину
                    </button>
                  </div>
                </div>
              )}
            </div>

            {cart.length > 0 && (
              <div className="shrink-0 border-t border-ink/10 bg-paper px-5 py-4 sm:px-6">
                <div className="flex items-end justify-between">
                  <div>
                    <p className="mono-label text-muted">Итого</p>
                    <p className="mt-0.5 font-display text-[30px] leading-none font-extrabold">
                      {formatPrice(total)}
                    </p>
                  </div>
                  <span className="mb-1 flex items-center gap-1 font-mono text-[8.5px] text-muted uppercase">
                    <ShieldCheck className="h-3 w-3" /> Безопасно
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setStage("checkout")}
                  className="btn btn-dark mt-3 w-full py-4"
                >
                  Оформить заказ
                  <ArrowRight className="h-4 w-4" />
                </button>
                <p className="mt-2 text-center text-[10px] text-muted">
                  {seller.deliveryTime} · оплата при получении
                </p>
              </div>
            )}
          </>
        )}

        {/* CHECKOUT */}
        {stage === "checkout" && (
          <form onSubmit={submitOrder} noValidate className="flex min-h-0 flex-1 flex-col">
            <div className="hide-scrollbar flex-1 overflow-y-auto px-5 py-5 sm:px-6">
              <div className="grid grid-cols-2 gap-2">
                {(
                  [
                    { key: "delivery", label: "Доставка", icon: Truck, hint: seller.deliveryTime },
                    { key: "pickup", label: "Самовывоз", icon: PackageCheck, hint: ADDRESS },
                  ] as { key: Method; label: string; icon: typeof Truck; hint: string }[]
                ).map((option) => (
                  <button
                    key={option.key}
                    type="button"
                    onClick={() => setMethod(option.key)}
                    className={cn(
                      "flex flex-col items-start rounded-2xl border p-3.5 text-left transition-all",
                      method === option.key
                        ? "border-ink bg-ink text-cream"
                        : "border-ink/12 bg-cream hover:border-ink/30",
                    )}
                  >
                    <option.icon
                      className={cn(
                        "h-4.5 w-4.5",
                        method === option.key ? "text-tomato" : "text-sage",
                      )}
                    />
                    <span className="mt-2 text-[13px] font-semibold">{option.label}</span>
                    <span
                      className={cn(
                        "mt-0.5 font-mono text-[8.5px]",
                        method === option.key ? "text-cream/50" : "text-muted",
                      )}
                    >
                      {option.hint}
                    </span>
                  </button>
                ))}
              </div>

              <div className="mt-5 space-y-3.5">
                <div>
                  <label className="label" htmlFor="checkout-name">
                    Ваше имя
                  </label>
                  <input
                    id="checkout-name" data-testid="checkout-name"
                    value={form.name}
                    onChange={(event) => setField("name", event.target.value)}
                    placeholder="Как к вам обращаться"
                    className={cn("field", errors.name && "field-error")}
                    autoComplete="name"
                  />
                  {errors.name && <p className="mt-1 text-[10.5px] text-tomato">{errors.name}</p>}
                </div>
                <div>
                  <label className="label" htmlFor="checkout-phone">
                    Телефон
                  </label>
                  <div className="relative">
                    <Phone className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-muted" />
                    <input
                      id="checkout-phone" data-testid="checkout-phone"
                      value={form.phone}
                      onChange={(event) => setField("phone", formatPhone(event.target.value))}
                      placeholder="+7 (___) ___-__-__"
                      inputMode="tel"
                      className={cn("field pl-10", errors.phone && "field-error")}
                      autoComplete="tel"
                    />
                  </div>
                  {errors.phone && <p className="mt-1 text-[10.5px] text-tomato">{errors.phone}</p>}
                </div>

                {method === "delivery" ? (
                  <div>
                    <label className="label" htmlFor="checkout-address">
                      Адрес доставки
                    </label>
                    <div className="relative">
                      <MapPin className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-muted" />
                      <input
                        id="checkout-address" data-testid="checkout-address"
                        value={form.address}
                        onChange={(event) => setField("address", event.target.value)}
                        placeholder="Улица, дом, квартира / офис"
                        className={cn("field pl-10", errors.address && "field-error")}
                        autoComplete="street-address"
                      />
                    </div>
                    {errors.address ? (
                      <p className="mt-1 text-[10.5px] text-tomato">{errors.address}</p>
                    ) : (
                      <p className="mt-1.5 flex items-center gap-1 text-[10px] text-muted">
                        <LiveDot /> {seller.deliveryArea}
                      </p>
                    )}
                  </div>
                ) : (
                  <div className="flex items-start gap-3 rounded-2xl border border-sage/20 bg-sage-light/50 p-3.5">
                    <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-sage-deep" />
                    <div>
                      <p className="text-[12px] font-semibold">{ADDRESS}</p>
                      <p className="mt-0.5 text-[10.5px] text-muted">
                        Время готовности подтвердим по телефону.
                      </p>
                    </div>
                  </div>
                )}

                <div>
                  <label className="label" htmlFor="checkout-time">
                    Когда привезти
                  </label>
                  <div className="relative">
                    <Clock3 className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-muted" />
                    <select
                      id="checkout-time"
                      value={form.time}
                      onChange={(event) => setField("time", event.target.value)}
                      className="field appearance-none pr-9 pl-10"
                    >
                      <option value="asap">Как можно скорее · {seller.deliveryTime}</option>
                      {TIME_SLOTS.filter(t=>!operating.serverTime||t>operating.serverTime.slice(11,16)).map((time) => (
                        <option key={time} value={time}>
                          К {time}
                        </option>
                      ))}
                    </select>
                    <ChevronDown className="pointer-events-none absolute top-1/2 right-3.5 h-4 w-4 -translate-y-1/2 text-muted" />
                  </div>
                </div>

                <div>
                  <span className="label">Оплата</span>
                  <div className="grid grid-cols-2 gap-2">
                    {[

                      { key: "cash", label: "Наличные", icon: ShoppingBag, hint: "при получении" },
                      { key: "receipt_card", label: "Картой", icon: ShoppingBag, hint: "курьеру / на самовывозе" },
                      { key: "receipt_transfer", label: "Переводом", icon: ShoppingBag, hint: "при получении" },
                    ].map((option) => (
                      <button
                        key={option.key}
                        type="button"
                        onClick={() => setField("payment", option.key)}
                        className={cn(
                          "flex flex-col rounded-xl border px-3 py-2.5 text-left transition-all",
                          form.payment === option.key
                            ? "border-sage bg-sage-light/60"
                            : "border-ink/12 hover:border-ink/25",
                        )}
                      >
                        <span className="flex items-center gap-1.5">
                          <option.icon className="h-3.5 w-3.5 text-sage" />
                          <span className="text-[11.5px] font-medium">{option.label}</span>
                        </span>
                        <span className="mt-0.5 font-mono text-[8px] text-muted">{option.hint}</span>
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="label" htmlFor="checkout-comment">
                    Комментарий к заказу <span className="normal-case opacity-60">— необязательно</span>
                  </label>
                  <textarea
                    id="checkout-comment"
                    value={form.comment}
                    onChange={(event) => setField("comment", event.target.value)}
                    rows={2}
                    placeholder="Пожелания, подъезд, домофон…"
                    className="field resize-none"
                  />
                </div>
              </div>

              <div className="mt-5 rounded-2xl border border-ink/8 bg-cream p-4">
                <div className="flex justify-between text-[12px] text-muted">
                  <span>Товары ({cartCount})</span>
                  <span className="text-ink">{formatPrice(quote?.key===quoteKey ? quote.subtotal : subtotal)}</span>
                </div>
                {(quote?.key===quoteKey ? quote.discount : discount) > 0 && (
                  <div className="mt-1.5 flex justify-between text-[12px] text-sage">
                    <span>Скидка {promoCode}</span>
                    <span>−{formatPrice(quote?.key===quoteKey ? quote.discount : discount)}</span>
                  </div>
                )}
                <div className="mt-1.5 flex justify-between text-[12px] text-muted">
                  <span>{method === "pickup" ? "Самовывоз" : "Доставка"}</span>
                  <span className={method === "pickup" || subtotal >= DELIVERY_FROM ? "text-sage" : "text-ink"}>
                    {method === "pickup" || subtotal >= DELIVERY_FROM
                      ? "Бесплатно"
                      : formatPrice(DELIVERY_PRICE)}
                  </span>
                </div>
                <div className="mt-2.5 flex items-end justify-between border-t border-ink/10 pt-2.5">
                  <span className="text-[12px] font-medium">К оплате</span>
                  <span className="font-display text-[26px] leading-none font-extrabold">
                    {formatPrice(orderTotal)}
                  </span>
                </div>
              </div>
            </div>

            <div className="checkout-actions shrink-0 border-t border-ink/10 bg-paper px-5 py-4 sm:px-6">
              <div className="mb-4 space-y-3 text-sm">
                <label className="flex items-start gap-3"><input type="checkbox" checked={consent} onChange={e=>setConsent(e.target.checked)} className="mt-1 h-5 w-5 shrink-0"/><span>Я даю <button type="button" className="underline" onClick={()=>openLegal('consent')}>отдельное согласие на обработку персональных данных</button> и ознакомлен(а) с <button type="button" className="underline" onClick={()=>openLegal('privacy')}>Политикой конфиденциальности</button>.</span></label>
                <label className="flex items-start gap-3"><input type="checkbox" checked={offer} onChange={e=>setOffer(e.target.checked)} className="mt-1 h-5 w-5 shrink-0"/><span>Я принимаю условия <button type="button" className="underline" onClick={()=>openLegal('offer')}>Публичной оферты</button>.</span></label>
                {(!quote||quote.key!==quoteKey)&&!quoteError&&<p role="status">Проверяем стоимость на сервере…</p>}
                {operating.revision!==currentRevision()&&<div role="status"><p>Меню обновилось. Данные формы сохранятся.</p><button type="button" className="btn btn-outline" disabled={submitting} onClick={()=>void reloadMenu()}>Обновить меню</button></div>}
                {!operating.accepting&&<p role="status" className="text-tomato">{operating.message}</p>}
                {hasUnavailable&&<p role="alert" className="text-tomato">Есть недоступные блюда. Удалите их из корзины.</p>}
                {catalogChanges.length>0&&<div role="status"><strong>Изменения в корзине:</strong>{catalogChanges.map((c,i)=><p key={i}>{c.name}: {c.removed?'нет в наличии':`${formatPrice(c.before)} → ${formatPrice(c.after)}`}</p>)}<button type="button" className="underline" onClick={dismissCatalogChanges}>Изменения понятны</button></div>}
                {pricesChanged&&<label className="flex items-start gap-3"><input type="checkbox" className="h-5 w-5" checked={priceConfirmed} onChange={e=>setPriceConfirmed(e.target.checked)}/><span>Стоимость блюд изменилась: {formatPrice(subtotal)} → {formatPrice(quote!.subtotal)}. Подтверждаю итог {formatPrice(orderTotal)}.</span></label>}
                {(quoteError||errors.submit)&&<button type="button" className="btn btn-outline" disabled={submitting} onClick={async()=>{try{await refreshCatalog();setErrors({});setQuoteRetry(v=>v+1);}catch{setErrors({submit:'Не удалось обновить расчёт. Данные формы сохранены.'});}}}>Повторить проверку</button>}
                {(quoteError||errors.submit)&&<p role="alert" className="text-tomato">{quoteError||errors.submit}</p>}
              </div>
              <div id="checkout-block-reason" className="checkout-block-reason" role="status" aria-live="polite">{blockingReasons.length>0&&<><strong>Пока нельзя отправить заказ:</strong><p>{blockingReasons[0]}</p></>}</div>
              <button type="button" className="checkout-recheck" disabled={submitting||quotePending} onClick={()=>void reloadMenu()}>Проверить возможность заказа и сумму ещё раз</button>
              <button type="submit" data-testid="submit-order" aria-describedby="checkout-block-reason" disabled={blockingReasons.length>0} className="btn btn-tomato w-full py-4">
                {submitting ? (
                  <>
                    <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
                    Отправляем заказ…
                  </>
                ) : (
                  <>
                    Заказать за {formatPrice(orderTotal)}
                    <ArrowRight className="h-4 w-4" />
                  </>
                )}
              </button>
              <p className="mt-2 text-center text-[9.5px] leading-relaxed text-muted">
                Оплата при получении — наличными, картой или переводом курьеру / при самовывозе.
              </p>
            </div>
          </form>
        )}

        {/* SUCCESS */}
        {stage === "success" && order && (
          <div className="hide-scrollbar flex-1 overflow-y-auto px-5 py-8 sm:px-6">
            <div className="flex flex-col items-center text-center">
              <div className="relative grid h-24 w-24 place-items-center rounded-full bg-sage-light">
                <span className="absolute inset-2 rounded-full border border-dashed border-sage/40" />
                <Check className="h-10 w-10 text-sage-deep" strokeWidth={2} />
              </div>
              <p className="mono-label mt-5 text-tomato">Спасибо за заказ</p>
              <h3 className="text-ink mt-2 font-display text-[36px] leading-[0.9] font-extrabold uppercase">
                Заказ получен
                <br />
                <span className="serif-accent text-tomato">ваш вечер.</span>
              </h3>
              <p className="mt-3 max-w-[300px] text-[13px] leading-relaxed text-muted">
                {order.method === "delivery"
                  ? "Заказ сохранён. Ожидайте звонка продавца для подтверждения. Оплата при получении."
                  : "Заказ сохранён. Дождитесь подтверждения времени готовности и адреса самовывоза."}
              </p>
            </div>

            <div className="mt-6 overflow-hidden rounded-2xl border border-ink/10">
              <div className="flex items-center justify-between bg-cream px-4 py-3">
                <span className="mono-label text-muted">Номер заказа</span>
                <span className="font-mono text-[12px] font-semibold">{order.number}</span>
              </div>
              <div className="space-y-2 px-4 py-3.5 text-[12.5px]">
                <div className="flex justify-between">
                  <span className="text-muted">Позиций</span>
                  <span>{order.items}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted">Сумма</span>
                  <span className="font-semibold">{formatPrice(order.total)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted">
                    {order.method === "delivery" ? "Доставка" : "Самовывоз"}
                  </span>
                  <span>{order.eta}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted">Статус</span>
                  <span className="flex items-center gap-1.5 text-sage">
                    <LiveDot /> Ожидает подтверждения
                  </span>
                </div>
              </div>
            </div>

            <div className="mt-4 rounded-2xl bg-ink p-4 text-cream">
              <a href="?orders" className="btn btn-dark mb-4 w-full">Мои заказы — состав и статус</a>
              <p className="mono-label text-cream/45">Есть вопрос по заказу?</p>
              <a
                href={`tel:${PHONE_RAW}`}
                className="mt-1.5 flex items-center justify-between gap-2"
              >
                <span className="font-display text-[25px] font-bold">{PHONE}</span>
                <span className="grid h-9 w-9 place-items-center rounded-full bg-tomato">
                  <Phone className="h-4 w-4" />
                </span>
              </a>
            </div>

            <button
              type="button"
              onClick={() => setCartOpen(false)}
              className="btn btn-dark mt-5 w-full"
            >
              Вернуться на сайт <ArrowUpRight className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => {
                setOrder(null);
                setStage("cart");
              }}
              className="mt-2 w-full py-2 text-center font-mono text-[9.5px] tracking-wide text-muted uppercase hover:text-ink"
            >
              Оформить ещё один заказ
            </button>
          </div>
        )}
      </aside>
    </div>
  );
}
