import { isTab, type AdminTab, type DeskQuery } from "@/components/admin/desk-shared";
import { requirePageSession } from "@/server/admin/guard";
import { getClient, getNote, getPayment, getProject, listClients, loadClientDetail } from "@/server/admin/repository";
import { pageQuery } from "@/server/admin/validate";

export function searchFrom(record: Record<string, string | string[] | undefined>) {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(record)) {
    if (typeof value === "string") params.set(key, value);
    else if (Array.isArray(value) && value[0]) params.set(key, value[0]);
  }
  return params;
}

export async function loadDeskShell(params: URLSearchParams) {
  const session = await requirePageSession();
  const query: DeskQuery = pageQuery(params);
  const clientId = params.get("client") ?? "";
  const requested = params.get("tab") ?? undefined;
  const tab: AdminTab = isTab(requested) ? requested : "overview";
  const [{ clients, total }, selected] = await Promise.all([
    listClients(query),
    clientId ? getClient(clientId) : Promise.resolve(null),
  ]);
  return { session, query, clients, total, selected, tab };
}

export async function loadClientPanel(clientId: string) {
  return loadClientDetail(clientId);
}

export async function loadManage(params: URLSearchParams, kind: string, id: string) {
  const session = await requirePageSession();
  const query: DeskQuery = pageQuery(params);
  const clientId = params.get("client") ?? "";
  const requested = params.get("tab") ?? undefined;
  const tab: AdminTab = isTab(requested) ? requested : "overview";
  const [listed, selected, project, payment, note] = await Promise.all([
    listClients(query),
    clientId ? getClient(clientId) : Promise.resolve(null),
    kind === "project" && id ? getProject(clientId, id) : Promise.resolve(null),
    kind === "payment" && id ? getPayment(clientId, id) : Promise.resolve(null),
    kind === "note" && id ? getNote(clientId, id) : Promise.resolve(null),
  ]);
  return { session, query, clients: listed.clients, total: listed.total, selected, tab, project, payment, note };
}
