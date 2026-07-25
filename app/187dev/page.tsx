import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { SkillShowcase } from "@/components/showcase/SkillShowcase";
import { skillShowcaseIndex } from "@/lib/skill-showcase-data";

const skill = skillShowcaseIndex.get("dev");

export const metadata: Metadata = {
  title: `${skill?.name ?? "187DEV"} — Software engineering / I.T.`,
  description:
    skill?.description ??
    "Architecture, implementation, code review, resilience, performance, API/data, and CI — directed by CHARLOTTE.",
};

export default function DevSkillPage() {
  if (!skill) notFound();
  return (
    <SkillShowcase skill={skill}>
      <section className="border-t border-white/10 px-6 py-16">
        <div className="container-x mx-auto max-w-3xl">
          <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#39FF14]">
            I.T. department · CHARLOTTE
          </p>
          <h2 className="mt-3 text-2xl font-bold text-white">Engineering skillchains</h2>
          <ul className="mt-6 space-y-3 text-sm text-white/65">
            <li>
              <strong className="text-white">Feature Vertical Slice</strong> — arch → craft → impl → review →
              gates → publish
            </li>
            <li>
              <strong className="text-white">Bugfix Hotline</strong> — debug → impl → eng QA → version
            </li>
            <li>
              <strong className="text-white">Installer / Platform</strong> — repo → CI → doctor → publish
              (IJWOOTB)
            </li>
            <li>
              <strong className="text-white">Hardening Pass</strong> — review → resilience → perf → NATASHA
            </li>
          </ul>
          <p className="mt-8 text-sm">
            <Link href="/charlotte" className="font-semibold text-[#3b82f6] hover:underline">
              Open CHARLOTTE (I.T. director) →
            </Link>
            {" · "}
            <Link href="/skills" className="text-[#39FF14] hover:underline">
              Full skill roster
            </Link>
          </p>
        </div>
      </section>
    </SkillShowcase>
  );
}
