#!/usr/bin/env node
/**
 * 187DOCK relay — SSE + REST bridge for the local operator dock.
 * Extends the telemetry-relay contract with Inter-agent Relay Channel (IRC).
 * Zero dependencies. Node 18+.
 *
 *   node scripts/dock-relay.mjs [--port 18780]
 *   npm run dock:relay
 *
 * Endpoints:
 *   GET  /                 → health
 *   GET  /last             → last compile JSON
 *   POST /compile          → ingest compiler output, broadcast + #system IRC
 *   GET  /events           → Server-Sent Events stream
 *   POST /irc/message      → post IRC line, broadcast + persist
 *   GET  /irc/history      → recent IRC lines (?channel=#general&limit=200)
 *   GET  /irc/channels     → default channel list + buffer sizes
 */
import http from "node:http";
import { readFileSync, writeFileSync, mkdirSync, existsSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";

const PORT = Number(
  process.env.E187WEB_RELAY_PORT ||
    process.argv.find((a, i) => process.argv[i - 1] === "--port") ||
    18780,
);
const STATE_DIR = join(homedir(), ".187web");
const IRC_DIR = join(STATE_DIR, "irc");
const LAST_FILE = join(STATE_DIR, "last-compile.json");
const HISTORY_FILE = join(IRC_DIR, "history.json");
const MAX_HISTORY = 500;

const DEFAULT_CHANNELS = [
  "#system",
  "#agents",
  "#academy",
  "#hitl",
  "#lab",
  "#failures",
  "#general",
];

mkdirSync(STATE_DIR, { recursive: true });
mkdirSync(IRC_DIR, { recursive: true });

/** @type {Set<import('node:http').ServerResponse>} */
const clients = new Set();
let lastPayload = null;

/** @type {Array<Record<string, unknown>>} */
let ircHistory = [];

function loadLast() {
  if (!existsSync(LAST_FILE)) return null;
  try {
    return JSON.parse(readFileSync(LAST_FILE, "utf8"));
  } catch {
    return null;
  }
}

function loadHistory() {
  if (!existsSync(HISTORY_FILE)) return [];
  try {
    const raw = JSON.parse(readFileSync(HISTORY_FILE, "utf8"));
    return Array.isArray(raw) ? raw : [];
  } catch {
    return [];
  }
}

function saveHistory() {
  try {
    writeFileSync(HISTORY_FILE, JSON.stringify(ircHistory.slice(-MAX_HISTORY), null, 2), "utf8");
  } catch {
    /* best-effort */
  }
}

lastPayload = loadLast();
ircHistory = loadHistory();

function broadcast(data) {
  const msg = `data: ${JSON.stringify(data)}\n\n`;
  for (const res of clients) {
    try {
      res.write(msg);
    } catch {
      clients.delete(res);
    }
  }
}

function normalizeChannel(ch) {
  if (!ch || typeof ch !== "string") return "#general";
  const t = ch.trim();
  if (!t) return "#general";
  return t.startsWith("#") ? t.toLowerCase() : `#${t.toLowerCase()}`;
}

/**
 * @param {{ channel?: string, nick?: string, text?: string, kind?: string, meta?: unknown }} body
 */
function postIrc(body) {
  const channel = normalizeChannel(body.channel);
  const nick = String(body.nick || "operator").slice(0, 64);
  const text = String(body.text || "").slice(0, 4000);
  if (!text.trim()) {
    return { error: "text required" };
  }
  const event = {
    type: "irc",
    channel,
    nick,
    text,
    kind: body.kind || "chat",
    meta: body.meta && typeof body.meta === "object" ? body.meta : undefined,
    ts: new Date().toISOString(),
    relay_ts: new Date().toISOString(),
  };
  ircHistory.push(event);
  if (ircHistory.length > MAX_HISTORY) {
    ircHistory = ircHistory.slice(-MAX_HISTORY);
  }
  saveHistory();
  broadcast(event);
  return event;
}

function ingestCompile(body) {
  lastPayload = body;
  writeFileSync(LAST_FILE, JSON.stringify(body, null, 2), "utf8");
  const compileEvent = { type: "compile", ...body, relay_ts: new Date().toISOString() };
  broadcast(compileEvent);

  const summary = [
    body.prompt_id ? `prompt ${body.prompt_id}` : null,
    body.skill ? `skill ${body.skill}` : null,
    body.persona ? `persona ${body.persona}` : null,
    body.power_mode ? `power ${body.power_mode}` : null,
  ]
    .filter(Boolean)
    .join(" · ");

  postIrc({
    channel: "#system",
    nick: "system",
    text: summary ? `compile: ${summary}` : "compile received",
    kind: "status",
    meta: { prompt_id: body.prompt_id, skill: body.skill },
  });

  return lastPayload;
}

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    let raw = "";
    req.on("data", (c) => (raw += c));
    req.on("end", () => {
      try {
        resolve(raw ? JSON.parse(raw) : {});
      } catch (e) {
        reject(e);
      }
    });
    req.on("error", reject);
  });
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url || "/", `http://localhost:${PORT}`);

  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");

  if (req.method === "OPTIONS") {
    res.writeHead(204);
    res.end();
    return;
  }

  if (url.pathname === "/events" && req.method === "GET") {
    res.writeHead(200, {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache",
      Connection: "keep-alive",
    });
    res.write(": connected\n\n");
    if (lastPayload) {
      res.write(`data: ${JSON.stringify({ type: "compile", ...lastPayload })}\n\n`);
    }
    clients.add(res);
    req.on("close", () => clients.delete(res));
    return;
  }

  if (url.pathname === "/last" && req.method === "GET") {
    res.writeHead(200, { "Content-Type": "application/json" });
    res.end(JSON.stringify(lastPayload || { status: "empty" }));
    return;
  }

  if (url.pathname === "/compile" && req.method === "POST") {
    try {
      const body = await readJsonBody(req);
      ingestCompile(body);
      res.writeHead(200, { "Content-Type": "application/json" });
      res.end(JSON.stringify({ ok: true, clients: clients.size }));
    } catch (e) {
      res.writeHead(400, { "Content-Type": "application/json" });
      res.end(JSON.stringify({ error: String(e) }));
    }
    return;
  }

  if (url.pathname === "/irc/message" && req.method === "POST") {
    try {
      const body = await readJsonBody(req);
      const result = postIrc(body);
      if (result.error) {
        res.writeHead(400, { "Content-Type": "application/json" });
        res.end(JSON.stringify(result));
        return;
      }
      res.writeHead(200, { "Content-Type": "application/json" });
      res.end(JSON.stringify({ ok: true, event: result, clients: clients.size }));
    } catch (e) {
      res.writeHead(400, { "Content-Type": "application/json" });
      res.end(JSON.stringify({ error: String(e) }));
    }
    return;
  }

  if (url.pathname === "/irc/history" && req.method === "GET") {
    const channel = url.searchParams.get("channel");
    const limit = Math.min(Number(url.searchParams.get("limit") || 200), MAX_HISTORY);
    let lines = ircHistory;
    if (channel) {
      const ch = normalizeChannel(channel);
      lines = lines.filter((l) => l.channel === ch);
    }
    res.writeHead(200, { "Content-Type": "application/json" });
    res.end(JSON.stringify({ lines: lines.slice(-limit) }));
    return;
  }

  if (url.pathname === "/irc/channels" && req.method === "GET") {
    const counts = Object.fromEntries(DEFAULT_CHANNELS.map((c) => [c, 0]));
    for (const line of ircHistory) {
      const ch = String(line.channel || "");
      if (ch in counts) counts[ch] += 1;
      else counts[ch] = (counts[ch] || 0) + 1;
    }
    res.writeHead(200, { "Content-Type": "application/json" });
    res.end(JSON.stringify({ channels: DEFAULT_CHANNELS, counts, total: ircHistory.length }));
    return;
  }

  if (url.pathname === "/" && req.method === "GET") {
    res.writeHead(200, { "Content-Type": "application/json" });
    res.end(
      JSON.stringify({
        service: "187web-dock-relay",
        port: PORT,
        clients: clients.size,
        has_last: Boolean(lastPayload),
        irc_lines: ircHistory.length,
        channels: DEFAULT_CHANNELS,
      }),
    );
    return;
  }

  res.writeHead(404);
  res.end("not found");
});

server.listen(PORT, () => {
  console.log(`[187dock-relay] listening on http://localhost:${PORT}`);
  console.log(`[187dock-relay] SSE GET /events · POST /compile · POST /irc/message · GET /irc/history`);
});
