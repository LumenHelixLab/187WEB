# 187DOCK — Local Operator Shell

Local web interface for the installed 187WEB stack: **Inter-agent Relay Channel (IRC)**, agents, compile stream, and module placeholders for Academy, HITL review, personas, Xavier, Brain, KNOT, and labs.

## Golden path

```bash
npm run dock:relay    # http://localhost:18780
npm run dev           # app
# open http://localhost:3000/dock
```

Optional env:

| Variable | Default | Role |
|---|---|---|
| `NEXT_PUBLIC_E187WEB_RELAY_URL` | `http://localhost:18780` | Relay base for SSE + IRC |
| `E187WEB_RELAY_PORT` | `18780` | Relay listen port |

## Relay endpoints

| Method | Path | Role |
|---|---|---|
| `GET` | `/` | Health |
| `GET` | `/events` | SSE stream |
| `GET` | `/last` | Last compile payload |
| `POST` | `/compile` | Ingest compile → broadcast + `#system` IRC line |
| `POST` | `/irc/message` | `{ channel, nick, text, kind? }` |
| `GET` | `/irc/history?channel=&limit=` | Recent IRC buffer |
| `GET` | `/irc/channels` | Default rooms + counts |

State: `~/.187web/last-compile.json`, `~/.187web/irc/history.json`.

## Default IRC channels

`#system` · `#agents` · `#academy` · `#hitl` · `#lab` · `#failures` · `#general`

## Routes

| Route | Role |
|---|---|
| `/dock` | Primary shell (`?module=irc\|agents\|compile\|…`) |
| `/187ai-eye` | Compact Eye preset; links into Dock |

## Academy (Phase 3 pilot)

- Content: `content/academy/` (catalog + domain packs)
- UI: Dock → **Academy** module (`?module=academy`)
- Pilot: **agentic-web** · Foundations course (3 lessons + quiz)
- Shell domains: design, development, security, deployment, marketing (map only)
- Completing a lesson/quiz posts IRC lines to `#academy` (failures also to `#failures`)

## Out of scope (later phases)

KNOT ledger, persona forge, Xavier embed, vault browser, domain depth — see plan / CHANGELOG Unreleased.

## Event envelope (ecosystem)

Dock IRC lines map into the shared **agentic event envelope** (`lib/agentic/event-envelope.ts`) so a future HELIXos IRC DMZ can share the same bus shape without locking Dock to one transport. Brood monitors use `type: "brood_monitor"` with `verdict: go|warn|block`.

See `docs/decisions/ADR-003-HELIXos-BOUNDARY.md`.

## Related

- Telemetry / OmniQube: Phase I nervous system (`PLAN.md`)
- Skills: 187web-ecosystem, 187agent-ui (streaming / HITL patterns)
- HELIXos sibling OS: optional execution boundary — not required to run Dock
