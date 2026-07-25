import type { Metadata } from "next";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { DockShell } from "@/components/dock/DockShell";
import { loadAllDomainPacks } from "@/lib/academy/load-catalog";
import { ManifestPromptSchema } from "@/lib/187ai-eye/types";
import { DockModuleIdSchema, type DockModuleId } from "@/lib/dock/types";

export const metadata: Metadata = {
  title: "187DOCK — Local Operator Shell",
  description:
    "Local web operator dock for 187WEB: Inter-agent Relay Channel (IRC), agents, compile stream, Academy, and HITL review.",
};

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

type PageProps = {
  searchParams?: Promise<{ module?: string }> | { module?: string };
};

export default async function DockPage({ searchParams }: PageProps) {
  const manifestIndex = loadManifestIndex();
  const academyPacks = loadAllDomainPacks();
  const relay = process.env.NEXT_PUBLIC_E187WEB_RELAY_URL ?? "http://localhost:18780";
  const sp = searchParams instanceof Promise ? await searchParams : searchParams;
  const parsed = DockModuleIdSchema.safeParse(sp?.module);
  const initialModule: DockModuleId | undefined = parsed.success ? parsed.data : undefined;

  return (
    <DockShell
      manifestIndex={manifestIndex}
      initialRelay={relay}
      initialModule={initialModule}
      academyPacks={academyPacks}
    />
  );
}
