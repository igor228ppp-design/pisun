import {DELIVERY_FROM as DELIVERY_THRESHOLD} from '../data';
import { useEffect, useMemo, useState } from "react";
import {
  ArrowUpRight,
  Clock3,
  Heart,
  Plus,
  ShieldCheck,
  ShoppingBag,
  Truck,
  X,
} from "lucide-react";
import {
  PRODUCTS,
  categoryById,
  formatPrice,
  getSizes,
  type Product,
} from "../data";
import { useStore } from "../store";
import { QuantityControl, useBodyLock, useEscape } from "./ui";
import { cn } from "../utils/cn";

const TAG_LABEL = {
  hit: "Хит",
  new: "Новинка",
  spicy: "Остро",
  veg: "Веган",
} as const;

export function ProductModal() {
  const {
    activeProduct,
    closeProduct,
    addItem,
    toggleFavorite,
    isFavorite,
    openProduct,
  } = useStore();
  const [size, setSize] = useState<string | undefined>(undefined);
  const [qty, setQty] = useState(1);

  useEffect(() => {
    if (!activeProduct) return;
    const sizes = getSizes(activeProduct);
    setSize(sizes[0]?.label);
    setQty(1);
    window.scrollTo({ top: window.scrollY });
  }, [activeProduct]);

  useBodyLock(Boolean(activeProduct));
  useEscape(Boolean(activeProduct), closeProduct);

  const unitPrice = useMemo(() => {
    if (!activeProduct) return 0;
    const sizes = getSizes(activeProduct);
    if (!sizes.length) return activeProduct.price;
    return sizes.find((option) => option.label === size)?.price ?? sizes[0].price;
  }, [activeProduct, size]);

  if (!activeProduct) return null;
  const product = activeProduct;
  const category = categoryById(product.category);
  const sizes = getSizes(product);
  const favorite = isFavorite(product.id);
  const similar = PRODUCTS.filter(
    (item) => item.category === product.category && item.id !== product.id,
  ).slice(0, 3);

  const handleAdd = () => {
    if(product.available===false)return;
    addItem(product, { size, price: unitPrice, qty });
    closeProduct();
  };

  return (
    <div
      className="fixed inset-0 z-[170] flex items-end justify-center overflow-y-auto bg-ink/55 p-0 backdrop-blur-sm sm:items-center sm:p-5"
      onClick={closeProduct}
      role="presentation"
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="product-modal-title"
        onClick={(event) => event.stopPropagation()}
        className="animate-up relative my-0 w-full max-w-[960px] overflow-hidden rounded-t-[28px] bg-paper shadow-2xl sm:my-4 sm:rounded-[30px]"
      >
        <button
          type="button"
          onClick={closeProduct}
          aria-label="Закрыть карточку"
          className="absolute top-3 right-3 z-20 grid h-10 w-10 place-items-center rounded-full border border-ink/10 bg-paper/90 text-ink backdrop-blur transition-colors hover:bg-ink hover:text-cream"
        >
          <X className="h-4.5 w-4.5" />
        </button>

        <div className="grid md:grid-cols-[0.88fr_1.12fr]">
          <div
            className="relative flex min-h-[260px] flex-col justify-between overflow-hidden p-5 sm:min-h-[340px] sm:p-6 md:min-h-[540px]"
            style={{ backgroundColor: category.bg }}
          >
            <div className="relative z-10 flex flex-wrap gap-1.5 pr-12">
              {product.tags?.map((tag) => (
                <span
                  key={tag}
                  className={cn(
                    "rounded-full px-2.5 py-1 font-mono text-[8.5px] font-semibold tracking-[0.1em] uppercase",
                    tag === "hit" && "bg-tomato text-white",
                    tag === "new" && "bg-ink text-cream",
                    tag === "spicy" && "bg-butter text-ink",
                    tag === "veg" && "bg-sage text-cream",
                  )}
                >
                  {TAG_LABEL[tag]}
                </span>
              ))}
            </div>
            <img
              src={product.image}
              alt={product.name}
              className="relative z-0 mx-auto my-3 h-[190px] w-full object-contain mix-blend-multiply drop-shadow-[0_20px_25px_rgba(0,0,0,0.18)] sm:h-[250px] md:absolute md:inset-8 md:my-0 md:h-auto"
            />
            <div className="relative z-10 flex items-center justify-between gap-2">
              <span className="rounded-full border border-ink/10 bg-paper/45 px-3 py-1.5 font-mono text-[8.5px] tracking-[0.12em] text-ink/60 uppercase backdrop-blur">
                {product.weight}
              </span>
              <span className="hidden font-mono text-[8.5px] tracking-[0.14em] text-ink/40 uppercase md:block">
                {category.kanji} / {category.name}
              </span>
            </div>
          </div>

          <div className="max-h-[62vh] overflow-y-auto p-5 sm:p-7 md:max-h-[540px] md:p-8">
            <p className="mono-label text-tomato">{category.name} · Мега Суши 73</p>
            <h2
              id="product-modal-title"
              className="text-ink mt-2.5 font-display text-[32px] leading-[0.95] font-extrabold uppercase sm:text-[40px]"
            >
              {product.name}
            </h2>
            <p className="mt-3 text-[13.5px] leading-relaxed text-muted">{product.desc}</p>

            {product.comp && (
              <div className="mt-5 rounded-2xl border border-ink/8 bg-cream p-4">
                <p className="mono-label text-muted">Состав</p>
                <p className="mt-2 text-[12.5px] leading-relaxed text-ink/80">{product.comp}</p>
              </div>
            )}

            {sizes.length > 0 && (
              <div className="mt-5">
                <p className="mono-label text-muted">
                  {product.pizza ? "Размер" : "Выберите вариант"}
                </p>
                <div
                  className={cn(
                    "mt-2.5 gap-2",
                    sizes.length > 2 ? "grid max-h-52 grid-cols-2 overflow-y-auto pr-1" : "flex",
                  )}
                >
                  {sizes.map((option) => (
                    <button
                      key={option.label}
                      type="button"
                      onClick={() => setSize(option.label)}
                      className={cn(
                        "flex flex-1 flex-col items-start rounded-xl border px-3.5 py-2.5 transition-all",
                        size === option.label
                          ? "border-ink bg-ink text-cream"
                          : "border-ink/12 bg-paper hover:border-ink/30",
                      )}
                    >
                      <span className="text-[13px] font-semibold">{option.label}</span>
                      <span
                        className={cn(
                          "font-mono text-[10px]",
                          size === option.label ? "text-cream/55" : "text-muted",
                        )}
                      >
                        {formatPrice(option.price)}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="mt-6 flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="mono-label text-muted">Итого</p>
                <p className="mt-1 font-display text-[34px] leading-none font-extrabold">
                  {product.available===false?"Нет в наличии":formatPrice(unitPrice * qty)}
                </p>
              </div>
              <QuantityControl value={qty} onChange={(next) => setQty(Math.max(1, Math.min(20, next)))} />
            </div>

            <div className="mt-5 flex gap-2">
              <button type="button" disabled={product.available===false} onClick={handleAdd} className="btn btn-tomato flex-1 py-4">
                <ShoppingBag className="h-4 w-4" />
                Добавить в корзину
              </button>
              <button
                type="button"
                onClick={() => toggleFavorite(product.id)}
                aria-label={favorite ? "Убрать из избранного" : "В избранное"}
                aria-pressed={favorite}
                className={cn(
                  "grid h-[50px] w-[50px] shrink-0 place-items-center rounded-full border transition-colors",
                  favorite
                    ? "border-tomato bg-tomato text-white"
                    : "border-ink/15 text-ink hover:border-tomato hover:text-tomato",
                )}
              >
                <Heart className={cn("h-4.5 w-4.5", favorite && "fill-current")} />
              </button>
            </div>

            <div className="mt-5 grid grid-cols-3 gap-2 border-t border-ink/10 pt-4">
              <span className="flex flex-col items-center gap-1.5 text-center">
                <Clock3 className="h-4 w-4 text-sage" />
                <span className="text-[10px] leading-tight text-muted">Готовим после заказа</span>
              </span>
              <span className="flex flex-col items-center gap-1.5 border-x border-ink/8 text-center">
                <Truck className="h-4 w-4 text-sage" />
                <span className="text-[10px] leading-tight text-muted">Доставка от {DELIVERY_THRESHOLD} ₽</span>
              </span>
              <span className="flex flex-col items-center gap-1.5 text-center">
                <ShieldCheck className="h-4 w-4 text-sage" />
                <span className="text-[10px] leading-tight text-muted">Свежие продукты</span>
              </span>
            </div>

            {similar.length > 0 && (
              <div className="mt-6">
                <div className="flex items-center justify-between">
                  <p className="mono-label text-muted">Ещё из этого раздела</p>
                  <ArrowUpRight className="h-3.5 w-3.5 text-muted" />
                </div>
                <div className="mt-2.5 space-y-1.5">
                  {similar.map((item: Product) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => openProduct(item)}
                      className="flex w-full items-center gap-3 rounded-xl border border-transparent p-1.5 text-left transition-colors hover:border-ink/10 hover:bg-cream"
                    >
                      <img
                        src={item.image}
                        alt=""
                        className="h-11 w-11 shrink-0 rounded-lg object-cover"
                        loading="lazy"
                      />
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-[12px] font-medium">{item.name}</span>
                        <span className="block font-mono text-[9.5px] text-muted">{item.weight}</span>
                      </span>
                      <span className="font-display text-[15px] font-bold">{formatPrice(item.price)}</span>
                      <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full border border-ink/12">
                        <Plus className="h-3.5 w-3.5" />
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
