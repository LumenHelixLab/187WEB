import { z } from "zod";

/** Re-export shared agentic bus shape (ADR-003) for Dock consumers. */
export {
  type AgenticEventEnvelope,
  type MonitorVerdict,
  broodMonitorEvent,
  ircToEnvelope,
  parseAgenticEvent,
} from "@/lib/agentic/event-envelope";

/** Default Inter-agent Relay Channel rooms (v1). */
export const DOCK_CHANNELS = [
  "#system",
  "#agents",
  "#academy",
  "#hitl",
  "#lab",
  "#failures",
  "#general",
] as const;

export type DockChannel = (typeof DOCK_CHANNELS)[number] | string;

export const IrcKindSchema = z.enum(["chat", "status", "error", "hitl", "academy", "system"]);
export type IrcKind = z.infer<typeof IrcKindSchema>;

export const IrcMessageSchema = z.object({
  type: z.literal("irc"),
  channel: z.string(),
  nick: z.string(),
  text: z.string(),
  kind: IrcKindSchema.optional().default("chat"),
  ts: z.string(),
  relay_ts: z.string().optional(),
  meta: z.record(z.unknown()).optional(),
});
export type IrcMessage = z.infer<typeof IrcMessageSchema>;

export const DockModuleIdSchema = z.enum([
  "irc",
  "agents",
  "compile",
  "academy",
  "review",
  "personas",
  "xavier",
  "brain",
  "knot",
  "labs",
]);
export type DockModuleId = z.infer<typeof DockModuleIdSchema>;

export const DOCK_NAV: { id: DockModuleId; label: string; blurb: string }[] = [
  { id: "irc", label: "IRC", blurb: "Inter-agent Relay Channel" },
  { id: "agents", label: "Agents", blurb: "Prefab roster & live rail" },
  { id: "compile", label: "Compile", blurb: "Manifest · TENSION · journal" },
  { id: "academy", label: "Academy", blurb: "Train human & agent packs" },
  { id: "review", label: "Review", blurb: "HITL talents & failures (soon)" },
  { id: "personas", label: "Personas", blurb: "Prefab + on-the-fly (soon)" },
  { id: "xavier", label: "Xavier", blurb: "Council · brood · audit" },
  { id: "brain", label: "Brain", blurb: "Local Brain / vault" },
  { id: "knot", label: "KNOT", blurb: "Agential memory graph" },
  { id: "labs", label: "Labs", blurb: "Agent-UI · motion · registry" },
];

export function parseIrcMessage(data: unknown): IrcMessage | null {
  const parsed = IrcMessageSchema.safeParse(data);
  return parsed.success ? parsed.data : null;
}

export function isCompileLike(data: unknown): data is Record<string, unknown> {
  if (!data || typeof data !== "object") return false;
  const o = data as Record<string, unknown>;
  if (o.type === "irc" || o.type === "agent_status" || o.type === "hitl" || o.type === "academy_run") {
    return false;
  }
  // Legacy payloads may omit type; compile has ecosystem or prompt_id.
  if (o.type === "compile") return true;
  return Boolean(o.ecosystem || o.prompt_id || o.skill || o.compiled_at);
}
