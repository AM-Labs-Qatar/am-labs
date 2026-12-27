import { gate, invalid, missing } from "@/app/api/admin/gate";
import { jsonOk, readJson } from "@/domains/admin/http";
import { markClientPaid } from "@/domains/admin/repository";
import { validatePayment } from "@/domains/admin/validate";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
type Context = { params: Promise<{ id: string }> };

export async function POST(request: Request, context: Context) {
  const auth = await gate(request);
  if (auth instanceof Response) return auth;
  const { id } = await context.params;
  const body = await readJson(request);
  const record =
    body && typeof body === "object" && !Array.isArray(body)
      ? (body as Record<string, unknown>)
      : {};
  let receipt: { amount: number; currency: string } | undefined;
  if (record.amount !== undefined || record.currency !== undefined) {
    const parsed = validatePayment({
      ...record,
      currency: record.currency ?? "QAR",
      status: "paid",
      dueDate: null,
      note: "",
    });
    if (
      !parsed.value?.amount ||
      parsed.value.amount <= 0 ||
      parsed.value.currency !== "QAR"
    ) {
      return invalid(auth.requestId, {
        ...parsed.errors,
        amount:
          parsed.value?.currency && parsed.value.currency !== "QAR"
            ? "Amounts are in QAR."
            : "Enter the amount in QAR.",
      });
    }
    receipt = { amount: parsed.value.amount, currency: "QAR" };
  }
  const client = await markClientPaid(id, receipt);
  if (!client) return missing(auth.requestId, "Client");
  return jsonOk({ client }, auth.requestId);
}
