"use client";

import Link from "next/link";
import { Reveal } from "@/components/Reveal";
import { KineticChip } from "./KineticChip";

export type ConstellationCluster = {
  id: string;
  title: string;
  outcome: string;
  accent: string;
  rainbow?: boolean;
  chips: { href: string; label: string; color?: string }[];
};

export const CONSTELLATION_CLUSTERS: ConstellationCluster[] = [
  {
    id: "craft",
    title: "Craft",
    outcome: "UI systems, themes, vibe — award-caliber surfaces.",
    accent: "#0d9488",
    chips: [
      { href: "/187craft", label: "craft", color: "#0d9488" },
      { href: "/187theme", label: "theme", color: "#a78bfa" },
      { href: "/187vibe", label: "vibe", color: "#f472b6" },
    ],
  },
  {
    id: "engineering",
    title: "Engineering",
    outcome: "I.T. department — 187DEV, repo, code review, CI.",
    accent: "#38bdf8",
    chips: [
      { href: "/187dev", label: "dev", color: "#38bdf8" },
      { href: "/charlotte", label: "charlotte", color: "#3b82f6" },
      { href: "/187repo", label: "repo", color: "#94a3b8" },
    ],
  },
  {
    id: "create",
    title: "Create",
    outcome: "Growth landings, launch, SEO, ethical revenue.",
    accent: "#22d3ee",
    chips: [
      { href: "/187create", label: "create", color: "#22d3ee" },
      { href: "/187launch", label: "launch", color: "#fbbf24" },
      { href: "/187seo", label: "seo", color: "#34d399" },
    ],
  },
  {
    id: "motion",
    title: "Motion",
    outcome: "GSAP, type, 3D, scroll, audio, viz — live labs.",
    accent: "#a855f7",
    chips: [
      { href: "/187gsap", label: "gsap", color: "#a855f7" },
      { href: "/187type", label: "type", color: "#e879f9" },
      { href: "/187hero", label: "hero", color: "#7dff5c" },
    ],
  },
  {
    id: "access",
    title: "Access",
    outcome: "Disability access, inclusion, full /187++ sweep.",
    accent: "#22c55e",
    rainbow: true,
    chips: [
      { href: "/187access", label: "access+", color: "#22c55e" },
      { href: "/187include", label: "include+", color: "#a855f7" },
      { href: "/187plusplus", label: "++", color: "#f59e0b" },
    ],
  },
  {
    id: "ship",
    title: "Ship",
    outcome: "Install, version, publish gates, docs.",
    accent: "#fbbf24",
    chips: [
      { href: "/install", label: "install", color: "#fbbf24" },
      { href: "/187publish", label: "publish", color: "#f97316" },
      { href: "/187version", label: "version", color: "#94a3b8" },
    ],
  },
  {
    id: "trust",
    title: "Trust",
    outcome: "NATASHA, chain assurance, YELENA gates.",
    accent: "#f43f5e",
    chips: [
      { href: "/187natasha", label: "natasha", color: "#f43f5e" },
      { href: "/yelena", label: "yelena", color: "#facc15" },
      { href: "/187chain", label: "chain", color: "#fb7185" },
    ],
  },
  {
    id: "ops",
    title: "Ops",
    outcome: "Dock, brain, Xavier, agent UI cockpits.",
    accent: "#39FF14",
    chips: [
      { href: "/dock", label: "dock", color: "#39FF14" },
      { href: "/187agent-ui", label: "agent-ui", color: "#60a5fa" },
      { href: "/xavier", label: "xavier", color: "#a855f7" },
    ],
  },
];

export function Constellation() {
  return (
    <section id="constellation" className="relative border-t border-white/10 px-6 py-16 sm:py-20">
      <div className="container-x">
        <div className="mx-auto mb-10 max-w-2xl text-center">
          <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.28em] text-[#39FF14]">
            Equal weight · every pole
          </p>
          <h2 className="mt-3 font-display text-[clamp(1.75rem,1.1rem+2.5vw,2.75rem)] font-bold tracking-tight text-white">
            Suite constellation
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-white/55">
            Same card size, same kinetic chips — craft is not louder than access; access is not louder than motion.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {CONSTELLATION_CLUSTERS.map((c, i) => (
            <Reveal key={c.id} delay={(i % 4) * 50}>
              <article
                className="flex h-full flex-col rounded-2xl border border-white/10 bg-[#0A0C14] p-5"
                style={{
                  boxShadow: c.rainbow
                    ? "0 0 0 1px rgba(255,255,255,0.04)"
                    : `0 20px 50px -28px ${c.accent}33`,
                }}
              >
                <div
                  className="mb-3 h-1 w-10 rounded-full"
                  style={
                    c.rainbow
                      ? {
                          background:
                            "linear-gradient(90deg,#ef4444,#f59e0b,#22c55e,#3b82f6,#a855f7)",
                        }
                      : { backgroundColor: c.accent }
                  }
                  aria-hidden
                />
                <h3 className="font-display text-lg font-bold text-white">{c.title}</h3>
                <p className="mt-1.5 flex-1 text-sm leading-relaxed text-white/55">{c.outcome}</p>
                <div className="mt-4 flex flex-wrap gap-2">
                  {c.chips.map((chip) => (
                    <KineticChip
                      key={chip.href}
                      href={chip.href}
                      label={chip.label}
                      color={chip.color ?? c.accent}
                    />
                  ))}
                </div>
              </article>
            </Reveal>
          ))}
        </div>

        <p className="mt-8 text-center">
          <Link
            href="/skills"
            className="font-mono text-xs font-semibold uppercase tracking-wider text-[#39FF14] underline-offset-4 hover:underline"
          >
            View all skills →
          </Link>
        </p>
      </div>
    </section>
  );
}
