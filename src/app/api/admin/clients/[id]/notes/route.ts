import { gate, invalid, missing } from "@/app/api/admin/gate";
import { jsonOk, readJson } from "@/domains/admin/http";
import { createNote, getClient, listNotes } from "@/domains/admin/repository";
import { validateNote } from "@/domains/admin/validate";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
type Context = { params: Promise<{ id: string }> };

export async function GET(request: Request, context: Context) {
  const auth = await gate(request);
  if (auth instanceof Response) return auth;
  const { id } = await context.params;
  if (!(await getClient(id))) return missing(auth.requestId, "Client");
  return jsonOk({ notes: await listNotes(id) }, auth.requestId);
}

export async function POST(request: Request, context: Context) {
  const auth = await gate(request);
  if (auth instanceof Response) return auth;
  const parsed = validateNote(await readJson(request));
  if (!parsed.value) return invalid(auth.requestId, parsed.errors);
  const { id } = await context.params;
  const note = await createNote(id, parsed.value.body);
  if (!note) return missing(auth.requestId, "Client");
  return jsonOk({ note }, auth.requestId, 201);
}
