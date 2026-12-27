import { gate, invalid, missing } from "@/app/api/admin/gate";
import { jsonOk, readJson } from "@/domains/admin/http";
import {
  deleteClient,
  getClient,
  updateClient,
} from "@/domains/admin/repository";
import { validateClient } from "@/domains/admin/validate";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type Context = { params: Promise<{ id: string }> };

export async function GET(request: Request, context: Context) {
  const auth = await gate(request);
  if (auth instanceof Response) return auth;
  const { id } = await context.params;
  const client = await getClient(id);
  if (!client) return missing(auth.requestId, "Client");
  return jsonOk({ client }, auth.requestId);
}

export async function PATCH(request: Request, context: Context) {
  const auth = await gate(request);
  if (auth instanceof Response) return auth;
  const { id } = await context.params;
  const parsed = validateClient(await readJson(request), true);
  if (Object.keys(parsed.errors).length || !parsed.value)
    return invalid(auth.requestId, parsed.errors);
  const client = await updateClient(id, parsed.value);
  if (!client) return missing(auth.requestId, "Client");
  return jsonOk({ client }, auth.requestId);
}

export async function DELETE(request: Request, context: Context) {
  const auth = await gate(request);
  if (auth instanceof Response) return auth;
  const { id } = await context.params;
  const removed = await deleteClient(id);
  if (!removed) return missing(auth.requestId, "Client");
  return jsonOk({ ok: true }, auth.requestId);
}
