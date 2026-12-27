import { beforeEach, describe, expect, it } from "vitest";
import {
  consumeApiKey,
  clearLoginFailures,
  loginIsLocked,
  recordApiFailure,
  recordLoginFailure,
} from "@/domains/admin/rate-limit";
import { useTestDb } from "./helpers";

beforeEach(useTestDb);

describe("rate limits", () => {
  it("locks an address after repeated login failures and clears it after success", async () => {
    const now = Date.parse("2026-10-16T00:00:00Z");
    for (let attempt = 0; attempt < 4; attempt += 1) {
      await recordLoginFailure("203.0.113.5", now + attempt);
      expect(await loginIsLocked("203.0.113.5", now + attempt)).toBe(false);
    }
    await recordLoginFailure("203.0.113.5", now + 4);
    expect(await loginIsLocked("203.0.113.5", now + 5)).toBe(true);
    expect(await loginIsLocked("203.0.113.9", now + 5)).toBe(false);
    await clearLoginFailures("203.0.113.5");
    expect(await loginIsLocked("203.0.113.5", now + 6)).toBe(false);
  });

  it("limits bad API attempts and a valid key separately", async () => {
    const now = Date.parse("2026-10-16T00:00:00Z");
    for (let attempt = 0; attempt < 10; attempt += 1) {
      expect(await recordApiFailure("198.51.100.4", now)).toBe(true);
    }
    expect(await recordApiFailure("198.51.100.4", now)).toBe(false);
    expect(await recordApiFailure("198.51.100.8", now)).toBe(true);
    for (let attempt = 0; attempt < 120; attempt += 1) {
      expect(await consumeApiKey("abc123", now)).toBe(true);
    }
    expect(await consumeApiKey("abc123", now)).toBe(false);
    expect(await consumeApiKey("other", now)).toBe(true);
  });
});
