import { gate, invalid, missing } from "@/app/api/admin/gate";
import type { ProjectInput } from "@/domains/admin/model";
import { jsonOk, readJson } from "@/domains/admin/http";
import {
  createProject,
  getClient,
  listProjects,
} from "@/domains/admin/repository";
import { validateProject } from "@/domains/admin/validate";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
type Context = { params: Promise<{ id: string }> };

export async function GET(request: Request, context: Context) {
  const auth = await gate(request);
  if (auth instanceof Response) return auth;
  const { id } = await context.params;
  if (!(await getClient(id))) return missing(auth.requestId, "Client");
  const projects = await listProjects(id);
  return jsonOk({ projects }, auth.requestId);
}

export async function POST(request: Request, context: Context) {
  const auth = await gate(request);
  if (auth instanceof Response) return auth;
  const parsed = validateProject(await readJson(request));
  if (
    !parsed.value?.name ||
    !parsed.value.status ||
    parsed.value.url === undefined ||
    parsed.value.repoUrl === undefined
  ) {
    return invalid(auth.requestId, parsed.errors);
  }
  const { id } = await context.params;
  const project = await createProject(id, parsed.value as ProjectInput);
  if (!project) return missing(auth.requestId, "Client");
  return jsonOk({ project }, auth.requestId, 201);
}
