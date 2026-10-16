import { logoutAction, markPaidAction } from "@/app/admin/actions";
import { CopyEmail } from "@/components/admin/copy-email";
import { adminHref, formatMoney, formatWhen, whatsappHref } from "@/server/admin/format";
import type { Client, ClientStats, Note, Payment, Project } from "@/server/admin/model";
import type { Session } from "@/server/admin/session";
import type { ReactNode } from "react";

const paidLabel = { paid: "Paid", unpaid: "Unpaid", overdue: "Overdue" } as const;
const projectLabel = { active: "Active", paused: "Paused", archived: "Archived" } as const;
const tabs = ["overview", "projects", "payments", "notes"] as const;
export type AdminTab = (typeof tabs)[number];

export type DeskQuery = { q: string; paidStatus: string; page: number; limit: number; offset: number };

function href(query: DeskQuery, extra: { client?: string; tab?: string; page?: number } = {}) {
  const page = extra.page ?? query.page;
  return adminHref({
    q: query.q,
    paid: query.paidStatus,
    page: page > 1 ? String(page) : undefined,
    client: extra.client,
    tab: extra.tab && extra.tab !== "overview" ? extra.tab : undefined,
  });
}

function MoneyLines({ rows, empty }: { rows: { currency: string; amount: number }[]; empty: string }) {
  if (rows.length === 0) return <p>{empty}</p>;
  return (
    <ul>
      {rows.map((row) => (
        <li key={row.currency}>{formatMoney(row.amount, row.currency)}</li>
      ))}
    </ul>
  );
}

export function Desk({
  session,
  query,
  clients,
  total,
  selected,
  tab,
  stats,
  projects,
  payments,
  notes,
  notice,
  pane,
  children,
}: {
  session: Session;
  query: DeskQuery;
  clients: Client[];
  total: number;
  selected: Client | null;
  tab: AdminTab;
  stats: ClientStats | null;
  projects: Project[];
  payments: Payment[];
  notes: Note[];
  notice?: string;
  pane: "list" | "client";
  children?: ReactNode;
}) {
  const pages = Math.max(1, Math.ceil(total / query.limit));
  const from = total === 0 ? 0 : query.offset + 1;
  const to = Math.min(query.offset + clients.length, total);
  const filters = [
    ["", "All"],
    ["paid", "Paid"],
    ["unpaid", "Unpaid"],
    ["overdue", "Overdue"],
  ] as const;

  return (
    <div className={`admin-shell is-${pane}`}>
      <aside className="admin-list" aria-label="Clients">
        <div className="admin-list-head">
          <p className="admin-kicker">AM Labs</p>
          <a className="admin-button" href="/admin/manage/?mode=new&kind=client">
            New client
          </a>
          <form action={logoutAction}>
            <input type="hidden" name="csrf" value={session.csrf} />
            <button className="admin-quiet" type="submit">
              Log out
            </button>
          </form>
        </div>
        <form className="admin-search" action="/admin/" method="get">
          <label htmlFor="q">Search clients</label>
          <input id="q" name="q" type="search" defaultValue={query.q} placeholder="Name, contact, or email" />
          {query.paidStatus ? <input type="hidden" name="paid" value={query.paidStatus} /> : null}
          <button className="admin-quiet" type="submit">
            Search
          </button>
        </form>
        <div className="admin-filters" role="group" aria-label="Paid status">
          {filters.map(([value, label]) => (
            <a
              key={label}
              href={href({ ...query, paidStatus: value, page: 1 }, { client: selected?.id, tab })}
              aria-current={query.paidStatus === value ? "true" : undefined}
            >
              {label}
            </a>
          ))}
        </div>
        {clients.length === 0 ? (
          <p className="admin-empty">{query.q || query.paidStatus ? "No clients match this search." : "No clients yet."}</p>
        ) : (
          <nav aria-label="Client list">
            {clients.map((client) => (
              <a
                key={client.id}
                href={href(query, { client: client.id, tab })}
                aria-current={client.id === selected?.id ? "page" : undefined}
              >
                <span>{client.name}</span>
                <span className={`admin-pill is-${client.paidStatus}`}>{paidLabel[client.paidStatus]}</span>
              </a>
            ))}
          </nav>
        )}
        <p className="admin-count">
          {total === 0 ? "0 clients" : `${from}–${to} of ${total}`}
        </p>
        {pages > 1 ? (
          <nav className="admin-pager" aria-label="Pages">
            {query.page > 1 ? (
              <a href={href(query, { page: query.page - 1, client: selected?.id, tab })}>Previous</a>
            ) : (
              <span>Previous</span>
            )}
            <span>
              Page {query.page} of {pages}
            </span>
            {query.page < pages ? (
              <a href={href(query, { page: query.page + 1, client: selected?.id, tab })}>Next</a>
            ) : (
              <span>Next</span>
            )}
          </nav>
        ) : null}
      </aside>
      <div className="admin-stage">
        {children ? (
          <div className="admin-main" id="main">
            <a className="admin-back" href={selected ? href(query, { client: selected.id, tab }) : "/admin/"}>
              Back
            </a>
            {children}
          </div>
        ) : selected && stats ? (
          <>
            <header className="admin-client-head">
              <a className="admin-back" href="/admin/">
                All clients
              </a>
              <div>
                <h1>{selected.name}</h1>
                <p className={`admin-pill is-${selected.paidStatus}`}>{paidLabel[selected.paidStatus]}</p>
              </div>
              <a className="admin-quiet" href={`/admin/manage/?mode=edit&kind=client&client=${selected.id}&id=${selected.id}`}>
                Edit client
              </a>
            </header>
            <div className="admin-stage-body">
              <div className="admin-main" id="main">
                {notice ? (
                  <p role="status" className="admin-alert">
                    {notice === "expired"
                      ? "The form expired. Reload and try again."
                      : notice === "missing"
                        ? "That record was not found."
                        : "Could not save that change."}
                  </p>
                ) : null}
                <nav className="admin-tabs" aria-label="Client sections">
                  {tabs.map((item) => (
                    <a key={item} href={href(query, { client: selected.id, tab: item })} aria-current={tab === item ? "page" : undefined}>
                      {item === "overview" ? "Overview" : item === "projects" ? "Projects" : item === "payments" ? "Payments" : "Notes"}
                    </a>
                  ))}
                </nav>
                {tab === "overview" ? (
                  <section className="admin-panel" aria-label="Overview">
                    <div className="admin-stats">
                      <article>
                        <h2>Total paid</h2>
                        <MoneyLines rows={stats.paid} empty="No payments yet" />
                      </article>
                      <article>
                        <h2>Outstanding</h2>
                        <MoneyLines rows={stats.outstanding} empty="Nothing outstanding" />
                      </article>
                      <article>
                        <h2>Active projects</h2>
                        <p>{stats.activeProjects}</p>
                      </article>
                      <article>
                        <h2>Last payment</h2>
                        <p>
                          {stats.lastPayment
                            ? `${formatMoney(stats.lastPayment.amount, stats.lastPayment.currency)} · ${formatWhen(stats.lastPayment.paidAt)}`
                            : "No payment yet"}
                        </p>
                      </article>
                    </div>
                  </section>
                ) : null}
                {tab === "projects" ? (
                  <section className="admin-panel" aria-label="Projects">
                    <a className="admin-button" href={`/admin/manage/?mode=new&kind=project&client=${selected.id}`}>
                      Add project
                    </a>
                    {projects.length === 0 ? <p className="admin-empty">No projects yet.</p> : null}
                    <ul className="admin-records">
                      {projects.map((project) => (
                        <li key={project.id}>
                          <div>
                            <h2>{project.name}</h2>
                            <p>{projectLabel[project.status]}</p>
                            {project.url ? (
                              <a href={project.url} rel="noopener noreferrer">
                                Live site
                              </a>
                            ) : null}
                            {project.repoUrl ? (
                              <a href={project.repoUrl} rel="noopener noreferrer">
                                Repository
                              </a>
                            ) : null}
                          </div>
                          <div className="admin-record-actions">
                            <a href={`/admin/manage/?mode=edit&kind=project&client=${selected.id}&id=${project.id}`}>Edit</a>
                            <a href={`/admin/manage/?mode=delete&kind=project&client=${selected.id}&id=${project.id}`}>Delete</a>
                          </div>
                        </li>
                      ))}
                    </ul>
                  </section>
                ) : null}
                {tab === "payments" ? (
                  <section className="admin-panel" aria-label="Payments">
                    <a className="admin-button" href={`/admin/manage/?mode=new&kind=payment&client=${selected.id}`}>
                      Add payment
                    </a>
                    {payments.length === 0 ? <p className="admin-empty">No payments yet.</p> : null}
                    <ul className="admin-records">
                      {payments.map((payment) => (
                        <li key={payment.id}>
                          <div>
                            <h2>
                              {formatMoney(payment.amount, payment.currency)} · {paidLabel[payment.status]}
                            </h2>
                            <p>
                              {payment.dueDate ? `Due ${payment.dueDate}` : "No due date"}
                              {payment.paidAt ? ` · Paid ${formatWhen(payment.paidAt)}` : ""}
                            </p>
                            {payment.note ? <p>{payment.note}</p> : null}
                          </div>
                          <div className="admin-record-actions">
                            <a href={`/admin/manage/?mode=edit&kind=payment&client=${selected.id}&id=${payment.id}`}>Edit</a>
                            <a href={`/admin/manage/?mode=delete&kind=payment&client=${selected.id}&id=${payment.id}`}>Delete</a>
                          </div>
                        </li>
                      ))}
                    </ul>
                  </section>
                ) : null}
                {tab === "notes" ? (
                  <section className="admin-panel" aria-label="Notes">
                    <a className="admin-button" href={`/admin/manage/?mode=new&kind=note&client=${selected.id}`}>
                      Add note
                    </a>
                    {notes.length === 0 ? <p className="admin-empty">No notes yet.</p> : null}
                    <ul className="admin-records">
                      {notes.map((note) => (
                        <li key={note.id}>
                          <div>
                            <p>{note.body}</p>
                            <p>{formatWhen(note.createdAt)}</p>
                          </div>
                          <div className="admin-record-actions">
                            <a href={`/admin/manage/?mode=edit&kind=note&client=${selected.id}&id=${note.id}`}>Edit</a>
                            <a href={`/admin/manage/?mode=delete&kind=note&client=${selected.id}&id=${note.id}`}>Delete</a>
                          </div>
                        </li>
                      ))}
                    </ul>
                  </section>
                ) : null}
              </div>
              <aside className="admin-contact" aria-label="Contact">
                <h2>Contact</h2>
                <p>{selected.contactName || "No contact name"}</p>
                {selected.email ? (
                  <p>
                    <a href={`mailto:${selected.email}`}>{selected.email}</a>
                    <CopyEmail email={selected.email} />
                  </p>
                ) : (
                  <p>No email</p>
                )}
                {selected.phone ? (
                  <p>
                    {whatsappHref(selected.phone) ? (
                      <a href={whatsappHref(selected.phone) ?? undefined} rel="noopener noreferrer">
                        WhatsApp {selected.phone}
                      </a>
                    ) : (
                      selected.phone
                    )}
                  </p>
                ) : (
                  <p>No phone</p>
                )}
                <p className={`admin-pill is-${selected.paidStatus}`}>{paidLabel[selected.paidStatus]}</p>
                {selected.paidStatus === "paid" ? (
                  <p>This client is marked paid.</p>
                ) : (
                  <form action={markPaidAction}>
                    <input type="hidden" name="csrf" value={session.csrf} />
                    <input type="hidden" name="clientId" value={selected.id} />
                    <button className="admin-button" type="submit">
                      Mark paid
                    </button>
                  </form>
                )}
                <a href={`/admin/manage/?mode=delete&kind=client&client=${selected.id}&id=${selected.id}`}>Delete client</a>
              </aside>
            </div>
          </>
        ) : (
          <div className="admin-main" id="main">
            <h1>Clients</h1>
            <p className="admin-empty">Select a client, or add the first one.</p>
            <a className="admin-button" href="/admin/manage/?mode=new&kind=client">
              Add client
            </a>
          </div>
        )}
      </div>
    </div>
  );
}

export function isTab(value: string | undefined): value is AdminTab {
  return tabs.includes(value as AdminTab);
}
