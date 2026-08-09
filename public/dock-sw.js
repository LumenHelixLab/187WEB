/* 187DOCK service worker — offline operator shell (Idea 1).
 *
 * Strategy:
 *  - Precache the dock shell, manifest prompt index, and brand icons at
 *    install (versioned cache, so deploys roll forward cleanly).
 *  - Navigations: network-first, fall back to the cached /dock shell so the
 *    operator surface always boots — even fully offline.
 *  - Same-origin GETs: cache-first for precached assets, otherwise
 *    network-first with cache fill (stale shell served when offline).
 *  - Relay/API calls (http://localhost:18780, /irc/*, /events) are NEVER
 *    intercepted — live traffic stays live.
 *
 * Served from the site root (public/) so its scope covers the whole static
 * export, including the GitHub Pages basePath.
 */

const VERSION = "dock-v1";

const RAW_PRECACHE = [
  "dock/",
  "187ai-eye/manifest-index.json",
  "images/187web_badge_icon.png",
  "icon.svg",
];

function base() {
  return new URL("./", self.location.href);
}

function fromBase(path) {
  return new URL(path, base()).pathname;
}

function resolvePrecache() {
  // Precache the basePath root too, so "offline home" still resolves.
  return [fromBase("./"), ...RAW_PRECACHE.map(fromBase)];
}

function isPageAsset(url) {
  return (
    url.origin === self.location.origin &&
    (url.pathname.startsWith(base().pathname) || url.pathname === "/") &&
    url.pathname !== fromBase("dock-sw.js")
  );
}

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(VERSION)
      .then((cache) => cache.addAll(resolvePrecache()))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(keys.filter((k) => k !== VERSION).map((k) => caches.delete(k))),
      )
      .then(() => self.clients.claim()),
  );
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;

  const url = new URL(request.url);

  // Never touch cross-origin traffic (relay, Gemini, fonts, etc.).
  if (url.origin !== self.location.origin) return;

  // Navigations: network-first, dock shell as the offline fallback.
  if (request.mode === "navigate") {
    event.respondWith(
      fetch(request)
        .then((res) => {
          if (res.ok && isPageAsset(url)) {
            const copy = res.clone();
            caches.open(VERSION).then((c) => c.put(request, copy));
          }
          return res;
        })
        .catch(async () => {
          const cached = await caches.match(request);
          if (cached) return cached;
          const shell = await caches.match(fromBase("dock/"));
          return shell || Response.error();
        }),
    );
    return;
  }

  if (!isPageAsset(url)) return;

  // Precached assets: cache-first (immutable per VERSION).
  event.respondWith(
    caches.match(request).then((cached) => {
      if (cached) return cached;
      return fetch(request).then((res) => {
        if (res.ok) {
          const copy = res.clone();
          caches.open(VERSION).then((c) => c.put(request, copy));
        }
        return res;
      });
    }),
  );
});
