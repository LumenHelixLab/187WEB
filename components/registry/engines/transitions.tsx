"use client";

import { useInView, useReducedMotion } from "@/components/demo-lab/kit";
import { EngineCard } from "@/components/registry/EngineCard";
import { useAutoProgress, useAutoToggle, type EngineProps } from "./types";

export function CrossfadeEngine({ entry, params }: EngineProps) {
  const { ref, inView } = useInView<HTMLDivElement>();
  const reduced = useReducedMotion();
  const on = useAutoToggle(1400, inView && !reduced);
  const c1 = params.color ?? "#85c918";
  const c2 = params.color2 ?? "#22d3ee";
  return (
    <EngineCard entry={entry} mode="auto" accent={c1}>
      <div ref={ref} className="relative h-16 w-16 overflow-hidden rounded-lg">
        <span className="absolute inset-0 transition-opacity duration-700" style={{ background: c1, opacity: on ? 0 : 1 }} />
        <span className="absolute inset-0 transition-opacity duration-700" style={{ background: c2, opacity: on ? 1 : 0 }} />
      </div>
    </EngineCard>
  );
}

export function SlideSwapEngine({ entry, params }: EngineProps) {
  const { ref, inView } = useInView<HTMLDivElement>();
  const reduced = useReducedMotion();
  const on = useAutoToggle(1400, inView && !reduced);
  const dir = params.direction === "up" || params.direction === "down" ? "y" : "x";
  const sign = params.direction === "left" || params.direction === "up" ? -1 : 1;
  const offset = on ? 0 : 40 * sign;
  return (
    <EngineCard entry={entry} mode="auto" accent={params.color ?? "#85c918"}>
      <div ref={ref} className="relative h-16 w-24 overflow-hidden rounded-lg" style={{ background: "#111524" }}>
        <span
          className="absolute inset-2 rounded transition-transform duration-500"
          style={{
            background: params.color ?? "#85c918",
            transform: dir === "x" ? `translateX(${offset}px)` : `translateY(${offset}px)`,
            opacity: on ? 1 : 0.15,
          }}
        />
      </div>
    </EngineCard>
  );
}

export function ClipWipeEngine({ entry, params }: EngineProps) {
  const { ref, inView } = useInView<HTMLDivElement>();
  const reduced = useReducedMotion();
  const p = useAutoProgress(2200, inView && !reduced);
  const value = reduced ? 0.6 : p;
  const dir = params.direction ?? "left";
  const clip =
    dir === "radial"
      ? `circle(${value * 75}% at 50% 50%)`
      : dir === "up" || dir === "down"
        ? `inset(${dir === "up" ? (1 - value) * 100 : 0}% 0 ${dir === "down" ? (1 - value) * 100 : 0}% 0)`
        : `inset(0 ${dir === "left" ? (1 - value) * 100 : 0}% 0 ${dir === "right" ? (1 - value) * 100 : 0}%)`;
  return (
    <EngineCard entry={entry} mode="auto" accent={params.color ?? "#85c918"}>
      <div ref={ref} className="relative h-16 w-24 overflow-hidden rounded-lg" style={{ background: "#111524" }}>
        <span className="absolute inset-0" style={{ background: params.color ?? "#85c918", clipPath: clip }} />
      </div>
    </EngineCard>
  );
}

export function PixelDissolveEngine({ entry, params }: EngineProps) {
  const { ref, inView } = useInView<HTMLDivElement>();
  const reduced = useReducedMotion();
  const p = useAutoProgress(2200, inView && !reduced);
  const value = reduced ? 0.4 : p;
  const px = 1 + value * 18;
  return (
    <EngineCard entry={entry} mode="auto" accent={params.color ?? "#85c918"}>
      <div ref={ref} className="relative h-16 w-24 overflow-hidden rounded-lg" style={{ background: "#111524" }}>
        <div
          className="absolute inset-2 rounded"
          style={{
            background: `linear-gradient(135deg, ${params.color ?? "#85c918"}, ${params.color2 ?? "#22d3ee"})`,
            filter: `blur(${value * 2}px)`,
            imageRendering: "pixelated",
            backgroundSize: `${px}px ${px}px`,
            opacity: 1 - value * 0.3,
          }}
        />
      </div>
    </EngineCard>
  );
}

export function StrokeDrawEngine({ entry, params }: EngineProps) {
  const { ref, inView } = useInView<HTMLDivElement>();
  const reduced = useReducedMotion();
  const p = useAutoProgress(1800, inView && !reduced);
  const value = reduced ? 0.7 : p;
  const len = 140;
  return (
    <EngineCard entry={entry} mode="auto" accent={params.color ?? "#85c918"}>
      <div ref={ref}>
      <svg viewBox="0 0 100 40" className="h-14 w-24">
        <path
          d="M4 30 Q 25 6 50 22 T 96 12"
          fill="none"
          stroke={params.color ?? "#85c918"}
          strokeWidth="3"
          strokeLinecap="round"
          strokeDasharray={len}
          strokeDashoffset={len * (1 - value)}
        />
      </svg>
      </div>
    </EngineCard>
  );
}

export function GlassStaticEngine({ entry, params }: EngineProps) {
  const { ref } = useInView<HTMLDivElement>();
  return (
    <EngineCard entry={entry} mode="hover" accent={params.color ?? "#85c918"}>
      <div
        ref={ref}
        className="relative flex h-16 w-24 items-center justify-center overflow-hidden rounded-lg"
        style={{ background: `linear-gradient(135deg, ${params.color ?? "#85c918"}, #f472b6, #22d3ee)` }}
      >
        <div className="absolute inset-2 rounded-lg border border-white/25 bg-white/10 backdrop-blur-md transition-all duration-300 group-hover:bg-white/20" />
      </div>
    </EngineCard>
  );
}
