"use client";

import { useState } from "react";
import Link from "next/link";
import { brandAssets } from "@/lib/brand-assets";
import { skillShowcases } from "@/lib/skill-showcase-data";
import { useCalmMode } from "@/lib/motion/calm-mode";
import { Reveal } from "@/components/Reveal";
import { KineticHeadline } from "@/components/type/KineticHeadline";
import { ProductShell } from "./ProductShell";
import { AgentDepartments } from "./AgentDepartments";
import { SkillCardsGrid } from "./SkillCardsGrid";
import { HeroJazz } from "./HeroJazz";
import { installSnippets } from "./launch-data";
import { KineticChip } from "./KineticChip";
import { Constellation } from "./Constellation";

const SKILL_COUNT = skillShowcases.length;

const HERO_CHIPS: { href: string; label: string; color: string }[] = [
  { href: "/187dev", label: "dev", color: "#38bdf8" },
  { href: "/187craft", label: "craft", color: "#0d9488" },
  { href: "/187create", label: "create", color: "#22d3ee" },
  { href: "/187gsap", label: "gsap", color: "#a855f7" },
  { href: "/187access", label: "access+", color: "#22c55e" },
  { href: "/187include", label: "include+", color: "#a855f7" },
  { href: "/187seo", label: "seo", color: "#34d399" },
  { href: "/187repo", label: "repo", color: "#94a3b8" },
  { href: "/187publish", label: "publish", color: "#f97316" },
  { href: "/dock", label: "dock", color: "#39FF14" },
  { href: "/187agent-ui", label: "agent-ui", color: "#60a5fa" },
  { href: "/charlotte", label: "charlotte", color: "#3b82f6" },
];

const SUITE_STATS = [
  { label: "Public skills", value: String(SKILL_COUNT) },
  { label: "Command grammar", value: "/187" },
  { label: "Agent personas", value: "5" },
  { label: "Motion registry", value: "207" },
];

function HeroOrbs() {
  return (
    <>
      <div
        className="sc-float sc-pulse pointer-events-none absolute -left-20 top-1/4 h-64 w-64 rounded-full bg-[#39FF14]/10 blur-3xl"
        aria-hidden="true"
      />
      <div
        className="sc-float pointer-events-none absolute -right-16 top-1/3 h-56 w-56 rounded-full bg-[#a855f7]/15 blur-3xl"
        style={{ animationDelay: "1.5s" }}
        aria-hidden="true"
      />
    </>
  );
}

function Hero() {
  return (
    <section id="top" className="relative px-6 pb-12 pt-28 sm:pb-16 sm:pt-32">
      <HeroOrbs />
      <div className="container-x relative">
        <HeroJazz>
          <div className="mx-auto max-w-5xl text-center">
            <div className="relative mx-auto flex max-w-3xl flex-col items-center">
              {/* eslint-disable-next-line @next/next/no-img-element -- basePath-safe static export */}
              <img
                data-hero-badge
                src={brandAssets.heroBadge}
                alt="187WEB shield badge"
                width={800}
                height={800}
                decoding="async"
                fetchPriority="high"
                className="h-auto w-full max-w-[11rem] object-contain drop-shadow-[0_0_48px_rgba(57,255,20,0.35)] sm:max-w-[14rem] md:max-w-[16rem]"
              />
              {/* eslint-disable-next-line @next/next/no-img-element -- basePath-safe static export */}
              <img
                data-hero-word
                src={brandAssets.wordmark}
                alt="187WEB"
                width={800}
                height={200}
                decoding="async"
                className="mt-4 h-auto w-full max-w-sm object-contain sm:mt-5 sm:max-w-md"
              />
              <p data-hero-tag className="brand-hero-tagline mt-4 max-w-xl text-center sm:mt-5">
                a Killer <span className="sc-grad-text">AI-Powered</span>{" "}
                <span className="text-[#39FF14]">WEB</span> Toolkit Suite
              </p>
            </div>

            <KineticHeadline
              as="h1"
              text="Command the whole web suite."
              accent="Every skill equal."
              className="mt-8 text-[clamp(2.2rem,1.1rem+5vw,4.5rem)] font-bold leading-[0.95] tracking-tight text-white sm:mt-10"
            />

            <p className="mx-auto mt-5 max-w-2xl text-base leading-7 text-white/65 sm:text-lg sm:leading-8">
              Craft, <strong className="text-white">engineering</strong>, create, motion, access, ship, ops —
              first-class skills with one grammar: <code className="text-[#39FF14]">/187</code>. CHARLOTTE directs
              I.T.; Access+ and Include+ stay premier peers, not the only story.
            </p>

            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              <Link
                href="/skills"
                data-hero-cta
                className="inline-flex min-h-[44px] items-center justify-center rounded-full bg-[#39FF14] px-6 text-sm font-bold text-[#050608] transition hover:brightness-110 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#39FF14]"
              >
                Browse {SKILL_COUNT} skills
              </Link>
              <Link
                href="/dock"
                data-hero-cta
                className="inline-flex min-h-[44px] items-center justify-center rounded-full border border-white/15 bg-white/5 px-6 text-sm font-semibold text-white transition hover:border-white/30 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              >
                Local dock
              </Link>
              <Link
                href="/skills"
                className="inline-flex min-h-[40px] items-center rounded-full border border-[#39FF14]/35 bg-[#39FF14]/10 px-4 font-mono text-xs font-bold uppercase tracking-wider text-[#39FF14]"
              >
                {SKILL_COUNT}+ roster
              </Link>
            </div>

            <div className="mx-auto mt-8 flex max-w-3xl flex-wrap justify-center gap-2">
              {HERO_CHIPS.map((chip) => (
                <span key={chip.href} data-hero-pill>
                  <KineticChip href={chip.href} label={chip.label} color={chip.color} />
                </span>
              ))}
            </div>
          </div>
        </HeroJazz>
      </div>
    </section>
  );
}

function StatsStrip() {
  return (
    <section className="relative border-y border-white/10 bg-[#080808]/80 px-6 py-8 backdrop-blur-sm">
      <div className="container-x">
        <div className="grid grid-cols-2 gap-6 md:grid-cols-4">
          {SUITE_STATS.map((stat) => (
            <Reveal key={stat.label}>
              <div className="text-center">
                <div className="text-[clamp(1.5rem,1.1rem+1.5vw,2.25rem)] font-bold text-[#39FF14]">
                  {stat.value}
                </div>
                <div className="mt-1 text-xs font-medium uppercase tracking-wider text-white/50">
                  {stat.label}
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

/** Active suite-wide skill marquee — equal weight, plays by default, pauses on hover / calm / reduced-motion. */
function MarqueeStrip() {
  const { motionSuppressed } = useCalmMode();
  // Equal-weight roster from data (not a hard-coded Access-heavy subset).
  const items = skillShowcases.map((s) => s.name);
  const loop = [...items, ...items];

  return (
    <section
      aria-label="187WEB suite skills"
      className="relative overflow-hidden border-y border-white/10 bg-[#050608] py-4"
    >
      {/* Decorative scroll; full skill list lives in Constellation / /skills. */}
      <div className="sc-mask-x" aria-hidden="true">
        <div
          className="sc-marquee flex w-max items-center gap-8 whitespace-nowrap hover:[animation-play-state:paused]"
          style={motionSuppressed ? { animationPlayState: "paused" } : undefined}
        >
          {loop.map((item, i) => (
            <span
              key={`${item}-${i}`}
              className="flex items-center gap-8 text-sm font-semibold uppercase tracking-wider text-white/40"
            >
              {item}
              <span className="h-1.5 w-1.5 rounded-full bg-[#39FF14]/60" />
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}

function InstallSection() {
  const [tab, setTab] = useState<keyof typeof installSnippets>("macos");
  return (
    <section id="install" className="relative border-t border-white/10 px-6 py-16 sm:py-20">
      <div className="container-x">
        <Reveal className="mx-auto mb-8 max-w-2xl text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#39FF14]">Install</p>
          <h2 className="mt-3 text-[clamp(1.75rem,1.1rem+2vw,2.5rem)] font-bold tracking-tight text-white">
            Run the demo. Load the skills.
          </h2>
        </Reveal>
        <Reveal>
          <div className="mx-auto max-w-2xl rounded-2xl border border-white/10 bg-[#0A0C14] p-5 sm:p-6">
            <div className="flex flex-wrap gap-2" role="tablist" aria-label="Install OS">
              {(Object.keys(installSnippets) as Array<keyof typeof installSnippets>).map((key) => (
                <button
                  key={key}
                  type="button"
                  role="tab"
                  aria-selected={tab === key}
                  onClick={() => setTab(key)}
                  className={`min-h-[44px] rounded-full px-4 py-2 text-xs font-semibold transition ${
                    tab === key
                      ? "bg-[#39FF14] text-[#050608]"
                      : "border border-white/10 bg-white/5 text-white/70 hover:bg-white/10"
                  }`}
                >
                  {key === "macos" ? "macOS / Linux" : key === "windows" ? "Windows" : "Git Bash / WSL"}
                </button>
              ))}
            </div>
            <div className="mt-4 overflow-x-auto rounded-xl border border-white/10 bg-[#050608] p-4">
              <pre className="font-mono text-sm leading-7 text-[#39FF14]">
                <code>{installSnippets[tab]}</code>
              </pre>
            </div>
            <div className="mt-4 flex flex-wrap gap-3 text-sm">
              <Link href="/install" className="font-semibold text-[#39FF14] hover:underline">
                Full install docs →
              </Link>
              <Link href="/dock" className="text-white/60 hover:text-white hover:underline">
                Operator dock
              </Link>
              <Link href="/skills" className="text-white/60 hover:text-white hover:underline">
                All skills
              </Link>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

export function LaunchPage() {
  return (
    <ProductShell>
      <Hero />
      <StatsStrip />
      <MarqueeStrip />
      <Constellation />
      <SkillCardsGrid compact />
      <AgentDepartments />
      <InstallSection />
    </ProductShell>
  );
}
