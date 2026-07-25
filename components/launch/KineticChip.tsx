"use client";

import Link from "next/link";
import { useCallback, useRef, type MouseEvent } from "react";
import { gsap, registerGsap } from "@/lib/motion/gsap";
import { useReducedMotion } from "@/lib/motion/useReducedMotion";

type KineticChipProps = {
  href: string;
  label: string;
  /** CSS color for glow / border accent */
  color?: string;
  className?: string;
  title?: string;
};

/**
 * Small equal-weight portal CTA — magnetic hover on pointer-fine devices.
 * Reduced-motion: static chip with focus ring only.
 */
export function KineticChip({
  href,
  label,
  color = "#39FF14",
  className = "",
  title,
}: KineticChipProps) {
  const ref = useRef<HTMLAnchorElement>(null);
  const reduced = useReducedMotion();

  const onMove = useCallback(
    (e: MouseEvent<HTMLAnchorElement>) => {
      if (reduced || !ref.current) return;
      if (window.matchMedia("(pointer: fine)").matches === false) return;
      registerGsap();
      const el = ref.current;
      const r = el.getBoundingClientRect();
      const x = e.clientX - r.left - r.width / 2;
      const y = e.clientY - r.top - r.height / 2;
      gsap.to(el, { x: x * 0.18, y: y * 0.18, duration: 0.25, ease: "power2.out" });
    },
    [reduced],
  );

  const onLeave = useCallback(() => {
    if (reduced || !ref.current) return;
    registerGsap();
    gsap.to(ref.current, { x: 0, y: 0, duration: 0.4, ease: "elastic.out(1, 0.45)" });
  }, [reduced]);

  return (
    <Link
      ref={ref}
      href={href}
      title={title}
      onMouseMove={onMove}
      onMouseLeave={onLeave}
      className={`inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full border border-white/12 bg-white/[0.04] px-3.5 py-2 font-mono text-[11px] font-semibold uppercase tracking-wider text-white/80 transition will-change-transform hover:border-white/30 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#39FF14] ${className}`}
      style={{
        boxShadow: `0 0 0 1px ${color}22, 0 8px 24px -12px ${color}44`,
      }}
    >
      <span className="mr-1.5 h-1.5 w-1.5 shrink-0 rounded-full" style={{ backgroundColor: color }} aria-hidden />
      {label}
    </Link>
  );
}
