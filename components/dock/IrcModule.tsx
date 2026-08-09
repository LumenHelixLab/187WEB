"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { DOCK_CHANNELS, type IrcMessage } from "@/lib/dock/types";

type IrcModuleProps = {
  lines: IrcMessage[];
  connected: boolean;
  onSend: (args: { channel: string; text: string }) => Promise<boolean>;
};

const KIND_CLASS: Record<string, string> = {
  chat: "text-[#cccccc]",
  status: "text-[#8a8a8a]",
  error: "text-[#ff6b6b]",
  hitl: "text-[#fbbf24]",
  academy: "text-[#60a5fa]",
  system: "text-[#39ff14]",
};

export function IrcModule({ lines, connected, onSend }: IrcModuleProps) {
  const [channel, setChannel] = useState<string>("#general");
  const [draft, setDraft] = useState("");
  const [sending, setSending] = useState(false);
  const [sendError, setSendError] = useState<string | null>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const filtered = useMemo(
    () => lines.filter((l) => l.channel === channel),
    [lines, channel],
  );

  // Keep scrolled to bottom when new lines arrive for the active channel.
  useEffect(() => {
    const el = listRef.current;
    if (!el) return;
    el.scrollTop = el.scrollHeight;
  }, [filtered.length, channel]);

  const submit = async () => {
    const text = draft.trim();
    if (!text || sending) return;
    setSending(true);
    setSendError(null);
    const ok = await onSend({ channel, text });
    setSending(false);
    if (ok) {
      setDraft("");
      inputRef.current?.focus();
    } else {
      setDraft("");
      setSendError(
        connected
          ? "Send failed — queued for retry."
          : "Relay offline — queued; syncs when the relay returns.",
      );
    }
  };

  return (
    <div className="flex h-full min-h-[28rem] flex-col rounded-lg border border-[#4a4a4a] bg-[#0c0c0c]">
      <header className="flex flex-wrap items-center gap-2 border-b border-[#4a4a4a] px-3 py-2">
        <h2 className="font-mono text-[11px] uppercase tracking-[0.15em] text-[#39ff14]">
          IRC · Inter-agent Relay Channel
        </h2>
        <span className="font-mono text-[10px] text-[#4a4a4a]">
          {filtered.length} lines in {channel}
        </span>
      </header>

      <div className="flex min-h-0 flex-1 flex-col sm:flex-row">
        <div
          role="tablist"
          aria-label="IRC channels"
          className="flex shrink-0 gap-1 overflow-x-auto border-b border-[#4a4a4a] p-2 sm:w-36 sm:flex-col sm:overflow-y-auto sm:border-b-0 sm:border-r"
        >
          {DOCK_CHANNELS.map((ch) => {
            const count = lines.filter((l) => l.channel === ch).length;
            const active = ch === channel;
            return (
              <button
                key={ch}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setChannel(ch)}
                className={`rounded px-2 py-1.5 text-left font-mono text-[11px] ${
                  active ? "bg-[#39ff14]/15 text-[#39ff14]" : "text-[#8a8a8a] hover:text-white"
                }`}
              >
                {ch}
                {count > 0 && (
                  <span className="ml-1 tabular-nums text-[10px] opacity-60">{count}</span>
                )}
              </button>
            );
          })}
        </div>

        <div className="flex min-h-0 min-w-0 flex-1 flex-col">
          <div
            ref={listRef}
            className="max-h-[min(50vh,28rem)] flex-1 overflow-y-auto p-3 font-mono text-[11px] leading-relaxed sm:max-h-none"
            role="log"
            aria-live="polite"
            aria-relevant="additions"
          >
            {filtered.length === 0 ? (
              <p className="text-[#4a4a4a]">
                No messages in {channel}.{" "}
                {connected
                  ? "Say something below, or wait for compile / agent events."
                  : "Start the dock relay to sync history and live traffic."}
              </p>
            ) : (
              filtered.map((line, i) => {
                const t = line.ts ? new Date(line.ts) : null;
                const time =
                  t && !Number.isNaN(t.getTime())
                    ? t.toLocaleTimeString(undefined, { hour: "2-digit", minute: "2-digit", second: "2-digit" })
                    : "--:--:--";
                const cls = KIND_CLASS[line.kind ?? "chat"] ?? KIND_CLASS.chat;
                return (
                  <div key={`${line.ts}-${line.nick}-${i}`} className={`mb-1 break-words ${cls}`}>
                    <span className="text-[#4a4a4a]">{time}</span>{" "}
                    <span className="text-[#39ff14]">&lt;{line.nick}&gt;</span> {line.text}
                  </div>
                );
              })
            )}
          </div>

          <form
            className="flex flex-col gap-1 border-t border-[#4a4a4a] p-2"
            onSubmit={(e) => {
              e.preventDefault();
              void submit();
            }}
          >
            <div className="flex gap-2">
              <label className="sr-only" htmlFor="dock-irc-input">
                Message to {channel}
              </label>
              <input
                id="dock-irc-input"
                ref={inputRef}
                type="text"
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                placeholder={connected ? `Message ${channel}…` : "Relay offline — message will queue + sync"}
                disabled={sending}
                autoComplete="off"
                className="min-w-0 flex-1 rounded border border-[#4a4a4a] bg-[#1a1a1a] px-3 py-2 font-mono text-xs text-white placeholder:text-[#4a4a4a] focus:border-[#39ff14] focus:outline-none"
              />
              <button
                type="submit"
                disabled={sending || !draft.trim()}
                className="rounded border border-[#39ff14] bg-[#39ff14]/10 px-4 py-2 font-mono text-[11px] font-bold uppercase tracking-wider text-[#39ff14] disabled:opacity-40"
              >
                Send
              </button>
            </div>
            {sendError && (
              <p role="alert" className="font-mono text-[10px] text-[#ff6b6b]">
                {sendError}
              </p>
            )}
          </form>
        </div>
      </div>
    </div>
  );
}
