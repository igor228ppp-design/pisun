import {useCatalogVersion} from '../catalog-state';
import { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowUpRight,
  ChevronDown,
  Flame,
  Heart,
  Leaf,
  Plus,
  Search,
  Sparkles,
  X,
} from "lucide-react";
import {
  CATEGORIES,
  PRODUCTS,
  formatPrice,
  type CategoryId,
  type Product,
  type Tag,
} from "../data";
import { useStore } from "../store";
import { Reveal, SectionHead } from "./ui";
import { cn } from "../utils/cn";

type TagFilter = "all" | Tag;

const TAG_BADGE: Record<Tag, { label: string; className: string }> = {
  hit: { label: "Хит", className: "bg-tomato text-white" },
  new: { label: "Новинка", className: "bg-sage text-cream" },
  spicy: { label: "Остро", className: "bg-butter text-ink" },
  veg: { label: "Веган", className: "bg-sage-light text-sage-deep" },
};

const plural = (n: number) => {
  const a = n % 10;
  const b = n % 100;
  if (a === 1 && b !== 11) return "позиция";
  if (a >= 2 && a <= 4 && (b < 12 || b > 14)) return "позиции";
  return "позиций";
};

export function ProductCard({ product }: { product: Product }) {
  const { addItem, openProduct, toggleFavorite, isFavorite } = useStore();
  const favorite = isFavorite(product.id);
  const discount = product.oldPrice
    ? Math.round(100 - (product.price / product.oldPrice) * 100)
    : 0;

  const handleAdd = (event: React.MouseEvent) => {
    event.stopPropagation();
    if(product.available===false)return;
    if (product.pizza || product.options?.length) {
      openProduct(product);
      return;
    }
    addItem(product);
  };

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-[20px] border border-ink/9 bg-paper transition-shadow duration-300 hover:shadow-[0_24px_50px_-36px_rgba(25,24,20,0.55)] sm:rounded-[24px]">
      <div className="relative">
        <button
          type="button"
          onClick={() => openProduct(product)}
          className="product-media relative block aspect-[1.08] w-full overflow-hidden"
          aria-label={`Открыть подробнее: ${product.name}`}
        >
          <img
            src={product.image}
            alt={product.name}
            loading="eager"
            className="h-full w-full object-cover transition-transform duration-[600ms] ease-out group-hover:scale-[1.06]"
          />
          <div className="absolute top-2.5 left-2.5 flex flex-col items-start gap-1.5 sm:top-3 sm:left-3">
            {product.tags?.slice(0, 2).map((tag) => (
              <span
                key={tag}
                className={cn(
                  "rounded-full px-2 py-1 font-mono text-[8px] font-semibold tracking-[0.1em] uppercase sm:text-[9px]",
                  TAG_BADGE[tag].className,
                )}
              >
                {TAG_BADGE[tag].label}
              </span>
            ))}
            {discount > 0 && (
              <span className="rounded-full bg-ink px-2 py-1 font-mono text-[8px] font-semibold tracking-[0.08em] text-cream uppercase sm:text-[9px]">
                −{discount}%
              </span>
            )}
          </div>
          <span className="absolute right-2.5 bottom-2.5 grid translate-y-1 place-items-center rounded-full bg-paper/90 px-2.5 py-1.5 font-mono text-[8px] tracking-wide text-ink/70 uppercase opacity-0 backdrop-blur transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100 sm:right-3 sm:bottom-3 sm:text-[9px]">
            Подробнее
          </span>
        </button>
        <button
          type="button"
          onClick={(event) => {
            event.stopPropagation();
            toggleFavorite(product.id);
          }}
          aria-label={favorite ? "Убрать из избранного" : "Добавить в избранное"}
          aria-pressed={favorite}
          className={cn(
            "absolute top-2.5 right-2.5 grid h-8 w-8 place-items-center rounded-full border backdrop-blur transition-all duration-200 sm:top-3 sm:right-3",
            favorite
              ? "border-tomato bg-tomato text-white"
              : "border-ink/8 bg-paper/85 text-ink/60 hover:border-tomato hover:text-tomato",
          )}
        >
          <Heart className={cn("h-3.5 w-3.5", favorite && "fill-current")} />
        </button>
      </div>

      <div className="flex flex-1 flex-col p-3 sm:p-4">
        <button
          type="button"
          onClick={() => openProduct(product)}
          className="text-ink text-left font-display text-[17px] leading-[1.02] font-bold uppercase transition-colors hover:text-tomato sm:text-[19px]"
        >
          {product.name}
        </button>
        <p className="mt-1.5 line-clamp-2 hidden text-[11.5px] leading-snug text-muted sm:block">
          {product.desc}
        </p>
        <p className="mt-1.5 font-mono text-[9px] tracking-[0.04em] text-muted/90 sm:mt-2">
          {product.weight}
        </p>

        <div className="mt-auto flex flex-wrap items-end justify-between gap-2 pt-3 sm:pt-4">
          <div className="leading-none">
            <div className="flex items-baseline gap-1.5">
              <span className="whitespace-nowrap font-display text-[20px] leading-none font-extrabold sm:text-[25px]">
                {product.pizza || (product.options?.length ?? 0) > 1 ? "от\u00A0" : ""}
                {formatPrice(product.price)}
              </span>
            </div>
            {product.oldPrice && (
              <span className="mt-1 block font-mono text-[9.5px] text-muted line-through">
                {formatPrice(product.oldPrice)}
              </span>
            )}
          </div>
          <button
            type="button"
            disabled={product.available===false}
            onClick={handleAdd}
            aria-label={`Добавить ${product.name} в корзину`}
            className="flex h-9 w-full shrink-0 items-center justify-center gap-1.5 rounded-full bg-ink px-2.5 sm:w-auto text-cream transition-all duration-200 hover:bg-tomato active:scale-95 sm:h-10 sm:px-3.5"
          >
            <Plus className="h-4 w-4" />
            <span className="text-[12px] font-medium">{product.available===false?"Нет в наличии":"В корзину"}</span>
          </button>
        </div>
      </div>
    </article>
  );
}

export function MenuSection({
  category,
  setCategory,
}: {
  category: CategoryId | "all";
  setCategory: (category: CategoryId | "all") => void;
}) {
  const { favorites } = useStore();
  const catalogVersion=useCatalogVersion();
  const [query, setQuery] = useState("");
  const [tag, setTag] = useState<TagFilter>("all");
  const [onlyFavorites, setOnlyFavorites] = useState(false);
  const [visible, setVisible] = useState(8);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setVisible(8);
  }, [category, tag, query, onlyFavorites]);

  useEffect(() => {
    const focus = () => {
      inputRef.current?.focus();
    };
    window.addEventListener("mega-focus-search", focus);
    return () => window.removeEventListener("mega-focus-search", focus);
  }, []);

  const filtered = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    return PRODUCTS.filter((product) => {
      if (
        category !== "all" &&
        product.category !== category &&
        !product.categories?.includes(category)
      )
        return false;
      if (tag !== "all" && !product.tags?.includes(tag)) return false;
      if (onlyFavorites && !favorites.includes(product.id)) return false;
      if (normalized) {
        const haystack = `${product.name} ${product.desc} ${product.comp ?? ""} ${CATEGORIES.find((c) => c.id === product.category)?.name ?? ""}`.toLowerCase();
        if (!haystack.includes(normalized)) return false;
      }
      return true;
    });
  }, [category, tag, query, onlyFavorites, favorites,catalogVersion]);

  const shown = filtered.slice(0, visible);
  const isFiltered = category !== "all" || tag !== "all" || query.trim() !== "" || onlyFavorites;
  const activeCategory = CATEGORIES.find((c) => c.id === category);

  const resetAll = () => {
    setCategory("all");
    setTag("all");
    setQuery("");
    setOnlyFavorites(false);
  };

  return (
    <section id="menu" className="relative overflow-hidden bg-paper py-16 sm:py-20 lg:py-24">
      <div
        className="pointer-events-none absolute top-24 -right-24 h-72 w-72 rounded-full bg-blush/40 blur-3xl"
        aria-hidden="true"
      />
      <div className="container-x relative">
        <Reveal>
          <SectionHead
            index="02"
            label="Меню"
            title={
              <>
                Собирайте
                <br />
                <span className="serif-accent text-tomato">свой стол.</span>
              </>
            }
            subtitle={`Полное меню: ${PRODUCTS.length} уникальных позиций. Добавляйте в корзину сразу или открывайте карточку, чтобы узнать состав и выбрать вариант.`}
            action={
              <div className="flex items-center gap-3 rounded-2xl border border-ink/10 bg-cream px-4 py-3">
                <span className="grid h-9 w-9 place-items-center rounded-full bg-sage-light text-sage-deep">
                  <Leaf className="h-4 w-4" />
                </span>
                <span className="leading-tight">
                  <span className="block text-[12.5px] font-semibold">Готовим после заказа</span>
                  <span className="block text-[10.5px] text-muted">никаких вчерашних заготовок</span>
                </span>
              </div>
            }
          />
        </Reveal>

        {/* categories */}
        <div className="mt-8 sm:mt-10">
          <div className="hide-scrollbar -mx-5 overflow-x-auto px-5 sm:mx-0 sm:px-0">
            <div className="flex w-max gap-2 pb-1 sm:w-auto sm:flex-wrap">
              <button
                type="button"
                onClick={() => setCategory("all")}
                className={cn(
                  "flex shrink-0 items-center gap-2 rounded-full border px-4 py-2.5 text-[12.5px] font-medium transition-all",
                  category === "all"
                    ? "border-ink bg-ink text-cream"
                    : "border-ink/12 bg-cream text-ink/70 hover:border-ink/30 hover:text-ink",
                )}
              >
                Всё меню
                <span className={cn("font-mono text-[9px]", category === "all" ? "text-cream/50" : "text-muted")}>
                  {PRODUCTS.length}
                </span>
              </button>
              {CATEGORIES.map((cat) => {
                const count = PRODUCTS.filter(
                  (p) => p.category === cat.id || p.categories?.includes(cat.id),
                ).length;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setCategory(cat.id)}
                    className={cn(
                      "flex shrink-0 items-center gap-2 rounded-full border px-4 py-2.5 text-[12.5px] font-medium transition-all",
                      category === cat.id
                        ? "border-ink bg-ink text-cream"
                        : "border-ink/12 bg-cream text-ink/70 hover:border-ink/30 hover:text-ink",
                    )}
                  >
                    {cat.name}
                    <span className={cn("font-mono text-[9px]", category === cat.id ? "text-cream/50" : "text-muted")}>
                      {count}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* toolbar */}
        <div className="mt-5 flex flex-col gap-3 border-t border-ink/10 pt-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="hide-scrollbar flex items-center gap-1.5 overflow-x-auto sm:gap-2">
            {(
              [
                { key: "all", label: "Все", icon: null },
                { key: "hit", label: "Хиты", icon: Flame },
                { key: "new", label: "Новинки", icon: Sparkles },
                { key: "veg", label: "Веган", icon: Leaf },
              ] as { key: TagFilter; label: string; icon: typeof Flame | null }[]
            ).map((item) => (
              <button
                key={item.key}
                type="button"
                onClick={() => setTag(item.key)}
                className={cn(
                  "flex shrink-0 items-center gap-1.5 rounded-full px-3 py-2 text-[12px] font-medium transition-colors",
                  tag === item.key
                    ? "bg-ink/8 text-ink"
                    : "text-muted hover:bg-ink/5 hover:text-ink",
                )}
              >
                {item.icon && <item.icon className="h-3.5 w-3.5" />}
                {item.label}
              </button>
            ))}
            <span className="mx-1 h-5 w-px bg-ink/10" />
            <button
              type="button"
              onClick={() => setOnlyFavorites((prev) => !prev)}
              className={cn(
                "flex shrink-0 items-center gap-1.5 rounded-full px-3 py-2 text-[12px] font-medium transition-colors",
                onlyFavorites ? "bg-tomato/10 text-tomato" : "text-muted hover:bg-ink/5 hover:text-ink",
              )}
            >
              <Heart className={cn("h-3.5 w-3.5", onlyFavorites && "fill-current")} />
              Избранное
              {favorites.length > 0 && (
                <span className="font-mono text-[9px] text-tomato">{favorites.length}</span>
              )}
            </button>
          </div>

          <div className="relative w-full lg:w-[300px]">
            <Search className="pointer-events-none absolute top-1/2 left-4 h-4 w-4 -translate-y-1/2 text-muted" />
            <input
              ref={inputRef}
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Найти роллы, сеты, пиццу…"
              aria-label="Поиск по меню"
              className="field rounded-full py-3 pr-10 pl-10 text-[13px]"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery("")}
                aria-label="Очистить поиск"
                className="absolute top-1/2 right-3 grid h-7 w-7 -translate-y-1/2 place-items-center rounded-full text-muted transition-colors hover:bg-ink/5 hover:text-ink"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
          <p className="font-mono text-[10px] tracking-[0.08em] text-muted uppercase">
            {activeCategory ? activeCategory.name : "Вся коллекция"} · {filtered.length}{" "}
            {plural(filtered.length)}
            {query && ` по запросу «${query}»`}
          </p>
          {isFiltered && (
            <button
              type="button"
              onClick={resetAll}
              className="flex items-center gap-1 font-mono text-[9.5px] tracking-[0.08em] text-tomato uppercase transition-opacity hover:opacity-70"
            >
              <X className="h-3 w-3" /> Сбросить фильтры
            </button>
          )}
        </div>

        {shown.length > 0 ? (
          <div className="mt-5 grid grid-cols-2 gap-3 sm:mt-6 sm:gap-4 lg:grid-cols-3 xl:grid-cols-4">
            {shown.map((product, i) => (
              <Reveal key={product.id} delay={Math.min(i, 8) * 35} className="h-full">
                <ProductCard product={product} />
              </Reveal>
            ))}
          </div>
        ) : (
          <div className="mt-6 flex flex-col items-center justify-center rounded-[28px] border border-dashed border-ink/20 bg-cream px-6 py-16 text-center">
            <span className="grid h-14 w-14 place-items-center rounded-full bg-sand">
              <Search className="h-6 w-6 text-ink/50" />
            </span>
            <h3 className="text-ink mt-4 font-display text-[26px] font-bold uppercase">Ничего не нашлось</h3>
            <p className="mt-2 max-w-sm text-[13px] text-muted">
              Попробуйте изменить запрос или выбрать другой раздел — вкусного у нас точно больше.
            </p>
            <button type="button" onClick={resetAll} className="btn btn-dark mt-5">
              Показать всё меню <ArrowUpRight className="h-4 w-4" />
            </button>
          </div>
        )}

        {visible < filtered.length && (
          <div className="mt-8 flex flex-col items-center gap-3">
            <div className="flex flex-wrap items-center justify-center gap-2">
              <button
                type="button"
                onClick={() => setVisible((prev) => prev + 12)}
                className="btn btn-outline min-w-[190px]"
              >
                Показать ещё
                <ChevronDown className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => setVisible(filtered.length)}
                className="btn btn-dark min-w-[190px]"
              >
                Показать все {filtered.length}
              </button>
            </div>
            <span className="font-mono text-[9.5px] tracking-wide text-muted">
              показано {shown.length} из {filtered.length}
            </span>
          </div>
        )}
      </div>
    </section>
  );
}
