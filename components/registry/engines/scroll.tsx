"use client";

import { useEffect, useRef, useState } from "react";
import { registerGsap, Flip } from "@/lib/motion/gsap";
import { useInView, useReducedMotion } from "@/components/demo-lab/kit";
import { EngineCard } from "@/components/registry/EngineCard";
import { useAutoProgress, useAutoToggle, type EngineProps } from "./types";

/** Simulated scroll progress driving 3 layers at different speeds — the parallax family's shared mechanism. */
export function ScrollParallaxEngine({ entry, params }: EngineProps) {
  const { ref, inView } = useInView<HTMLDivElement>();
  const reduced = useReducedMotion();
  const p = useAutoProgress(2600, inView && !reduced);
  const value = reduced ? 0.5 : p;
  const layers = [0.3, 0.6, 1];
  return (
    <EngineCard entry={entry} mode="scroll" accent={params.color ?? "#a78bfa"}>
      <div ref={ref} className="relative h-16 w-24 overflow-hidden rounded-lg" style={{ background: "#0d0f1a" }}>
        {layers.map((speed, i) => (
          <span
            key={i}
            className="absolute left-1/2 h-2 w-16 -translate-x-1/2 rounded-full"
            style={{
              top: `${18 + i * 16}px`,
              background: `color-mix(in srgb, ${params.color ?? "#a78bfa"} ${40 + i * 20}%, transparent)`,
              transform: `translateX(${-50 + (value - 0.5) * 60 * speed}%)`,
            }}
          />
        ))}
      </div>
    </EngineCard>
  );
}

/** A label "pins" while a track scrolls past underneath — pin + scrub. */
export function ScrollPinStackEngine({ entry, params }: EngineProps) {
  const { ref, inView } = useInView<HTMLDivElement>();
  const reduced = useReducedMotion();
  const p = useAutoProgress(2400, inView && !reduced);
  const value = reduced ? 0.5 : p;
  return (
    <EngineCard entry={entry} mode="scroll" accent={params.color ?? "#a78bfa"}>
      <div ref={ref} className="relative h-16 w-24 overflow-hidden rounded-lg border border-white/10" style={{ background: "#0d0f1a" }}>
        <div
          className="absolute inset-x-2 top-2 rounded bg-white/10 py-1 text-center text-[9px] font-bold uppercase tracking-wider text-white/70"
          style={{ borderBottom: `2px solid ${params.color ?? "#a78bfa"}` }}
        >
          pinned
        </div>
        <div className="absolute inset-x-0 bottom-0 top-9 flex flex-col gap-1 overflow-hidden px-2" style={{ transform: `translateY(${-value * 24}px)` }}>
          {[0, 1, 2].map((i) => (
            <span key={i} className="h-3 rounded" style={{ background: `color-mix(in srgb, ${params.color ?? "#a78bfa"} ${30 + i * 15}%, transparent)` }} />
          ))}
        </div>
      </div>
    </EngineCard>
  );
}

/** A short TOC where the active item tracks progress. */
export function ScrollSpyEngine({ entry, params }: EngineProps) {
  const { ref, inView } = useInView<HTMLDivElement>();
  const reduced = useReducedMotion();
  const p = useAutoProgress(2400, inView && !reduced);
  const active = Math.min(2, Math.floor((reduced ? 0.5 : p) * 3));
  return (
    <EngineCard entry={entry} mode="scroll" accent={params.color ?? "#a78bfa"}>
      <div ref={ref} className="flex w-24 flex-col gap-1.5">
        {["Intro", "Details", "Summary"].map((label, i) => (
          <div key={label} className="flex items-center gap-1.5 text-[9px] font-semibold" style={{ color: active === i ? params.color ?? "#a78bfa" : "rgba(255,255,255,0.3)" }}>
            <span className="h-1.5 w-1.5 rounded-full" style={{ background: active === i ? params.color ?? "#a78bfa" : "rgba(255,255,255,0.2)" }} />
            {label}
          </div>
        ))}
      </div>
    </EngineCard>
  );
}

/** Discrete sections snapping into place — a stepped highlight, not a continuous scrub. */
export function ScrollSnapEngine({ entry, params }: EngineProps) {
  const { ref, inView } = useInView<HTMLDivElement>();
  const reduced = useReducedMotion();
  const on = useAutoToggle(900, inView && !reduced);
  const active = on ? 1 : 0;
  return (
    <EngineCard entry={entry} mode="scroll" accent={params.color ?? "#a78bfa"}>
      <div ref={ref} className="flex w-24 flex-col gap-1">
        {[0, 1].map((i) => (
          <div
            key={i}
            className="h-6 rounded transition-all duration-300"
            style={{
              background: active === i ? (params.color ?? "#a78bfa") : "rgba(255,255,255,0.08)",
              transform: active === i ? "scale(1.04)" : "scale(1)",
            }}
          />
        ))}
      </div>
    </EngineCard>
  );
}

/** Up/down arrow flips based on simulated scroll direction. */
export function ScrollDirectionEngine({ entry, params }: EngineProps) {
  const { ref, inView } = useInView<HTMLDivElement>();
  const reduced = useReducedMotion();
  const down = useAutoToggle(1200, inView && !reduced);
  return (
    <EngineCard entry={entry} mode="scroll" accent={params.color ?? "#a78bfa"}>
      <div ref={ref} className="flex flex-col items-center gap-1">
        <svg
          viewBox="0 0 24 24"
          className="h-8 w-8 transition-transform duration-300"
          style={{ transform: down ? "rotate(0deg)" : "rotate(180deg)", color: params.color ?? "#a78bfa" }}
          fill="none"
          stroke="currentColor"
          strokeWidth="2.5"
        >
          <path d="M12 4v16M6 14l6 6 6-6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        <span className="text-[9px] font-semibold uppercase tracking-wider text-white/40">{down ? "down" : "up"}</span>
      </div>
    </EngineCard>
  );
}

/** Section background swaps theme as progress crosses the midpoint. */
export function ScrollThemeSwapEngine({ entry, params }: EngineProps) {
  const { ref, inView } = useInView<HTMLDivElement>();
  const reduced = useReducedMotion();
  const on = useAutoToggle(1500, inView && !reduced);
  return (
    <EngineCard entry={entry} mode="scroll" accent={params.color ?? "#a78bfa"}>
      <div
        ref={ref}
        className="flex h-16 w-24 items-center justify-center rounded-lg text-[9px] font-bold uppercase tracking-wider transition-colors duration-700"
        style={{ background: on ? "#0d0f1a" : (params.color ?? "#a78bfa"), color: on ? (params.color ?? "#a78bfa") : "#050608" }}
      >
        {on ? "dark section" : "light section"}
      </div>
    </EngineCard>
  );
}

/** A dot travels an SVG path via CSS offset-path, progress-driven. */
export function ScrollPathFollowEngine({ entry, params }: EngineProps) {
  const { ref, inView } = useInView<HTMLDivElement>();
  const reduced = useReducedMotion();
  const p = useAutoProgress(2200, inView && !reduced);
  const value = reduced ? 0.5 : p;
  return (
    <EngineCard entry={entry} mode="scroll" accent={params.color ?? "#a78bfa"}>
      <div ref={ref} className="relative h-16 w-24">
        <svg viewBox="0 0 100 40" className="absolute inset-0 h-full w-full">
          <path d="M4 34 Q 30 4 50 20 T 96 8" fill="none" stroke="rgba(255,255,255,0.15)" strokeWidth="2" />
        </svg>
        <span
          className="absolute h-2.5 w-2.5 rounded-full"
          style={{
            background: params.color ?? "#a78bfa",
            offsetPath: "path('M4 34 Q 30 4 50 20 T 96 8')",
            offsetDistance: `${value * 100}%`,
            boxShadow: `0 0 8px ${params.color ?? "#a78bfa"}`,
          }}
        />
      </div>
    </EngineCard>
  );
}

/** Cycles through a short drawn frame sequence — a canvas frame-scrub, honestly simplified. */
export function ScrollFrameSequenceEngine({ entry, params }: EngineProps) {
  const { ref, inView } = useInView<HTMLDivElement>();
  const reduced = useReducedMotion();
  const p = useAutoProgress(1800, inView && !reduced);
  const frame = Math.min(3, Math.floor((reduced ? 0.5 : p) * 4));
  return (
    <EngineCard entry={entry} mode="scroll" accent={params.color ?? "#a78bfa"}>
      <div ref={ref} className="flex h-16 w-24 items-center justify-center rounded-lg" style={{ background: "#0d0f1a" }}>
        <div className="flex gap-1">
          {[0, 1, 2, 3].map((i) => (
            <span
              key={i}
              className="h-6 w-3 rounded-sm transition-all duration-150"
              style={{
                background: i === frame ? (params.color ?? "#a78bfa") : "rgba(255,255,255,0.1)",
                transform: i === frame ? "scaleY(1.15)" : "scaleY(1)",
              }}
            />
          ))}
        </div>
      </div>
    </EngineCard>
  );
}

/** Two dots race down a track — one jumps (raw scroll), one lerps (smooth-scroll library). */
export function ScrollSmoothLibEngine({ entry, params }: EngineProps) {
  const { ref, inView } = useInView<HTMLDivElement>();
  const reduced = useReducedMotion();
  const p = useAutoProgress(2000, inView && !reduced);
  const raw = reduced ? 0.5 : p;
  const [smooth, setSmooth] = useState(0);
  useEffect(() => {
    setSmooth((s) => s + (raw - s) * 0.12);
  }, [raw]);
  return (
    <EngineCard entry={entry} mode="scroll" accent={params.color ?? "#a78bfa"}>
      <div ref={ref} className="flex w-24 flex-col gap-3">
        <div className="relative h-1.5 rounded-full bg-white/10">
          <span className="absolute top-1/2 h-2.5 w-2.5 -translate-y-1/2 rounded-full bg-white/40" style={{ left: `${raw * 92}%` }} />
        </div>
        <div className="relative h-1.5 rounded-full bg-white/10">
          <span
            className="absolute top-1/2 h-2.5 w-2.5 -translate-y-1/2 rounded-full"
            style={{ left: `${smooth * 92}%`, background: params.color ?? "#a78bfa", boxShadow: `0 0 6px ${params.color ?? "#a78bfa"}` }}
          />
        </div>
      </div>
    </EngineCard>
  );
}

/** Items orbiting with depth (scale by angle) — globes, orbit tiles, depth loops. */
export function ScrollDepthLoopEngine({ entry, params }: EngineProps) {
  const { ref, inView } = useInView<HTMLDivElement>();
  const reduced = useReducedMotion();
  const p = useAutoProgress(3200, inView && !reduced);
  const angle = (reduced ? 0.5 : p) * Math.PI * 2;
  const items = [0, 1, 2, 3];
  return (
    <EngineCard entry={entry} mode="auto" accent={params.color ?? "#a78bfa"}>
      <div ref={ref} className="relative h-16 w-16">
        {items.map((i) => {
          const a = angle + (i / items.length) * Math.PI * 2;
          const depth = (Math.cos(a) + 1) / 2;
          return (
            <span
              key={i}
              className="absolute left-1/2 top-1/2 rounded-full"
              style={{
                width: `${6 + depth * 6}px`,
                height: `${6 + depth * 6}px`,
                background: params.color ?? "#a78bfa",
                opacity: 0.4 + depth * 0.6,
                transform: `translate(-50%, -50%) translate(${Math.sin(a) * 24}px, ${depth * 4 - 10}px)`,
              }}
            />
          );
        })}
      </div>
    </EngineCard>
  );
}

/** Fills a track (bar/dots) to progress — back-to-top, progress bars, step dots. */
export function ProgressTrackEngine({ entry, params }: EngineProps) {
  const { ref, inView } = useInView<HTMLDivElement>();
  const reduced = useReducedMotion();
  const p = useAutoProgress(2200, inView && !reduced);
  const value = reduced ? 0.6 : p;
  return (
    <EngineCard entry={entry} mode="scroll" accent={params.color ?? "#a78bfa"}>
      <div ref={ref} className="w-24">
        <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/10">
          <span className="block h-full rounded-full" style={{ width: `${value * 100}%`, background: params.color ?? "#a78bfa" }} />
        </div>
        <p className="mt-2 text-center text-[10px] font-bold tabular-nums" style={{ color: params.color ?? "#a78bfa" }}>
          {Math.round(value * 100)}%
        </p>
      </div>
    </EngineCard>
  );
}

/** Real GSAP Flip: click reflows a 4-cell grid between two layouts. */
export function FlipLayoutEngine({ entry, params }: EngineProps) {
  const { ref, inView } = useInView<HTMLDivElement>();
  const reduced = useReducedMotion();
  const gridRef = useRef<HTMLDivElement>(null);
  const [wide, setWide] = useState(false);

  const toggle = () => {
    const grid = gridRef.current;
    if (!grid || !inView) {
      setWide((w) => !w);
      return;
    }
    registerGsap();
    const state = Flip.getState(grid.children);
    setWide((w) => !w);
    requestAnimationFrame(() => {
      Flip.from(state, { duration: reduced ? 0 : 0.45, ease: "power2.inOut" });
    });
  };

  return (
    <EngineCard entry={entry} mode="click" accent={params.color ?? "#85c918"}>
      <button
        type="button"
        onClick={toggle}
        ref={ref as unknown as React.RefObject<HTMLButtonElement>}
        className={`grid gap-1 ${wide ? "grid-cols-4" : "grid-cols-2"}`}
      >
        <div ref={gridRef} className={`col-span-full grid gap-1 ${wide ? "grid-cols-4" : "grid-cols-2"}`}>
          {[0, 1, 2, 3].map((i) => (
            <span key={i} className="h-6 w-6 rounded" style={{ background: `color-mix(in srgb, ${params.color ?? "#85c918"} ${40 + i * 15}%, transparent)` }} />
          ))}
        </div>
      </button>
    </EngineCard>
  );
}

/** Static CSS-columns masonry — no JS, per the real entry. */
export function MasonryStaticEngine({ entry, params }: EngineProps) {
  const heights = [22, 34, 16, 28];
  return (
    <EngineCard entry={entry} mode="auto" accent={params.color ?? "#85c918"}>
      <div className="w-20" style={{ columnCount: 2, columnGap: "4px" }}>
        {heights.map((h, i) => (
          <span
            key={i}
            className="mb-1 block break-inside-avoid rounded"
            style={{ height: `${h}px`, background: `color-mix(in srgb, ${params.color ?? "#85c918"} ${35 + i * 15}%, transparent)` }}
          />
        ))}
      </div>
    </EngineCard>
  );
}
