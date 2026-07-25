"use client";

import Link from "next/link";

type DockChromeProps = {
  connected: boolean;
  relayUrl: string;
  moduleLabel: string;
};

export function DockChrome({ connected, relayUrl, moduleLabel }: DockChromeProps) {
  return (
    <div className="flex flex-wrap items-center gap-2 border-b border-[#4a4a4a] bg-[#1a1a1a] px-3 py-2.5 sm:px-4">
      <span className="h-2.5 w-2.5 rounded-full bg-[#ff0000]" aria-hidden />
      <span className="h-2.5 w-2.5 rounded-full bg-[#ffbd2e]" aria-hidden />
      <span className="h-2.5 w-2.5 rounded-full bg-[#39ff14]" aria-hidden />
      <span className="ml-1 font-mono text-[11px] uppercase tracking-[0.18em] text-white">
        187<span className="text-[#39ff14]">DOCK</span>
      </span>
      <span className="hidden font-mono text-[11px] text-[#4a4a4a] sm:inline">· {moduleLabel}</span>

      <span role="status" aria-live="polite" className="ml-auto flex items-center gap-2 font-mono text-xs">
        <span
          className={`inline-block h-2 w-2 rounded-full ${connected ? "bg-[#39ff14] shadow-[0_0_8px_#39ff14]" : "bg-[#ff0000]"}`}
          aria-hidden
        />
        <span className={connected ? "text-[#39ff14]" : "text-[#ff0000]"}>
          {connected ? "live" : "offline"}
        </span>
        <span className="hidden max-w-[14rem] truncate text-[#4a4a4a] md:inline" title={relayUrl}>
          {relayUrl}
        </span>
      </span>

      <nav className="flex w-full items-center gap-3 border-t border-[#2a2a2a] pt-2 font-mono text-[10px] uppercase tracking-wider text-[#4a4a4a] sm:w-auto sm:border-0 sm:pt-0">
        <Link href="/187ai-eye" className="hover:text-[#39ff14]">
          Eye preset
        </Link>
        <Link href="/brain" className="hover:text-[#39ff14]">
          Brain
        </Link>
        <Link href="/xavier" className="hover:text-[#39ff14]">
          Xavier
        </Link>
        <Link href="/" className="hover:text-[#39ff14]">
          Home
        </Link>
      </nav>
    </div>
  );
}
