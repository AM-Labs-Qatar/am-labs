import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { POST } from "@/app/api/intake/route";
import { getClient, listClients } from "@/domains/admin/repository";
import {
  composePhone,
  leadNameFromIdea,
  normalizePhone,
  validateIntake,
} from "@/domains/intake/validate";
import { useTestDb } from "./helpers";

async function postIntake(body: unknown, ip = "203.0.113.10") {
  return POST(
    new Request("https://amlabs.com/api/intake/", {
      method: "POST",
      headers: { "content-type": "application/json", "x-forwarded-for": ip },
      body: JSON.stringify(body),
    }),
  );
}

describe("intake", () => {
  beforeEach(async () => {
    await useTestDb();
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => new Response("{}", { status: 200 })),
    );
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    delete process.env.TELEGRAM_BOT_TOKEN;
    delete process.env.TELEGRAM_CHAT_ID;
  });

  it("normalizes Qatar WhatsApp numbers", () => {
    expect(normalizePhone("66443339")).toBe("+97466443339");
    expect(normalizePhone("+974 6644 3339")).toBe("+97466443339");
    expect(normalizePhone("abc")).toBe("");
  });

  it("composes dial code with local number", () => {
    expect(composePhone("974", "5555 1234")).toBe("+97455551234");
    expect(composePhone("971", "501234567")).toBe("+971501234567");
    expect(composePhone("974", "")).toBe("");
  });

  it("validates intake payloads at the boundary", () => {
    const bad = validateIntake({
      idea: "",
      budget: "",
      phone: "1",
      locale: "en",
    });
    expect(bad.value).toBeUndefined();
    expect(bad.errors.idea).toBeTruthy();
    expect(bad.errors.budget).toBeTruthy();
    expect(bad.errors.phone).toBeTruthy();

    const good = validateIntake({
      idea: "Digital menu",
      example: "https://example.com",
      budget: "5,000 – 10,000 QAR",
      phone: "55551234",
      locale: "ar",
    });
    expect(good.errors).toEqual({});
    expect(good.value).toEqual({
      idea: "Digital menu",
      example: "https://example.com",
      extra: "",
      budget: "5,000 – 10,000 QAR",
      phone: "+97455551234",
      locale: "ar",
    });
  });

  it("accepts an optional extra note", () => {
    const parsed = validateIntake({
      idea: "Shop site",
      example: "",
      extra: "Need Arabic and English",
      budget: "6500",
      phone: "+97455550000",
      locale: "en",
    });
    expect(parsed.value?.extra).toBe("Need Arabic and English");
  });

  it("accepts a typed budget amount", () => {
    const parsed = validateIntake({
      idea: "Shop site",
      example: "",
      budget: "6500",
      phone: "+97455550000",
      locale: "en",
    });
    expect(parsed.value?.budget).toBe("6500");
  });

  it("creates a lead and notifies Telegram when configured", async () => {
    process.env.TELEGRAM_BOT_TOKEN = "token";
    process.env.TELEGRAM_CHAT_ID = "123";
    const response = await postIntake({
      idea: "A bilingual digital menu",
      example: "",
      budget: "Under 5,000 QAR",
      phone: "+97455550000",
      locale: "en",
    });
    expect(response.status).toBe(201);
    const body = (await response.json()) as { ok: boolean; id: string };
    expect(body.ok).toBe(true);
    const client = await getClient(body.id);
    expect(client?.stage).toBe("lead");
    expect(client?.idea).toBe("A bilingual digital menu");
    expect(client?.phone).toBe("+97455550000");
    expect(client?.budget).toBe("Under 5,000 QAR");
    expect(client?.name).toBe(leadNameFromIdea("A bilingual digital menu"));
    expect(fetch).toHaveBeenCalledOnce();
  });

  it("still saves the lead when Telegram is not configured", async () => {
    const response = await postIntake({
      idea: "Booking site",
      example: "S-Ticket style",
      budget: "Not sure yet",
      phone: "55551234",
      locale: "ar",
    });
    expect(response.status).toBe(201);
    const body = (await response.json()) as { id: string };
    const client = await getClient(body.id);
    expect(client?.example).toBe("S-Ticket style");
    expect(client?.locale).toBe("ar");
    expect(fetch).not.toHaveBeenCalled();
  });

  it("rejects invalid phones without creating a client", async () => {
    const response = await postIntake({
      idea: "Anything",
      example: "",
      budget: "8000",
      phone: "12",
      locale: "en",
    });
    expect(response.status).toBe(400);
    const listed = await listClients({
      q: "",
      paidStatus: "",
      stage: "lead",
      limit: 10,
      offset: 0,
    });
    expect(listed.total).toBe(0);
  });

  it("does not fail the intake when Telegram times out", async () => {
    process.env.TELEGRAM_BOT_TOKEN = "token";
    process.env.TELEGRAM_CHAT_ID = "123";
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => {
        throw new DOMException("The operation was aborted", "TimeoutError");
      }),
    );
    const response = await postIntake({
      idea: "Menu app",
      example: "",
      budget: "12,000 QAR",
      phone: "+97455550001",
      locale: "en",
    });
    expect(response.status).toBe(201);
    const body = (await response.json()) as { id: string };
    expect(await getClient(body.id)).toBeTruthy();
  });
});
