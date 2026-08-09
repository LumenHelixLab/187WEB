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

## Offline PWA shell (Idea 1)

The dock is an installable Progressive Web App — "mission control that never dies":

- **Manifest:** `app/dock/manifest.ts` (scoped to `/dock`, badge icon, standalone display).
- **Service worker:** `public/dock-sw.js` precaches the dock shell, `187ai-eye/manifest-index.json`, and brand icons into a versioned cache. Navigations are network-first with the cached shell as offline fallback; relay/API traffic is never intercepted.
- **Registration:** `lib/pwa/register-sw.ts` (relative URL so the GitHub Pages basePath works). Escape hatch: visit `/dock?nosw=1` once to unregister + clear caches; `/dock?sw=1` re-enables.
- **Link badge:** `DockChrome` shows **live** (relay SSE connected) · **local** (browser online, cached shell, relay down) · **offline** (no network — reads from cache, sends queue).
- **Outbox:** failed IRC sends (relay down, non-OK response, or browser offline) queue in `localStorage` (`lib/dock/offline-outbox.ts`, cap 200) and flush FIFO when the SSE reconnects or the browser fires `online`. The chrome shows an `N queued` chip while entries wait.

Golden offline path: open `/dock` once while online (installs the SW), then kill the network — the shell still boots, catalog modules work, and anything you "send" lands in the outbox and syncs on reconnect.

## Out of scope (later phases)

KNOT ledger, persona forge, Xavier embed, vault browser, domain depth — see plan / CHANGELOG Unreleased.

## Event envelope (ecosystem)

Dock IRC lines map into the shared **agentic event envelope** (`lib/agentic/event-envelope.ts`) so a future HELIXos IRC DMZ can share the same bus shape without locking Dock to one transport. Brood monitors use `type: "brood_monitor"` with `verdict: go|warn|block`.

See `docs/decisions/ADR-003-HELIXos-BOUNDARY.md`.

## Related

- Telemetry / OmniQube: Phase I nervous system (`PLAN.md`)
- Skills: 187web-ecosystem, 187agent-ui (streaming / HITL patterns)
- HELIXos sibling OS: optional execution boundary — not required to run Dock
