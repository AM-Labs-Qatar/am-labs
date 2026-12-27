import {
  createHash,
  createHmac,
  randomBytes,
  timingSafeEqual,
} from "node:crypto";

export const SESSION_COOKIE = "am_admin";
export const LOGIN_CSRF_COOKIE = "am_admin_login";
export const SESSION_TTL_SECONDS = 7 * 24 * 60 * 60;

export type Session = { iat: number; exp: number; csrf: string };

export function sessionSecret(): string {
  const secret = process.env.ADMIN_SESSION_SECRET ?? "";
  if (secret.length < 32) {
    throw new Error("ADMIN_SESSION_SECRET must be at least 32 characters.");
  }
  return secret;
}

export function apiKey(): string {
  const key = process.env.ADMIN_API_KEY ?? "";
  if (key.length < 16)
    throw new Error("ADMIN_API_KEY must be at least 16 characters.");
  return key;
}

export function passwordHash(): string {
  const hash = process.env.ADMIN_PASSWORD_HASH ?? "";
  if (!hash.startsWith("scrypt$"))
    throw new Error("ADMIN_PASSWORD_HASH is not set.");
  return hash;
}

function isSession(value: unknown): value is Session {
  if (!value || typeof value !== "object") return false;
  const session = value as Session;
  return (
    Number.isInteger(session.iat) &&
    Number.isInteger(session.exp) &&
    typeof session.csrf === "string" &&
    session.csrf.length >= 16 &&
    session.exp > session.iat
  );
}

export function encodeSession(session: Session, secret: string): string {
  const payload = Buffer.from(JSON.stringify(session)).toString("base64url");
  const signature = createHmac("sha256", secret)
    .update(payload)
    .digest("base64url");
  return `${payload}.${signature}`;
}

export function signSession(
  secret: string,
  now = Date.now(),
): { token: string; session: Session } {
  const session: Session = {
    iat: Math.floor(now / 1000),
    exp: Math.floor(now / 1000) + SESSION_TTL_SECONDS,
    csrf: randomBytes(32).toString("base64url"),
  };
  return { token: encodeSession(session, secret), session };
}

export function readSession(
  token: string,
  secret: string,
  now = Date.now(),
): Session | null {
  const dot = token.indexOf(".");
  if (dot <= 0 || dot !== token.lastIndexOf(".")) return null;
  const payload = token.slice(0, dot);
  const signature = token.slice(dot + 1);
  const expected = createHmac("sha256", secret)
    .update(payload)
    .digest("base64url");
  const left = Buffer.from(signature);
  const right = Buffer.from(expected);
  if (left.length !== right.length || !timingSafeEqual(left, right))
    return null;
  try {
    const parsed: unknown = JSON.parse(
      Buffer.from(payload, "base64url").toString("utf8"),
    );
    if (!isSession(parsed)) return null;
    if (parsed.exp * 1000 <= now) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function tokensMatch(expected: string, provided: string): boolean {
  const left = Buffer.from(expected);
  const right = Buffer.from(provided);
  if (left.length === 0 || left.length !== right.length) return false;
  return timingSafeEqual(left, right);
}

export function newLoginCsrf(): string {
  return randomBytes(32).toString("base64url");
}

export function bearerMatches(header: string | null, key: string): boolean {
  const match = /^Bearer\s+(\S+)\s*$/i.exec(header ?? "");
  const provided = match?.[1] ?? "";
  const left = createHash("sha256").update(provided).digest();
  const right = createHash("sha256").update(key).digest();
  return timingSafeEqual(left, right) && provided.length > 0;
}

export function sessionCookie(secure: boolean) {
  return {
    httpOnly: true as const,
    secure,
    sameSite: "strict" as const,
    path: "/admin",
    maxAge: SESSION_TTL_SECONDS,
  };
}

export function requestIsSecure(
  proto: string | null,
  protocol: string,
): boolean {
  const forwarded = proto?.split(",")[0]?.trim();
  if (forwarded) return forwarded === "https";
  return protocol === "https:";
}
