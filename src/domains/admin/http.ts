import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import type { FieldErrors } from "./model";

export function requestId() {
  return randomUUID();
}

export function jsonError(
  status: number,
  code: string,
  message: string,
  id: string,
  fields?: FieldErrors,
) {
  return NextResponse.json(
    { error: { code, message, ...(fields ? { fields } : {}) }, requestId: id },
    {
      status,
      headers: {
        "x-request-id": id,
        "X-Robots-Tag": "noindex, nofollow",
        "Cache-Control": "no-store",
      },
    },
  );
}

export function jsonOk(
  body: Record<string, unknown>,
  id: string,
  status = 200,
) {
  return NextResponse.json(
    { ...body, requestId: id },
    {
      status,
      headers: {
        "x-request-id": id,
        "X-Robots-Tag": "noindex, nofollow",
        "Cache-Control": "no-store",
      },
    },
  );
}

export async function readJson(request: Request): Promise<unknown> {
  const textBody = await request.text();
  if (!textBody) return {};
  try {
    return JSON.parse(textBody) as unknown;
  } catch {
    return null;
  }
}

export function clientIp(request: Request) {
  const forwarded = request.headers.get("x-forwarded-for");
  const first = forwarded?.split(",")[0]?.trim();
  if (first) return first.slice(0, 64);
  const real = request.headers.get("x-real-ip")?.trim();
  if (real) return real.slice(0, 64);
  return "unknown";
}
