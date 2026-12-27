import { gate, invalid, missing } from "@/app/api/admin/gate";
import { jsonOk, readJson } from "@/domains/admin/http";
import type { PaymentInput } from "@/domains/admin/model";
import {
  createPayment,
  getClient,
  listPayments,
} from "@/domains/admin/repository";
import { validatePayment } from "@/domains/admin/validate";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
type Context = { params: Promise<{ id: string }> };

export async function GET(request: Request, context: Context) {
  const auth = await gate(request);
  if (auth instanceof Response) return auth;
  const { id } = await context.params;
  if (!(await getClient(id))) return missing(auth.requestId, "Client");
  return jsonOk({ payments: await listPayments(id) }, auth.requestId);
}

export async function POST(request: Request, context: Context) {
  const auth = await gate(request);
  if (auth instanceof Response) return auth;
  const parsed = validatePayment(await readJson(request));
  if (
    parsed.value?.amount === undefined ||
    !parsed.value.currency ||
    !parsed.value.status ||
    parsed.value.dueDate === undefined ||
    parsed.value.note === undefined
  ) {
    return invalid(auth.requestId, parsed.errors);
  }
  const { id } = await context.params;
  const payment = await createPayment(id, parsed.value as PaymentInput);
  if (!payment) return missing(auth.requestId, "Client");
  return jsonOk({ payment }, auth.requestId, 201);
}
