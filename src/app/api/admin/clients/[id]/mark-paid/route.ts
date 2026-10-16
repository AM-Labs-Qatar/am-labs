import { gate, missing } from "@/app/api/admin/gate";
import { jsonOk } from "@/server/admin/http";
import { markClientPaid } from "@/server/admin/repository";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
type Context = { params: Promise<{ id: string }> };

export async function POST(request: Request, context: Context) {
  const auth = await gate(request);
  if (auth instanceof Response) return auth;
  const { id } = await context.params;
  const client = await markClientPaid(id);
  if (!client) return missing(auth.requestId, "Client");
  return jsonOk({ client }, auth.requestId);
}
