import { ArrowUpRight } from "lucide-react";
import {
  CATEGORIES,
  PRODUCTS,
  formatPrice,
  minPrice,
  type CategoryId,
} from "../data";
import { Reveal, SectionHead } from "./ui";

const plural = (n: number) => {
  const a = n % 10;
  const b = n % 100;
  if (a === 1 && b !== 11) return "позиция";
  if (a >= 2 && a <= 4 && (b < 12 || b > 14)) return "позиции";
  return "позиций";
};

export function Categories({
  onSelect,
}: {
  onSelect: (category: CategoryId | "all") => void;
}) {
  return (
    <section id="categories" className="relative overflow-hidden bg-cream py-16 sm:py-20 lg:py-24">
      <div className="container-x">
        <Reveal>
          <SectionHead
            index="01"
            label="Выберите своё"
            title={
              <>
                Какой у вас
                <br />
                <span className="serif-accent text-tomato">сегодня вкус?</span>
              </>
            }
            subtitle={`${CATEGORIES.length} разделов полного меню Мега Суши 73. Все позиции, составы, веса и цены перенесены с официального сайта.`}
            action={
              <button type="button" onClick={() => onSelect("all")} className="btn btn-outline">
                Всё меню
                <ArrowUpRight className="h-4 w-4" />
              </button>
            }
          />
        </Reveal>

        <div className="mt-9 grid grid-cols-2 gap-3 sm:mt-12 sm:gap-4 lg:grid-cols-3 xl:grid-cols-4">
          {CATEGORIES.map((cat, i) => {
            const count = PRODUCTS.filter(
              (p) => p.category === cat.id || p.categories?.includes(cat.id),
            ).length;
            return (
              <Reveal key={cat.id} delay={Math.min(i, 7) * 45} scale>
                <button
                  type="button"
                  onClick={() => onSelect(cat.id)}
                  aria-label={`${cat.name} — ${count} ${plural(count)}`}
                  className="hover-lift group relative flex h-full min-h-[196px] w-full flex-col justify-between overflow-hidden rounded-[22px] border border-ink/8 p-4 text-left sm:min-h-[226px] sm:rounded-[24px] sm:p-5"
                  style={{ background: cat.bg }}
                >
                  <span
                    className="pointer-events-none absolute -top-5 -right-5 h-[92px] w-[92px] overflow-hidden rounded-full bg-white/55 transition-transform duration-500 group-hover:scale-105 group-hover:-rotate-3 sm:-top-4 sm:-right-4 sm:h-[136px] sm:w-[136px]"
                    aria-hidden="true"
                  >
                    <img
                      src={cat.image}
                      alt=""
                      loading="eager"
                      className="h-full w-full scale-110 object-cover mix-blend-multiply"
                    />
                  </span>

                  <div className="relative z-10 flex items-start justify-between gap-2">
                    <span className="whitespace-nowrap font-mono text-[8.5px] tracking-[0.08em] text-ink/45 uppercase sm:text-[9px] sm:tracking-[0.12em]">
                      {String(i + 1).padStart(2, "0")} / {count} {plural(count)}
                    </span>
                    <span className="mt-12 mr-14 hidden text-[13px] leading-none text-ink/25 transition-colors group-hover:text-ink/50 sm:block">
                      {cat.kanji}
                    </span>
                  </div>

                  <div className="relative z-10 mt-8 flex items-end justify-between gap-3">
                    <span className="min-w-0">
                      <span className="block text-burgundy font-display text-[23px] leading-[0.95] font-bold uppercase sm:text-[30px]">
                        {cat.name}
                      </span>
                      <span className="mt-1.5 block max-w-[150px] text-[10.5px] leading-snug text-ink/60 sm:max-w-[200px] sm:text-[11px]">
                        {cat.blurb}
                      </span>
                      <span className="mt-2.5 block font-mono text-[10px] tracking-wide text-ink/65">
                        от {formatPrice(minPrice(cat.id))}
                      </span>
                    </span>
                    <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-ink text-cream transition-all duration-300 group-hover:bg-tomato group-hover:rotate-45">
                      <ArrowUpRight className="h-4 w-4" />
                    </span>
                  </div>
                </button>
              </Reveal>
            );
          })}
        </div>

        <Reveal delay={120}>
          <div className="mt-5 flex flex-col justify-between gap-4 rounded-[24px] border border-dashed border-ink/20 px-5 py-5 sm:flex-row sm:items-center sm:px-7">
            <p className="max-w-2xl text-[13.5px] leading-relaxed text-muted">
              <span className="font-semibold text-ink">Не можете выбрать?</span> Соберите сет из
              любимых роллов — мы подскажем, сколько хватит на вашу компанию. Просто позвоните.
            </p>
            <a href="tel:+79510973873" className="btn btn-dark btn-sm shrink-0 self-start sm:self-auto">
              Позвонить
              <ArrowUpRight className="h-4 w-4" />
            </a>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
