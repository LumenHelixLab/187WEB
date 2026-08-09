import type { Metadata } from "next";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { DockShell } from "@/components/dock/DockShell";
import { loadAllDomainPacks } from "@/lib/academy/load-catalog";
import { ManifestPromptSchema } from "@/lib/187ai-eye/types";

export const metadata: Metadata = {
  title: "187DOCK — Local Operator Shell",
  description:
    "Local web operator dock for 187WEB: Inter-agent Relay Channel (IRC), agents, compile stream, Academy, and HITL review. Installable PWA; works online and offline.",
  manifest: "/dock/manifest.webmanifest",
};

/** Static export / GitHub Pages — module query is applied client-side. */
export const dynamic = "force-static";

function loadManifestIndex() {
  try {
    const path = join(process.cwd(), "public/187ai-eye/manifest-index.json");
    const raw = JSON.parse(readFileSync(path, "utf8")) as { prompts?: unknown[] };
    return (raw.prompts ?? [])
      .map((p) => ManifestPromptSchema.safeParse(p))
      .filter((r) => r.success)
      .map((r) => r.data);
  } catch {
    return [];
  }
}

export default function DockPage() {
  const manifestIndex = loadManifestIndex();
  const academyPacks = loadAllDomainPacks();
  const relay = process.env.NEXT_PUBLIC_E187WEB_RELAY_URL ?? "http://localhost:18780";

  return (
    <DockShell
      manifestIndex={manifestIndex}
      initialRelay={relay}
      academyPacks={academyPacks}
    />
  );
}
