import type { Metadata } from "next";
import { LeadsDesk } from "@/components/admin/leads-desk";
import { requirePageSession } from "@/server/admin/guard";
import { listClients } from "@/server/admin/repository";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Leads",
};

export default async function Page() {
  const session = await requirePageSession();
  const listed = await listClients({
    q: "",
    paidStatus: "",
    stage: "lead",
    limit: 100,
    offset: 0,
    sort: "updated",
    dir: "desc",
  });
  return <LeadsDesk session={session} clients={listed.clients} total={listed.total} />;
}
