import { useEffect, useState } from "react";
import {
  ArrowUpRight,
  Check,
  Clock3,
  Copy,
  CreditCard,
  Gift,
  PackageCheck,
  Truck,
} from "lucide-react";
import { useStore } from "../store";
import { Reveal, SectionHead } from "./ui";

function getTimeLeft() {
  const now = new Date();
  const end = new Date(now);
  end.setHours(23, 59, 59, 999);
  const diff = Math.max(0, end.getTime() - now.getTime());
  return {
    hours: Math.floor(diff / 3_600_000),
    minutes: Math.floor((diff % 3_600_000) / 60_000),
    seconds: Math.floor((diff % 60_000) / 1000),
  };
}

export function Promos({ onGoMenu }: { onGoMenu: () => void }) {
  const { notify, setCartOpen } = useStore();
  const [copied, setCopied] = useState(false);
  const [time, setTime] = useState(getTimeLeft);

  useEffect(() => {
    const interval = window.setInterval(() => setTime(getTimeLeft()), 1000);
    return () => window.clearInterval(interval);
  }, []);

  const copyCode = async () => {
    try {
      await navigator.clipboard.writeText("MEGA20");
      setCopied(true);
      notify("Промокод MEGA20 скопирован");
      window.setTimeout(() => setCopied(false), 2400);
    } catch {
      notify("Не удалось скопировать — код MEGA20", "info");
    }
  };

  return (
    <section id="promo" className="relative overflow-hidden bg-cream py-16 sm:py-20 lg:py-24">
      <div className="container-x">
        <Reveal>
          <SectionHead
            index="03"
            label="Акции и подарки"
            title={
              <>
                Приятного
                <br />
                <span className="serif-accent text-tomato">чуть больше.</span>
              </>
            }
            subtitle="Хороший ужин не обязан быть поводом для подсчётов. Забирайте скидку на первый заказ — и зовите тех, с кем вкусно."
          />
        </Reveal>

        <Reveal delay={80} className="mt-9 sm:mt-12">
          <div className="relative overflow-hidden rounded-[28px] bg-plum text-cream sm:rounded-[36px]">
            <div
              className="pointer-events-none absolute -top-24 -right-16 h-72 w-72 rounded-full border border-cream/10"
              aria-hidden="true"
            />
            <div
              className="pointer-events-none absolute -right-8 top-1/3 h-44 w-44 rounded-full bg-tomato/20 blur-2xl"
              aria-hidden="true"
            />
            <div className="grid lg:grid-cols-[1.12fr_0.88fr]">
              <div className="relative z-10 p-6 sm:p-9 lg:p-12">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-full bg-tomato px-3 py-1.5 font-mono text-[9px] font-semibold tracking-[0.12em] uppercase text-white">
                    Первый заказ
                  </span>
                  <span className="rounded-full border border-cream/20 px-3 py-1.5 font-mono text-[9px] tracking-[0.12em] uppercase text-cream/60">
                    до 400 ₽ выгоды
                  </span>
                </div>

                <h3 className="display-tight mt-5 text-[clamp(44px,6vw,78px)] text-cream">
                  Минус 20%
                  <br />
                  <span className="serif-accent font-medium text-butter normal-case">на ваш вечер.</span>
                </h3>
                <p className="mt-4 max-w-[360px] text-[13.5px] leading-relaxed text-cream/60">
                  Роллы, сеты или пицца — без разницы. Главное, чтобы было с кем разделить.
                  Действует при заказе от 900 ₽.
                </p>

                <div className="mt-7 flex flex-wrap items-stretch gap-2.5">
                  <button
                    type="button"
                    onClick={copyCode}
                    className="group flex flex-1 items-center justify-between gap-4 rounded-2xl border border-dashed border-butter/45 bg-cream/[0.06] px-4 py-3 text-left transition-colors hover:bg-cream/[0.11] sm:max-w-[260px]"
                  >
                    <span>
                      <span className="mono-label block text-cream/45">Промокод</span>
                      <span className="mt-0.5 block font-mono text-[21px] font-semibold tracking-[0.12em] text-butter">
                        MEGA20
                      </span>
                    </span>
                    <span className="grid h-9 w-9 place-items-center rounded-full bg-cream/10 text-cream transition-colors group-hover:bg-butter group-hover:text-ink">
                      {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      copyCode();
                      setCartOpen(true);
                    }}
                    className="btn btn-tomato flex-1 sm:flex-none sm:px-6"
                  >
                    Заказать со скидкой
                    <ArrowUpRight className="h-4 w-4" />
                  </button>
                </div>

                <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-3 border-t border-cream/12 pt-5">
                  <div className="flex items-center gap-2.5">
                    <span className="mono-label text-cream/45">До конца дня</span>
                    <div className="flex items-center gap-1">
                      {[
                        { value: time.hours, label: "ч" },
                        { value: time.minutes, label: "м" },
                        { value: time.seconds, label: "с" },
                      ].map((unit, i) => (
                        <span key={unit.label} className="flex items-center gap-1">
                          {i > 0 && <span className="text-cream/25">:</span>}
                          <span className="min-w-7 rounded-md bg-cream/10 px-1.5 py-1 text-center font-mono text-[12px] font-medium tabular-nums">
                            {String(unit.value).padStart(2, "0")}
                          </span>
                          <span className="font-mono text-[8px] text-cream/40">{unit.label}</span>
                        </span>
                      ))}
                    </div>
                  </div>
                  <span className="flex items-center gap-1.5 text-[10.5px] text-cream/45">
                    <Clock3 className="h-3 w-3" /> Не суммируется с другими акциями
                  </span>
                </div>
              </div>

              <div className="relative min-h-[250px] lg:min-h-[420px]">
                <img
                  src="./images/promo-pizza.jpg"
                  alt="Пицца и роллы к ужину"
                  loading="eager"
                  className="absolute inset-0 h-full w-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-plum/45 via-transparent to-plum/20 lg:bg-gradient-to-r lg:from-plum/70 lg:via-transparent lg:to-transparent" />
                <div className="absolute right-4 bottom-4 left-4 flex items-end justify-between gap-3 sm:right-6 sm:bottom-6 sm:left-6">
                  <div className="rounded-2xl border border-white/15 bg-black/25 p-3 backdrop-blur-md">
                    <p className="mono-label text-cream/55">Второй промокод</p>
                    <div className="mt-1 flex items-center gap-2">
                      <span className="font-mono text-[15px] font-semibold tracking-[0.1em] text-cream">
                        SET500
                      </span>
                      <span className="rounded-full bg-butter px-2 py-0.5 font-mono text-[8px] font-semibold text-ink">
                        −500 ₽
                      </span>
                    </div>
                    <p className="mt-1 text-[9.5px] text-cream/50">от 2 000 ₽ · для большой компании</p>
                  </div>
                  <span className="hidden h-14 w-14 shrink-0 place-items-center rounded-full border border-cream/30 bg-cream/10 font-mono text-[8px] tracking-[0.1em] text-cream/75 uppercase backdrop-blur sm:grid">
                    мега
                    <br />
                    73
                  </span>
                </div>
              </div>
            </div>

            <div className="grid border-t border-cream/12 sm:grid-cols-3">
              {[
                { icon: Truck, title: "Бесплатная доставка", text: "по Ульяновску от 700 ₽" },
                { icon: PackageCheck, title: "Самовывоз без ожидания", text: "Водопроводная, 4 · 25–30 мин" },
                { icon: CreditCard, title: "Оплата как удобно", text: "картой, СБП или наличными" },
              ].map((item) => (
                <div
                  key={item.title}
                  className="flex items-start gap-3 border-cream/10 px-5 py-4 sm:border-r sm:last:border-r-0 sm:px-6"
                >
                  <item.icon className="mt-0.5 h-4 w-4 shrink-0 text-butter" />
                  <div>
                    <p className="text-[11.5px] font-medium text-cream/90">{item.title}</p>
                    <p className="mt-0.5 font-mono text-[8.5px] tracking-wide text-cream/40 uppercase">
                      {item.text}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </Reveal>

        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <Reveal delay={60}>
            <button
              type="button"
              onClick={onGoMenu}
              className="group flex w-full items-center justify-between gap-4 rounded-2xl border border-ink/10 bg-paper p-4 text-left transition-colors hover:border-tomato/40 hover:bg-blush/20"
            >
              <span className="flex items-center gap-3.5">
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-blush text-tomato">
                  <Gift className="h-5 w-5" />
                </span>
                <span>
                  <span className="block text-[13.5px] font-semibold">Подарок к ужину</span>
                  <span className="mt-0.5 block text-[11px] text-muted">
                    Морс в подарок к заказу от 1 500 ₽
                  </span>
                </span>
              </span>
              <ArrowUpRight className="h-4 w-4 shrink-0 text-muted transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </button>
          </Reveal>
          <Reveal delay={120}>
            <button
              type="button"
              onClick={onGoMenu}
              className="group flex w-full items-center justify-between gap-4 rounded-2xl border border-ink/10 bg-paper p-4 text-left transition-colors hover:border-sage/40 hover:bg-sage-light/40"
            >
              <span className="flex items-center gap-3.5">
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-sage-light text-sage-deep">
                  <PackageCheck className="h-5 w-5" />
                </span>
                <span>
                  <span className="block text-[13.5px] font-semibold">Соберите свой сет</span>
                  <span className="mt-0.5 block text-[11px] text-muted">
                    Любые роллы поштучно — без переплаты за набор
                  </span>
                </span>
              </span>
              <ArrowUpRight className="h-4 w-4 shrink-0 text-muted transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </button>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
