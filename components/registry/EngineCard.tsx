"use client";

import type { ReactNode } from "react";
import type { MotionRegistryEntry } from "@/lib/motion-registry";
import type { DemoMode } from "@/components/demo-lab/kit";

/** Strips the registry's markdown backticks so the logic string reads as plain prose in a caption. */
function cleanLogic(logic: string) {
  return logic.replace(/`/g, "");
}

/**
 * Thin per-entry wrapper around the same visual language as DemoCard
 * (accent-tinted radial header, mode badge, command chip) sized for a dense
 * 207-card grid. Derives name/command/caption straight from the registry
 * entry so every one of the 29 preview engines only has to supply the
 * actual visual, not repeat boilerplate chrome.
 */
export function EngineCard({
  entry,
  mode,
  accent,
  children,
}: {
  entry: MotionRegistryEntry;
  mode: DemoMode;
  accent: string;
  children: ReactNode;
}) {
  const MODE_LABEL: Record<DemoMode, string> = {
    hover: "Hover",
    click: "Click",
    drag: "Drag",
    auto: "Live",
    scroll: "In view",
  };
  return (
    <article
      className="group flex h-full flex-col overflow-hidden rounded-2xl border border-white/10 bg-[#0A0C14] transition hover:border-white/20"
      style={{ ["--accent" as string]: accent }}
    >
      <div
        className="relative flex min-h-[9rem] items-center justify-center overflow-hidden border-b border-white/[0.06] p-4"
        style={{ background: `radial-gradient(130% 100% at 50% 0%, color-mix(in srgb, ${accent} 8%, transparent), transparent 60%), #06070c` }}
      >
        <span className="pointer-events-none absolute right-2 top-2 z-10 rounded-full border border-white/10 bg-black/40 px-2 py-0.5 text-[9px] font-semibold uppercase tracking-wider text-white/45">
          {MODE_LABEL[mode]}
        </span>
        {children}
      </div>
      <div className="flex flex-1 flex-col gap-1.5 p-4">
        <div className="flex items-baseline justify-between gap-2">
          <h3 className="text-[0.85rem] font-bold leading-tight text-white">{entry.name}</h3>
          <code
            className="shrink-0 rounded px-1.5 py-0.5 font-mono text-[10px]"
            style={{ backgroundColor: `color-mix(in srgb, ${accent} 12%, transparent)`, color: accent }}
          >
            {entry.command}
          </code>
        </div>
        <p className="text-[0.72rem] leading-relaxed text-white/45">{cleanLogic(entry.logic)}</p>
      </div>
    </article>
  );
}
