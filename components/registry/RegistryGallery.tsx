"use client";

import { useMemo, useState } from "react";
import { MOTION_REGISTRY, MOTION_REGISTRY_OWNERS, type MotionSkillId } from "@/lib/motion-registry";
import { assignEngine, deriveParams } from "@/lib/registry-engines";
import { skillShowcaseIndex, skillColorValue } from "@/lib/skill-showcase-data";
import { ENGINE_COMPONENTS } from "./engines";

const PAGE_SIZE = 24;

function ownerMeta(owner: MotionSkillId) {
  const skill = skillShowcaseIndex.get(owner.replace("187", ""));
  return { name: skill?.name ?? owner.toUpperCase(), color: skill ? skillColorValue(skill.color) : "#39FF14" };
}

const COUNTS: Record<MotionSkillId, number> = (() => {
  const counts = Object.fromEntries(MOTION_REGISTRY_OWNERS.map((o) => [o, 0])) as Record<MotionSkillId, number>;
  for (const e of MOTION_REGISTRY) counts[e.owner] += 1;
  return counts;
})();

const TOTAL = MOTION_REGISTRY.length;

export function RegistryGallery() {
  const [tab, setTab] = useState<MotionSkillId>("187gsap");
  const [query, setQuery] = useState("");
  const [visible, setVisible] = useState(PAGE_SIZE);

  const entries = useMemo(() => {
    const owned = MOTION_REGISTRY.filter((e) => e.owner === tab);
    if (!query.trim()) return owned;
    const q = query.trim().toLowerCase();
    return owned.filter((e) => e.name.toLowerCase().includes(q) || e.command.toLowerCase().includes(q) || e.logic.toLowerCase().includes(q));
  }, [tab, query]);

  const selectTab = (next: MotionSkillId) => {
    setTab(next);
    setQuery("");
    setVisible(PAGE_SIZE);
  };

  const shown = entries.slice(0, visible);
  const accent = ownerMeta(tab).color;

  return (
    <section className="relative border-t border-white/10 px-6 py-16 sm:py-20">
      <div className="container-x">
        <div className="mx-auto mb-10 max-w-3xl text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-sc-primary">Effect registry</p>
          <h2 className="mt-3 text-3xl font-bold tracking-tight text-white">{TOTAL} real, distinct patterns</h2>
          <p className="mt-3 text-sm leading-relaxed text-white/55">
            Every one of the 8 motion-lab skills&rsquo; {TOTAL} catalogued patterns, each with its own accurate preview —
            not a shared shape. 43 reuse a real, already-verified lab demo; the rest are parameterized from each
            entry&rsquo;s own real mechanism. Tabs mount one skill&rsquo;s cards at a time to keep load fast.
          </p>
        </div>

      <div className="mb-6 flex flex-wrap gap-2">
        {MOTION_REGISTRY_OWNERS.map((owner) => {
          const meta = ownerMeta(owner);
          const active = owner === tab;
          return (
            <button
              key={owner}
              type="button"
              onClick={() => selectTab(owner)}
              className="rounded-full border px-3.5 py-1.5 text-xs font-bold uppercase tracking-wider transition-colors"
              style={{
                borderColor: active ? meta.color : "rgba(255,255,255,0.12)",
                background: active ? meta.color : "transparent",
                color: active ? "#050608" : "rgba(255,255,255,0.55)",
              }}
            >
              {meta.name}
              <span className="ml-1.5 tabular-nums opacity-70">{COUNTS[owner]}</span>
            </button>
          );
        })}
      </div>

      <div className="mb-6">
        <input
          type="search"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setVisible(PAGE_SIZE);
          }}
          placeholder={`Search ${COUNTS[tab]} ${ownerMeta(tab).name} patterns…`}
          className="w-full max-w-sm rounded-lg border border-white/10 bg-[#0A0C14] px-3.5 py-2 text-sm text-white placeholder:text-white/30 focus:border-white/25 focus:outline-none"
        />
      </div>

      {/* Only the active tab's cards mount — switching tabs unmounts the rest, keeping load light. */}
      <div key={tab} className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {shown.map((entry) => {
          const engine = assignEngine(entry);
          const params = deriveParams(entry, engine);
          const Engine = ENGINE_COMPONENTS[engine];
          if (!Engine) return null;
          return <Engine key={entry.id} entry={entry} params={params} />;
        })}
      </div>

      {entries.length === 0 && (
        <p className="py-16 text-center text-sm text-white/40">No patterns match &ldquo;{query}&rdquo; in {ownerMeta(tab).name}.</p>
      )}

      {visible < entries.length && (
        <div className="mt-8 flex justify-center">
          <button
            type="button"
            onClick={() => setVisible((v) => v + PAGE_SIZE)}
            className="rounded-full border px-5 py-2 text-sm font-semibold transition-colors hover:bg-white/5"
            style={{ borderColor: accent, color: accent }}
          >
            Show {Math.min(PAGE_SIZE, entries.length - visible)} more ({entries.length - visible} left)
          </button>
        </div>
      )}
      </div>
    </section>
  );
}
