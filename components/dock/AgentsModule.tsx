"use client";

import Link from "next/link";
import { useMemo } from "react";
import { AgentRail } from "@/components/187ai-eye/AgentRail";
import { buildActiveAgents } from "@/lib/187ai-eye/orchestrator";
import type { CompilePayload, ManifestPrompt } from "@/lib/187ai-eye/types";
import {
  charlotteKit,
  kaliKit,
  natashaKit,
  xavierKit,
  yelenaKit,
  type AgentKit,
} from "@/lib/agents";

const PREFAB: AgentKit[] = [charlotteKit, kaliKit, natashaKit, yelenaKit, xavierKit];

type AgentsModuleProps = {
  compile: CompilePayload | null;
  manifestIndex: ManifestPrompt[];
};

export function AgentsModule({ compile, manifestIndex }: AgentsModuleProps) {
  const agents = useMemo(() => buildActiveAgents(compile, manifestIndex), [compile, manifestIndex]);
  const charlotteActive = Boolean(compile?.observability_profile?.charlotte_crawl);

  return (
    <div className="space-y-4">
      <AgentRail agents={agents} manifestIndex={manifestIndex} charlotteActive={charlotteActive} />

      <section className="rounded-lg border border-[#4a4a4a] bg-[#1a1a1a]">
        <header className="border-b border-[#4a4a4a] px-4 py-2.5 font-mono text-[11px] uppercase tracking-[0.15em] text-[#39ff14]">
          Prefab personas
        </header>
        <ul className="grid gap-3 p-4 sm:grid-cols-2 lg:grid-cols-3">
          {PREFAB.map((kit) => (
            <li key={kit.slug}>
              <Link
                href={`/${kit.slug}`}
                className="block rounded-lg border border-[#2a2a2a] p-3 transition-colors hover:border-[#39ff14]/40"
              >
                <p className="font-mono text-sm font-bold" style={{ color: kit.color }}>
                  {kit.name}
                </p>
                <p className="mt-1 font-mono text-[11px] text-[#8a8a8a]">{kit.tagline}</p>
                <p className="mt-2 font-mono text-[10px] text-[#4a4a4a]">
                  {kit.skills.length} skills · {kit.skillChains?.length ?? 0} chains
                </p>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
