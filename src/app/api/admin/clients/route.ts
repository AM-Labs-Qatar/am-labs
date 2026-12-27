import { gate, invalid } from "@/app/api/admin/gate";
import { jsonOk, readJson } from "@/domains/admin/http";
import { createClient, listClients } from "@/domains/admin/repository";
import { pageQuery, validateClient } from "@/domains/admin/validate";
import type { ClientInput } from "@/domains/admin/model";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const auth = await gate(request);
  if (auth instanceof Response) return auth;
  const query = pageQuery(new URL(request.url).searchParams);
  const result = await listClients(query);
  return jsonOk(
    {
      clients: result.clients,
      page: { limit: query.limit, offset: query.offset, total: result.total },
    },
    auth.requestId,
  );
}

export async function POST(request: Request) {
  const auth = await gate(request);
  if (auth instanceof Response) return auth;
  const parsed = validateClient(await readJson(request));
  if (
    !parsed.value?.name ||
    !parsed.value.paidStatus ||
    parsed.value.contactName === undefined ||
    parsed.value.email === undefined ||
    parsed.value.phone === undefined
  ) {
    return invalid(auth.requestId, parsed.errors);
  }
  const created = await createClient(parsed.value as ClientInput);
  return jsonOk({ client: created }, auth.requestId, 201);
}
