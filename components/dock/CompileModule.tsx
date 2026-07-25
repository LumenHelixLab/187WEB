"use client";

import { useState } from "react";
import { BrainPane } from "@/components/187ai-eye/BrainPane";
import { JournalStream } from "@/components/187ai-eye/JournalStream";
import { ModuleDrawer } from "@/components/187ai-eye/ModuleDrawer";
import { NeuroSliders } from "@/components/187ai-eye/NeuroSliders";
import type { CompilePayload, ModuleToggles } from "@/lib/187ai-eye/types";

type CompileModuleProps = {
  compile: CompilePayload | null;
};

export function CompileModule({ compile }: CompileModuleProps) {
  const [toggles, setToggles] = useState<ModuleToggles>({
    observability: "off",
    sandbox: true,
    charlotte_crawl: false,
    eval: false,
  });

  const effectiveToggles: ModuleToggles = compile?.observability_profile
    ? {
        ...toggles,
        observability: compile.observability_profile.mode,
        charlotte_crawl: Boolean(compile.observability_profile.charlotte_crawl),
        eval: Boolean(compile.observability_profile.eval),
      }
    : toggles;

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <BrainPane compile={compile} />
      <section className="rounded-lg border border-[#4a4a4a] bg-[#1a1a1a]">
        <header className="border-b border-[#4a4a4a] px-4 py-2.5 font-mono text-[11px] uppercase tracking-[0.15em] text-[#39ff14]">
          TENSION / Neuro
        </header>
        <div className="p-4">
          <NeuroSliders
            toxicity={compile?.neuro_toxin?.toxicity}
            lethality={compile?.neuro_toxin?.lethality}
          />
        </div>
      </section>

      <ModuleDrawer toggles={effectiveToggles} onChange={setToggles} />

      <section className="rounded-lg border border-[#4a4a4a] bg-[#1a1a1a]">
        <header className="border-b border-[#4a4a4a] px-4 py-2.5 font-mono text-[11px] uppercase tracking-[0.15em] text-[#39ff14]">
          Routing
        </header>
        <dl className="space-y-2 p-4 font-mono text-xs">
          {(
            [
              ["power_mode", compile?.power_mode],
              ["prompt_id", compile?.prompt_id],
              ["skill", compile?.skill],
              ["persona", compile?.persona],
              [
                "layer",
                compile?.layer_name ? `L${compile?.layer} ${compile.layer_name}` : compile?.layer,
              ],
            ] as const
          ).map(([k, v]) => (
            <div
              key={k}
              className="flex justify-between gap-4 border-b border-[#2a2a2a] py-1.5 last:border-0"
            >
              <dt className="text-[#4a4a4a]">{k}</dt>
              <dd className="max-w-[60%] break-all text-right text-white">{v ?? "—"}</dd>
            </div>
          ))}
        </dl>
      </section>

      <div className="lg:col-span-2">
        <JournalStream compile={compile} />
      </div>
    </div>
  );
}
