import { describe, expect, it } from "vitest";
import {
  OUTBOX_STORAGE_KEY,
  clearOutbox,
  enqueueOutbox,
  readOutbox,
  writeOutbox,
  type OutboxEntry,
} from "./offline-outbox";

function memoryStorage(initial?: string) {
  let value = initial ?? null;
  return {
    getItem: (k: string) => (k === OUTBOX_STORAGE_KEY ? value : null),
    setItem: (k: string, v: string) => {
      if (k === OUTBOX_STORAGE_KEY) value = v;
    },
    get current() {
      return value;
    },
  };
}

describe("offline outbox", () => {
  it("round-trips queued entries in FIFO order", () => {
    const s = memoryStorage();
    enqueueOutbox({ channel: "#general", text: "first" }, s);
    enqueueOutbox({ channel: "#lab", text: "second", nick: "academy", kind: "academy" }, s);

    const entries = readOutbox(s);
    expect(entries).toHaveLength(2);
    expect(entries[0].text).toBe("first");
    expect(entries[1].channel).toBe("#lab");
    expect(entries[1].kind).toBe("academy");
    expect(entries[0].id).toBeTruthy();
    expect(entries[0].queuedAt).toBeTruthy();
  });

  it("returns [] for missing, corrupt, or malformed payloads", () => {
    expect(readOutbox(memoryStorage())).toEqual([]);
    expect(readOutbox(memoryStorage("not-json"))).toEqual([]);
    expect(readOutbox(memoryStorage('{"nope":true}'))).toEqual([]);
    expect(readOutbox(memoryStorage('[{"id":1}]'))).toEqual([]);
    expect(readOutbox(null)).toEqual([]);
  });

  it("caps the queue at 200 entries (drops oldest)", () => {
    const s = memoryStorage();
    const many: OutboxEntry[] = Array.from({ length: 210 }, (_, i) => ({
      id: `id-${i}`,
      queuedAt: new Date(0).toISOString(),
      channel: "#general",
      text: `msg-${i}`,
    }));
    writeOutbox(many, s);
    const entries = readOutbox(s);
    expect(entries).toHaveLength(200);
    expect(entries[0].text).toBe("msg-10");
  });

  it("clearOutbox empties the queue", () => {
    const s = memoryStorage();
    enqueueOutbox({ channel: "#general", text: "hi" }, s);
    clearOutbox(s);
    expect(readOutbox(s)).toEqual([]);
  });

  it("survives a storage backend that throws", () => {
    const throwing = {
      getItem: () => {
        throw new Error("denied");
      },
      setItem: () => {
        throw new Error("denied");
      },
    };
    expect(readOutbox(throwing)).toEqual([]);
    expect(() =>
      writeOutbox([], throwing),
    ).not.toThrow();
    expect(() => enqueueOutbox({ channel: "#general", text: "x" }, throwing)).not.toThrow();
  });
});
