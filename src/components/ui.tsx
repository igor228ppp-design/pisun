import { useEffect, useRef, useState, type ReactNode } from "react";
import { Minus, Plus, Star } from "lucide-react";
import { cn } from "../utils/cn";

/* ---------------- hooks ---------------- */
let bodyLocks=0;
let previousOverflow='';
export function useBodyLock(locked: boolean) {
  useEffect(() => {
    if(!locked)return;
    if(bodyLocks++===0){previousOverflow=document.body.style.overflow;document.body.style.overflow='hidden';}
    return()=>{bodyLocks=Math.max(0,bodyLocks-1);if(bodyLocks===0)document.body.style.overflow=previousOverflow;};
  },[locked]);
}

export function useEscape(active: boolean, callback: () => void) {
  useEffect(() => {
    if (!active) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") callback();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [active, callback]);
}

/* ---------------- scroll reveal ---------------- */
export function Reveal({
  children,
  className,
  delay = 0,
  scale = false,
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
  scale?: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    if (typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setVisible(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setVisible(true);
            observer.disconnect();
          }
        });
      },
      { threshold: 0.1, rootMargin: "0px 0px -48px 0px" },
    );
    observer.observe(node);
    // Graceful fallback: never leave content invisible (snapshots, odd viewports).
    const fallback = window.setTimeout(() => setVisible(true), 900 + delay);
    return () => {
      observer.disconnect();
      window.clearTimeout(fallback);
    };
  }, [delay]);

  return (
    <div
      ref={ref}
      className={cn("reveal", scale && "reveal-scale", visible && "is-visible", className)}
      style={{ transitionDelay: `${delay}ms` }}
    >
      {children}
    </div>
  );
}

/* ---------------- brand ---------------- */
export function Logo({
  light = false,
  className,
  compact = false,
}: {
  light?: boolean;
  className?: string;
  compact?: boolean;
}) {
  return (
    <a
      href="#top"
      aria-label="Мега Суши 73 — на главную"
      className={cn("group flex items-center gap-3", className)}
    >
      <span
        className={cn(
          "relative block rounded-full p-[3px] transition-transform duration-500 group-hover:-rotate-6",
          light ? "bg-cream/10 ring-1 ring-cream/20" : "bg-ink/5 ring-1 ring-ink/10",
        )}
      >
        <img
          src="./assets/brand-avatar.svg"
          alt=""
          className="h-11 w-11 rounded-full sm:h-12 sm:w-12"
          aria-hidden="true"
        />
        <span
          className="pointer-events-none absolute -right-0.5 -bottom-0.5 grid h-4 w-4 place-items-center rounded-full bg-tomato text-[7px] font-bold text-white ring-2 ring-cream"
          aria-hidden="true"
        >
          73
        </span>
      </span>
      <span className="leading-none">
        <span
          className={cn(
            "block font-display text-[22px] font-extrabold tracking-[0.055em] uppercase sm:text-[25px]",
            light ? "text-cream" : "text-ink",
          )}
        >
          Мега Суши
        </span>
        {!compact && (
          <span
            className={cn(
              "mt-1.5 hidden font-mono text-[8.5px] tracking-[0.2em] uppercase min-[400px]:block sm:text-[9.5px]",
              light ? "text-cream/55" : "text-muted",
            )}
          >
            Ульяновск · вкусное рядом
          </span>
        )}
      </span>
    </a>
  );
}

/* ---------------- section heading ---------------- */
export function SectionHead({
  index,
  label,
  title,
  subtitle,
  action,
  light = false,
  className,
}: {
  index: string;
  label: string;
  title: ReactNode;
  subtitle?: ReactNode;
  action?: ReactNode;
  light?: boolean;
  className?: string;
}) {
  return (
    <div className={cn("flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between", className)}>
      <div className="max-w-3xl">
        <div
          className={cn(
            "mono-label flex items-center gap-3",
            light ? "text-cream/55" : "text-muted",
          )}
        >
          <span className="text-tomato">{index}</span>
          <span className={cn("h-px w-7", light ? "bg-cream/25" : "bg-ink/20")} />
          <span>{label}</span>
        </div>
        <h2
          className={cn(
            "section-title display-tight mt-5 text-[clamp(40px,5.6vw,70px)]",
            light && "section-title-light",
            light ? "text-cream" : "text-burgundy",
          )}
        >
          {title}
        </h2>
        {subtitle && (
          <p
            className={cn(
              "mt-5 max-w-xl text-[15px] leading-relaxed",
              light ? "text-cream/65" : "text-muted",
            )}
          >
            {subtitle}
          </p>
        )}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}

/* ---------------- marquee ---------------- */
export function Marquee({
  items,
  dark = true,
  fast = false,
  className,
}: {
  items: string[];
  dark?: boolean;
  fast?: boolean;
  className?: string;
}) {
  const group = (
    <div className="flex shrink-0 items-center">
      {items.map((item, i) => (
        <span key={`${item}-${i}`} className="flex items-center">
          <span className="px-6 py-4 font-display text-[19px] font-semibold tracking-[0.13em] uppercase sm:px-8 sm:text-[22px]">
            {item}
          </span>
          <svg
            viewBox="0 0 24 24"
            className={cn("h-3.5 w-3.5 shrink-0", dark ? "text-tomato" : "text-tomato")}
            aria-hidden="true"
          >
            <path
              d="M12 0c.6 6.4 5.6 11.4 12 12-6.4.6-11.4 5.6-12 12-.6-6.4-5.6-11.4-12-12C6.4 11.4 11.4 6.4 12 0Z"
              fill="currentColor"
            />
          </svg>
        </span>
      ))}
    </div>
  );

  return (
    <div
      className={cn(
        "marquee overflow-hidden border-y",
        dark ? "border-cream/12 bg-ink text-cream" : "border-ink/10 bg-cream text-ink",
        fast && "marquee-fast",
        className,
      )}
      aria-hidden="true"
    >
      <div className="marquee-track">
        {group}
        {group}
      </div>
    </div>
  );
}

/* ---------------- small pieces ---------------- */
export function Stars({ value = 5, className }: { value?: number; className?: string }) {
  const safeValue = Math.max(0, Math.min(5, value));
  const stars = Array.from({ length: 5 }, (_, i) => (
    <Star key={i} className="h-3.5 w-3.5 shrink-0" strokeWidth={1.5} />
  ));

  return (
    <span
      className={cn("relative inline-flex", className)}
      role="img"
      aria-label={`Оценка ${String(value).replace(".", ",")} из 5`}
    >
      <span className="flex gap-0.5 text-current opacity-25" aria-hidden="true">
        {stars}
      </span>
      <span
        className="absolute inset-y-0 left-0 overflow-hidden text-butter"
        style={{ width: `${(safeValue / 5) * 100}%` }}
        aria-hidden="true"
      >
        <span className="flex w-max gap-0.5 [&_svg]:fill-butter">{stars}</span>
      </span>
    </span>
  );
}

export function QuantityControl({
  value,
  onChange,
  small = false,
  light = false,
}: {
  value: number;
  onChange: (next: number) => void;
  small?: boolean;
  light?: boolean;
}) {
  return (
    <div
      className={cn(
        "flex items-center rounded-full border",
        small ? "h-9" : "h-11",
        light ? "border-cream/20 bg-cream/5 text-cream" : "border-ink/12 bg-paper text-ink",
      )}
    >
      <button
        type="button"
        onClick={() => onChange(value - 1)}
        aria-label="Уменьшить количество"
        className={cn(
          "grid h-full place-items-center rounded-l-full transition-colors",
          small ? "w-8" : "w-10",
          light ? "hover:bg-cream/10" : "hover:bg-ink/5",
        )}
      >
        <Minus className={small ? "h-3.5 w-3.5" : "h-4 w-4"} />
      </button>
      <span
        className={cn(
          "text-center font-mono text-[13px] font-medium tabular-nums",
          small ? "w-6" : "w-7",
        )}
      >
        {value}
      </span>
      <button
        type="button"
        onClick={() => onChange(value + 1)}
        aria-label="Увеличить количество"
        className={cn(
          "grid h-full place-items-center rounded-r-full transition-colors",
          small ? "w-8" : "w-10",
          light ? "hover:bg-cream/10" : "hover:bg-ink/5",
        )}
      >
        <Plus className={small ? "h-3.5 w-3.5" : "h-4 w-4"} />
      </button>
    </div>
  );
}

export function Stat({
  value,
  label,
  light = false,
}: {
  value: string;
  label: string;
  light?: boolean;
}) {
  return (
    <div>
      <div
        className={cn(
          "font-display text-[38px] leading-none font-extrabold tracking-tight sm:text-[44px]",
          light ? "text-cream" : "text-ink",
        )}
      >
        {value}
      </div>
      <div className={cn("mt-2.5 text-[12.5px] leading-snug", light ? "text-cream/55" : "text-muted")}>
        {label}
      </div>
    </div>
  );
}

export function LiveDot({ className }: { className?: string }) {
  return (
    <span className={cn("relative flex h-2 w-2", className)}>
      <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-sage opacity-60" />
      <span className="relative inline-flex h-2 w-2 rounded-full bg-sage" />
    </span>
  );
}
