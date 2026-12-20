import { beforeEach, describe, expect, it, vi } from "vitest";

import {
  LOCAL_SESSION_CHANGE,
  readLocalSession,
  removeLocalSession,
  subscribeLocalSession,
  writeLocalSession,
} from "@/lib/local-session";

describe("local session", () => {
  beforeEach(() => window.localStorage.clear());

  it("reads a fallback for missing or malformed values", () => {
    expect(readLocalSession("missing", ["fallback"])).toEqual(["fallback"]);
    window.localStorage.setItem("malformed", "{");
    expect(readLocalSession("malformed", "fallback")).toBe("fallback");
  });

  it("writes and removes JSON values", () => {
    writeLocalSession("value", { enabled: true });
    expect(readLocalSession("value", null)).toEqual({ enabled: true });

    removeLocalSession("value");
    expect(readLocalSession("value", null)).toBeNull();
  });

  it("notifies subscribers of local session changes", () => {
    const listener = vi.fn();
    const unsubscribe = subscribeLocalSession(listener);

    window.dispatchEvent(new Event(LOCAL_SESSION_CHANGE));
    expect(listener).toHaveBeenCalledOnce();

    unsubscribe();
    window.dispatchEvent(new Event(LOCAL_SESSION_CHANGE));
    expect(listener).toHaveBeenCalledOnce();
  });
});
