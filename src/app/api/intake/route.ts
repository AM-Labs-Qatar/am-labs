import {
  clientIp,
  jsonError,
  jsonOk,
  readJson,
  requestId,
} from "@/domains/admin/http";
import { consumeIntake } from "@/domains/admin/rate-limit";
import { submitIntake } from "@/domains/intake/submit";
import { validateIntake } from "@/domains/intake/validate";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const id = requestId();
  const ip = clientIp(request);
  if (!(await consumeIntake(ip))) {
    return jsonError(
      429,
      "rate_limited",
      "Please wait a bit, then try again.",
      id,
    );
  }

  const body = await readJson(request);
  if (body === null) return jsonError(400, "invalid", "Send valid JSON.", id);

  const parsed = validateIntake(body);
  if (!parsed.value)
    return jsonError(400, "invalid", "Check the fields.", id, parsed.errors);

  try {
    const client = await submitIntake(parsed.value);
    return jsonOk({ ok: true, id: client.id }, id, 201);
  } catch (error) {
    console.error(error instanceof Error ? error.message : "intake failed");
    return jsonError(503, "unavailable", "Could not save your message.", id);
  }
}
