import { z } from "zod";

/**
 * Transport-agnostic agentic event envelope (ADR-003).
 * Dock IRC, future Helix IRC DMZ, and Xavier monitor reports share this shape.
 * Transports may wrap it (SSE, WebSocket, IRC PRIVMSG); they must not replace it.
 */

export const AgenticEventTypeSchema = z.enum([
  "irc",
  "compile",
  "agent_status",
  "hitl",
  "academy_run",
  "ledger",
  "brood_monitor",
  "system",
]);
export type AgenticEventType = z.infer<typeof AgenticEventTypeSchema>;

/** go|warn|block — preferred low-token brood monitor report. */
export const MonitorVerdictSchema = z.enum(["go", "warn", "block"]);
export type MonitorVerdict = z.infer<typeof MonitorVerdictSchema>;

export const AgenticEventEnvelopeSchema = z.object({
  /** Envelope schema version for dual-repo evolution. */
  v: z.literal(1).default(1),
  type: AgenticEventTypeSchema,
  /** ISO-8601 timestamp at origin. */
  ts: z.string().min(1),
  /** Optional stable correlation id (trace / mission). */
  trace_id: z.string().optional(),
  /** Human or agent nick (IRC-style). */
  nick: z.string().optional(),
  /** Channel or bus topic (#system, #agents, monitor ids). */
  channel: z.string().optional(),
  /** Primary human-readable payload. */
  text: z.string().optional(),
  /** Low-token monitor result when type is brood_monitor. */
  verdict: MonitorVerdictSchema.optional(),
  /** Single-purpose label for brood monitors (one job). */
  purpose: z.string().optional(),
  /** Opaque extension bag (ledger ids, compile fields, etc.). */
  meta: z.record(z.unknown()).optional(),
});
export type AgenticEventEnvelope = z.infer<typeof AgenticEventEnvelopeSchema>;

export function parseAgenticEvent(data: unknown): AgenticEventEnvelope | null {
  const parsed = AgenticEventEnvelopeSchema.safeParse(data);
  return parsed.success ? parsed.data : null;
}

/** Map a Dock IRC line into the shared envelope (v1). */
export function ircToEnvelope(msg: {
  channel: string;
  nick: string;
  text: string;
  ts: string;
  kind?: string;
  meta?: Record<string, unknown>;
}): AgenticEventEnvelope {
  return {
    v: 1,
    type: "irc",
    ts: msg.ts,
    nick: msg.nick,
    channel: msg.channel,
    text: msg.text,
    meta: msg.kind || msg.meta ? { kind: msg.kind, ...msg.meta } : undefined,
  };
}

/** Build a low-token brood monitor report (Xavier mesh). */
export function broodMonitorEvent(args: {
  purpose: string;
  verdict: MonitorVerdict;
  evidence: string;
  trace_id?: string;
  nick?: string;
}): AgenticEventEnvelope {
  return {
    v: 1,
    type: "brood_monitor",
    ts: new Date().toISOString(),
    nick: args.nick ?? "brood",
    channel: "#agents",
    purpose: args.purpose,
    verdict: args.verdict,
    text: args.evidence,
    trace_id: args.trace_id,
  };
}
