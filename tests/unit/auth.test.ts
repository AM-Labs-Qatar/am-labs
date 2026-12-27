import { describe, expect, it, vi } from "vitest";
import { hashPassword, verifyPassword } from "@/domains/admin/auth/password";
import { csrfOk, loginCsrfOk } from "@/domains/admin/auth/guard";
import {
  encodeSession,
  readSession,
  sessionCookie,
  signSession,
  tokensMatch,
  bearerMatches,
  SESSION_TTL_SECONDS,
} from "@/domains/admin/auth/session";

vi.mock("next/headers", () => ({
  cookies: async () => ({
    get: (name: string) =>
      name === "am_admin_login" ? { value: "login-csrf-token" } : undefined,
  }),
  headers: async () => new Headers(),
}));

const secret = "session-secret-that-is-long-enough";

describe("password", () => {
  it("accepts the password that was hashed", async () => {
    const hash = await hashPassword("correct horse battery");
    expect(hash.startsWith("scrypt$")).toBe(true);
    expect(await verifyPassword("correct horse battery", hash)).toBe(true);
  });

  it("rejects a different password and a broken hash", async () => {
    const hash = await hashPassword("correct horse battery");
    expect(await verifyPassword("wrong horse battery", hash)).toBe(false);
    expect(await verifyPassword("correct horse battery", "scrypt$nope")).toBe(
      false,
    );
  });
});

describe("session cookie", () => {
  it("round-trips a signed cookie and rejects tampering, expiry, and the wrong secret", () => {
    const { token, session } = signSession(
      secret,
      Date.parse("2026-10-16T00:00:00Z"),
    );
    expect(
      readSession(token, secret, Date.parse("2026-10-16T00:00:00Z"))?.csrf,
    ).toBe(session.csrf);
    const [payload, signature] = token.split(".");
    expect(readSession(`${payload}x.${signature}`, secret)).toBeNull();
    expect(readSession(token, "another-secret-that-is-long-enough")).toBeNull();
    const expired = encodeSession(
      { ...session, exp: session.iat + SESSION_TTL_SECONDS },
      secret,
    );
    expect(readSession(expired, secret, (session.exp + 5) * 1000)).toBeNull();
  });

  it("sets an httpOnly strict cookie on /admin", () => {
    expect(sessionCookie(true)).toMatchObject({
      httpOnly: true,
      secure: true,
      sameSite: "strict",
      path: "/admin",
      maxAge: SESSION_TTL_SECONDS,
    });
    expect(sessionCookie(false).secure).toBe(false);
  });

  it("compares csrf tokens and bearer keys without accepting a blank value", () => {
    expect(tokensMatch("csrf-token-value", "csrf-token-value")).toBe(true);
    expect(tokensMatch("csrf-token-value", "csrf-token-other")).toBe(false);
    expect(tokensMatch("csrf-token-value", "short")).toBe(false);
    expect(bearerMatches("Bearer secret-api-key", "secret-api-key")).toBe(true);
    expect(bearerMatches("Bearer wrong-api-key", "secret-api-key")).toBe(false);
    expect(bearerMatches(null, "secret-api-key")).toBe(false);
  });
});

describe("csrf", () => {
  it("accepts only the session token on a mutating form", async () => {
    const { session } = signSession(secret, Date.parse("2026-10-16T00:00:00Z"));
    const good = new FormData();
    good.set("csrf", session.csrf);
    const bad = new FormData();
    bad.set("csrf", "not-the-session-token");
    expect(await csrfOk(session, good)).toBe(true);
    expect(await csrfOk(session, bad)).toBe(false);
    expect(await csrfOk(session, new FormData())).toBe(false);
  });

  it("accepts only the login cookie token", async () => {
    const good = new FormData();
    good.set("csrf", "login-csrf-token");
    const bad = new FormData();
    bad.set("csrf", "other-login-token");
    expect(await loginCsrfOk(good)).toBe(true);
    expect(await loginCsrfOk(bad)).toBe(false);
    expect(await loginCsrfOk(new FormData())).toBe(false);
  });
});
