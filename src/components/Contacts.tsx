import { useState } from "react";
import {
  ArrowUpRight,
  Check,
  Clock3,
  Copy,
  MapPin,
  MessageCircle,
  Navigation,
  Phone,
  Send,
} from "lucide-react";
import { ADDRESS, PHONE, PHONE_RAW } from "../data";
import { useStore } from "../store";
import { LiveDot, Reveal, SectionHead } from "./ui";

const MAP_LINK = "https://yandex.ru/maps/?text=Ульяновск%2C%20Водопроводная%204";

export function Contacts() {
  const { notify } = useStore();
  const [copied, setCopied] = useState(false);
  const hour = new Date().getHours();
  const isOpen = hour >= 10 && hour < 23;

  const copyAddress = async () => {
    try {
      await navigator.clipboard.writeText(ADDRESS);
      setCopied(true);
      notify("Адрес скопирован");
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      notify(ADDRESS, "info");
    }
  };

  return (
    <section id="contacts" className="relative overflow-hidden bg-cream py-16 sm:py-20 lg:py-24">
      <div className="container-x">
        <Reveal>
          <SectionHead
            index="08"
            label="Контакты"
            title={
              <>
                Заходите
                <br />
                <span className="serif-accent text-tomato">на огонёк.</span>
              </>
            }
            subtitle="Мы в центре Ульяновска, на Водопроводной. Можно забежать за самовывозом, а можно просто позвонить — поможем собрать заказ."
            action={
              <div className="flex items-center gap-2.5 rounded-full border border-ink/12 bg-paper px-4 py-2.5">
                {isOpen ? <LiveDot /> : <span className="h-2 w-2 rounded-full bg-tomato" />}
                <span className="text-[12px] font-medium">
                  {isOpen ? "Сейчас открыто" : "Сейчас закрыто"}
                </span>
                <span className="font-mono text-[9px] text-muted">
                  {isOpen ? "до 23:00" : "с 10:00"}
                </span>
              </div>
            }
          />
        </Reveal>

        <div className="mt-9 grid gap-4 lg:grid-cols-[0.82fr_1.18fr]">
          <Reveal>
            <div className="flex h-full flex-col rounded-[26px] border border-ink/10 bg-paper p-6 sm:p-7">
              <div>
                <span className="mono-label text-muted">Телефон</span>
                <a
                  href={`tel:${PHONE_RAW}`}
                  className="mt-1.5 block font-display text-[30px] leading-none font-extrabold transition-colors hover:text-tomato sm:text-[36px]"
                >
                  {PHONE}
                </a>
              </div>

              <div className="mt-5 space-y-3.5 border-t border-ink/10 pt-5">
                <div className="flex items-start gap-3">
                  <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-sage-light text-sage-deep">
                    <MapPin className="h-4 w-4" />
                  </span>
                  <div className="flex-1">
                    <p className="mono-label text-muted">Адрес</p>
                    <p className="mt-1 text-[13px] leading-snug font-medium">{ADDRESS}</p>
                    <button
                      type="button"
                      onClick={copyAddress}
                      className="mt-1.5 flex items-center gap-1.5 font-mono text-[9px] tracking-wide text-tomato uppercase transition-opacity hover:opacity-70"
                    >
                      {copied ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                      {copied ? "Скопировано" : "Копировать адрес"}
                    </button>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-blush text-tomato">
                    <Clock3 className="h-4 w-4" />
                  </span>
                  <div>
                    <p className="mono-label text-muted">Часы работы</p>
                    <p className="mt-1 text-[13px] font-medium">Ежедневно · 10:00–23:00</p>
                    <p className="mt-0.5 text-[10.5px] text-muted">
                      Приём заказов до 22:45
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-lilac text-[#5b4670]">
                    <Navigation className="h-4 w-4" />
                  </span>
                  <div>
                    <p className="mono-label text-muted">Самовывоз</p>
                    <p className="mt-1 text-[13px] font-medium">Готовим за 25–30 минут</p>
                    <p className="mt-0.5 text-[10.5px] text-muted">Бесплатно, без предоплаты</p>
                  </div>
                </div>
              </div>

              <div className="mt-5 grid grid-cols-2 gap-2">
                <a href={`tel:${PHONE_RAW}`} className="btn btn-dark px-4 py-3.5 text-[12.5px]">
                  <Phone className="h-3.5 w-3.5" />
                  Позвонить
                </a>
                <a
                  href={MAP_LINK}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-outline px-4 py-3.5 text-[12.5px]"
                >
                  Маршрут
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
              </div>

              <div className="mt-auto flex items-center justify-between gap-3 border-t border-ink/10 pt-4">
                <span className="font-mono text-[8.5px] tracking-[0.1em] text-muted uppercase">
                  Мы в сети
                </span>
                <div className="flex gap-2">
                  {[
                    { label: "ВКонтакте", icon: MessageCircle, href: "https://vk.com" },
                    { label: "Telegram", icon: Send, href: "https://t.me" },
                  ].map((social) => (
                    <a
                      key={social.label}
                      href={social.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={social.label}
                      className="grid h-9 w-9 place-items-center rounded-full border border-ink/12 text-ink/70 transition-colors hover:border-ink hover:bg-ink hover:text-cream"
                    >
                      <social.icon className="h-4 w-4" />
                    </a>
                  ))}
                </div>
              </div>
            </div>
          </Reveal>

          <Reveal delay={100}>
            <div className="relative h-[360px] overflow-hidden rounded-[26px] border border-ink/10 bg-[#e7eadf] sm:h-[430px] lg:h-full lg:min-h-[470px]">
              <svg
                viewBox="0 0 640 470"
                className="absolute inset-0 h-full w-full"
                preserveAspectRatio="xMidYMid slice"
                aria-label="Схема проезда к Мега Суши 73"
                role="img"
              >
                <rect width="640" height="470" fill="#e7eadf" />
                <path
                  d="M500 -20C460 80 540 130 600 170C660 210 660 260 620 300C580 340 600 400 640 460"
                  fill="none"
                  stroke="#b9d4cf"
                  strokeWidth="58"
                  opacity="0.9"
                />
                <path
                  d="M500 -20C460 80 540 130 600 170C660 210 660 260 620 300C580 340 600 400 640 460"
                  fill="none"
                  stroke="#cfe1dd"
                  strokeWidth="26"
                />
                <g opacity="0.9">
                  <rect x="42" y="52" width="86" height="62" rx="8" fill="#f3d0c2" />
                  <rect x="148" y="42" width="120" height="48" rx="8" fill="#dde4cf" />
                  <rect x="286" y="36" width="88" height="58" rx="8" fill="#e5dded" />
                  <rect x="414" y="58" width="70" height="44" rx="8" fill="#f3e2b4" />
                  <rect x="48" y="150" width="98" height="52" rx="8" fill="#f3e2b4" />
                  <rect x="176" y="138" width="74" height="66" rx="8" fill="#f3d0c2" />
                  <rect x="278" y="146" width="112" height="58" rx="8" fill="#e5dded" />
                  <rect x="420" y="132" width="94" height="60" rx="8" fill="#dde4cf" />
                  <rect x="46" y="242" width="80" height="52" rx="8" fill="#e5dded" />
                  <rect x="156" y="234" width="110" height="48" rx="8" fill="#dde4cf" />
                  <rect x="294" y="240" width="84" height="58" rx="8" fill="#f3d0c2" />
                  <rect x="60" y="334" width="106" height="58" rx="8" fill="#f3d0c2" />
                  <rect x="196" y="326" width="88" height="50" rx="8" fill="#f3e2b4" />
                  <rect x="306" y="330" width="72" height="54" rx="8" fill="#dde4cf" />
                  <rect x="406" y="250" width="88" height="58" rx="8" fill="#f3d0c2" />
                </g>
                <circle cx="470" cy="350" r="52" fill="#cfdcc4" />
                <circle cx="426" cy="390" r="28" fill="#cfdcc4" />
                <g stroke="#faf6ec" strokeLinecap="round" fill="none">
                  <path d="M-20 122C140 130 250 150 660 122" strokeWidth="18" />
                  <path d="M-20 122C140 130 250 150 660 122" strokeWidth="12" stroke="#fdf9f0" />
                  <path d="M-20 310C180 300 360 292 660 310" strokeWidth="16" />
                  <path d="M-20 310C180 300 360 292 660 310" strokeWidth="10" stroke="#fdf9f0" />
                  <path d="M260 -20C270 120 250 260 274 490" strokeWidth="16" />
                  <path d="M260 -20C270 120 250 260 274 490" strokeWidth="10" stroke="#fdf9f0" />
                  <path d="M-20 410C120 380 240 400 360 440" strokeWidth="9" stroke="#fdf9f0" />
                  <path d="M400 -20C420 90 400 180 430 280" strokeWidth="8" stroke="#fdf9f0" />
                </g>
                <path
                  d="M260 190 L300 210 L330 262 L372 286"
                  fill="none"
                  stroke="#e2542c"
                  strokeWidth="3.5"
                  strokeDasharray="7 7"
                  strokeLinecap="round"
                  opacity="0.8"
                >
                  <animate
                    attributeName="stroke-dashoffset"
                    from="0"
                    to="-56"
                    dur="1.6s"
                    repeatCount="indefinite"
                  />
                </path>
                <text
                  x="34"
                  y="105"
                  fontFamily="'JetBrains Mono', monospace"
                  fontSize="8"
                  letterSpacing="2"
                  fill="#7d776a"
                >
                  ВОДОПРОВОДНАЯ УЛ.
                </text>
                <text
                  x="440"
                  y="430"
                  fontFamily="'JetBrains Mono', monospace"
                  fontSize="8"
                  letterSpacing="2"
                  fill="#7d776a"
                  transform="rotate(-18 440 430)"
                >
                  УЛ. ГОНОРОВА
                </text>
                <text
                  x="545"
                  y="240"
                  fontFamily="'JetBrains Mono', monospace"
                  fontSize="7.5"
                  letterSpacing="2"
                  fill="#5c8a83"
                  transform="rotate(76 545 240)"
                >
                  Р. СВИЯГА
                </text>
                <text
                  x="438"
                  y="336"
                  fontFamily="'JetBrains Mono', monospace"
                  fontSize="7"
                  letterSpacing="1.5"
                  fill="#7d8a70"
                >
                  СКВЕР
                </text>
              </svg>

              {/* pin */}
              <div className="absolute top-[42%] left-[48%] -translate-x-1/2 -translate-y-1/2">
                <span className="absolute inset-0 -m-6 animate-ping rounded-full bg-tomato/20" />
                <span className="absolute inset-0 -m-3 rounded-full bg-tomato/20" />
                <div className="relative flex h-14 w-14 items-center justify-center rounded-full border-4 border-paper bg-tomato text-cream shadow-xl">
                  <span className="font-display text-[19px] font-extrabold">73</span>
                </div>
                <div className="absolute top-1/2 left-1/2 -z-10 h-4 w-4 -translate-x-1/2 translate-y-3 rotate-45 bg-tomato" />
                <div className="absolute bottom-full left-1/2 mb-3 w-max -translate-x-1/2 rounded-xl border border-ink/8 bg-paper px-3 py-2 text-center shadow-lg">
                  <p className="font-display text-[13px] leading-none font-bold uppercase">
                    Мега Суши 73
                  </p>
                  <p className="mt-1 font-mono text-[7.5px] tracking-wide text-muted uppercase">
                    Водопроводная, 4
                  </p>
                </div>
              </div>

              <div className="absolute top-4 left-4 flex items-center gap-2 rounded-full border border-ink/8 bg-paper/90 px-3 py-1.5 backdrop-blur">
                <span className="grid h-4 w-4 place-items-center rounded-full bg-tomato text-white">
                  <svg viewBox="0 0 24 24" className="h-2 w-2" aria-hidden="true">
                    <path
                      d="M12 0c.6 6.4 5.6 11.4 12 12-6.4.6-11.4 5.6-12 12-.6-6.4-5.6-11.4-12-12C6.4 11.4 11.4 6.4 12 0Z"
                      fill="currentColor"
                    />
                  </svg>
                </span>
                <span className="font-mono text-[8px] tracking-[0.1em] text-ink/70 uppercase">
                  Ульяновск · центр
                </span>
              </div>
              <div className="absolute top-4 right-4 grid h-9 w-9 place-items-center rounded-full border border-ink/8 bg-paper/90 backdrop-blur">
                <span className="flex flex-col items-center leading-none">
                  <span className="text-[7px] font-semibold">N</span>
                  <span className="mt-0.5 h-3 w-px bg-ink/50" />
                </span>
              </div>

              <div className="absolute right-4 bottom-4 left-4 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-ink/8 bg-paper/95 p-3 backdrop-blur sm:p-3.5">
                <div className="flex items-center gap-2.5">
                  <span className="grid h-8 w-8 place-items-center rounded-full bg-sage-light text-sage-deep">
                    <MapPin className="h-4 w-4" />
                  </span>
                  <div>
                    <p className="text-[11.5px] font-semibold">{ADDRESS}</p>
                    <p className="font-mono text-[8px] tracking-wide text-muted uppercase">
                      самовывоз · ежедневно
                    </p>
                  </div>
                </div>
                <a
                  href={MAP_LINK}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-1.5 rounded-full bg-ink px-3 py-2 text-[10.5px] font-medium text-cream transition-colors hover:bg-tomato"
                >
                  Маршрут <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
              </div>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
