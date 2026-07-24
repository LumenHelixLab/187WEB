"use client";

import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from "react";
import { gsap, registerGsap } from "@/lib/motion/gsap";
import { useInView } from "@/components/demo-lab/kit";
import { EngineCard } from "@/components/registry/EngineCard";
import type { EngineProps } from "./types";

/** Real pointer-drag: card follows the pointer, snaps back or "flings" past a threshold. */
export function DragDeckSwipeEngine({ entry, params }: EngineProps) {
  const { ref } = useInView<HTMLDivElement>();
  const cardRef = useRef<HTMLDivElement>(null);
  const dragging = useRef(false);
  const startX = useRef(0);
  const [flung, setFlung] = useState(false);

  const onDown = (e: ReactPointerEvent) => {
    dragging.current = true;
    startX.current = e.clientX;
    (e.target as HTMLElement).setPointerCapture(e.pointerId);
  };
  const onMove = (e: ReactPointerEvent) => {
    if (!dragging.current || !cardRef.current) return;
    const dx = e.clientX - startX.current;
    cardRef.current.style.transform = `translateX(${dx}px) rotate(${dx * 0.06}deg)`;
    cardRef.current.style.opacity = `${1 - Math.min(0.6, Math.abs(dx) / 200)}`;
  };
  const onUp = (e: ReactPointerEvent) => {
    if (!dragging.current || !cardRef.current) return;
    dragging.current = false;
    const dx = e.clientX - startX.current;
    if (Math.abs(dx) > 50) {
      setFlung(true);
      window.setTimeout(() => setFlung(false), 500);
    }
    cardRef.current.style.transform = "translateX(0) rotate(0)";
    cardRef.current.style.opacity = "1";
  };

  return (
    <EngineCard entry={entry} mode="drag" accent={params.color ?? "#85c918"}>
      <div ref={ref} className="relative h-16 w-24 touch-none" onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={onUp}>
        <div
          ref={cardRef}
          className="absolute inset-2 cursor-grab rounded-lg transition-transform active:cursor-grabbing"
          style={{ background: params.color ?? "#85c918", transition: "transform 250ms ease, opacity 250ms ease" }}
        />
        {flung && <span className="absolute right-1 top-1 text-[9px] font-bold text-white/60">flung!</span>}
      </div>
    </EngineCard>
  );
}

/** A lag-following dot inside the card's own bounds — magnetic/trail/coordinate cursor family. */
export function CursorFollowEngine({ entry, params }: EngineProps) {
  const { ref } = useInView<HTMLDivElement>();
  const dotRef = useRef<HTMLDivElement>(null);
  const quickX = useRef<ReturnType<typeof gsap.quickTo> | null>(null);
  const quickY = useRef<ReturnType<typeof gsap.quickTo> | null>(null);
  const [coords, setCoords] = useState({ x: 0, y: 0 });
  const showCoords = /coord/i.test(entry.command);

  useEffect(() => {
    registerGsap();
    if (!dotRef.current) return;
    quickX.current = gsap.quickTo(dotRef.current, "x", { duration: 0.35, ease: "power3.out" });
    quickY.current = gsap.quickTo(dotRef.current, "y", { duration: 0.35, ease: "power3.out" });
  }, []);

  const onMove = (e: ReactPointerEvent) => {
    const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
    const x = e.clientX - rect.left - rect.width / 2;
    const y = e.clientY - rect.top - rect.height / 2;
    quickX.current?.(x);
    quickY.current?.(y);
    if (showCoords) setCoords({ x: Math.round(e.clientX - rect.left), y: Math.round(e.clientY - rect.top) });
  };

  return (
    <EngineCard entry={entry} mode="hover" accent={params.color ?? "#85c918"}>
      <div ref={ref} className="relative h-16 w-24 overflow-hidden rounded-lg" style={{ background: "#111524" }} onPointerMove={onMove}>
        <div ref={dotRef} className="absolute left-1/2 top-1/2 h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full" style={{ background: params.color ?? "#85c918", boxShadow: `0 0 10px ${params.color ?? "#85c918"}` }} />
        {showCoords && (
          <span className="absolute bottom-1 left-1 text-[8px] font-mono text-white/50">
            {coords.x},{coords.y}
          </span>
        )}
      </div>
    </EngineCard>
  );
}

type HoverBehavior = "elastic-scale" | "rotate-icon" | "hamburger" | "skew-reveal" | "tilt-bounce" | "morph-bubble" | "scale-glow";

function detectHoverBehavior(command: string): HoverBehavior {
  if (/hamburger|burger/i.test(command)) return "hamburger";
  if (/rotateicon|rotate-icon/i.test(command)) return "rotate-icon";
  if (/slnt|skew|dirbtn|dirhover/i.test(command)) return "skew-reveal";
  if (/tiltbounce|tilt/i.test(command)) return "tilt-bounce";
  if (/bubble/i.test(command)) return "morph-bubble";
  if (/elastic|dropstack|dropcards|stackbounce/i.test(command)) return "elastic-scale";
  return "scale-glow";
}

/** One button, several real hover behaviors chosen by keyword — elastic scale, icon spin, hamburger morph, skew reveal, tilt+bounce, bubble morph. */
export function HoverMicroEngine({ entry, params }: EngineProps) {
  const { ref } = useInView<HTMLDivElement>();
  const behavior = detectHoverBehavior(entry.command);
  const color = params.color ?? "#85c918";

  if (behavior === "hamburger") {
    return (
      <EngineCard entry={entry} mode="hover" accent={color}>
        <div ref={ref} className="group flex h-10 w-10 flex-col items-center justify-center gap-1.5">
          <span className="h-0.5 w-6 rounded-full transition-transform duration-300 group-hover:translate-y-2 group-hover:rotate-45" style={{ background: color }} />
          <span className="h-0.5 w-6 rounded-full transition-opacity duration-200 group-hover:opacity-0" style={{ background: color }} />
          <span className="h-0.5 w-6 rounded-full transition-transform duration-300 group-hover:-translate-y-2 group-hover:-rotate-45" style={{ background: color }} />
        </div>
      </EngineCard>
    );
  }
  if (behavior === "rotate-icon") {
    return (
      <EngineCard entry={entry} mode="hover" accent={color}>
        <div ref={ref} className="group flex h-12 w-12 items-center justify-center rounded-full" style={{ background: `color-mix(in srgb, ${color} 15%, transparent)` }}>
          <svg viewBox="0 0 24 24" className="h-6 w-6 transition-transform duration-500 group-hover:rotate-[360deg]" fill="none" stroke={color} strokeWidth="2.5">
            <path d="M21 12a9 9 0 1 1-3-6.7M21 3v6h-6" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>
      </EngineCard>
    );
  }
  if (behavior === "skew-reveal") {
    return (
      <EngineCard entry={entry} mode="hover" accent={color}>
        <button ref={ref as unknown as React.RefObject<HTMLButtonElement>} type="button" className="group relative h-9 w-24 overflow-hidden rounded-lg border" style={{ borderColor: color }}>
          <span className="absolute inset-0 origin-left scale-x-0 transition-transform duration-300 group-hover:scale-x-100" style={{ background: color, transform: "skewX(-12deg)" }} />
          <span className="relative z-10 flex h-full items-center justify-center text-[10px] font-bold text-white">hover</span>
        </button>
      </EngineCard>
    );
  }
  if (behavior === "tilt-bounce") {
    return (
      <EngineCard entry={entry} mode="hover" accent={color}>
        <div
          ref={ref}
          className="h-10 w-10 rounded-xl transition-transform duration-300 [transform-style:preserve-3d] hover:[transform:perspective(300px)_rotateX(8deg)_rotateY(-8deg)_scale(1.08)]"
          style={{ background: color }}
        />
      </EngineCard>
    );
  }
  if (behavior === "morph-bubble") {
    return (
      <EngineCard entry={entry} mode="hover" accent={color}>
        <div ref={ref} className="group flex h-10 w-10 items-center justify-center">
          <svg viewBox="0 0 24 24" className="h-8 w-8 transition-transform duration-300 group-hover:scale-110" fill="none" stroke={color} strokeWidth="2.5">
            <path className="transition-all duration-300 group-hover:opacity-0" d="M5 12h14M13 6l6 6-6 6" strokeLinecap="round" strokeLinejoin="round" />
            <rect className="opacity-0 transition-opacity duration-300 group-hover:opacity-100" x="4" y="6" width="16" height="10" rx="3" />
          </svg>
        </div>
      </EngineCard>
    );
  }
  if (behavior === "elastic-scale") {
    return (
      <EngineCard entry={entry} mode="hover" accent={color}>
        <div ref={ref} className="h-10 w-10 rounded-xl transition-transform duration-300 ease-[cubic-bezier(0.68,-0.6,0.32,1.6)] hover:scale-125" style={{ background: color }} />
      </EngineCard>
    );
  }
  return (
    <EngineCard entry={entry} mode="hover" accent={color}>
      <div ref={ref} className="h-10 w-10 rounded-xl transition-all duration-300 hover:scale-110" style={{ background: color, boxShadow: `0 0 0px ${color}` }} />
    </EngineCard>
  );
}

/** Apple-dock-style proximity scaling row — distance to pointer maps to scale. */
export function ProximityGridEngine({ entry, params }: EngineProps) {
  const { ref } = useInView<HTMLDivElement>();
  const areaRef = useRef<HTMLDivElement>(null);
  const [scales, setScales] = useState<number[]>(Array(6).fill(1));

  const onMove = (e: ReactPointerEvent) => {
    const area = areaRef.current;
    if (!area) return;
    const items = Array.from(area.querySelectorAll<HTMLElement>("[data-dock-item]"));
    const next = items.map((item) => {
      const r = item.getBoundingClientRect();
      const cx = r.left + r.width / 2;
      const d = Math.abs(e.clientX - cx);
      return Math.max(1, 1.7 - d / 40);
    });
    setScales(next);
  };
  const reset = () => setScales(Array(6).fill(1));

  return (
    <EngineCard entry={entry} mode="hover" accent={params.color ?? "#2dd4bf"}>
      <div ref={ref} className="w-full">
        <div ref={areaRef} onPointerMove={onMove} onPointerLeave={reset} className="flex items-end justify-center gap-1.5 px-2 py-2">
          {scales.map((s, i) => (
            <span
              key={i}
              data-dock-item
              className="h-6 w-6 rounded-lg transition-transform duration-100"
              style={{ background: params.color ?? "#2dd4bf", transform: `scale(${s})`, transformOrigin: "bottom" }}
            />
          ))}
        </div>
      </div>
    </EngineCard>
  );
}
