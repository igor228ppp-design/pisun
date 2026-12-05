import {WORK_HOURS as SHOP_HOURS} from '../data';
import {SellerDetails} from "./Legal";
import { useState } from "react";
import {
  ArrowUp,
  ArrowUpRight,
  Check,
  Clock3,
  MapPin,
  MessageCircle,
  Phone,
  Send,
} from "lucide-react";
import {
  ADDRESS,
  PHONE,
  PHONE_RAW,
  type CategoryId,
} from "../data";
import { useStore } from "../store";
import { Logo } from "./ui";
import { cn } from "../utils/cn";

const MENU_LINKS: { label: string; category: CategoryId }[] = [
  { label: "Сеты", category: "sets" },
  { label: "Роллы", category: "rolls" },
  { label: "Пицца", category: "pizza" },
  { label: "Запечённые", category: "baked" },
  { label: "Вок и лапша", category: "wok" },
  { label: "Напитки", category: "drinks" },
];

const INFO_LINKS = [
  { label: "Доставка", href: "#delivery" },
  { label: "Самовывоз", href: "#contacts" },
  { label: "Акции", href: "#promo" },
  { label: "О нас", href: "#about" },
  { label: "Отзывы", href: "#reviews" },
  { label: "Вопросы", href: "#faq" },
];

export function Footer({ onGoMenu }: { onGoMenu: (category: CategoryId | "all") => void }) {
  const { notify } = useStore();
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [subscribed, setSubscribed] = useState(false);

  const subscribe = (event: React.FormEvent) => {
    event.preventDefault();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError("Проверьте email — кажется, там опечатка");
      return;
    }
    setError("");
    setSubscribed(true);
    notify("Готово! Будем присылать только вкусное");
  };

  return (
    <footer className="relative overflow-hidden bg-ink text-cream">
      <div
        className="pointer-events-none absolute -top-20 right-0 h-96 w-96 rounded-full bg-tomato/10 blur-3xl"
        aria-hidden="true"
      />
      <div className="container-x relative pt-12 pb-6 sm:pt-16">
        <div className="grid gap-9 border-b border-cream/10 pb-10 sm:grid-cols-2 lg:grid-cols-[1.25fr_0.7fr_0.7fr_1.15fr] lg:gap-8">
          <div>
            <Logo light />
            <p className="mt-4 max-w-[260px] text-[12.5px] leading-relaxed text-cream/50">
              Свежие роллы, большие сеты и пицца из печи. Готовим после заказа и привозим по
              Ульяновску с 2013 года.
            </p>
            <a
              href={`tel:${PHONE_RAW}`}
              className="mt-5 inline-flex items-center gap-2 font-display text-[24px] leading-none font-bold transition-colors hover:text-tomato"
            >
              <Phone className="h-4 w-4 text-tomato" />
              {PHONE}
            </a>
            <div className="mt-4 flex gap-2">
              {[
                { label: "ВКонтакте", icon: MessageCircle, href: "https://vk.com" },
                { label: "Telegram", icon: Send, href: "https://t.me" },
                { label: "Позвонить", icon: Phone, href: `tel:${PHONE_RAW}` },
              ].map((social) => (
                <a
                  key={social.label}
                  href={social.href}
                  target={social.href.startsWith("http") ? "_blank" : undefined}
                  rel={social.href.startsWith("http") ? "noopener noreferrer" : undefined}
                  aria-label={social.label}
                  className="grid h-9 w-9 place-items-center rounded-full border border-cream/15 text-cream/70 transition-colors hover:border-tomato hover:bg-tomato hover:text-white"
                >
                  <social.icon className="h-4 w-4" />
                </a>
              ))}
            </div>
          </div>

          <div>
            <p className="mono-label text-cream/35">Меню</p>
            <ul className="mt-4 space-y-2.5">
              {MENU_LINKS.map((link) => (
                <li key={link.label}>
                  <button
                    type="button"
                    onClick={() => onGoMenu(link.category)}
                    className="text-[12.5px] text-cream/65 transition-colors hover:text-tomato"
                  >
                    {link.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <p className="mono-label text-cream/35">Информация</p>
            <ul className="mt-4 space-y-2.5">
              {INFO_LINKS.map((link) => (
                <li key={link.label}>
                  <a
                    href={link.href}
                    className="text-[12.5px] text-cream/65 transition-colors hover:text-tomato"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <p className="mono-label text-cream/35">Оставайтесь на связи</p>
            <div className="mt-4 rounded-2xl border border-cream/12 bg-cream/[0.05] p-4">
              <p className="font-display text-[22px] leading-none font-bold uppercase">
                Вкусные новости
              </p>
              <p className="mt-1.5 text-[10.5px] leading-relaxed text-cream/45">
                Новинки, акции и идеи для вечера. Раз в месяц — без спама.
              </p>
              {subscribed ? (
                <div className="mt-3 flex items-start gap-2 rounded-xl bg-sage/25 p-3">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-sage-light" />
                  <p className="text-[11px] leading-relaxed text-cream/80">
                    Готово! Первое письмо придёт вместе с хорошим поводом.
                  </p>
                </div>
              ) : (
                <form onSubmit={subscribe} className="mt-3">
                  <div className="flex gap-1.5">
                    <input
                      type="email"
                      value={email}
                      onChange={(event) => {
                        setEmail(event.target.value);
                        setError("");
                      }}
                      placeholder="ваш@email.ru"
                      aria-label="Email для подписки"
                      className={cn(
                        "w-full min-w-0 rounded-full border bg-cream/[0.06] px-3.5 py-2.5 text-[12px] text-cream placeholder:text-cream/30 focus:outline-none",
                        error ? "border-tomato" : "border-cream/15 focus:border-butter",
                      )}
                    />
                    <button
                      type="submit"
                      aria-label="Подписаться"
                      className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-butter text-ink transition-colors hover:bg-cream"
                    >
                      <ArrowUpRight className="h-4 w-4" />
                    </button>
                  </div>
                  {error && <p className="mt-1.5 text-[9.5px] text-tomato">{error}</p>}
                </form>
              )}
            </div>
            <div className="mt-4 flex items-start gap-2">
              <Clock3 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-cream/35" />
              <p className="text-[10.5px] leading-relaxed text-cream/45">
                {SHOP_HOURS} · {ADDRESS}
              </p>
            </div>
          </div>
        </div>

        <div className="pt-8">
          <div className="flex items-end justify-between gap-4">
            <p className="mono-label flex items-center gap-2 text-cream/35">
              <MapPin className="h-3 w-3" /> Ульяновск · с 2013 года
            </p>
            <a
              href="#top"
              className="flex items-center gap-1.5 font-mono text-[9px] tracking-[0.1em] text-cream/45 uppercase transition-colors hover:text-cream"
            >
              Наверх <ArrowUp className="h-3.5 w-3.5" />
            </a>
          </div>
          <div className="mt-4 overflow-hidden">
            <p className="display-tight whitespace-nowrap text-[clamp(52px,12.6vw,168px)] leading-[0.78] text-cream">
              Мега Суши <span className="text-tomato">73</span>
            </p>
          </div>
        </div>

        <SellerDetails />
        <div className="mt-8 flex flex-col gap-3 border-t border-cream/10 pt-5 text-[10px] text-cream/35 md:flex-row md:items-center md:justify-between">
          <a href="?admin" className="text-cream underline underline-offset-4" style={{fontSize:14}}>Вход администратора</a>
          <p>© 2013–2026 «Мега Суши 73» · Ульяновск. Все права защищены.</p>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
            <span className="font-mono text-[8px] tracking-[0.1em] uppercase">
              Условия заказа — в публичной оферте
            </span>
            <span className="flex items-center gap-1.5">
              {["МИР", "Visa", "Mastercard", "СБП"].map((method) => (
                <span
                  key={method}
                  className="rounded border border-cream/12 px-1.5 py-0.5 font-mono text-[7.5px] tracking-wide text-cream/40"
                >
                  {method}
                </span>
              ))}
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}
