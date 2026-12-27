import { gate, invalid, missing } from "@/app/api/admin/gate";
import { jsonOk, readJson } from "@/domains/admin/http";
import {
  deleteProject,
  getProject,
  updateProject,
} from "@/domains/admin/repository";
import { validateProject } from "@/domains/admin/validate";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
type Context = { params: Promise<{ id: string; projectId: string }> };

export async function GET(request: Request, context: Context) {
  const auth = await gate(request);
  if (auth instanceof Response) return auth;
  const { id, projectId } = await context.params;
  const project = await getProject(id, projectId);
  if (!project) return missing(auth.requestId, "Project");
  return jsonOk({ project }, auth.requestId);
}

export async function PATCH(request: Request, context: Context) {
  const auth = await gate(request);
  if (auth instanceof Response) return auth;
  const parsed = validateProject(await readJson(request), true);
  if (Object.keys(parsed.errors).length || !parsed.value)
    return invalid(auth.requestId, parsed.errors);
  const { id, projectId } = await context.params;
  const project = await updateProject(id, projectId, parsed.value);
  if (!project) return missing(auth.requestId, "Project");
  return jsonOk({ project }, auth.requestId);
}

export async function DELETE(request: Request, context: Context) {
  const auth = await gate(request);
  if (auth instanceof Response) return auth;
  const { id, projectId } = await context.params;
  const removed = await deleteProject(id, projectId);
  if (!removed) return missing(auth.requestId, "Project");
  return jsonOk({ ok: true }, auth.requestId);
}
