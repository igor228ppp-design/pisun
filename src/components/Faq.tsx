import {WORK_HOURS as SHOP_HOURS} from '../data';
import { useState } from "react";
import { Minus, Phone, Plus } from "lucide-react";
import { FAQ_ITEMS, PHONE, PHONE_RAW } from "../data";
import { Reveal, SectionHead } from "./ui";
import { cn } from "../utils/cn";

export function Faq() {
  const [open, setOpen] = useState(0);

  return (
    <section id="faq" className="bg-paper py-16 sm:py-20 lg:py-24">
      <div className="container-x">
        <div className="grid gap-9 lg:grid-cols-[0.82fr_1.18fr] lg:gap-14">
          <div>
            <Reveal>
              <SectionHead
                index="06"
                label="Вопросы"
                title={
                  <>
                    Спросить —
                    <br />
                    <span className="serif-accent text-tomato">это нормально.</span>
                  </>
                }
                subtitle="Собрали то, о чём спрашивают чаще всего. Не нашли ответ — позвоните, мы правда быстро отвечаем."
              />
            </Reveal>
            <Reveal delay={100}>
              <div className="mt-6 rounded-2xl border border-ink/10 bg-cream p-5">
                <div className="flex items-center gap-3">
                  <span className="grid h-10 w-10 place-items-center rounded-full bg-sage-light text-sage-deep">
                    <Phone className="h-4.5 w-4.5" />
                  </span>
                  <div>
                    <p className="text-[11px] text-muted">{SHOP_HOURS}</p>
                    <a
                      href={`tel:${PHONE_RAW}`}
                      className="mt-0.5 block font-display text-[22px] leading-none font-bold transition-colors hover:text-tomato"
                    >
                      {PHONE}
                    </a>
                  </div>
                </div>
                <p className="mt-3.5 border-t border-ink/10 pt-3.5 text-[11px] leading-relaxed text-muted">
                  Поможем выбрать сет, уточним состав и согласуем время. Звонок — без роботов
                  и долгих ожиданий.
                </p>
              </div>
            </Reveal>
          </div>

          <div className="divide-y divide-ink/10 border-y border-ink/10">
            {FAQ_ITEMS.map((item, i) => {
              const isOpen = open === i;
              return (
                <Reveal key={item.q} delay={Math.min(i, 4) * 40}>
                  <div>
                    <button
                      type="button"
                      onClick={() => setOpen(isOpen ? -1 : i)}
                      aria-expanded={isOpen}
                      aria-controls={`faq-panel-${i}`}
                      className="group flex w-full items-start justify-between gap-5 py-5 text-left"
                    >
                      <span className="flex items-start gap-3.5">
                        <span
                          className={cn(
                            "mt-0.5 font-mono text-[9px] tracking-wide transition-colors",
                            isOpen ? "text-tomato" : "text-muted",
                          )}
                        >
                          0{i + 1}
                        </span>
                        <span
                          className={cn(
                            "font-display text-[19px] leading-[1.15] font-bold uppercase transition-colors sm:text-[22px]",
                            isOpen ? "text-tomato" : "text-ink group-hover:text-ink/60",
                          )}
                        >
                          {item.q}
                        </span>
                      </span>
                      <span
                        className={cn(
                          "mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-full border transition-colors",
                          isOpen
                            ? "border-tomato bg-tomato text-white"
                            : "border-ink/15 text-ink/60 group-hover:border-ink/35",
                        )}
                      >
                        {isOpen ? <Minus className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
                      </span>
                    </button>
                    <div className="accordion-content" data-open={isOpen}>
                      <div>
                        <p
                          id={`faq-panel-${i}`}
                          className="max-w-[620px] pb-5 pl-[30px] text-[12.5px] leading-relaxed text-muted sm:text-[13px]"
                        >
                          {item.a}
                        </p>
                      </div>
                    </div>
                  </div>
                </Reveal>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
