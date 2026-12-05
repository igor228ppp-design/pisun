import {seller} from '../legal';
import {DELIVERY_FROM as DELIVERY_THRESHOLD} from '../data';
import { HeartHandshake, Leaf, Truck, Wallet } from "lucide-react";
import { Reveal } from "./ui";

const ITEMS = [
  {
    icon: Leaf,
    title: "Свежее и честное",
    text: "Готовим после заказа: рис, рыба и овощи — без заготовок на завтра.",
    bg: "#dde4cf",
    color: "#46553a",
  },
  {
    icon: Truck,
    title: "45–60 минут",
    text: "Среднее время доставки по Ульяновску. Приедет горячим и аккуратным.",
    bg: "#f6d8c6",
    color: "#95432a",
  },
  {
    icon: Wallet,
    title: "Бесплатная доставка",
    text: "Доставка по городу бесплатна от этой суммы. Самовывоз — всегда бесплатно.",
    bg: "#f3e2b4",
    color: "#7c5a16",
  },
  {
    icon: HeartHandshake,
    title: "Рядом с 2013",
    text: "13 лет кормим Ульяновск и помним, что вкусное — это про заботу.",
    bg: "#e5dded",
    color: "#5b4670",
  },
];

export function Advantages() {
  return (
    <section className="bg-paper">
      <div className="container-x">
        <div className="grid divide-y divide-ink/8 sm:grid-cols-2 sm:divide-x lg:grid-cols-4">
          {ITEMS.map((item, i) => (
            <Reveal key={item.title} delay={i * 70} className="h-full">
              <div className="flex h-full gap-4 py-6 sm:flex-col sm:gap-5 sm:px-6 sm:py-8">
                <span
                  className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl sm:h-12 sm:w-12"
                  style={{ background: item.bg, color: item.color }}
                >
                  <item.icon className="h-5 w-5" strokeWidth={1.8} />
                </span>
                <div>
                  <div className="flex items-baseline gap-2">
                    <h3 className="text-ink font-display text-[20px] leading-none font-bold uppercase">{i===2?`От ${DELIVERY_THRESHOLD} ₽ — 0 ₽`:i===1?seller.deliveryTime:item.title}</h3>
                    <span className="font-mono text-[9px] text-muted">0{i + 1}</span>
                  </div>
                  <p className="mt-2.5 max-w-[230px] text-[12.5px] leading-relaxed text-muted">
                    {item.text}
                  </p>
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
