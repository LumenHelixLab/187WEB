"use client";

/**
 * Service-worker registration for the static export (GitHub Pages serves the
 * site under a basePath, so SW_URL must be resolved relative to the document,
 * never as a domain-absolute path).
 *
 * Escape hatch: add `?nosw=1` to the URL once to unregister + clear caches —
 * the flag is persisted in localStorage so hard-refreshes stay clean. Remove
 * the flag by visiting with `?sw=1`.
 */

const SW_URL = "dock-sw.js";
const DISABLE_KEY = "dock.sw.disabled";

function shouldSkip(): boolean {
  try {
    const q = new URLSearchParams(window.location.search);
    if (q.get("nosw") === "1") {
      window.localStorage.setItem(DISABLE_KEY, "1");
    } else if (q.get("sw") === "1") {
      window.localStorage.removeItem(DISABLE_KEY);
    }
    return window.localStorage.getItem(DISABLE_KEY) === "1";
  } catch {
    return false;
  }
}

async function clearAll(): Promise<void> {
  try {
    const regs = await navigator.serviceWorker.getRegistrations();
    await Promise.all(regs.map((r) => r.unregister()));
    if ("caches" in window) {
      const keys = await window.caches.keys();
      await Promise.all(keys.map((k) => window.caches.delete(k)));
    }
  } catch {
    /* best-effort */
  }
}

export function registerDockServiceWorker(swUrl: string = SW_URL): void {
  if (typeof window === "undefined" || !("serviceWorker" in navigator)) return;

  if (shouldSkip()) {
    void clearAll();
    return;
  }

  const onLoad = () => {
    navigator.serviceWorker
      .register(swUrl)
      .catch(() => {
        /* offline support is progressive — never break the page over it */
      });
  };

  if (document.readyState === "complete") {
    onLoad();
  } else {
    window.addEventListener("load", onLoad, { once: true });
  }
}
