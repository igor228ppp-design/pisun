import {useShopStatus} from '../catalog-state';
import {DELIVERY_FROM as DELIVERY_THRESHOLD, WORK_HOURS as SHOP_HOURS} from '../data';
import { useEffect, useState } from "react";
import {
  ArrowUpRight,
  Clock,
  MapPin,
  Menu as MenuIcon,
  Phone,
  Search,
  ShoppingBag,
  X,
} from "lucide-react";
import { ADDRESS, CATEGORIES, PHONE, PHONE_RAW, type CategoryId } from "../data";
import { useStore } from "../store";
import { Logo, LiveDot, useBodyLock, useEscape } from "./ui";
import { cn } from "../utils/cn";

const NAV_ITEMS = [
  { label: "Мои заказы", href: "?orders" },
  { label: "Меню", href: "#menu" },
  { label: "Сеты", href: "#menu", category: "sets" as CategoryId },
  { label: "Пицца", href: "#menu", category: "pizza" as CategoryId },
  { label: "Промокоды", href: "#promo" },
  { label: "Доставка", href: "#delivery" },
  { label: "Контакты", href: "#contacts" },
];

export function Header({
  onNavigateCategory,
  onSearch,
}: {
  onNavigateCategory: (category: CategoryId | "all") => void;
  onSearch: () => void;
}) {
  const { cartCount, setCartOpen, menuOpen, setMenuOpen } = useStore();
  const [scrolled, setScrolled] = useState(false);
  const isOpen=useShopStatus().accepting;

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useBodyLock(menuOpen);
  useEscape(menuOpen, () => setMenuOpen(false));

  const handleNav = (item: (typeof NAV_ITEMS)[number]) => {
    setMenuOpen(false);
    if (item.category) onNavigateCategory(item.category);
  };

  return (
    <>
      <header className="sticky top-0 z-50">
        <div className="bg-ink text-cream">
          <div className="container-x flex h-9 items-center justify-between gap-4 text-[11.5px] tracking-wide">
            <p className="flex items-center gap-2">
              <svg
                viewBox="0 0 24 24"
                className="h-2.5 w-2.5 shrink-0 text-tomato"
                aria-hidden="true"
              >
                <path
                  d="M12 0c.6 6.4 5.6 11.4 12 12-6.4.6-11.4 5.6-12 12-.6-6.4-5.6-11.4-12-12C6.4 11.4 11.4 6.4 12 0Z"
                  fill="currentColor"
                />
              </svg>
              <span className="hidden sm:inline">Бесплатная доставка по Ульяновску от {DELIVERY_THRESHOLD} ₽</span>
              <span className="sm:hidden">Доставка от {DELIVERY_THRESHOLD} ₽ — бесплатно</span>
            </p>
            <div className="flex items-center gap-5">
              <span className="hidden items-center gap-1.5 text-cream/60 md:flex">
                <Clock className="h-3 w-3" /> 10:00–22:50
              </span>
              <a
                href={`tel:${PHONE_RAW}`}
                className="flex items-center gap-1.5 font-medium text-cream/90 transition-colors hover:text-tomato"
              >
                {PHONE}
              </a>
            </div>
          </div>
        </div>

        <div
          className={cn(
            "border-b border-ink/8 bg-cream/92 backdrop-blur-xl transition-shadow duration-300",
            scrolled && "shadow-[0_14px_40px_-32px_rgba(25,24,20,0.55)]",
          )}
        >
          <div
            className={cn(
              "container-x flex items-center justify-between gap-6 transition-all duration-300",
              scrolled ? "py-2.5" : "py-3.5 sm:py-4",
            )}
          >
            <Logo />

            <nav className="hidden items-center gap-1 lg:flex" aria-label="Основная навигация">
              {NAV_ITEMS.map((item) => (
                <a
                  key={item.label}
                  href={item.href}
                  onClick={() => handleNav(item)}
                  className="group relative rounded-full px-3.5 py-2 text-[13.5px] font-medium text-ink/75 transition-colors hover:text-ink xl:px-4"
                >
                  {item.label}
                  <span className="absolute inset-x-3.5 bottom-1 h-px origin-left scale-x-0 bg-tomato transition-transform duration-300 group-hover:scale-x-100" />
                </a>
              ))}
            </nav>

            <div className="flex items-center gap-2.5">
              <div className="hidden items-center gap-1.5 xl:flex">
                <span className="mr-1 hidden items-center gap-1.5 rounded-full border border-ink/10 px-3 py-1.5 font-mono text-[9.5px] tracking-[0.12em] uppercase text-ink/60 2xl:flex">
                  {isOpen ? <LiveDot /> : <span className="h-2 w-2 rounded-full bg-tomato" />}
                  {isOpen ? "Принимаем заказы" : "Закрыто"}
                </span>
                <button
                  type="button"
                  onClick={onSearch}
                  aria-label="Поиск по меню"
                  className="grid h-10 w-10 place-items-center rounded-full border border-ink/10 text-ink/70 transition-colors hover:border-ink/25 hover:bg-ink/5 hover:text-ink"
                >
                  <Search className="h-4 w-4" />
                </button>
                <a
                  href={`tel:${PHONE_RAW}`}
                  aria-label="Позвонить в Мега Суши 73"
                  className="grid h-10 w-10 place-items-center rounded-full border border-ink/10 text-ink/70 transition-colors hover:border-ink/25 hover:bg-ink/5 hover:text-ink"
                >
                  <Phone className="h-4 w-4" />
                </a>
              </div>

              <button
                type="button"
                onClick={() => setCartOpen(true)}
                aria-label={`Открыть корзину, товаров: ${cartCount}`}
                className="group flex items-center gap-2.5 rounded-full bg-ink py-1.5 pr-1.5 pl-4 text-cream transition-colors hover:bg-ink-2 sm:pl-5"
              >
                <ShoppingBag className="h-4 w-4 text-cream/80 transition-colors group-hover:text-cream" />
                <span className="hidden text-[13px] font-medium sm:inline">Корзина</span>
                <span
                  key={cartCount}
                  className={cn(
                    "animate-bump grid h-8 min-w-8 place-items-center rounded-full px-1.5 font-mono text-[11.5px] font-semibold",
                    cartCount > 0 ? "bg-tomato text-white" : "bg-cream/15 text-cream",
                  )}
                >
                  {cartCount}
                </span>
              </button>

              <button
                type="button"
                onClick={() => setMenuOpen(true)}
                aria-label="Открыть меню"
                aria-expanded={menuOpen}
                className="grid h-11 w-11 place-items-center rounded-full border border-ink/15 text-ink transition-colors hover:bg-ink hover:text-cream lg:hidden"
              >
                <MenuIcon className="h-5 w-5" />
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* mobile fullscreen menu */}
      {menuOpen && (
        <div className="fixed inset-0 z-[150] flex flex-col bg-cream lg:hidden">
          <div className="container-x flex items-center justify-between border-b border-ink/10 py-4">
            <Logo />
            <button
              type="button"
              onClick={() => setMenuOpen(false)}
              aria-label="Закрыть меню"
              className="grid h-11 w-11 place-items-center rounded-full border border-ink/15 transition-colors hover:bg-ink hover:text-cream"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
          <div className="container-x hide-scrollbar flex-1 overflow-y-auto py-7">
            <div className="mono-label text-muted">Навигация</div>
            <nav className="mt-4 flex flex-col" aria-label="Мобильная навигация">
              {NAV_ITEMS.map((item, i) => (
                <a
                  key={item.label}
                  href={item.href}
                  onClick={() => handleNav(item)}
                  className="group flex items-center justify-between border-b border-ink/10 py-3.5"
                >
                  <span className="flex items-baseline gap-3">
                    <span className="font-mono text-[10px] text-tomato">
                      0{i + 1}
                    </span>
                    <span className="font-display text-[32px] leading-none font-bold uppercase">
                      {item.label}
                    </span>
                  </span>
                  <ArrowUpRight className="h-5 w-5 text-ink/40 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </a>
              ))}
            </nav>

            <div className="mono-label mt-8 text-muted">Категории</div>
            <div className="mt-4 flex flex-wrap gap-2">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    onNavigateCategory(cat.id);
                  }}
                  className="rounded-full border border-ink/12 bg-paper px-4 py-2.5 text-[13px] font-medium transition-colors hover:border-ink/30"
                >
                  {cat.name}
                </button>
              ))}
            </div>

            <div className="mt-8 rounded-3xl bg-ink p-5 text-cream">
              <div className="mono-label text-cream/45">Связаться с нами</div>
              <a href={`tel:${PHONE_RAW}`} className="mt-2 block font-display text-[30px] font-bold">
                {PHONE}
              </a>
              <p className="mt-3 flex items-start gap-2 text-[13px] text-cream/60">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-tomato" />
                {ADDRESS}
              </p>
              <p className="mt-1.5 flex items-center gap-2 text-[13px] text-cream/60">
                <Clock className="h-4 w-4 text-tomato" /> {SHOP_HOURS}
              </p>
              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  setCartOpen(true);
                }}
                className="btn btn-tomato mt-5 w-full"
              >
                Собрать заказ
                <ArrowUpRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
