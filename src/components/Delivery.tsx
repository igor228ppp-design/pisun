import {seller} from '../legal';
import {WORK_HOURS as SHOP_HOURS} from '../data';
import {
  ArrowUpRight,
  Check,
  Clock3,
  CreditCard,
  MapPin,
  PackageCheck,
  Phone,
  ShoppingBag,
  Truck,
  UtensilsCrossed,
} from "lucide-react";
import { ADDRESS, DELIVERY_FROM, DELIVERY_PRICE, PHONE, PHONE_RAW, formatPrice } from "../data";
import { Reveal, SectionHead } from "./ui";

const STEPS = [
  {
    icon: ShoppingBag,
    title: "Выбираете",
    text: "Собираете заказ в меню. Если не уверены в размере — звоните, подскажем.",
  },
  {
    icon: UtensilsCrossed,
    title: "Мы готовим",
    text: "Рис, начинка и сборка — после заказа. Никаких заготовок и разогретого риса.",
  },
  {
    icon: Truck,
    title: "Курьер в пути",
    text: "Аккуратно упакуем и позвоним перед выездом. Обычно — 45–60 минут.",
  },
  {
    icon: Check,
    title: "Вкусный вечер",
    text: "Остаётся только открыть коробки, разложить палочки и позвать всех к столу.",
  },
];

export function Delivery({ onGoMenu }: { onGoMenu: () => void }) {
  return (
    <section id="delivery" className="relative overflow-hidden bg-sage-deep py-16 text-cream sm:py-20 lg:py-24">
      <div
        className="pointer-events-none absolute inset-0 text-cream/10 dot-grid opacity-25 [mask-image:radial-gradient(ellipse_at_top_right,black,transparent_65%)]"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute -bottom-24 -left-24 h-80 w-80 rounded-full border border-cream/10"
        aria-hidden="true"
      />
      <div className="container-x relative">
        <Reveal>
          <SectionHead
            index="05"
            label="Доставка и самовывоз"
            light
            title={
              <>
                Вкусное
                <br />
                <span className="serif-accent text-butter">уже в пути.</span>
              </>
            }
            subtitle={`${SHOP_HOURS}. Самовывоз: ${ADDRESS}.`}
            action={
              <a href={`tel:${PHONE_RAW}`} className="btn btn-outline-light">
                <Phone className="h-4 w-4" />
                {PHONE}
              </a>
            }
          />
        </Reveal>

        <div className="mt-10 grid gap-4 lg:grid-cols-[1.15fr_0.85fr] lg:gap-6">
          <div>
            <div className="grid gap-3 sm:grid-cols-2">
              {STEPS.map((step, i) => (
                <Reveal key={step.title} delay={i * 60}>
                  <div className="group flex h-full flex-col rounded-2xl border border-cream/12 bg-cream/[0.045] p-5 transition-colors hover:border-cream/25 hover:bg-cream/[0.075]">
                    <div className="flex items-start justify-between">
                      <span className="grid h-10 w-10 place-items-center rounded-xl bg-cream/10 text-butter transition-colors group-hover:bg-butter group-hover:text-ink">
                        <step.icon className="h-4.5 w-4.5" strokeWidth={1.8} />
                      </span>
                      <span className="font-mono text-[10px] tracking-[0.12em] text-cream/30">
                        0{i + 1}
                      </span>
                    </div>
                    <h3 className="mt-4 font-display text-[23px] leading-none font-bold uppercase text-cream">
                      {step.title}
                    </h3>
                    <p className="mt-2 text-[12px] leading-relaxed text-cream/55">{i===2?`Аккуратно упакуем и позвоним перед выездом. ${seller.deliveryTime}`:step.text}</p>
                  </div>
                </Reveal>
              ))}
            </div>

            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <Reveal>
                <div className="flex items-start gap-3 rounded-2xl border border-cream/10 p-4">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-butter" />
                  <div>
                    <p className="text-[12px] font-medium">Самовывоз</p>
                    <p className="mt-1 text-[11px] leading-relaxed text-cream/50">
                      {ADDRESS}. Готовность подтвердим по телефону.
                    </p>
                  </div>
                </div>
              </Reveal>
              <Reveal delay={70}>
                <div className="flex items-start gap-3 rounded-2xl border border-cream/10 p-4">
                  <CreditCard className="mt-0.5 h-4 w-4 shrink-0 text-butter" />
                  <div>
                    <p className="text-[12px] font-medium">Оплата</p>
                    <p className="mt-1 text-[11px] leading-relaxed text-cream/50">
                      Наличными, картой или переводом курьеру / при самовывозе.
                    </p>
                  </div>
                </div>
              </Reveal>
            </div>
          </div>

          <Reveal delay={120}>
            <div className="flex h-full flex-col rounded-[26px] bg-cream p-6 text-ink sm:p-7">
              <div className="flex items-center justify-between">
                <span className="mono-label text-muted">Доставка</span>
                <span className="rounded-full bg-sage-light px-2.5 py-1 font-mono text-[8.5px] tracking-[0.1em] text-sage-deep uppercase">
                  Ульяновск
                </span>
              </div>
              <div className="mt-4 flex items-end gap-2">
                <span className="font-display text-[52px] leading-none font-extrabold">0 ₽</span>
                <span className="mb-1.5 max-w-[130px] text-[11.5px] leading-tight text-muted">
                  от {formatPrice(DELIVERY_FROM)} по городу
                </span>
              </div>
              <p className="mt-2 text-[11px] text-muted">
                Если заказ меньше — доставка {formatPrice(DELIVERY_PRICE)}.
              </p>

              <div className="mt-5 space-y-2.5 border-t border-ink/10 pt-4">
                {[
                  { icon: Clock3, label: "Приём заказов", value: "10:00–22:50" },
                  { icon: Truck, label: "Среднее время", value: seller.deliveryTime },
                  { icon: PackageCheck, label: "Самовывоз", value: "по подтверждению" },
                  { icon: CreditCard, label: "Оплата", value: "при получении" },
                ].map((row) => (
                  <div key={row.label} className="flex items-center justify-between gap-3">
                    <span className="flex items-center gap-2 text-[11.5px] text-muted">
                      <row.icon className="h-3.5 w-3.5 text-sage" />
                      {row.label}
                    </span>
                    <span className="text-[11.5px] font-medium">{row.value}</span>
                  </div>
                ))}
              </div>

              <button type="button" onClick={onGoMenu} className="btn btn-tomato mt-6 w-full">
                Заказать доставку
                <ArrowUpRight className="h-4 w-4" />
              </button>
              <p className="mt-2.5 text-center text-[9.5px] leading-relaxed text-muted">
                Уточним адрес и удобное время при подтверждении заказа.
              </p>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
