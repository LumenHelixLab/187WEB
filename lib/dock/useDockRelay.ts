"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { CompilePayloadSchema, type CompilePayload } from "@/lib/187ai-eye/types";
import { isCompileLike, parseIrcMessage, type IrcMessage } from "./types";

const DEFAULT_RELAY = "http://localhost:18780";
const MAX_LOCAL_BUFFER = 400;

export type DockRelayState = {
  connected: boolean;
  relayBase: string;
  compile: CompilePayload | null;
  lines: IrcMessage[];
  sendIrc: (args: { channel: string; text: string; nick?: string; kind?: string }) => Promise<boolean>;
};

function parseCompile(data: unknown): CompilePayload | null {
  const parsed = CompilePayloadSchema.safeParse(data);
  return parsed.success ? parsed.data : null;
}

export function useDockRelay(initialRelay?: string): DockRelayState {
  const relayBase = initialRelay ?? DEFAULT_RELAY;
  const [connected, setConnected] = useState(false);
  const [compile, setCompile] = useState<CompilePayload | null>(null);
  const [lines, setLines] = useState<IrcMessage[]>([]);
  const gotLiveRef = useRef(false);

  const pushLine = useCallback((msg: IrcMessage) => {
    setLines((prev) => {
      const next = [...prev, msg];
      return next.length > MAX_LOCAL_BUFFER ? next.slice(-MAX_LOCAL_BUFFER) : next;
    });
  }, []);

  const applyEvent = useCallback(
    (raw: unknown) => {
      if (!raw || typeof raw !== "object") return;
      const irc = parseIrcMessage(raw);
      if (irc) {
        pushLine(irc);
        return;
      }
      if (isCompileLike(raw)) {
        const next = parseCompile(raw);
        if (next) setCompile(next);
      }
    },
    [pushLine],
  );

  useEffect(() => {
    let cancelled = false;
    gotLiveRef.current = false;
    const ac = new AbortController();

    // History first (best-effort), then last compile snapshot, then live SSE.
    fetch(`${relayBase}/irc/history?limit=200`, { signal: ac.signal })
      .then((r) => r.json())
      .then((d: { lines?: unknown[] }) => {
        if (cancelled || !Array.isArray(d.lines)) return;
        const parsed = d.lines
          .map((l) => parseIrcMessage(l))
          .filter((m): m is IrcMessage => Boolean(m));
        if (parsed.length) setLines(parsed.slice(-MAX_LOCAL_BUFFER));
      })
      .catch(() => {});

    fetch(`${relayBase}/last`, { signal: ac.signal })
      .then((r) => r.json())
      .then((d) => {
        if (cancelled || gotLiveRef.current) return;
        if (d?.status === "empty") return;
        applyEvent(d?.type ? d : { type: "compile", ...d });
      })
      .catch(() => {});

    const es = new EventSource(`${relayBase}/events`);
    es.onopen = () => {
      if (!cancelled) setConnected(true);
    };
    es.onerror = () => {
      if (!cancelled) setConnected(false);
    };
    es.onmessage = (e) => {
      if (cancelled) return;
      try {
        gotLiveRef.current = true;
        applyEvent(JSON.parse(e.data));
      } catch {
        /* ignore malformed */
      }
    };

    return () => {
      cancelled = true;
      ac.abort();
      es.close();
    };
  }, [relayBase, applyEvent]);

  const sendIrc = useCallback(
    async (args: { channel: string; text: string; nick?: string; kind?: string }) => {
      const text = args.text.trim();
      if (!text) return false;
      try {
        const res = await fetch(`${relayBase}/irc/message`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            channel: args.channel,
            text,
            nick: args.nick ?? "operator",
            kind: args.kind ?? "chat",
          }),
        });
        if (!res.ok) return false;
        // Optimistic line if SSE is slow; de-dupe by ts+text is overkill — server will rebroadcast.
        return true;
      } catch {
        return false;
      }
    },
    [relayBase],
  );

  return { connected, relayBase, compile, lines, sendIrc };
}
