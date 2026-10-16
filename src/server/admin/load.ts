import { isTab, type AdminTab, type DeskQuery } from "@/components/admin/desk";
import { requirePageSession } from "@/server/admin/guard";
import { clientStats, getClient, listClients, listNotes, listPayments, listProjects } from "@/server/admin/repository";
import { pageQuery } from "@/server/admin/validate";

export function searchFrom(record: Record<string, string | string[] | undefined>) {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(record)) {
    if (typeof value === "string") params.set(key, value);
    else if (Array.isArray(value) && value[0]) params.set(key, value[0]);
  }
  return params;
}

export async function loadDesk(params: URLSearchParams) {
  const session = await requirePageSession();
  const query: DeskQuery = pageQuery(params);
  const { clients, total } = await listClients(query);
  const clientId = params.get("client") ?? "";
  const selected = clientId ? await getClient(clientId) : null;
  const requested = params.get("tab") ?? undefined;
  const tab: AdminTab = isTab(requested) ? requested : "overview";
  const [stats, projects, payments, notes] = selected
    ? await Promise.all([
        clientStats(selected.id),
        listProjects(selected.id),
        listPayments(selected.id),
        listNotes(selected.id),
      ])
    : [null, [], [], []];
  return { session, query, clients, total, selected, tab, stats, projects, payments, notes };
}
