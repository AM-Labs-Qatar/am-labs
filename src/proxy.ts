import { NextResponse, type NextRequest } from "next/server";
import { jsonError, requestId } from "@/domains/admin/http";
import {
  LOGIN_CSRF_COOKIE,
  SESSION_COOKIE,
  newLoginCsrf,
  readSession,
  requestIsSecure,
  sessionCookie,
  sessionSecret,
} from "@/domains/admin/auth/session";

function isLogin(pathname: string) {
  return pathname === "/admin/login" || pathname === "/admin/login/";
}

function isAdminApi(pathname: string) {
  return pathname === "/api/admin" || pathname.startsWith("/api/admin/");
}

function isAdminPage(pathname: string) {
  return pathname === "/admin" || pathname.startsWith("/admin/");
}

function noindex(response: NextResponse) {
  response.headers.set("X-Robots-Tag", "noindex, nofollow");
  response.headers.set("Cache-Control", "no-store");
  return response;
}

function sessionFrom(request: NextRequest) {
  const token = request.cookies.get(SESSION_COOKIE)?.value;
  if (!token) return null;
  try {
    return readSession(token, sessionSecret());
  } catch {
    return null;
  }
}

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  if (!isAdminPage(pathname) && !isAdminApi(pathname))
    return NextResponse.next();
  const secure = requestIsSecure(
    request.headers.get("x-forwarded-proto"),
    request.nextUrl.protocol,
  );

  if (isAdminApi(pathname)) {
    if (!/^Bearer\s+\S+/i.test(request.headers.get("authorization") ?? "")) {
      return noindex(
        jsonError(401, "unauthorized", "Authentication required.", requestId()),
      );
    }
    return noindex(NextResponse.next());
  }

  const session = sessionFrom(request);
  if (isLogin(pathname)) {
    if (session)
      return noindex(NextResponse.redirect(new URL("/admin/", request.url)));
    const headers = new Headers(request.headers);
    const existing = request.cookies.get(LOGIN_CSRF_COOKIE)?.value;
    const csrf = existing || newLoginCsrf();
    headers.set("x-admin-login-csrf", csrf);
    const response = NextResponse.next({ request: { headers } });
    if (!existing) {
      response.cookies.set(LOGIN_CSRF_COOKIE, csrf, {
        ...sessionCookie(secure),
        maxAge: 60 * 60,
      });
    }
    return noindex(response);
  }

  if (!session)
    return noindex(
      NextResponse.redirect(new URL("/admin/login/", request.url)),
    );
  return noindex(NextResponse.next());
}

export const config = {
  matcher: ["/admin", "/admin/:path*", "/api/admin", "/api/admin/:path*"],
};
