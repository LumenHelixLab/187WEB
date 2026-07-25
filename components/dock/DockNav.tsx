"use client";

import { DOCK_NAV, type DockModuleId } from "@/lib/dock/types";

type DockNavProps = {
  active: DockModuleId;
  onSelect: (id: DockModuleId) => void;
};

export function DockNav({ active, onSelect }: DockNavProps) {
  return (
    <nav
      aria-label="Dock modules"
      className="flex gap-1 overflow-x-auto border-b border-[#4a4a4a] bg-[#0c0c0c] p-2 lg:flex-col lg:overflow-y-auto lg:border-b-0 lg:border-r"
    >
      {DOCK_NAV.map((item) => {
        const isActive = item.id === active;
        return (
          <button
            key={item.id}
            type="button"
            onClick={() => onSelect(item.id)}
            aria-current={isActive ? "page" : undefined}
            className={`shrink-0 rounded-md border px-3 py-2 text-left transition-colors lg:w-full ${
              isActive
                ? "border-[#39ff14] bg-[#39ff14]/10 text-[#39ff14]"
                : "border-transparent text-[#8a8a8a] hover:border-[#4a4a4a] hover:text-white"
            }`}
          >
            <span className="block font-mono text-[11px] font-bold uppercase tracking-wider">
              {item.label}
            </span>
            <span className="mt-0.5 hidden font-mono text-[10px] text-[#4a4a4a] lg:block">
              {item.blurb}
            </span>
          </button>
        );
      })}
    </nav>
  );
}
