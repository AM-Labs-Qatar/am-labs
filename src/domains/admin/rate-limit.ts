import { database, integer, nullableText, text } from "./db";

const LOGIN_WINDOW_MS = 15 * 60 * 1000;
const LOGIN_MAX_FAILURES = 5;
const LOGIN_LOCK_MS = 15 * 60 * 1000;
const API_FAILURE_WINDOW_MS = 15 * 60 * 1000;
const API_FAILURE_LIMIT = 10;
const API_WINDOW_MS = 60 * 1000;
const API_LIMIT = 120;
const INTAKE_WINDOW_MS = 15 * 60 * 1000;
const INTAKE_LIMIT = 8;

function iso(ms: number) {
  return new Date(ms).toISOString();
}

export async function loginIsLocked(
  ip: string,
  now = Date.now(),
): Promise<boolean> {
  const client = await database();
  const result = await client.execute({
    sql: "SELECT failures, window_started_at, locked_until FROM login_attempts WHERE ip = ?",
    args: [ip],
  });
  const row = result.rows[0];
  if (!row) return false;
  const lockedUntil = nullableText(row, "locked_until");
  return Boolean(lockedUntil && Date.parse(lockedUntil) > now);
}

export async function recordLoginFailure(
  ip: string,
  now = Date.now(),
): Promise<void> {
  const client = await database();
  const tx = await client.transaction("write");
  try {
    const result = await tx.execute({
      sql: "SELECT failures, window_started_at, locked_until FROM login_attempts WHERE ip = ?",
      args: [ip],
    });
    const row = result.rows[0];
    const stamp = iso(now);
    let failures = 1;
    let windowStarted = stamp;
    let lockedUntil: string | null = null;
    if (row) {
      const currentLock = nullableText(row, "locked_until");
      const windowStart = Date.parse(text(row, "window_started_at"));
      if (currentLock && Date.parse(currentLock) > now) {
        failures = integer(row, "failures");
        windowStarted = text(row, "window_started_at");
        lockedUntil = currentLock;
      } else if (now - windowStart < LOGIN_WINDOW_MS) {
        failures = integer(row, "failures") + 1;
        windowStarted = text(row, "window_started_at");
      }
    }
    if (failures >= LOGIN_MAX_FAILURES) lockedUntil = iso(now + LOGIN_LOCK_MS);
    await tx.execute({
      sql: `INSERT INTO login_attempts (ip, failures, window_started_at, locked_until, updated_at)
            VALUES (?, ?, ?, ?, ?)
            ON CONFLICT (ip) DO UPDATE SET
              failures = excluded.failures,
              window_started_at = excluded.window_started_at,
              locked_until = excluded.locked_until,
              updated_at = excluded.updated_at`,
      args: [ip, failures, windowStarted, lockedUntil, stamp],
    });
    await tx.commit();
  } catch (error) {
    await tx.rollback();
    throw error;
  }
}

export async function clearLoginFailures(ip: string): Promise<void> {
  const client = await database();
  await client.execute({
    sql: "DELETE FROM login_attempts WHERE ip = ?",
    args: [ip],
  });
}

async function consume(
  bucket: string,
  limit: number,
  windowMs: number,
  now: number,
): Promise<boolean> {
  const client = await database();
  const tx = await client.transaction("write");
  try {
    const result = await tx.execute({
      sql: "SELECT hits, window_started_at FROM api_limits WHERE bucket = ?",
      args: [bucket],
    });
    const row = result.rows[0];
    let hits = 1;
    let windowStarted = iso(now);
    if (row && now - Date.parse(text(row, "window_started_at")) < windowMs) {
      hits = integer(row, "hits") + 1;
      windowStarted = text(row, "window_started_at");
    }
    await tx.execute({
      sql: `INSERT INTO api_limits (bucket, hits, window_started_at)
            VALUES (?, ?, ?)
            ON CONFLICT (bucket) DO UPDATE SET
              hits = excluded.hits,
              window_started_at = excluded.window_started_at`,
      args: [bucket, hits, windowStarted],
    });
    await tx.commit();
    return hits <= limit;
  } catch (error) {
    await tx.rollback();
    throw error;
  }
}

export function recordApiFailure(ip: string, now = Date.now()) {
  return consume(
    `authfail:${ip}`,
    API_FAILURE_LIMIT,
    API_FAILURE_WINDOW_MS,
    now,
  );
}

export function consumeApiKey(keyHash: string, now = Date.now()) {
  return consume(`key:${keyHash}`, API_LIMIT, API_WINDOW_MS, now);
}

export function consumeIntake(ip: string, now = Date.now()) {
  return consume(`intake:${ip}`, INTAKE_LIMIT, INTAKE_WINDOW_MS, now);
}

export const rateLimits = {
  loginMaxFailures: LOGIN_MAX_FAILURES,
  apiFailureLimit: API_FAILURE_LIMIT,
  apiLimit: API_LIMIT,
  intakeLimit: INTAKE_LIMIT,
};
