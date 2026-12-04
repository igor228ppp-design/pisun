import { ArrowUpRight, Check, Phone } from "lucide-react";
import { PHONE, PHONE_RAW, PRODUCTS, YANDEX_RATING_LABEL, formatPrice } from "../data";
import { Reveal, SectionHead, Stat } from "./ui";

const VALUES = [
  "Отбираем продукты сами — и не готовим «на завтра».",
  "Не экономим на начинке: лучше меньше позиций, но честнее.",
  "Если задерживаемся — звоним первыми, а не ждём вопроса.",
];

export function About() {
  const megaSet = PRODUCTS.find((product) => product.id === "wp-1605") ?? PRODUCTS[0];

  return (
    <section id="about" className="relative overflow-hidden bg-[#e9ede0] py-16 sm:py-20 lg:py-24">
      <div className="pointer-events-none absolute top-16 right-0 hidden font-display text-[210px] leading-none font-extrabold text-sage/10 select-none lg:block">
        73
      </div>
      <div className="container-x relative">
        <div className="grid gap-10 lg:grid-cols-[0.92fr_1.08fr] lg:gap-16">
          {/* images */}
          <Reveal scale className="relative">
            <div className="relative mx-auto max-w-[460px] lg:mx-0">
              <div className="overflow-hidden rounded-[26px] border border-ink/10 sm:rounded-[32px]">
                <img
                  src="./images/chef.jpg"
                  alt="Повар готовит роллы вручную"
                  className="aspect-[4/4.5] w-full object-cover"
                  loading="eager"
                />
              </div>
              <div className="absolute -right-2 -bottom-5 w-[150px] rounded-2xl border border-ink/10 bg-paper p-3.5 shadow-[0_24px_50px_-32px_rgba(25,24,20,0.55)] sm:-right-6 sm:w-[180px] sm:p-4">
                <div className="overflow-hidden rounded-xl">
                  <img
                    src={megaSet.image}
                    alt={megaSet.name}
                    className="aspect-[4/3] w-full object-cover"
                    loading="eager"
                  />
                </div>
                <p className="mt-2 font-mono text-[8.5px] tracking-[0.1em] text-muted uppercase">
                  {megaSet.name} · {formatPrice(megaSet.price)}
                </p>
              </div>
              <div className="absolute -top-4 -left-3 grid h-[86px] w-[86px] place-items-center rounded-full border border-ink/10 bg-tomato text-cream shadow-lg sm:-left-6 sm:h-[104px] sm:w-[104px]">
                <span className="text-center">
                  <span className="block font-display text-[30px] leading-none font-extrabold sm:text-[36px]">
                    13
                  </span>
                  <span className="mt-1 block font-mono text-[7px] leading-tight tracking-[0.14em] uppercase opacity-80">
                    лет
                    <br />
                    рядом
                  </span>
                </span>
              </div>
              <span
                className="absolute top-1/2 -right-7 hidden [writing-mode:vertical-rl] font-display text-[13px] tracking-[0.3em] text-sage-deep/45 uppercase lg:block"
                aria-hidden="true"
              >
                美味しい · вкусно
              </span>
            </div>
          </Reveal>

          {/* copy */}
          <div>
            <Reveal>
              <SectionHead
                index="04"
                label="О нас"
                title={
                  <>
                    Готовим так,
                    <br />
                    <span className="serif-accent text-tomato">как для себя.</span>
                  </>
                }
                subtitle="Мега Суши 73 — это небольшая команда из Ульяновска, которая с 2013 года делает одну простую вещь: собирает вкусный вечер без повода и лишних слов."
              />
            </Reveal>

            <Reveal delay={80}>
              <div className="mt-6 space-y-4 text-[13.5px] leading-relaxed text-ink/70 sm:text-[14.5px]">
                <p>
                  Каждый день мы раскатываем рис, режем рыбу и собираем роллы после того, как вы
                  нажали кнопку. Не потому что так модно, а потому что иначе не бывает вкусно.
                </p>
                <p>
                  За это время у нас появились свои хиты, постоянные гости и привычка проверять
                  каждый заказ перед отправкой. А ещё — уверенность, что хорошая еда начинается с
                  честных продуктов.
                </p>
              </div>
            </Reveal>

            <Reveal delay={140}>
              <ul className="mt-6 space-y-3">
                {VALUES.map((value) => (
                  <li key={value} className="flex items-start gap-3">
                    <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-sage text-cream">
                      <Check className="h-3 w-3" />
                    </span>
                    <span className="text-[12.5px] leading-relaxed text-ink/75">{value}</span>
                  </li>
                ))}
              </ul>
            </Reveal>

            <Reveal delay={200}>
              <div className="mt-7 grid grid-cols-2 gap-6 border-t border-ink/12 pt-6 sm:grid-cols-4 sm:gap-4">
                <Stat value={String(PRODUCTS.length)} label="позиций в меню" />
                <Stat value="2013" label="год основания" />
                <Stat value={YANDEX_RATING_LABEL} label="рейтинг Яндекс Карт" />
                <Stat value="45–60" label="минут до двери" />
              </div>
            </Reveal>

            <Reveal delay={260}>
              <div className="mt-7 flex flex-wrap items-center gap-3">
                <a href={`tel:${PHONE_RAW}`} className="btn btn-dark">
                  <Phone className="h-4 w-4" />
                  {PHONE}
                </a>
                <a href="#menu" className="btn btn-outline">
                  Посмотреть меню
                  <ArrowUpRight className="h-4 w-4" />
                </a>
              </div>
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  );
}
