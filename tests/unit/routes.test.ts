import { NextRequest } from "next/server";
import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import {
  GET as listClients,
  POST as createClientRoute,
} from "@/app/api/admin/clients/route";
import {
  DELETE as deleteClient,
  GET as getClient,
  PATCH as patchClient,
} from "@/app/api/admin/clients/[id]/route";
import {
  GET as listProjects,
  POST as createProject,
} from "@/app/api/admin/clients/[id]/projects/route";
import {
  DELETE as deleteProject,
  GET as getProject,
  PATCH as patchProject,
} from "@/app/api/admin/clients/[id]/projects/[projectId]/route";
import {
  GET as listPayments,
  POST as createPayment,
} from "@/app/api/admin/clients/[id]/payments/route";
import {
  DELETE as deletePayment,
  GET as getPayment,
  PATCH as patchPayment,
} from "@/app/api/admin/clients/[id]/payments/[paymentId]/route";
import {
  GET as listNotes,
  POST as createNote,
} from "@/app/api/admin/clients/[id]/notes/route";
import {
  DELETE as deleteNote,
  GET as getNote,
  PATCH as patchNote,
} from "@/app/api/admin/clients/[id]/notes/[noteId]/route";
import { POST as markPaid } from "@/app/api/admin/clients/[id]/mark-paid/route";
import { proxy } from "@/proxy";
import { encodeSession, signSession } from "@/domains/admin/auth/session";
import robots from "@/app/robots";
import sitemap from "@/app/sitemap";
import { useTestDb } from "./helpers";

const id = "00000000-0000-4000-8000-000000000000";
const child = "00000000-0000-4000-8000-000000000001";
const secret = "session-secret-that-is-long-enough";

beforeAll(() => {
  process.env.ADMIN_API_KEY = "test-admin-api-key";
  process.env.ADMIN_SESSION_SECRET = secret;
});

beforeEach(useTestDb);

describe("admin routes without a session", () => {
  it("answers every API handler with 401", async () => {
    const context = {
      params: Promise.resolve({
        id,
        projectId: child,
        paymentId: child,
        noteId: child,
      }),
    };
    const calls: Promise<Response>[] = [
      listClients(new Request("https://amlabs.com/api/admin/clients/")),
      createClientRoute(
        new Request("https://amlabs.com/api/admin/clients/", {
          method: "POST",
        }),
      ),
      getClient(
        new Request(`https://amlabs.com/api/admin/clients/${id}/`),
        context,
      ),
      patchClient(
        new Request(`https://amlabs.com/api/admin/clients/${id}/`, {
          method: "PATCH",
        }),
        context,
      ),
      deleteClient(
        new Request(`https://amlabs.com/api/admin/clients/${id}/`, {
          method: "DELETE",
        }),
        context,
      ),
      listProjects(
        new Request(`https://amlabs.com/api/admin/clients/${id}/projects/`),
        context,
      ),
      createProject(
        new Request(`https://amlabs.com/api/admin/clients/${id}/projects/`, {
          method: "POST",
        }),
        context,
      ),
      getProject(
        new Request(
          `https://amlabs.com/api/admin/clients/${id}/projects/${child}/`,
        ),
        context,
      ),
      patchProject(
        new Request(
          `https://amlabs.com/api/admin/clients/${id}/projects/${child}/`,
          { method: "PATCH" },
        ),
        context,
      ),
      deleteProject(
        new Request(
          `https://amlabs.com/api/admin/clients/${id}/projects/${child}/`,
          { method: "DELETE" },
        ),
        context,
      ),
      listPayments(
        new Request(`https://amlabs.com/api/admin/clients/${id}/payments/`),
        context,
      ),
      createPayment(
        new Request(`https://amlabs.com/api/admin/clients/${id}/payments/`, {
          method: "POST",
        }),
        context,
      ),
      getPayment(
        new Request(
          `https://amlabs.com/api/admin/clients/${id}/payments/${child}/`,
        ),
        context,
      ),
      patchPayment(
        new Request(
          `https://amlabs.com/api/admin/clients/${id}/payments/${child}/`,
          { method: "PATCH" },
        ),
        context,
      ),
      deletePayment(
        new Request(
          `https://amlabs.com/api/admin/clients/${id}/payments/${child}/`,
          { method: "DELETE" },
        ),
        context,
      ),
      listNotes(
        new Request(`https://amlabs.com/api/admin/clients/${id}/notes/`),
        context,
      ),
      createNote(
        new Request(`https://amlabs.com/api/admin/clients/${id}/notes/`, {
          method: "POST",
        }),
        context,
      ),
      getNote(
        new Request(
          `https://amlabs.com/api/admin/clients/${id}/notes/${child}/`,
        ),
        context,
      ),
      patchNote(
        new Request(
          `https://amlabs.com/api/admin/clients/${id}/notes/${child}/`,
          { method: "PATCH" },
        ),
        context,
      ),
      deleteNote(
        new Request(
          `https://amlabs.com/api/admin/clients/${id}/notes/${child}/`,
          { method: "DELETE" },
        ),
        context,
      ),
      markPaid(
        new Request(`https://amlabs.com/api/admin/clients/${id}/mark-paid/`, {
          method: "POST",
        }),
        context,
      ),
    ];
    const responses = await Promise.all(calls);
    expect(responses.every((response) => response.status === 401)).toBe(true);
    const body = (await responses[0].json()) as {
      error: { code: string };
      requestId: string;
    };
    expect(body.error.code).toBe("unauthorized");
    expect(body.requestId).toMatch(/[0-9a-f-]{36}/);
  });

  it("redirects admin pages and rejects the API at the proxy", () => {
    for (const path of [
      "/admin",
      "/admin/",
      "/admin/manage/",
      `/admin/clients/${id}/`,
    ]) {
      const response = proxy(new NextRequest(`https://amlabs.com${path}`));
      expect(response.status).toBe(307);
      expect(response.headers.get("location")).toContain("/admin/login/");
      expect(response.headers.get("x-robots-tag")).toContain("noindex");
    }
    const login = proxy(new NextRequest("https://amlabs.com/admin/login/"));
    expect(login.status).toBe(200);
    expect(login.headers.get("x-robots-tag")).toContain("noindex");
    const api = proxy(new NextRequest("https://amlabs.com/api/admin/clients/"));
    expect(api.status).toBe(401);
  });

  it("lets a signed cookie and a bearer token through the proxy", () => {
    const { token } = signSession(secret);
    const page = proxy(
      new NextRequest("https://amlabs.com/admin/", {
        headers: { cookie: `am_admin=${token}` },
      }),
    );
    expect(page.status).toBe(200);
    const api = proxy(
      new NextRequest("https://amlabs.com/api/admin/clients/", {
        headers: { authorization: "Bearer test-admin-api-key" },
      }),
    );
    expect(api.status).toBe(200);
    const tampered = encodeSession(
      { iat: 1, exp: 9_999_999_999, csrf: "csrf-token-value-1234" },
      "other-secret-that-is-long-enough!!",
    );
    const rejected = proxy(
      new NextRequest("https://amlabs.com/admin/", {
        headers: { cookie: `am_admin=${tampered}` },
      }),
    );
    expect(rejected.headers.get("location")).toContain("/admin/login/");
  });

  it("keeps the admin desk out of the sitemap and robots file", () => {
    const map = sitemap();
    expect(map.some((entry) => entry.url.includes("/admin"))).toBe(false);
    const rules = robots().rules;
    const rule = Array.isArray(rules) ? rules[0] : rules;
    expect(rule.disallow).toEqual(
      expect.arrayContaining(["/admin", "/api/admin"]),
    );
  });
});
