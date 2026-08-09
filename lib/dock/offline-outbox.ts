"use client";

/**
 * Offline outbox for the dock (Idea 1): when the relay is unreachable,
 * operator actions (IRC lines, academy events) are queued in localStorage and
 * flushed in order once the relay comes back — "works on a plane, syncs when
 * you land."
 */

export type OutboxIrcDraft = {
  channel: string;
  text: string;
  nick?: string;
  kind?: string;
};

export type OutboxEntry = OutboxIrcDraft & {
  id: string;
  queuedAt: string;
};

export const OUTBOX_STORAGE_KEY = "dock.outbox.v1";
const MAX_ENTRIES = 200;

type StorageLike = Pick<Storage, "getItem" | "setItem">;

function defaultStorage(): StorageLike | null {
  try {
    if (typeof window !== "undefined" && window.localStorage) {
      return window.localStorage;
    }
  } catch {
    /* storage can throw in private mode */
  }
  return null;
}

function makeId(): string {
  try {
    if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
      return crypto.randomUUID();
    }
  } catch {
    /* fall through */
  }
  return `q-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

function isOutboxEntry(v: unknown): v is OutboxEntry {
  if (!v || typeof v !== "object") return false;
  const o = v as Record<string, unknown>;
  return (
    typeof o.id === "string" &&
    typeof o.queuedAt === "string" &&
    typeof o.channel === "string" &&
    typeof o.text === "string"
  );
}

export function readOutbox(storage: StorageLike | null = defaultStorage()): OutboxEntry[] {
  if (!storage) return [];
  try {
    const raw = storage.getItem(OUTBOX_STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(isOutboxEntry).slice(-MAX_ENTRIES);
  } catch {
    return [];
  }
}

export function writeOutbox(
  entries: OutboxEntry[],
  storage: StorageLike | null = defaultStorage(),
): void {
  if (!storage) return;
  try {
    storage.setItem(OUTBOX_STORAGE_KEY, JSON.stringify(entries.slice(-MAX_ENTRIES)));
  } catch {
    /* quota exceeded — outbox is best-effort by design */
  }
}

export function enqueueOutbox(
  draft: OutboxIrcDraft,
  storage: StorageLike | null = defaultStorage(),
): OutboxEntry {
  const entry: OutboxEntry = {
    ...draft,
    id: makeId(),
    queuedAt: new Date().toISOString(),
  };
  writeOutbox([...readOutbox(storage), entry], storage);
  return entry;
}

export function clearOutbox(storage: StorageLike | null = defaultStorage()): void {
  writeOutbox([], storage);
}
