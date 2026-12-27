import { gate, invalid, missing } from "@/app/api/admin/gate";
import { jsonOk, readJson } from "@/domains/admin/http";
import {
  deletePayment,
  getPayment,
  updatePayment,
} from "@/domains/admin/repository";
import { validatePayment } from "@/domains/admin/validate";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
type Context = { params: Promise<{ id: string; paymentId: string }> };

export async function GET(request: Request, context: Context) {
  const auth = await gate(request);
  if (auth instanceof Response) return auth;
  const { id, paymentId } = await context.params;
  const payment = await getPayment(id, paymentId);
  if (!payment) return missing(auth.requestId, "Payment");
  return jsonOk({ payment }, auth.requestId);
}

export async function PATCH(request: Request, context: Context) {
  const auth = await gate(request);
  if (auth instanceof Response) return auth;
  const parsed = validatePayment(await readJson(request), true);
  if (Object.keys(parsed.errors).length || !parsed.value)
    return invalid(auth.requestId, parsed.errors);
  const { id, paymentId } = await context.params;
  const payment = await updatePayment(id, paymentId, parsed.value);
  if (!payment) return missing(auth.requestId, "Payment");
  return jsonOk({ payment }, auth.requestId);
}

export async function DELETE(request: Request, context: Context) {
  const auth = await gate(request);
  if (auth instanceof Response) return auth;
  const { id, paymentId } = await context.params;
  const removed = await deletePayment(id, paymentId);
  if (!removed) return missing(auth.requestId, "Payment");
  return jsonOk({ ok: true }, auth.requestId);
}
