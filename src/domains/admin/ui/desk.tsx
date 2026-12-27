import { ClientSearch } from "@/domains/admin/ui/client-search";
import { DeskShell } from "@/domains/admin/ui/desk-shell";
import { NoticeToast } from "@/domains/admin/ui/notice-toast";
import { ContractBadge, StageBadge } from "@/domains/admin/ui/status-badge";
import { adminPath } from "@/domains/admin/format";
import type { Client, DeskQuery, DeskSort } from "@/domains/admin/model";
import type { ProjectLink } from "@/domains/admin/repository";
import type { Session } from "@/domains/admin/auth/session";
import { Pencil, Trash2 } from "lucide-react";
import type { ReactNode } from "react";

const listPath = "/admin/clients/";
const tabs = ["overview", "projects", "payments", "notes"] as const;
const stageFilters = [
  ["", "All"],
  ["lead", "Lead"],
  ["quoted", "Quoted"],
  ["contracted", "Contracted"],
  ["building", "Building"],
  ["live", "Live"],
  ["closed", "Closed"],
] as const;
export type AdminTab = (typeof tabs)[number];

export function isTab(value: string | undefined): value is AdminTab {
  return tabs.includes(value as AdminTab);
}

export function deskHref(
  query: DeskQuery,
  extra: {
    page?: number;
    per?: number;
    sort?: DeskSort | "";
    dir?: "asc" | "desc";
    paid?: string;
    stage?: string;
    q?: string;
    path?: string;
  } = {},
) {
  const page = extra.page ?? query.page;
  const per = extra.per ?? query.per;
  const sort = extra.sort === undefined ? query.sort : extra.sort;
  const dir = extra.dir ?? query.dir;
  const paid = extra.paid === undefined ? query.paidStatus : extra.paid;
  const stage = extra.stage === undefined ? query.stage : extra.stage;
  const q = extra.q === undefined ? query.q : extra.q;
  return adminPath(extra.path ?? listPath, {
    q: q || undefined,
    paid: paid || undefined,
    stage: stage || undefined,
    page: page > 1 ? String(page) : undefined,
    per: per !== 10 ? String(per) : undefined,
    sort: sort || undefined,
    dir: sort && dir === "desc" ? "desc" : undefined,
  });
}

function manageHref(query: {
  mode: "new" | "edit" | "delete";
  kind: "client" | "project" | "payment" | "note";
  client?: string;
  id?: string;
}) {
  return adminPath("/admin/manage/", {
    mode: query.mode,
    kind: query.kind,
    client: query.client,
    id: query.id,
  });
}

function noticeText(notice: string) {
  if (notice === "expired") return "The form expired. Reload and try again.";
  if (notice === "missing") return "That record was not found.";
  if (notice === "amount") return "Enter the amount in QAR.";
  return "Could not save that change.";
}

function contactLine(client: Client) {
  return [client.contactName, client.email || client.phone]
    .filter(Boolean)
    .join(" · ");
}

function linkLabel(link: ProjectLink) {
  return link.name.trim() || link.url;
}

function clientHref(id: string) {
  return `/admin/clients/${id}/`;
}

export function Desk({
  session,
  query,
  clients,
  total,
  labels,
  notice,
  children,
}: {
  session: Session;
  query: DeskQuery;
  clients: Client[];
  total: number;
  labels: Map<string, ProjectLink[]>;
  notice?: string;
  children?: ReactNode;
}) {
  const pages = Math.max(1, Math.ceil(total / query.limit));
  const from = total === 0 ? 0 : query.offset + 1;
  const to = Math.min(query.offset + clients.length, total);
  const here = (extra: Parameters<typeof deskHref>[1] = {}) =>
    deskHref(query, extra);

  return (
    <>
      <NoticeToast notice={notice} />
      <DeskShell csrf={session.csrf} section="clients" sectionLabel="Clients">
        <main id="main" className="desk-content">
          {notice ? (
            <p
              role="status"
              className="mb-4 rounded-md px-3 py-2 text-sm"
              style={{ background: "var(--tint)" }}
            >
              {noticeText(notice)}
            </p>
          ) : null}
          <div className="desk-heading">
            <h1>Clients</h1>
            <a
              className="desk-primary"
              href={manageHref({ mode: "new", kind: "client" })}
            >
              New client
            </a>
          </div>
          <div className="desk-toolbar">
            <ClientSearch
              q={query.q}
              paid={query.paidStatus}
              stage={query.stage}
              per={query.per}
              sort={query.sort}
              dir={query.dir}
              path={listPath}
            />
            <nav className="desk-filters" aria-label="Sales stage">
              {stageFilters.map(([value, label]) => {
                const current = (query.stage || "") === value;
                return (
                  <a
                    key={label}
                    href={here({ stage: value, page: 1 })}
                    aria-current={current ? "page" : undefined}
                  >
                    {label}
                  </a>
                );
              })}
            </nav>
          </div>
          <div className="desk-card">
            {clients.length === 0 ? (
              <p className="desk-empty">
                {query.q || query.stage || query.paidStatus
                  ? "No clients match this search."
                  : "No clients yet."}
              </p>
            ) : (
              <div className="desk-table-wrap">
                <table className="desk-table">
                  <thead>
                    <tr>
                      <th scope="col">
                        <SortLink query={query} column="name" label="Client" />
                      </th>
                      <th scope="col">
                        <SortLink
                          query={query}
                          column="contract"
                          label="Contract"
                        />
                      </th>
                      <th scope="col">
                        <SortLink query={query} column="stage" label="Stage" />
                      </th>
                      <th scope="col">
                        <SortLink
                          query={query}
                          column="contact"
                          label="Contact"
                        />
                      </th>
                      <th scope="col">Links</th>
                      <th scope="col" className="desk-col-actions">
                        <span className="sr-only">Actions</span>
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {clients.map((client) => {
                      const openHref = clientHref(client.id);
                      const projectLinks = (labels.get(client.id) ?? []).filter(
                        (link) => link.url,
                      );
                      return (
                        <tr key={client.id}>
                          <td>
                            <a className="desk-row-name" href={openHref}>
                              {client.name}
                            </a>
                          </td>
                          <td>
                            <ContractBadge value={client.contractStatus} />
                          </td>
                          <td>
                            <StageBadge value={client.stage} />
                          </td>
                          <td className="desk-row-meta">
                            {contactLine(client)}
                          </td>
                          <td>
                            {projectLinks.length > 0 || client.quoteUrl ? (
                              <ul className="desk-links">
                                {client.quoteUrl ? (
                                  <li>
                                    <a
                                      href={client.quoteUrl}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                    >
                                      Quotation PDF
                                    </a>
                                  </li>
                                ) : null}
                                {projectLinks.map((link) => (
                                  <li key={`${link.name}\0${link.url}`}>
                                    <a
                                      href={link.url}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                    >
                                      {linkLabel(link)}
                                    </a>
                                  </li>
                                ))}
                              </ul>
                            ) : null}
                          </td>
                          <td className="desk-col-actions">
                            <div className="desk-actions">
                              <a
                                className="desk-action"
                                href={openHref}
                                aria-label={`Edit ${client.name}`}
                                title="Edit"
                              >
                                <Pencil size={15} aria-hidden="true" />
                              </a>
                              <a
                                className="desk-action"
                                href={manageHref({
                                  mode: "delete",
                                  kind: "client",
                                  client: client.id,
                                  id: client.id,
                                })}
                                aria-label={`Delete ${client.name}`}
                                title="Delete"
                              >
                                <Trash2 size={15} aria-hidden="true" />
                              </a>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
            {pages > 1 ? (
              <div className="desk-pager">
                <p>
                  {from}-{to} of {total}
                </p>
                <nav className="flex items-center gap-4" aria-label="Pages">
                  <PageLink
                    href={
                      query.page > 1
                        ? here({ page: query.page - 1 })
                        : undefined
                    }
                  >
                    Previous
                  </PageLink>
                  <PageLink
                    href={
                      query.page < pages
                        ? here({ page: query.page + 1 })
                        : undefined
                    }
                  >
                    Next
                  </PageLink>
                </nav>
              </div>
            ) : null}
          </div>
        </main>
      </DeskShell>
      {children}
    </>
  );
}

function PageLink({ href, children }: { href?: string; children: string }) {
  if (!href) {
    return <span aria-disabled="true">{children}</span>;
  }
  return <a href={href}>{children}</a>;
}

function SortLink({
  query,
  column,
  label,
}: {
  query: DeskQuery;
  column: DeskSort;
  label: string;
}) {
  const active =
    query.sort === column || (column === "name" && query.sort === "");
  const nextDir = active && query.dir === "asc" ? "desc" : "asc";
  return (
    <a
      data-active={active ? "true" : undefined}
      href={deskHref(query, { sort: column, dir: nextDir, page: 1 })}
    >
      {label}
    </a>
  );
}
