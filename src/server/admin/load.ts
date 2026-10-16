import { isSort, isTab, type AdminTab, type DeskQuery, type DeskSort } from "@/components/admin/desk";
import { requirePageSession } from "@/server/admin/guard";
import {
  clientStats,
  getClient,
  listClients,
  listNotes,
  listPayments,
  listProjects,
  projectLabels,
  studioOverview,
} from "@/server/admin/repository";
import { pageQuery } from "@/server/admin/validate";

const pageSizes = [5, 10, 25, 50];

export function searchFrom(record: Record<string, string | string[] | undefined>) {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(record)) {
    if (typeof value === "string") params.set(key, value);
    else if (Array.isArray(value) && value[0]) params.set(key, value[0]);
  }
  return params;
}

export function deskQuery(params: URLSearchParams): DeskQuery {
  const base = pageQuery(params);
  const perRaw = Number(params.get("per") ?? "10");
  const per = pageSizes.includes(perRaw) ? perRaw : 10;
  const sortValue = params.get("sort") ?? "";
  const sort: DeskSort | "" = isSort(sortValue) ? sortValue : "";
  return {
    q: base.q,
    paidStatus: base.paidStatus,
    page: base.page,
    limit: per,
    offset: (base.page - 1) * per,
    per,
    sort,
    dir: params.get("dir") === "desc" ? "desc" : "asc",
  };
}

export async function loadDesk(params: URLSearchParams) {
  const session = await requirePageSession();
  const query = deskQuery(params);
  const clientId = params.get("client") ?? "";
  const listedPromise = listClients({
    q: query.q,
    paidStatus: query.paidStatus,
    limit: query.limit,
    offset: query.offset,
    sort: query.sort || undefined,
    dir: query.dir,
  });
  const selectedPromise = clientId ? getClient(clientId) : Promise.resolve(null);
  const overviewPromise = studioOverview();
  const [listed, selected] = await Promise.all([listedPromise, selectedPromise]);
  const requested = params.get("tab") ?? undefined;
  const tab: AdminTab = isTab(requested) ? requested : "overview";
  const [stats, projects, payments, notes, overview, labels] = await Promise.all([
    selected ? clientStats(selected.id) : Promise.resolve(null),
    selected ? listProjects(selected.id) : Promise.resolve([]),
    selected ? listPayments(selected.id) : Promise.resolve([]),
    selected ? listNotes(selected.id) : Promise.resolve([]),
    overviewPromise,
    projectLabels(listed.clients.map((client) => client.id)),
  ]);
  return {
    session,
    query,
    clients: listed.clients,
    total: listed.total,
    selected,
    tab,
    stats,
    projects,
    payments,
    notes,
    overview,
    labels,
  };
}
