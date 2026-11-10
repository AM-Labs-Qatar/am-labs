import type { Metadata } from "next";
import { PaymentsDesk } from "@/components/admin/payments-desk";
import { requirePageSession } from "@/server/admin/guard";
import { listStudioPayments } from "@/server/admin/repository";
import { isPaidStatus } from "@/server/admin/model";
import { searchFrom } from "@/server/admin/load";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Payments",
};

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const session = await requirePageSession();
  const params = searchFrom(await searchParams);
  const q = (params.get("q") ?? "").trim().slice(0, 200);
  const statusRaw = params.get("status") ?? "";
  const status = isPaidStatus(statusRaw) ? statusRaw : "";
  const pageRaw = Number(params.get("page") ?? "1");
  const page = Number.isInteger(pageRaw) && pageRaw > 0 ? Math.min(pageRaw, 10000) : 1;
  const perRaw = Number(params.get("per") ?? "25");
  const per = [10, 25, 50].includes(perRaw) ? perRaw : 25;
  const offset = (page - 1) * per;
  const listed = await listStudioPayments({ q, status, limit: per, offset });
  return (
    <PaymentsDesk
      session={session}
      payments={listed.payments}
      total={listed.total}
      query={{ q, status, page, per, limit: per, offset }}
    />
  );
}
