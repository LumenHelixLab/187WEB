# ADR-003 — HELIXos sibling boundary (no hard dependency)

**Status:** accepted  
**Date:** 2026-07-25  
**Related:** [187REPO-EVAL of HELIXos](https://github.com/LumenHelixLab/HELIXos), 187DOCK IRC, IJWOOTB installer track, Xavier brood monitors

---

## Context

[HELIXos](https://github.com/LumenHelixLab/HELIXos) is a LumenHelix multi-agent OS substrate: cognition (LLM agents) separated from execution (Gate 2 Wasm boundary) and memory (AKASH / KNOT-style archive), with an IRC “nervous system” and linguistic clutch (Babel). Only **Gate 2** (`helix_gate/`) is implemented and tested; other trees are honest stubs.

187WEB is the skill suite, AgentKits, Next.js showcase, Dock, install story, and Academy. Both will live in the same larger agentic ecosystem and may later interoperate. We must not paint 187WEB into a corner that requires unfinished HELIXos trees or couples product boot to Python Wasm.

## Decision

1. **Sibling repos, not a monorepo merge.** HELIXos is not vendored into `187WEB`. Integration is optional adapters and shared *interfaces*.
2. **Three permanent layers** (never collapse):

   | Layer | Owns | Examples |
   |---|---|---|
   | Skills / AgentKits | Prompt contracts, cast narrative | 187DEV, CHARLOTTE kit |
   | Host agents | Claude / Grok / Codex adapters | `.claude/skills`, model adapters |
   | Execution boundary | Signed intent → isolated run → audit | HELIXos Gate 2 (optional pack) |

3. **Default install does not install HELIXos.** IJWOOTB / `install.*` stay Node-first. Opt-in profile later: `--exec-boundary helix|none` (default `none`).
4. **Transport-agnostic event bus.** Dock IRC and future Helix IRC DMZ share an envelope shape (`docs` + `lib/agentic/event-envelope.ts`), not a hard IRC-only protocol lock-in.
5. **Honesty rule (from HELIXos).** A component is “implemented” only with conformance (+ fault injection where security-sensitive). No success claims without doctor/tests.
6. **Adopt-with-guardrails:** take Gate 2 *patterns* (ordered validation, reason codes, deny-by-default caps, signed audit chain) for `187 doctor` and LAB design; do not claim full HELIXos OS until gates land.

## Consequences

### Positive

- 187WEB Pages/static export and skill suite remain independent.
- Future Helix bridge can plug in without rewrite of AgentKits.
- Xavier low-token brood maps cleanly to single-purpose monitors without needing Wasm.

### Negative / costs

- Duplicate concepts (IRC, agents, vault) until bridges exist — mitigated by shared envelope and ADRs.
- Two AGENTS.md narratives to keep aligned (product cast vs OS gates).

### Forbidden

- Dumping HELIXos stub trees into `187WEB`.
- Requiring Gate 2 for `/187dev` or skill showcase pages.
- Fat multi-role brood clones that reload full peer kits.

## Alternatives considered

| Option | Why rejected |
|---|---|
| Monorepo merge now | Couples stub debt to product ship |
| 187WEB embeds Gate 2 as hard dep | Breaks default install / Pages simplicity |
| Ignore HELIXos | Loses shared gate discipline and future nervous system |

## Follow-ups

- [ ] Optional `pack:helix-gate` when product needs untrusted code demos  
- [ ] Shared JSON Schema package for envelopes/audit (both repos)  
- [ ] Dock relay transport adapter once `helix-irc-dmz` is real  
