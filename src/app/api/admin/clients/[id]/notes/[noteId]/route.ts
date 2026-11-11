import { gate, invalid, missing } from "@/app/api/admin/gate";
import { jsonOk, readJson } from "@/domains/admin/http";
import { deleteNote, getNote, updateNote } from "@/domains/admin/repository";
import { validateNote } from "@/domains/admin/validate";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
type Context = { params: Promise<{ id: string; noteId: string }> };

export async function GET(request: Request, context: Context) {
  const auth = await gate(request);
  if (auth instanceof Response) return auth;
  const { id, noteId } = await context.params;
  const note = await getNote(id, noteId);
  if (!note) return missing(auth.requestId, "Note");
  return jsonOk({ note }, auth.requestId);
}

export async function PATCH(request: Request, context: Context) {
  const auth = await gate(request);
  if (auth instanceof Response) return auth;
  const parsed = validateNote(await readJson(request));
  if (!parsed.value) return invalid(auth.requestId, parsed.errors);
  const { id, noteId } = await context.params;
  const note = await updateNote(id, noteId, parsed.value.body);
  if (!note) return missing(auth.requestId, "Note");
  return jsonOk({ note }, auth.requestId);
}

export async function DELETE(request: Request, context: Context) {
  const auth = await gate(request);
  if (auth instanceof Response) return auth;
  const { id, noteId } = await context.params;
  const removed = await deleteNote(id, noteId);
  if (!removed) return missing(auth.requestId, "Note");
  return jsonOk({ ok: true }, auth.requestId);
}
