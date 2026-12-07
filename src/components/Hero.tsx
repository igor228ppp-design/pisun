import {seller} from '../legal';
import {DELIVERY_FROM as DELIVERY_THRESHOLD} from '../data';
import {
  ArrowDown,
  ArrowUpRight,
  Heart,
  MapPin,
  ShieldCheck,
  Truck,
} from "lucide-react";
import { type CategoryId } from "../data";
import { LiveDot, Marquee } from "./ui";

export function Hero({
  onNavigateMenu,
}: {
  onNavigateMenu: (category: CategoryId | "all") => void;
}) {

  return (
    <div id="top" className="relative">
      <section className="relative overflow-hidden bg-cream">
        <div
          className="pointer-events-none absolute -top-10 right-0 h-[520px] w-[62%] text-ink/15 dot-grid opacity-60 [mask-image:linear-gradient(to_bottom_left,black,transparent_75%)]"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute top-40 -left-40 h-[520px] w-[520px] rounded-full border border-ink/8"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute top-52 -left-24 h-[360px] w-[360px] rounded-full border border-ink/8"
          aria-hidden="true"
        />

        <div className="container-x relative">
          <div className="flex items-center justify-between gap-4 border-b border-ink/10 py-3.5">
            <p className="mono-label flex items-center gap-2.5 text-muted">
              <MapPin className="h-3 w-3 text-tomato" />
              Ульяновск
              <span className="hidden h-px w-6 bg-ink/15 sm:block" />
              <span className="hidden sm:block">54°19′ с.ш.</span>
            </p>
            <p className="mono-label hidden items-center gap-2.5 text-muted md:flex">
              <LiveDot />
              Готовим и доставляем прямо сейчас
            </p>
            <p className="mono-label text-muted">С 2013 года</p>
          </div>

          <div className="grid items-center gap-12 pt-9 pb-12 sm:pt-12 lg:grid-cols-[1.02fr_0.98fr] lg:gap-8 lg:pt-8 lg:pb-16">
            {/* copy */}
            <div className="relative z-10 max-w-[640px]">
              <div className="inline-flex items-center gap-2.5 rounded-full border border-ink/12 bg-paper/70 px-4 py-2">
                <span className="grid h-5 w-5 place-items-center rounded-full bg-tomato text-white">
                  <svg viewBox="0 0 24 24" className="h-2.5 w-2.5" aria-hidden="true">
                    <path
                      d="M12 0c.6 6.4 5.6 11.4 12 12-6.4.6-11.4 5.6-12 12-.6-6.4-5.6-11.4-12-12C6.4 11.4 11.4 6.4 12 0Z"
                      fill="currentColor"
                    />
                  </svg>
                </span>
                <span className="mono-label text-ink/75">Вкусное рядом · ежедневно</span>
              </div>

              <h1 className="hero-title text-burgundy display-tight mt-6 text-[clamp(62px,8.6vw,118px)]">
                <span className="block">Хороший</span>
                <span className="block pl-[0.04em] text-tomato">
                  <span className="serif-accent font-medium normal-case">вечер</span>
                  <svg
                    viewBox="0 0 24 24"
                    className="ml-2 inline-block h-[0.28em] w-[0.28em] align-[0.12em]"
                    aria-hidden="true"
                  >
                    <path
                      d="M12 0c.6 6.4 5.6 11.4 12 12-6.4.6-11.4 5.6-12 12-.6-6.4-5.6-11.4-12-12C6.4 11.4 11.4 6.4 12 0Z"
                      fill="currentColor"
                    />
                  </svg>
                </span>
                <span className="block">
                  на вкус<span className="text-tomato">.</span>
                </span>
              </h1>

              <p className="mt-6 max-w-[430px] text-[15px] leading-relaxed text-muted sm:text-[16.5px]">
                Свежие роллы, большие сеты и пицца из печи. Готовим после вашего заказа и привозим
                по Ульяновску. Срок доставки: {seller.deliveryTime}.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3">
                <button type="button" onClick={() => onNavigateMenu("all")} className="btn btn-dark">
                  Выбрать в меню
                  <ArrowUpRight className="h-4 w-4" />
                </button>

              </div>

              <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3 border-t border-ink/10 pt-5">
                <div className="flex items-center gap-2.5">
                  <div className="flex -space-x-2">
                    {["#dde4cf", "#f6d8c6", "#e5dded"].map((bg, i) => (
                      <span
                        key={bg}
                        className="grid h-8 w-8 place-items-center rounded-full border-2 border-cream text-[9px] font-semibold"
                        style={{ background: bg }}
                      >
                        {["АК", "ДС", "МЛ"][i]}
                      </span>
                    ))}
                  </div>
                  <div className="leading-tight">
                    <p className="flex items-center gap-1.5 text-[12.5px] font-medium">
                      <Heart className="h-3.5 w-3.5 text-tomato" /> Любят в Ульяновске
                    </p>
                    <p className="mt-0.5 text-[10.5px] text-muted">готовим с 2013 года</p>
                  </div>
                </div>
                <span className="hidden h-8 w-px bg-ink/10 sm:block" />
                <div className="leading-tight">
                  <p className="flex items-center gap-1.5 text-[12.5px] font-medium">
                    <Truck className="h-3.5 w-3.5 text-sage" /> Бесплатно от {DELIVERY_THRESHOLD} ₽
                  </p>
                  <p className="mt-0.5 text-[10.5px] text-muted">по всему Ульяновску</p>
                </div>
              </div>
            </div>

            {/* visual */}
            <div className="relative mx-auto w-full max-w-[500px] lg:mx-0 lg:ml-auto">
              <div
                className="absolute -top-3 right-2 h-[70%] w-[82%] rounded-[999px] bg-butter/45"
                aria-hidden="true"
              />
              <div
                className="absolute right-[8%] -bottom-4 left-[8%] h-16 rounded-[50%] bg-ink/20 blur-2xl"
                aria-hidden="true"
              />

              <div className="arch-shape relative overflow-hidden border border-ink/10 bg-sage-deep">
                <img
                  src="./images/hero-sushi.jpg"
                  alt="Большой сет роллов и суши на тёмном блюде"
                  className="aspect-[4/4.55] h-full w-full object-cover"
                  fetchPriority="high"
                />
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-ink/10 py-5">
            <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
              <span className="mono-label flex items-center gap-2 text-muted">
                <ShieldCheck className="h-3.5 w-3.5 text-sage" /> Только свежие продукты
              </span>
              <span className="mono-label flex items-center gap-2 text-muted">
                <Truck className="h-3.5 w-3.5 text-sage" /> Доставка от {DELIVERY_THRESHOLD} ₽ бесплатно
              </span>
            </div>
            <span className="mono-label hidden items-center gap-2 text-muted sm:flex">
              Листайте вниз <ArrowDown className="h-3.5 w-3.5 animate-bounce" />
            </span>
          </div>
        </div>
      </section>

      <Marquee
        items={["Роллы", "Сеты", "Пицца", "Запечённые", "Вкусное рядом", "Темпура", "Лапша"]}
        dark
      />
    </div>
  );
}
