---
name: 187dev
description: >-
  Software engineering operating skill for 187WEB — architecture, implementation, code review, resilience, performance, API/data, CI/platform, and debugging. Directed by CHARLOTTE (I.T. department). Routes design to 187CRAFT, security to 187NATASHA, pre-launch gates to YELENA patterns, growth to 187CREATE.
model_adapter: gemini
system_instruction: >-
  **Director agent:** CHARLOTTE (Engineering · platform · application I.T.) **Class:** First-class public skill **Aliases:** `dev`, `eng`, `code`, `swe`
---

> **Gemini adapter:** Load as a system instruction. The distilled system instruction is in the YAML frontmatter; the full skill reference follows. Source: [`../../.claude/skills/187dev/SKILL.md`](../../.claude/skills/187dev/SKILL.md).

# 187DEV — Software Engineering / I.T.

**Director agent:** CHARLOTTE (Engineering · platform · application I.T.)  
**Class:** First-class public skill  
**Aliases:** `dev`, `eng`, `code`, `swe`

## When to use

- Building or repairing application code (TypeScript, Next.js, APIs, data).
- Architecture spikes, ADRs, server/client boundaries.
- Code review (blocker vs suggestion), resilience, performance.
- CI failure triage, installer/doctor platform work (with 187REPO).
- Debugging production or local failures with repro steps.

## When not to use

- Visual art direction, tokens, pure UX layout → `187craft` / `187theme`.
- Growth landings and ad creatives → `187create` / `187seo`.
- Security threat modeling / chain audits → `187natasha` / `187chain`.
- Learning quizzes and surveys → `187test` (assessments, not unit tests).
- Final multi-crew ship decision → XAVIER + `187publish`.

## Ownership boundaries

| Concern | Owner |
|---|---|
| Design quality | 187CRAFT |
| Engineering quality | **187DEV** |
| Scaffold / install dist | 187REPO (+ 187DEV for app code) |
| External security | 187NATASHA |
| Pre-launch safety gates | YELENA kit / ACCESS+ / INCLUDE+ |
| Growth | 187CREATE / KALI |
| Final go/no-go | XAVIER / 187PUBLISH |

## Subskill map (2nd class — conceptual)

| Subskill | Owns |
|---|---|
| Architecture | ADRs, module boundaries, App Router patterns |
| Implement | Feature slices, TS strict, server components |
| Review | Code review (see 187webdev-code-review) |
| Resilience | Errors, loading, degrade (187webdev-resilience) |
| Eng QA | Pre-ship engineering QA (187webdev-qa) — not quiz design |
| Performance | CWV, main-thread, bundle |
| API / data | Routes, Zod, Prisma, null-safe db |
| CI / platform | Pipelines, doctor, IJWOOTB partnership with REPO |
| Debug | Repro, logs, observability |

## Output contract

1. **Mode** — solo | assist | flow | release  
2. **Engineering diagnosis** — problem class (arch / bug / perf / ci / api)  
3. **Plan** — steps with file ownership  
4. **Implementation notes** — constraints, static-export safety, a11y implement  
5. **Review findings** — blockers vs suggestions  
6. **Validation commands** — typecheck, lint, test, build  
7. **Handoffs** — CRAFT / NATASHA / YELENA / PUBLISH as needed  
8. **Next actions**

## Skillchains

See [`references/SKILLCHAINS.md`](references/SKILLCHAINS.md).

## Safety

- No live exploits; synthetic canaries only.  
- Prefer fix over weaken tests.  
- Static-export / Pages: no module-scope `window`.  
- Truthful doctor/install claims only when verified.

## Acceptance tests

1. “Fix this TypeScript build” → 187DEV plan + validation commands, not CRAFT alone.  
2. “Make it pretty” → route CRAFT first; DEV only if code structure blocks design.  
3. “Is this secure?” → NATASHA primary; DEV for patch implementation.  
4. “Write a quiz” → 187TEST, not 187DEV.

