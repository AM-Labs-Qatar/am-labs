import { createHash } from "node:crypto";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { clientIp, jsonError, requestId } from "../http";
import { consumeApiKey, recordApiFailure } from "../rate-limit";
import {
  LOGIN_CSRF_COOKIE,
  SESSION_COOKIE,
  apiKey,
  bearerMatches,
  readSession,
  requestIsSecure,
  sessionSecret,
  tokensMatch,
  type Session,
} from "./session";

export async function currentSession(): Promise<Session | null> {
  const jar = await cookies();
  const token = jar.get(SESSION_COOKIE)?.value;
  if (!token) return null;
  try {
    return readSession(token, sessionSecret());
  } catch {
    return null;
  }
}

export async function requirePageSession(): Promise<Session> {
  const session = await currentSession();
  if (!session) redirect("/admin/login/");
  return session;
}

export async function csrfOk(session: Session, form: FormData) {
  const provided = form.get("csrf");
  return typeof provided === "string" && tokensMatch(session.csrf, provided);
}

export async function loginCsrfOk(form: FormData) {
  const jar = await cookies();
  const expected = jar.get(LOGIN_CSRF_COOKIE)?.value ?? "";
  const provided = form.get("csrf");
  return typeof provided === "string" && tokensMatch(expected, provided);
}

export async function secureCookie() {
  const headerList = await headers();
  return requestIsSecure(headerList.get("x-forwarded-proto"), "http:");
}

export async function authorizeApi(request: Request) {
  const id = requestId();
  let key: string;
  try {
    key = apiKey();
  } catch (error) {
    console.error(
      error instanceof Error ? error.message : "Admin auth is not configured.",
    );
    return jsonError(401, "unauthorized", "Authentication required.", id);
  }
  const ok = bearerMatches(request.headers.get("authorization"), key);
  if (!ok) {
    try {
      const allowed = await recordApiFailure(clientIp(request));
      if (!allowed)
        return jsonError(
          429,
          "rate_limited",
          "Too many requests. Try again later.",
          id,
        );
    } catch (error) {
      console.error(
        error instanceof Error
          ? error.message
          : "Could not record an API failure.",
      );
    }
    return jsonError(401, "unauthorized", "Authentication required.", id);
  }
  try {
    const keyHash = createHash("sha256").update(key).digest("hex");
    const allowed = await consumeApiKey(keyHash);
    if (!allowed)
      return jsonError(
        429,
        "rate_limited",
        "Too many requests. Try again later.",
        id,
      );
  } catch (error) {
    console.error(
      error instanceof Error
        ? error.message
        : "Could not apply the API rate limit.",
    );
    return jsonError(
      503,
      "unavailable",
      "The admin service is unavailable.",
      id,
    );
  }
  return { requestId: id };
}
