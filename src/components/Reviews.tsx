import { useState } from "react";
import { ArrowLeft, ArrowRight, ArrowUpRight, Quote, Star } from "lucide-react";
import { REVIEWS, YANDEX_RATING, YANDEX_RATING_LABEL } from "../data";
import { Reveal, SectionHead, Stars } from "./ui";
import { cn } from "../utils/cn";

export function Reviews() {
  const [index, setIndex] = useState(0);
  const visible = [REVIEWS[index], REVIEWS[(index + 1) % REVIEWS.length]];

  const prev = () => setIndex((current) => (current - 1 + REVIEWS.length) % REVIEWS.length);
  const next = () => setIndex((current) => (current + 1) % REVIEWS.length);

  return (
    <section id="reviews" className="relative overflow-hidden bg-[#f2e7d8] py-16 sm:py-20 lg:py-24">
      <div className="container-x">
        <Reveal>
          <SectionHead
            index="06"
            label="Отзывы гостей"
            title={
              <>
                Уже не первый
                <br />
                <span className="serif-accent text-tomato">вкусный вечер.</span>
              </>
            }
            subtitle="Мы читаем каждый отзыв — и за хороший, и за не очень. Спасибо, что выбираете нас и возвращаетесь."
            action={
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={prev}
                  aria-label="Предыдущий отзыв"
                  className="grid h-11 w-11 place-items-center rounded-full border border-ink/15 transition-colors hover:bg-ink hover:text-cream"
                >
                  <ArrowLeft className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={next}
                  aria-label="Следующий отзыв"
                  className="grid h-11 w-11 place-items-center rounded-full border border-ink/15 transition-colors hover:bg-ink hover:text-cream"
                >
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            }
          />
        </Reveal>

        <div className="mt-9 grid gap-4 lg:grid-cols-[0.64fr_1.36fr] lg:gap-5">
          <Reveal>
            <div className="flex h-full flex-col justify-between rounded-[26px] bg-ink p-6 text-cream sm:p-7">
              <div>
                <div className="flex items-start justify-between gap-3">
                  <span className="mono-label max-w-[170px] leading-relaxed text-cream/45">
                    Рейтинг на Яндекс Картах
                  </span>
                  <Star className="h-4 w-4 shrink-0 fill-butter text-butter" />
                </div>
                <div className="mt-4 flex items-end gap-3">
                  <span className="font-display text-[70px] leading-none font-extrabold">
                    {YANDEX_RATING_LABEL}
                  </span>
                  <div className="mb-2">
                    <Stars value={YANDEX_RATING} />
                    <p className="mt-1.5 font-mono text-[9px] tracking-[0.08em] text-cream/45 uppercase">
                      по оценкам гостей
                    </p>
                  </div>
                </div>
                <p className="mt-4 max-w-[250px] text-[12px] leading-relaxed text-cream/55">
                  Показываем оценку как есть, без округления в большую сторону. Обратная связь
                  помогает нам становиться лучше.
                </p>
              </div>

              <div className="mt-6 space-y-2 border-t border-cream/12 pt-4">
                <div className="flex items-center justify-between gap-3">
                  <span className="text-[11px] text-cream/55">Источник</span>
                  <span className="font-mono text-[10.5px]">Яндекс Карты</span>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <span className="text-[11px] text-cream/55">Оценка</span>
                  <span className="flex items-center gap-1.5">
                    <Star className="h-3 w-3 fill-butter text-butter" />
                    <span className="font-mono text-[11px]">{YANDEX_RATING_LABEL} из 5</span>
                  </span>
                </div>
                <a
                  href="https://yandex.ru/maps/?text=Мега%20Суши%2073%20Ульяновск"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-1 flex items-center justify-between gap-2 pt-1 text-[11px] text-butter transition-opacity hover:opacity-75"
                >
                  Проверить на картах
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
              </div>

              <div className="mt-5 flex items-center gap-2 font-mono text-[8.5px] tracking-[0.08em] text-cream/35 uppercase">
                <span className="h-1 w-1 rounded-full bg-tomato" /> Спасибо, что вы с нами
              </div>
            </div>
          </Reveal>

          <Reveal delay={80}>
            <div className="flex h-full flex-col">
              <div className="grid flex-1 gap-4 sm:grid-cols-2">
                {visible.map((review, i) => (
                  <article
                    key={`${review.name}-${index}-${i}`}
                    className={cn(
                      "flex flex-col rounded-[24px] border border-ink/8 p-5 sm:p-6",
                      i === 1 && "hidden sm:flex",
                    )}
                    style={{ background: review.bg }}
                  >
                    <div className="flex items-center justify-between">
                      <Stars value={review.rating} />
                      <span className="rounded-full border border-ink/10 bg-white/40 px-2.5 py-1 font-mono text-[8px] tracking-[0.08em] text-ink/55 uppercase">
                        {review.source}
                      </span>
                    </div>
                    <Quote className="mt-4 h-6 w-6 text-ink/20" />
                    <p className="mt-2 flex-1 text-[13px] leading-relaxed text-ink/80">
                      {review.text}
                    </p>
                    <div className="mt-5 flex items-center gap-3 border-t border-ink/10 pt-4">
                      <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-white/60 font-mono text-[10px] font-semibold">
                        {review.initials}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block text-[12px] font-semibold">{review.name}</span>
                        <span className="block truncate font-mono text-[8.5px] tracking-wide text-ink/45 uppercase">
                          {review.item}
                        </span>
                      </span>
                      <span className="font-mono text-[8.5px] text-ink/40">{review.date}</span>
                    </div>
                  </article>
                ))}
              </div>

              <div className="mt-4 flex items-center justify-between gap-4 rounded-2xl border border-ink/10 bg-paper/60 px-4 py-3">
                <div className="flex items-center gap-1.5">
                  {REVIEWS.map((review, i) => (
                    <button
                      key={review.name}
                      type="button"
                      onClick={() => setIndex(i)}
                      aria-label={`Отзыв ${i + 1}`}
                      aria-current={i === index}
                      className={cn(
                        "h-1.5 rounded-full transition-all",
                        i === index ? "w-6 bg-tomato" : "w-1.5 bg-ink/20 hover:bg-ink/40",
                      )}
                    />
                  ))}
                </div>
                <a
                  href="https://yandex.ru/maps/?text=Мега%20Суши%2073%20Ульяновск"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-1.5 font-mono text-[9px] tracking-[0.08em] text-ink/60 uppercase transition-colors hover:text-tomato"
                >
                  Все отзывы <ArrowUpRight className="h-3 w-3" />
                </a>
              </div>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
