"use client";

import { useEffect, useRef, useState } from "react";
import { gsap, registerGsap } from "@/lib/motion/gsap";
import { useInView, useReducedMotion } from "@/components/demo-lab/kit";
import { EngineCard } from "@/components/registry/EngineCard";
import type { EngineProps } from "./types";

/* ---------------------------------------------------------------------- */
/* Counter tween — clock, countdown, copyright, odometer, plain tween     */
/* ---------------------------------------------------------------------- */

export function CounterTweenEngine({ entry, params }: EngineProps) {
  const { ref, inView } = useInView<HTMLDivElement>();
  const reduced = useReducedMotion();
  const numRef = useRef<HTMLSpanElement>(null);
  const [now, setNow] = useState<Date | null>(null);
  const isClock = /clock/i.test(entry.command);
  const isCountdown = /countdown/i.test(entry.command);
  const isCopyright = /copyright/i.test(entry.command);
  const isOdometer = /odometer/i.test(entry.command);

  useEffect(() => {
    if (!isClock) return;
    setNow(new Date());
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, [isClock]);

  const [remaining, setRemaining] = useState(3 * 3600 + 42 * 60 + 10);
  useEffect(() => {
    if (!isCountdown || !inView || reduced) return;
    const id = setInterval(() => setRemaining((r) => (r <= 0 ? 3 * 3600 : r - 1)), 1000);
    return () => clearInterval(id);
  }, [isCountdown, inView, reduced]);

  useEffect(() => {
    if (isClock || isCountdown || isCopyright || !numRef.current || !inView) return;
    registerGsap();
    const target = { val: 0 };
    const tween = gsap.to(target, {
      val: isOdometer ? 128430 : 87,
      duration: reduced ? 0 : 1.6,
      repeat: -1,
      repeatDelay: 0.8,
      ease: "power2.out",
      onUpdate: () => {
        if (!numRef.current) return;
        numRef.current.textContent = isOdometer ? Math.round(target.val).toLocaleString() : `${Math.round(target.val)}%`;
      },
    });
    return () => {
      tween.kill();
    };
  }, [isClock, isCountdown, isCopyright, isOdometer, inView, reduced]);

  let content: string;
  if (isClock) content = (now ?? new Date()).toLocaleTimeString();
  else if (isCountdown) {
    const h = Math.floor(remaining / 3600);
    const m = Math.floor((remaining % 3600) / 60);
    const s = remaining % 60;
    content = `${h}h ${String(m).padStart(2, "0")}m ${String(s).padStart(2, "0")}s`;
  } else if (isCopyright) content = `© ${new Date().getFullYear()}`;
  else content = "0";

  return (
    <EngineCard entry={entry} mode={isClock || isCountdown ? "auto" : "auto"} accent={params.color ?? "#85c918"}>
      <div ref={ref} className="text-center">
        <span
          ref={numRef}
          className="font-mono text-lg font-bold tabular-nums"
          style={{ color: params.color ?? "#85c918" }}
        >
          {isClock || isCountdown || isCopyright ? content : "0"}
        </span>
      </div>
    </EngineCard>
  );
}

/* ---------------------------------------------------------------------- */
/* Media player — bg loop, carousel, lottie-style loop, or custom controls */
/* ---------------------------------------------------------------------- */

export function MediaPlayerEngine({ entry, params }: EngineProps) {
  const { ref, inView } = useInView<HTMLDivElement>();
  const reduced = useReducedMotion();
  const isBg = /bg\b/.test(entry.command);
  const isSwiper = /swiper/i.test(entry.command);
  const isLottie = /lottie/i.test(entry.command);
  const [playing, setPlaying] = useState(false);
  const [progress, setProgress] = useState(0.3);
  const [slide, setSlide] = useState(0);

  useEffect(() => {
    if (!playing || !inView || reduced) return;
    const id = setInterval(() => setProgress((p) => (p >= 1 ? 0 : p + 0.03)), 200);
    return () => clearInterval(id);
  }, [playing, inView, reduced]);

  useEffect(() => {
    if (!isSwiper || !inView || reduced) return;
    const id = setInterval(() => setSlide((s) => (s + 1) % 3), 1200);
    return () => clearInterval(id);
  }, [isSwiper, inView, reduced]);

  if (isBg) {
    return (
      <EngineCard entry={entry} mode="auto" accent={params.color ?? "#85c918"}>
        <div ref={ref} className="flex h-16 w-24 flex-col items-center justify-center gap-1.5 rounded-lg" style={{ background: "linear-gradient(135deg,#111524,#1a2035)" }}>
          <span className="rounded-full border px-2 py-0.5 text-[8px] font-bold uppercase tracking-wider" style={{ borderColor: params.color ?? "#85c918", color: params.color ?? "#85c918" }}>
            muted • loop
          </span>
          <div className="flex gap-0.5">
            {[0, 1, 2, 3].map((i) => (
              <span key={i} className="w-0.5 animate-pulse rounded-full" style={{ height: `${6 + (i % 2) * 6}px`, background: params.color ?? "#85c918", animationDelay: `${i * 120}ms` }} />
            ))}
          </div>
        </div>
      </EngineCard>
    );
  }

  if (isSwiper) {
    return (
      <EngineCard entry={entry} mode="auto" accent={params.color ?? "#85c918"}>
        <div ref={ref} className="flex flex-col items-center gap-2">
          <div className="h-8 w-16 rounded" style={{ background: `color-mix(in srgb, ${params.color ?? "#85c918"} ${40 + slide * 15}%, transparent)` }} />
          <div className="flex gap-1">
            {[0, 1, 2].map((i) => (
              <span key={i} className="h-1.5 w-1.5 rounded-full" style={{ background: i === slide ? (params.color ?? "#85c918") : "rgba(255,255,255,0.2)" }} />
            ))}
          </div>
        </div>
      </EngineCard>
    );
  }

  if (isLottie) {
    return (
      <EngineCard entry={entry} mode="auto" accent={params.color ?? "#85c918"}>
        <div ref={ref} className="flex h-12 w-12 items-center justify-center">
          <svg viewBox="0 0 24 24" className="h-8 w-8 animate-spin" style={{ animationDuration: "2s", color: params.color ?? "#85c918" }} fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M12 2a10 10 0 1 0 10 10" strokeLinecap="round" />
          </svg>
        </div>
      </EngineCard>
    );
  }

  return (
    <EngineCard entry={entry} mode="click" accent={params.color ?? "#85c918"}>
      <div ref={ref} className="flex w-24 flex-col items-center gap-2">
        <button type="button" onClick={() => setPlaying((p) => !p)} className="flex h-8 w-8 items-center justify-center rounded-full" style={{ background: params.color ?? "#85c918" }}>
          {playing ? (
            <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="#050608"><rect x="6" y="5" width="4" height="14" /><rect x="14" y="5" width="4" height="14" /></svg>
          ) : (
            <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="#050608"><path d="M8 5v14l11-7z" /></svg>
          )}
        </button>
        <div className="h-1 w-full rounded-full bg-white/10">
          <span className="block h-full rounded-full" style={{ width: `${progress * 100}%`, background: params.color ?? "#85c918" }} />
        </div>
      </div>
    </EngineCard>
  );
}

/* ---------------------------------------------------------------------- */
/* Data widget — 30 real, distinct micro-interactions dispatched by       */
/* command keyword (toggle, accordion, tabs, modal, filter, form, copy,   */
/* share, theme, drawer, download, loader, timetable, aria, locator, …).  */
/* ---------------------------------------------------------------------- */

function ToggleWidget({ accent }: { accent: string }) {
  const [on, setOn] = useState(false);
  return (
    <button type="button" onClick={() => setOn((v) => !v)} className="h-6 w-11 rounded-full p-0.5 transition-colors duration-200" style={{ background: on ? accent : "rgba(255,255,255,0.15)" }}>
      <span className="block h-5 w-5 rounded-full bg-white transition-transform duration-200" style={{ transform: on ? "translateX(20px)" : "translateX(0)" }} />
    </button>
  );
}

function AccordionWidget({ accent }: { accent: string }) {
  const [open, setOpen] = useState(false);
  return (
    <button type="button" onClick={() => setOpen((v) => !v)} className="w-24 rounded-lg border border-white/10 bg-white/5 p-2 text-left">
      <div className="flex items-center justify-between text-[9px] font-semibold text-white/70">
        Section
        <span className="transition-transform duration-200" style={{ transform: open ? "rotate(45deg)" : "rotate(0)", color: accent }}>+</span>
      </div>
      <div className="grid transition-[grid-template-rows] duration-300" style={{ gridTemplateRows: open ? "1fr" : "0fr" }}>
        <div className="overflow-hidden">
          <p className="pt-1.5 text-[8px] text-white/40">Content revealed.</p>
        </div>
      </div>
    </button>
  );
}

function TabsWidget({ accent }: { accent: string }) {
  const [active, setActive] = useState(0);
  return (
    <div className="w-24">
      <div className="flex gap-1">
        {["A", "B", "C"].map((t, i) => (
          <button
            key={t}
            type="button"
            onClick={() => setActive(i)}
            className="flex-1 rounded px-1 py-1 text-[9px] font-bold transition-colors"
            style={{ background: active === i ? accent : "rgba(255,255,255,0.08)", color: active === i ? "#050608" : "rgba(255,255,255,0.5)" }}
          >
            {t}
          </button>
        ))}
      </div>
    </div>
  );
}

function ModalWidget({ accent, label }: { accent: string; label: string }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="relative">
      <button type="button" onClick={() => setOpen(true)} className="rounded px-3 py-1.5 text-[10px] font-bold" style={{ background: accent, color: "#050608" }}>
        {label}
      </button>
      {open && (
        <div className="absolute -inset-x-4 -top-2 z-10 rounded-lg border p-2 text-center text-[8px] font-semibold text-white shadow-xl" style={{ background: "#0d0f1a", borderColor: accent }}>
          Open
          <button type="button" onClick={() => setOpen(false)} className="absolute right-1 top-1 text-white/40">×</button>
        </div>
      )}
    </div>
  );
}

function FilterWidget({ accent }: { accent: string }) {
  const [active, setActive] = useState<Set<number>>(new Set([0]));
  const tags = ["UI", "3D", "Audio"];
  const toggle = (i: number) =>
    setActive((prev) => {
      const next = new Set(prev);
      if (next.has(i)) next.delete(i);
      else next.add(i);
      return next;
    });
  return (
    <div className="flex flex-wrap justify-center gap-1">
      {tags.map((t, i) => (
        <button
          key={t}
          type="button"
          onClick={() => toggle(i)}
          className="rounded-full border px-2 py-0.5 text-[8px] font-semibold transition-colors"
          style={{ borderColor: accent, background: active.has(i) ? accent : "transparent", color: active.has(i) ? "#050608" : accent }}
        >
          {t}
        </button>
      ))}
    </div>
  );
}

function FormValidationWidget({ accent }: { accent: string }) {
  const [touched, setTouched] = useState(false);
  const valid = touched;
  return (
    <div className="w-24">
      <button
        type="button"
        onClick={() => setTouched((t) => !t)}
        className="w-full rounded border px-2 py-1.5 text-left text-[9px]"
        style={{ borderColor: touched ? (valid ? "#39FF14" : "#f87171") : "rgba(255,255,255,0.15)", color: "rgba(255,255,255,0.6)" }}
      >
        you@site.com
      </button>
      <p className="mt-1 text-[8px] font-semibold" style={{ color: touched ? "#39FF14" : accent }}>
        {touched ? "✓ valid" : "click to check"}
      </p>
    </div>
  );
}

function CopyWidget({ accent }: { accent: string }) {
  const [copied, setCopied] = useState(false);
  const click = () => {
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1500);
  };
  return (
    <button type="button" onClick={click} className="rounded px-3 py-1.5 text-[10px] font-bold transition-colors" style={{ background: copied ? "#39FF14" : accent, color: "#050608" }}>
      {copied ? "Copied!" : "Copy"}
    </button>
  );
}

function ShareWidget({ accent }: { accent: string }) {
  return (
    <div className="flex gap-2">
      {[0, 1, 2].map((i) => (
        <span key={i} className="flex h-7 w-7 items-center justify-center rounded-full text-[9px] font-bold transition-transform hover:scale-110" style={{ background: `color-mix(in srgb, ${accent} ${30 + i * 20}%, transparent)`, color: accent }}>
          {["X", "in", "f"][i]}
        </span>
      ))}
    </div>
  );
}

function ThemeWidget({ accent }: { accent: string }) {
  const [dark, setDark] = useState(true);
  return (
    <button
      type="button"
      onClick={() => setDark((d) => !d)}
      className="flex h-9 w-16 items-center rounded-full p-1 transition-colors duration-300"
      style={{ background: dark ? "#0d0f1a" : accent }}
    >
      <span
        className="flex h-7 w-7 items-center justify-center rounded-full bg-white text-[10px] transition-transform duration-300"
        style={{ transform: dark ? "translateX(0)" : "translateX(28px)" }}
      >
        {dark ? "\u{1F319}" : "\u{2600}️"}
      </span>
    </button>
  );
}

function DrawerWidget({ accent, label }: { accent: string; label: string }) {
  const [open, setOpen] = useState(false);
  return (
    <button type="button" onClick={() => setOpen((o) => !o)} className="w-24 overflow-hidden rounded-lg border" style={{ borderColor: accent, height: open ? "44px" : "22px", transition: "height 300ms ease" }}>
      <div className="flex h-full flex-col items-center justify-center gap-0.5 text-[8px] font-bold text-white/70">
        {label}
        {open && <span style={{ color: accent }}>expanded</span>}
      </div>
    </button>
  );
}

function DownloadWidget({ accent }: { accent: string }) {
  const [state, setState] = useState<"idle" | "loading" | "done">("idle");
  const click = () => {
    if (state !== "idle") return;
    setState("loading");
    window.setTimeout(() => setState("done"), 900);
    window.setTimeout(() => setState("idle"), 2200);
  };
  return (
    <button type="button" onClick={click} className="flex h-9 w-9 items-center justify-center rounded-full" style={{ background: accent }}>
      {state === "idle" && <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="#050608" strokeWidth="2.5"><path d="M12 4v11m0 0 4-4m-4 4-4-4M5 19h14" strokeLinecap="round" strokeLinejoin="round" /></svg>}
      {state === "loading" && <svg viewBox="0 0 24 24" className="h-4 w-4 animate-spin" fill="none" stroke="#050608" strokeWidth="2.5"><path d="M12 2a10 10 0 1 0 10 10" strokeLinecap="round" /></svg>}
      {state === "done" && <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="#050608" strokeWidth="3"><path d="M5 13l4 4L19 7" strokeLinecap="round" strokeLinejoin="round" /></svg>}
    </button>
  );
}

function SteppedLoaderWidget({ accent }: { accent: string }) {
  const { ref, inView } = useInView<HTMLDivElement>();
  const reduced = useReducedMotion();
  const [step, setStep] = useState(0);
  useEffect(() => {
    if (!inView || reduced) return;
    const id = setInterval(() => setStep((s) => (s + 1) % 4), 220);
    return () => clearInterval(id);
  }, [inView, reduced]);
  return (
    <div ref={ref} className="flex gap-1">
      {[0, 1, 2, 3].map((i) => (
        <span
          key={i}
          className="h-6 w-2 rounded-sm transition-opacity"
          style={{ background: accent, opacity: i === step ? 1 : 0.25 }}
        />
      ))}
    </div>
  );
}

function TimetableWidget({ accent }: { accent: string }) {
  const today = new Date().getDay();
  const days = ["S", "M", "T", "W", "T", "F", "S"];
  return (
    <div className="flex gap-1">
      {days.map((d, i) => (
        <span
          key={i}
          className="flex h-5 w-5 items-center justify-center rounded text-[8px] font-bold"
          style={{ background: i === today ? accent : "rgba(255,255,255,0.08)", color: i === today ? "#050608" : "rgba(255,255,255,0.4)" }}
        >
          {d}
        </span>
      ))}
    </div>
  );
}

function LogoWallWidget({ accent }: { accent: string }) {
  return (
    <div className="grid grid-cols-3 gap-1.5">
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <span
          key={i}
          className="h-4 w-6 animate-pulse rounded"
          style={{ background: `color-mix(in srgb, ${accent} 40%, transparent)`, animationDelay: `${i * 200}ms`, animationDuration: "2.4s" }}
        />
      ))}
    </div>
  );
}

function AriaWidget({ accent }: { accent: string }) {
  const [expanded, setExpanded] = useState(false);
  return (
    <button
      type="button"
      onClick={() => setExpanded((e) => !e)}
      aria-expanded={expanded}
      className="flex items-center gap-1.5 rounded border border-white/15 px-2 py-1 text-[9px] font-semibold text-white/70"
    >
      aria-expanded={String(expanded)}
      <svg viewBox="0 0 24 24" className="h-3 w-3 transition-transform duration-200" style={{ transform: expanded ? "rotate(180deg)" : "rotate(0)", color: accent }} fill="none" stroke="currentColor" strokeWidth="3">
        <path d="m6 9 6 6 6-6" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </button>
  );
}

function MorphPlayWidget({ accent }: { accent: string }) {
  const [playing, setPlaying] = useState(false);
  return (
    <button type="button" onClick={() => setPlaying((p) => !p)} className="flex h-9 w-9 items-center justify-center rounded-full" style={{ background: accent }}>
      <svg viewBox="0 0 24 24" className="h-4 w-4" fill="#050608">
        {playing ? (
          <g><rect x="6" y="5" width="4" height="14" /><rect x="14" y="5" width="4" height="14" /></g>
        ) : (
          <path d="M8 5v14l11-7z" />
        )}
      </svg>
    </button>
  );
}

function FluidScaleWidget({ accent }: { accent: string }) {
  const { ref, inView } = useInView<HTMLDivElement>();
  const reduced = useReducedMotion();
  const [wide, setWide] = useState(false);
  useEffect(() => {
    if (!inView || reduced) return;
    const id = setInterval(() => setWide((w) => !w), 1600);
    return () => clearInterval(id);
  }, [inView, reduced]);
  return (
    <div ref={ref} className="text-center">
      <span className="font-bold transition-all duration-500" style={{ fontSize: wide ? "22px" : "12px", color: accent }}>
        Aa
      </span>
    </div>
  );
}

function ViewportAwareWidget({ accent }: { accent: string }) {
  const { ref, inView } = useInView<HTMLDivElement>();
  return (
    <div ref={ref} className="flex items-center gap-1.5 text-[9px] font-bold" style={{ color: inView ? accent : "rgba(255,255,255,0.3)" }}>
      <span className="h-1.5 w-1.5 rounded-full" style={{ background: inView ? accent : "rgba(255,255,255,0.3)" }} />
      {inView ? "in view — playing" : "offscreen — paused"}
    </div>
  );
}

function LocatorWidget({ accent }: { accent: string }) {
  const dots = [
    { x: 20, y: 25 },
    { x: 60, y: 40 },
    { x: 40, y: 60 },
    { x: 75, y: 20 },
  ];
  return (
    <div className="relative h-16 w-24 overflow-hidden rounded-lg" style={{ background: "#0d0f1a" }}>
      {dots.map((d, i) => (
        <span key={i} className="absolute h-1.5 w-1.5 rounded-full bg-white/30" style={{ left: `${d.x}%`, top: `${d.y}%` }} />
      ))}
      <span className="absolute h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 animate-ping rounded-full" style={{ left: "50%", top: "50%", background: accent }} />
      <span className="absolute h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full" style={{ left: "50%", top: "50%", background: accent }} />
    </div>
  );
}

function ProgressiveBlurWidget({ accent }: { accent: string }) {
  return (
    <div className="group h-14 w-20 overflow-hidden rounded-lg" style={{ background: `linear-gradient(135deg, ${accent}, #f472b6)` }}>
      <div className="h-full w-full transition-[filter] duration-500 group-hover:blur-[3px]" />
    </div>
  );
}

type WidgetBehavior =
  | "toggle" | "accordion" | "tabs" | "modal" | "filter" | "form" | "copy" | "share"
  | "theme" | "drawer" | "download" | "stepped-loader" | "timetable" | "logowall"
  | "aria" | "morph-play" | "fluid-scale" | "viewport-aware" | "locator" | "progressive-blur";

function detectWidgetBehavior(command: string): WidgetBehavior {
  if (/toggleswitch|csstoggle/i.test(command)) return "toggle";
  if (/accordion/i.test(command)) return "accordion";
  if (/csstabs/i.test(command)) return "tabs";
  if (/modal|lightbox|whatsappqr/i.test(command)) return "modal";
  if (/filter/i.test(command)) return "filter";
  if (/formval/i.test(command)) return "form";
  if (/copyemail/i.test(command)) return "copy";
  if (/socialshare/i.test(command)) return "share";
  if (/darkmode/i.test(command)) return "theme";
  if (/expandnav|expandpill/i.test(command)) return "drawer";
  if (/dlbutton/i.test(command)) return "download";
  if (/crisploader|stopmotion/i.test(command)) return "stepped-loader";
  if (/timetable/i.test(command)) return "timetable";
  if (/logowall/i.test(command)) return "logowall";
  if (/ariaattr|titleleave/i.test(command)) return "aria";
  if (/morphplay/i.test(command)) return "morph-play";
  if (/osmofluid/i.test(command)) return "fluid-scale";
  if (/mediacontroller/i.test(command)) return "viewport-aware";
  if (/locator/i.test(command)) return "locator";
  if (/progblur/i.test(command)) return "progressive-blur";
  return "toggle";
}

export function DataWidgetEngine({ entry, params }: EngineProps) {
  const { ref } = useInView<HTMLDivElement>();
  const accent = params.color ?? "#85c918";
  const behavior = detectWidgetBehavior(entry.command);
  const modeFor: Record<WidgetBehavior, "click" | "hover" | "auto" | "scroll"> = {
    toggle: "click", accordion: "click", tabs: "click", modal: "click", filter: "click",
    form: "click", copy: "click", share: "hover", theme: "click", drawer: "click",
    download: "click", "stepped-loader": "auto", timetable: "auto", logowall: "auto",
    aria: "click", "morph-play": "click", "fluid-scale": "auto", "viewport-aware": "scroll",
    locator: "auto", "progressive-blur": "hover",
  };

  return (
    <EngineCard entry={entry} mode={modeFor[behavior]} accent={accent}>
      <div ref={ref}>
        {behavior === "toggle" && <ToggleWidget accent={accent} />}
        {behavior === "accordion" && <AccordionWidget accent={accent} />}
        {behavior === "tabs" && <TabsWidget accent={accent} />}
        {behavior === "modal" && <ModalWidget accent={accent} label={/whatsapp/i.test(entry.command) ? "QR" : "Open"} />}
        {behavior === "filter" && <FilterWidget accent={accent} />}
        {behavior === "form" && <FormValidationWidget accent={accent} />}
        {behavior === "copy" && <CopyWidget accent={accent} />}
        {behavior === "share" && <ShareWidget accent={accent} />}
        {behavior === "theme" && <ThemeWidget accent={accent} />}
        {behavior === "drawer" && <DrawerWidget accent={accent} label={/pill/i.test(entry.command) ? "Pill" : "Drawer"} />}
        {behavior === "download" && <DownloadWidget accent={accent} />}
        {behavior === "stepped-loader" && <SteppedLoaderWidget accent={accent} />}
        {behavior === "timetable" && <TimetableWidget accent={accent} />}
        {behavior === "logowall" && <LogoWallWidget accent={accent} />}
        {behavior === "aria" && <AriaWidget accent={accent} />}
        {behavior === "morph-play" && <MorphPlayWidget accent={accent} />}
        {behavior === "fluid-scale" && <FluidScaleWidget accent={accent} />}
        {behavior === "viewport-aware" && <ViewportAwareWidget accent={accent} />}
        {behavior === "locator" && <LocatorWidget accent={accent} />}
        {behavior === "progressive-blur" && <ProgressiveBlurWidget accent={accent} />}
      </div>
    </EngineCard>
  );
}
