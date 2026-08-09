"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

type DockChromeProps = {
  connected: boolean;
  relayUrl: string;
  moduleLabel: string;
  /** Offline-queued sends waiting on the relay (Idea 1 outbox). */
  queuedCount?: number;
};

/**
 * Three-state link badge:
 *  - "live"    — relay SSE connected
 *  - "local"   — browser online, shell cached by the service worker, relay down
 *  - "offline" — no network at all; reads served from cache, sends queue
 */
function useLinkState(connected: boolean): "live" | "local" | "offline" {
  const [online, setOnline] = useState(true);
  useEffect(() => {
    setOnline(navigator.onLine);
    const up = () => setOnline(true);
    const down = () => setOnline(false);
    window.addEventListener("online", up);
    window.addEventListener("offline", down);
    return () => {
      window.removeEventListener("online", up);
      window.removeEventListener("offline", down);
    };
  }, []);
  if (connected) return "live";
  return online ? "local" : "offline";
}

const STATE_STYLE: Record<string, { dot: string; text: string }> = {
  live: { dot: "bg-[#39ff14] shadow-[0_0_8px_#39ff14]", text: "text-[#39ff14]" },
  local: { dot: "bg-[#ffbd2e] shadow-[0_0_8px_#ffbd2e]", text: "text-[#ffbd2e]" },
  offline: { dot: "bg-[#ff0000]", text: "text-[#ff0000]" },
};

export function DockChrome({ connected, relayUrl, moduleLabel, queuedCount = 0 }: DockChromeProps) {
  const linkState = useLinkState(connected);
  const style = STATE_STYLE[linkState];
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
        <span className={`inline-block h-2 w-2 rounded-full ${style.dot}`} aria-hidden />
        <span className={style.text}>{linkState}</span>
        {queuedCount > 0 && (
          <span
            className="rounded border border-[#ffbd2e]/40 bg-[#ffbd2e]/10 px-1.5 py-0.5 text-[10px] tabular-nums text-[#ffbd2e]"
            title={`${queuedCount} message${queuedCount === 1 ? "" : "s"} queued — will sync when the relay returns`}
          >
            {queuedCount} queued
          </span>
        )}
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
