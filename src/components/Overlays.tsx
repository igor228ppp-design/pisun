import { useEffect, useState } from "react";
import {
  AlertCircle,
  ArrowRight,
  ArrowUp,
  CheckCircle2,
  Info,
  ShoppingBag,
  X,
} from "lucide-react";
import { formatPrice } from "../data";
import { useStore } from "../store";
import { cn } from "../utils/cn";

export function Toasts() {
  const { toasts, dismissToast } = useStore();

  if (toasts.length === 0) return null;

  return (
    <div
      className="pointer-events-none fixed inset-x-4 bottom-24 z-[190] flex flex-col items-center gap-2 sm:inset-x-auto sm:right-5 sm:bottom-5 sm:items-end"
      aria-live="polite"
      aria-atomic="false"
    >
      {toasts.map((toast) => {
        const Icon =
          toast.tone === "error" ? AlertCircle : toast.tone === "info" ? Info : CheckCircle2;
        return (
          <div
            key={toast.id}
            role="status"
            className={cn(
              "animate-toast pointer-events-auto flex w-full max-w-[380px] items-start gap-2.5 rounded-2xl border px-4 py-3 shadow-[0_20px_45px_-20px_rgba(0,0,0,0.5)]",
              toast.tone === "success" && "border-cream/10 bg-ink text-cream",
              toast.tone === "error" && "border-tomato-dark bg-tomato text-white",
              toast.tone === "info" && "border-ink/10 bg-paper text-ink",
            )}
          >
            <Icon
              className={cn(
                "mt-0.5 h-4 w-4 shrink-0",
                toast.tone === "success" && "text-butter",
              )}
            />
            <p className="flex-1 text-[12.5px] leading-snug">{toast.message}</p>
            <button
              type="button"
              onClick={() => dismissToast(toast.id)}
              aria-label="Закрыть уведомление"
              className="mt-0.5 shrink-0 opacity-50 transition-opacity hover:opacity-100"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        );
      })}
    </div>
  );
}

export function MobileCartBar() {
  const { cartCount, total, setCartOpen, cartOpen, menuOpen } = useStore();
  if (cartCount === 0 || cartOpen || menuOpen) return null;

  return (
    <div className="fixed inset-x-3 bottom-3 z-40 lg:hidden">
      <button
        type="button"
        onClick={() => setCartOpen(true)}
        className="flex w-full items-center gap-3 rounded-full bg-ink p-2 pl-4 text-cream shadow-[0_16px_45px_-12px_rgba(25,24,20,0.7)] transition-transform active:scale-[0.99]"
      >
        <span className="relative grid h-9 w-9 place-items-center rounded-full bg-tomato">
          <ShoppingBag className="h-4 w-4" />
          <span className="absolute -top-1 -right-1 grid h-4 min-w-4 place-items-center rounded-full bg-cream px-1 font-mono text-[8.5px] font-bold text-ink">
            {cartCount}
          </span>
        </span>
        <span className="flex-1 text-left">
          <span className="block font-mono text-[8px] tracking-[0.12em] text-cream/45 uppercase">
            Ваш заказ
          </span>
          <span className="block font-display text-[19px] leading-tight font-bold">
            {formatPrice(total)}
          </span>
        </span>
        <span className="flex items-center gap-1.5 rounded-full bg-cream/10 px-4 py-2.5 text-[12px] font-medium">
          В корзину <ArrowRight className="h-3.5 w-3.5" />
        </span>
      </button>
    </div>
  );
}

export function BackToTop() {
  const [visible, setVisible] = useState(false);
  const { cartCount, menuOpen, cartOpen } = useStore();

  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > 900);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  if (!visible || menuOpen) return null;

  return (
    <button
      type="button"
      onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
      aria-label="Наверх"
      className={cn(
        "fixed right-4 z-40 grid h-10 w-10 place-items-center rounded-full border border-ink/10 bg-paper/90 text-ink shadow-lg backdrop-blur transition-all hover:bg-ink hover:text-cream",
        cartCount > 0 && !cartOpen ? "bottom-24 lg:bottom-6" : "bottom-5",
      )}
    >
      <ArrowUp className="h-4 w-4" />
    </button>
  );
}
