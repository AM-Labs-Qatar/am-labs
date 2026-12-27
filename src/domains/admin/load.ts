import { isSort, type DeskQuery, type DeskSort } from "@/domains/admin/model";
import { requirePageSession } from "@/domains/admin/auth/guard";
import { listClients, projectLabels } from "@/domains/admin/repository";
import { pageQuery } from "@/domains/admin/validate";

const pageSizes = [5, 10, 25, 50];

export function searchFrom(
  record: Record<string, string | string[] | undefined>,
) {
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
    stage: base.stage,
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
  const listed = await listClients({
    q: query.q,
    paidStatus: query.paidStatus,
    stage: query.stage,
    limit: query.limit,
    offset: query.offset,
    sort: query.sort || undefined,
    dir: query.dir,
  });
  const labels = await projectLabels(listed.clients.map((client) => client.id));
  return {
    session,
    query,
    clients: listed.clients,
    total: listed.total,
    labels,
  };
}
