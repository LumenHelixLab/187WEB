import { describe, expect, it } from "vitest";
import {
  broodMonitorEvent,
  ircToEnvelope,
  parseAgenticEvent,
} from "../event-envelope";

describe("agentic event envelope", () => {
  it("parses a v1 irc-shaped envelope", () => {
    const env = parseAgenticEvent({
      v: 1,
      type: "irc",
      ts: "2026-07-25T00:00:00.000Z",
      nick: "operator",
      channel: "#general",
      text: "hello",
    });
    expect(env).not.toBeNull();
    expect(env!.type).toBe("irc");
    expect(env!.channel).toBe("#general");
  });

  it("rejects unknown types", () => {
    expect(parseAgenticEvent({ v: 1, type: "nope", ts: "t" })).toBeNull();
  });

  it("maps dock irc messages into envelopes", () => {
    const env = ircToEnvelope({
      channel: "#system",
      nick: "system",
      text: "compile ok",
      ts: "2026-07-25T00:00:00.000Z",
      kind: "status",
    });
    expect(env.type).toBe("irc");
    expect(env.meta?.kind).toBe("status");
  });

  it("builds low-token brood monitor reports", () => {
    const env = broodMonitorEvent({
      purpose: "house-clean-scope",
      verdict: "warn",
      evidence: "KALI scope expanded past growth hygiene",
    });
    expect(env.type).toBe("brood_monitor");
    expect(env.verdict).toBe("warn");
    expect(env.purpose).toBe("house-clean-scope");
    expect(env.text?.length).toBeLessThan(200);
  });
});
