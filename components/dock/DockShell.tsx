"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import type { DomainPack, AcademyRunEvent } from "@/lib/academy/types";
import { DOCK_NAV, type DockModuleId } from "@/lib/dock/types";
import { useDockRelay } from "@/lib/dock/useDockRelay";
import { registerDockServiceWorker } from "@/lib/pwa/register-sw";
import type { ManifestPrompt } from "@/lib/187ai-eye/types";
import { AcademyModule } from "./AcademyModule";
import { AgentsModule } from "./AgentsModule";
import { CompileModule } from "./CompileModule";
import { DockChrome } from "./DockChrome";
import { DockNav } from "./DockNav";
import { IrcModule } from "./IrcModule";
import { PlaceholderModule } from "./PlaceholderModule";

type DockShellProps = {
  manifestIndex: ManifestPrompt[];
  initialRelay?: string;
  academyPacks?: DomainPack[];
};

function isModuleId(v: string | null | undefined): v is DockModuleId {
  return Boolean(v && DOCK_NAV.some((n) => n.id === v));
}

function moduleFromLocation(): DockModuleId {
  if (typeof window === "undefined") return "irc";
  try {
    const q = new URLSearchParams(window.location.search).get("module");
    return isModuleId(q) ? q : "irc";
  } catch {
    return "irc";
  }
}

export function DockShell({
  manifestIndex,
  initialRelay,
  academyPacks = [],
}: DockShellProps) {
  const { connected, relayBase, compile, lines, queuedCount, sendIrc } = useDockRelay(initialRelay);
  const [module, setModule] = useState<DockModuleId>("irc");

  // Client-only: honor ?module= without making the route dynamic (static export / Pages).
  useEffect(() => {
    setModule(moduleFromLocation());
  }, []);

  // Offline shell (Idea 1): precache the dock so it boots with zero network.
  useEffect(() => {
    registerDockServiceWorker();
  }, []);

  const moduleMeta = useMemo(
    () => DOCK_NAV.find((n) => n.id === module) ?? DOCK_NAV[0],
    [module],
  );

  const onSelect = useCallback((id: DockModuleId) => {
    setModule(id);
    if (typeof window !== "undefined") {
      const url = new URL(window.location.href);
      url.searchParams.set("module", id);
      window.history.replaceState({}, "", url.toString());
    }
  }, []);

  const onAcademyEvent = useCallback(
    (event: AcademyRunEvent, message: string) => {
      void sendIrc({
        channel: "#academy",
        nick: "academy",
        text: message,
        kind: "academy",
      });
      if (event.outcome === "failure") {
        void sendIrc({
          channel: "#failures",
          nick: "academy",
          text: message,
          kind: "error",
        });
      }
    },
    [sendIrc],
  );

  return (
    <div className="flex min-h-screen flex-col bg-[#080808] text-[#cccccc]">
      <DockChrome
        connected={connected}
        relayUrl={relayBase}
        moduleLabel={moduleMeta.label}
        queuedCount={queuedCount}
      />

      {!connected && (
        <div className="border-b border-[#4a4a4a] bg-[#1a1a1a] px-4 py-3">
          <p className="font-mono text-xs text-white">
            Relay offline —{" "}
            <code className="rounded bg-[#2a2a2a] px-1.5 py-0.5 text-[#39ff14]">npm run dock:relay</code>{" "}
            then refresh. Catalog modules still work
            {queuedCount > 0
              ? `; ${queuedCount} message${queuedCount === 1 ? "" : "s"} queued to sync on reconnect.`
              : "; IRC sends queue locally and sync on reconnect."}
          </p>
        </div>
      )}

      <div className="flex min-h-0 flex-1 flex-col lg:flex-row">
        <DockNav active={module} onSelect={onSelect} />

        <main className="min-w-0 flex-1 overflow-y-auto p-3 sm:p-4 lg:p-6">
          <div className="mb-4">
            <h1 className="font-display text-2xl font-bold tracking-tight text-white sm:text-3xl">
              {moduleMeta.label}
            </h1>
            <p className="mt-1 font-mono text-xs text-[#4a4a4a]">{moduleMeta.blurb}</p>
          </div>

          {module === "irc" && (
            <IrcModule lines={lines} connected={connected} onSend={sendIrc} />
          )}

          {module === "agents" && (
            <AgentsModule compile={compile} manifestIndex={manifestIndex} />
          )}

          {module === "compile" && <CompileModule compile={compile} />}

          {module === "academy" && (
            <AcademyModule
              packs={academyPacks}
              connected={connected}
              onAcademyEvent={onAcademyEvent}
            />
          )}

          {module === "review" && (
            <PlaceholderModule
              title="HITL Review"
              body="Talents, skillchains, and failures will queue here for promote / reject / defer. Wire to KNOTstore ledger in Phase 4."
            />
          )}

          {module === "personas" && (
            <PlaceholderModule
              title="Persona forge"
              body="Prefab kits plus on-the-fly THREAD→CORD snapshots. Use Agents module for the current roster."
              links={[{ href: "/xavier", label: "XAVIER" }, { href: "/natasha", label: "NATASHA" }]}
            />
          )}

          {module === "xavier" && (
            <PlaceholderModule
              title="Xavier control plane"
              body="Council / brood / audit remains on the dedicated surface for now; Dock embed is Phase 6."
              links={[{ href: "/xavier", label: "Open /xavier" }]}
            />
          )}

          {module === "brain" && (
            <PlaceholderModule
              title="Local Brain"
              body="Obsidian vault links and Local Brain operator map. Full vault browser is Phase 6."
              links={[{ href: "/brain", label: "Open /brain" }]}
            />
          )}

          {module === "knot" && (
            <PlaceholderModule
              title="KNOTstore"
              body="Agential memory graph preview. Ledger types for academy runs land with Review."
              links={[{ href: "/knotstore", label: "Open /knotstore" }]}
            />
          )}

          {module === "labs" && (
            <PlaceholderModule
              title="Labs"
              body="Deep links into interactive labs — agent cockpit, motion registry, type, hero."
              links={[
                { href: "/187agent-ui", label: "187AGENT-UI" },
                { href: "/187gsap", label: "187GSAP registry" },
                { href: "/187type", label: "187TYPE" },
                { href: "/187hero", label: "187HERO" },
              ]}
            />
          )}
        </main>

        <aside className="hidden w-64 shrink-0 border-l border-[#4a4a4a] bg-[#0c0c0c] p-4 xl:block">
          <p className="font-mono text-[10px] uppercase tracking-[0.15em] text-[#4a4a4a]">Context</p>
          <dl className="mt-3 space-y-2 font-mono text-[11px]">
            <div>
              <dt className="text-[#4a4a4a]">persona</dt>
              <dd className="text-white">{compile?.persona ?? "—"}</dd>
            </div>
            <div>
              <dt className="text-[#4a4a4a]">skill</dt>
              <dd className="break-all text-white">{compile?.skill ?? "—"}</dd>
            </div>
            <div>
              <dt className="text-[#4a4a4a]">power</dt>
              <dd className="text-white">{compile?.power_mode ?? "—"}</dd>
            </div>
            <div>
              <dt className="text-[#4a4a4a]">IRC buffer</dt>
              <dd className="text-white">{lines.length} lines</dd>
            </div>
            <div>
              <dt className="text-[#4a4a4a]">relay</dt>
              <dd className={connected ? "text-[#39ff14]" : "text-[#ff0000]"}>
                {connected ? "connected" : "offline"}
              </dd>
            </div>
          </dl>
          <p className="mt-6 font-mono text-[10px] leading-relaxed text-[#4a4a4a]">
            HITL: promote paths stay explicit. Failures and rejects are stored for review — never silent
            auto-promote.
          </p>
        </aside>
      </div>
    </div>
  );
}
