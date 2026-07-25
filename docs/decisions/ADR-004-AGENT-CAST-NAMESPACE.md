# ADR-004 — Agent cast vs operator modules vs reserved names

**Status:** accepted  
**Date:** 2026-07-25  
**Related:** `docs/migrations/CHARLOTTE-TO-NATASHA.md`, ADR-001 naming, product AgentKits

---

## Context

Historical migration renamed the **operator architecture** from Charlotte → **NATASHA** (THREAD · COMPRESS · TENSION · SPARK · CORD · SCOUT · LAB · FUSE). The name **Charlotte** was reserved for a *separate technology*, not for new operator/crawler branding.

Product work now positions **Agent CHARLOTTE** as the main character / default PM / I.T. director, and **Agent NATASHA** as ecosystem operator + external security — peers under Xavier brood monitoring.

These uses collide if treated as one namespace.

## Decision — three distinct namespaces

| Namespace | What it is | Examples | Do not confuse with |
|---|---|---|---|
| **A. Product cast (AgentKits)** | Named crew for UX, routing, kits | Agent **CHARLOTTE** (main character, PM, I.T.), Agent **NATASHA** (ecosystem + security), KALI/YELENA house cleaners, XAVIER brood | Module stack branding |
| **B. Operator modules** | Multi-agent OS modules under ecosystem skill | THREAD, COMPRESS, TENSION, SPARK, CORD, SCOUT, LAB, FUSE; skill `187web-ecosystem` still indexes this stack | Agent page personalities |
| **C. Reserved / legacy tech** | Names frozen by migration ADR | “Charlotte” as crawler/operator product brand; `agent-charlotte` skill → routes to SCOUT | Agent CHARLOTTE cast |

### Routing rules

1. **Agent pages** (`/charlotte`, `/natasha`, …) speak namespace **A**.  
2. **Ecosystem skill / Local Brain module toggles** speak namespace **B** (module array). Agent NATASHA *personifies* B for product story; modules keep technical names.  
3. **New operator/crawler products** must not rebrand as “Charlotte” (namespace **C**). Agent CHARLOTTE is cast-only.  
4. Deprecated aliases (`agent-charlotte`, `ch` → scout) remain for **C/B** compatibility; they do **not** delete Agent CHARLOTTE.

### Equity and oversight (product cast)

- CHARLOTTE and NATASHA are **peer-depth** agents with different domains; each **self-balances** kit depth.  
- KALI + YELENA are scoped **house cleaners** (internal hygiene only).  
- XAVIER oversees **all ops** via **small low-token single-purpose brood monitors** (not fat generalists).

## Consequences

- Docs must say “Agent CHARLOTTE” vs “Charlotte (reserved tech)” when ambiguous.  
- Migration doc remains valid for operator rename; this ADR adds the product cast layer on top.  
- HELIXos agent file names (`charlotte_agent.py`, …) map to namespace **A** later as *bindings*, not as owners of 187 skill contracts.

## Follow-ups

- [ ] Optional UI copy pass on `/brain` to show modules (B) vs agents (A)  
- [ ] HELIXos AGENTS.md cross-link to this ADR when cast bindings land  
