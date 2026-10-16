import { adminHref } from "@/server/admin/format";

export const tabs = ["overview", "projects", "payments", "notes"] as const;
export type AdminTab = (typeof tabs)[number];
export type DeskQuery = { q: string; paidStatus: string; page: number; limit: number; offset: number };

export const headerRow = "flex min-h-14 shrink-0 items-center gap-3 border-b px-4";

export function isTab(value: string | undefined): value is AdminTab {
  return tabs.includes(value as AdminTab);
}

export function deskHref(query: DeskQuery, extra: { client?: string; tab?: string; page?: number } = {}) {
  const page = extra.page ?? query.page;
  return adminHref({
    q: query.q,
    paid: query.paidStatus,
    page: page > 1 ? String(page) : undefined,
    client: extra.client,
    tab: extra.tab && extra.tab !== "overview" ? extra.tab : undefined,
  });
}

export function noticeText(notice: string) {
  if (notice === "expired") return "The form expired. Reload and try again.";
  if (notice === "missing") return "That record was not found.";
  if (notice === "amount") return "Enter the amount in QAR.";
  return "Could not save that change.";
}

export function tabLinks(query: DeskQuery, clientId: string | undefined) {
  return tabs.map((item) => ({
    value: item,
    label: item === "overview" ? "Overview" : item === "projects" ? "Projects" : item === "payments" ? "Payments" : "Notes",
    href: clientId ? deskHref(query, { client: clientId, tab: item }) : "/admin/",
  }));
}
