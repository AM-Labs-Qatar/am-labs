import { markPaidAction } from "@/app/admin/actions";
import { AccountMenu } from "@/components/admin/account-menu";
import { ClientSearch } from "@/components/admin/client-search";
import { CopyEmail } from "@/components/admin/copy-email";
import { NoticeToast } from "@/components/admin/notice-toast";
import { PaidFilter } from "@/components/admin/paid-filter";
import { SectionTabs } from "@/components/admin/section-tabs";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar";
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

function countLabel(total: number) {
  return total === 1 ? "1 client" : `${total} clients`;
}

function StatusBadge({ status }: { status: keyof typeof paidLabel }) {
  const variant = status === "paid" ? "default" : "outline";
  return (
    <Badge variant={variant} className={status === "overdue" ? "border-primary bg-accent text-primary" : undefined}>
      {paidLabel[status]}
    </Badge>
  );
}

function MoneyLines({ rows, empty }: { rows: { currency: string; amount: number }[]; empty: string }) {
  if (rows.length === 0) return <p>{empty}</p>;
  return (
    <ul className="grid gap-1">
      {rows.map((row) => (
        <li key={row.currency}>{formatMoney(row.amount, row.currency)}</li>
      ))}
    </ul>
  );
}

function noticeText(notice: string) {
  if (notice === "expired") return "The form expired. Reload and try again.";
  if (notice === "missing") return "That record was not found.";
  if (notice === "amount") return "Enter the amount in QAR.";
  return "Could not save that change.";
}

const headerRow = "flex min-h-14 shrink-0 items-center gap-3 border-b px-4";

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
  const tabLinks = tabs.map((item) => ({
    value: item,
    label: item === "overview" ? "Overview" : item === "projects" ? "Projects" : item === "payments" ? "Payments" : "Notes",
    href: selected ? href(query, { client: selected.id, tab: item }) : "/admin/",
  }));

  return (
    <SidebarProvider className="h-dvh min-h-0 overflow-hidden pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)]">
      <NoticeToast notice={notice} />
      <Sidebar
        collapsible="offcanvas"
        pageMobile
        className={pane === "client" ? "max-md:hidden" : undefined}
        aria-label="Clients"
      >
        <SidebarHeader className="gap-0 p-0">
          <div className={headerRow}>
            <div className="flex min-w-0 flex-1 items-baseline gap-2">
              {selected ? (
                <p className="text-base font-[550]">Clients</p>
              ) : (
                <h1 className="text-base font-[550]">Clients</h1>
              )}
              <p className="text-xs text-muted-foreground">{countLabel(total)}</p>
            </div>
            <Button variant="default" size="sm" asChild>
              <a href="/admin/manage/?mode=new&kind=client">New client</a>
            </Button>
          </div>
          <div className="grid gap-3 px-4 py-3">
            <ClientSearch q={query.q} paid={query.paidStatus} client={selected?.id} tab={tab} />
            <PaidFilter q={query.q} paid={query.paidStatus} client={selected?.id} tab={tab} />
          </div>
        </SidebarHeader>
        <SidebarContent className="overflow-hidden">
          <ScrollArea className="h-full">
            <SidebarGroup className="p-2 pt-0">
              {clients.length === 0 ? (
                <p className="px-2 py-6 text-sm text-muted-foreground">
                  {query.q || query.paidStatus ? "No clients match this search." : "No clients yet."}
                </p>
              ) : (
                <SidebarMenu aria-label="Client list">
                  {clients.map((client) => (
                    <SidebarMenuItem key={client.id}>
                      <SidebarMenuButton
                        asChild
                        isActive={client.id === selected?.id}
                        className="h-auto min-h-8 [&>span:last-child]:overflow-visible"
                      >
                        <a href={href(query, { client: client.id, tab })} aria-current={client.id === selected?.id ? "page" : undefined}>
                          <span className="min-w-0 flex-1 truncate">{client.name}</span>
                          <StatusBadge status={client.paidStatus} />
                        </a>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  ))}
                </SidebarMenu>
              )}
            </SidebarGroup>
          </ScrollArea>
        </SidebarContent>
        <SidebarFooter className="gap-3 border-t p-4">
          <p className="text-xs text-muted-foreground">{total === 0 ? "0 clients" : `${from}–${to} of ${total}`}</p>
          {pages > 1 ? (
            <nav className="flex items-center justify-between gap-2 text-sm" aria-label="Pages">
              {query.page > 1 ? (
                <Button variant="outline" size="sm" asChild>
                  <a href={href(query, { page: query.page - 1, client: selected?.id, tab })}>Previous</a>
                </Button>
              ) : (
                <Button variant="outline" size="sm" disabled>
                  Previous
                </Button>
              )}
              <span>
                Page {query.page} of {pages}
              </span>
              {query.page < pages ? (
                <Button variant="outline" size="sm" asChild>
                  <a href={href(query, { page: query.page + 1, client: selected?.id, tab })}>Next</a>
                </Button>
              ) : (
                <Button variant="outline" size="sm" disabled>
                  Next
                </Button>
              )}
            </nav>
          ) : null}
          <AccountMenu csrf={session.csrf} />
        </SidebarFooter>
      </Sidebar>
      <div className={`flex min-h-0 min-w-0 flex-1 flex-col overflow-auto md:flex-row md:overflow-hidden ${pane === "list" ? "max-md:hidden" : ""}`}>
        <SidebarInset id="main" className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden bg-background max-md:flex-none max-md:overflow-visible">
          {selected && stats ? (
            <>
              <header className={headerRow}>
                <SidebarTrigger className="hidden md:inline-flex" />
                <Button variant="ghost" size="sm" className="md:hidden" asChild>
                  <a href={href(query)}>Back</a>
                </Button>
                <div className="flex min-w-0 flex-1 items-center gap-2">
                  <h1 className="truncate text-xl font-[550]">{selected.name}</h1>
                  <StatusBadge status={selected.paidStatus} />
                </div>
                <Button variant="outline" size="sm" asChild>
                  <a href={`/admin/manage/?mode=edit&kind=client&client=${selected.id}&id=${selected.id}`}>Edit client</a>
                </Button>
              </header>
              <div className="min-h-0 flex-1 overflow-auto overscroll-contain p-4 max-md:overflow-visible">
                {notice ? (
                  <p role="status" className="mb-4 rounded-md bg-accent px-3 py-2 text-sm">
                    {noticeText(notice)}
                  </p>
                ) : null}
                <SectionTabs tab={tab} links={tabLinks} />
                {tab === "overview" ? (
                  <section className="mt-4" aria-label="Overview">
                    <div className="grid auto-rows-fr grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                      <Card className="h-full gap-2 py-4 shadow-none">
                        <CardHeader className="px-4">
                          <CardTitle className="text-sm font-medium text-muted-foreground">Total paid</CardTitle>
                        </CardHeader>
                        <CardContent className="px-4 text-xl font-[550]">
                          <MoneyLines rows={stats.paid} empty="No payments yet" />
                        </CardContent>
                      </Card>
                      <Card className="h-full gap-2 py-4 shadow-none">
                        <CardHeader className="px-4">
                          <CardTitle className="text-sm font-medium text-muted-foreground">Outstanding</CardTitle>
                        </CardHeader>
                        <CardContent className="px-4 text-xl font-[550]">
                          <MoneyLines rows={stats.outstanding} empty="Nothing outstanding" />
                        </CardContent>
                      </Card>
                      <Card className="h-full gap-2 py-4 shadow-none">
                        <CardHeader className="px-4">
                          <CardTitle className="text-sm font-medium text-muted-foreground">Active projects</CardTitle>
                        </CardHeader>
                        <CardContent className="px-4 text-xl font-[550]">
                          <p>{stats.activeProjects}</p>
                        </CardContent>
                      </Card>
                      <Card className="h-full gap-2 py-4 shadow-none">
                        <CardHeader className="px-4">
                          <CardTitle className="text-sm font-medium text-muted-foreground">Last payment</CardTitle>
                        </CardHeader>
                        <CardContent className="px-4 text-xl font-[550]">
                          <p>
                            {stats.lastPayment
                              ? `${formatMoney(stats.lastPayment.amount, stats.lastPayment.currency)} · ${formatWhen(stats.lastPayment.paidAt)}`
                              : "No payment yet"}
                          </p>
                        </CardContent>
                      </Card>
                    </div>
                  </section>
                ) : null}
                {tab === "projects" ? (
                  <section className="mt-4 grid gap-3" aria-label="Projects">
                    <Button size="sm" className="w-fit" asChild>
                      <a href={`/admin/manage/?mode=new&kind=project&client=${selected.id}`}>Add project</a>
                    </Button>
                    {projects.length === 0 ? <p className="text-sm text-muted-foreground">No projects yet.</p> : null}
                    <ul className="grid gap-3">
                      {projects.map((project) => (
                        <li key={project.id} className="flex flex-wrap items-start justify-between gap-3 rounded-xl border p-4">
                          <div className="grid gap-1">
                            <h2 className="text-base font-[550]">{project.name}</h2>
                            <p className="text-sm text-muted-foreground">{projectLabel[project.status]}</p>
                            {project.url ? (
                              <a className="text-sm text-primary" href={project.url} rel="noopener noreferrer">
                                Live site
                              </a>
                            ) : null}
                            {project.repoUrl ? (
                              <a className="text-sm text-primary" href={project.repoUrl} rel="noopener noreferrer">
                                Repository
                              </a>
                            ) : null}
                          </div>
                          <div className="flex gap-2">
                            <Button variant="outline" size="sm" asChild>
                              <a href={`/admin/manage/?mode=edit&kind=project&client=${selected.id}&id=${project.id}`}>Edit</a>
                            </Button>
                            <Button variant="outline" size="sm" asChild>
                              <a href={`/admin/manage/?mode=delete&kind=project&client=${selected.id}&id=${project.id}`}>Delete</a>
                            </Button>
                          </div>
                        </li>
                      ))}
                    </ul>
                  </section>
                ) : null}
                {tab === "payments" ? (
                  <section className="mt-4 grid gap-3" aria-label="Payments">
                    <Button size="sm" className="w-fit" asChild>
                      <a href={`/admin/manage/?mode=new&kind=payment&client=${selected.id}`}>Add payment</a>
                    </Button>
                    {payments.length === 0 ? <p className="text-sm text-muted-foreground">No payments yet.</p> : null}
                    <ul className="grid gap-3">
                      {payments.map((payment) => (
                        <li key={payment.id} className="flex flex-wrap items-start justify-between gap-3 rounded-xl border p-4">
                          <div className="grid gap-1">
                            <h2 className="text-base font-[550]">
                              {formatMoney(payment.amount, payment.currency)} · {paidLabel[payment.status]}
                            </h2>
                            <p className="text-sm text-muted-foreground">
                              {payment.dueDate ? `Due ${payment.dueDate}` : "No due date"}
                              {payment.paidAt ? ` · Paid ${formatWhen(payment.paidAt)}` : ""}
                            </p>
                            {payment.note ? <p className="text-sm">{payment.note}</p> : null}
                          </div>
                          <div className="flex gap-2">
                            <Button variant="outline" size="sm" asChild>
                              <a href={`/admin/manage/?mode=edit&kind=payment&client=${selected.id}&id=${payment.id}`}>Edit</a>
                            </Button>
                            <Button variant="outline" size="sm" asChild>
                              <a href={`/admin/manage/?mode=delete&kind=payment&client=${selected.id}&id=${payment.id}`}>Delete</a>
                            </Button>
                          </div>
                        </li>
                      ))}
                    </ul>
                  </section>
                ) : null}
                {tab === "notes" ? (
                  <section className="mt-4 grid gap-3" aria-label="Notes">
                    <Button size="sm" className="w-fit" asChild>
                      <a href={`/admin/manage/?mode=new&kind=note&client=${selected.id}`}>Add note</a>
                    </Button>
                    {notes.length === 0 ? <p className="text-sm text-muted-foreground">No notes yet.</p> : null}
                    <ul className="grid gap-3">
                      {notes.map((note) => (
                        <li key={note.id} className="flex flex-wrap items-start justify-between gap-3 rounded-xl border p-4">
                          <div className="grid gap-1">
                            <p>{note.body}</p>
                            <p className="text-sm text-muted-foreground">{formatWhen(note.createdAt)}</p>
                          </div>
                          <div className="flex gap-2">
                            <Button variant="outline" size="sm" asChild>
                              <a href={`/admin/manage/?mode=edit&kind=note&client=${selected.id}&id=${note.id}`}>Edit</a>
                            </Button>
                            <Button variant="outline" size="sm" asChild>
                              <a href={`/admin/manage/?mode=delete&kind=note&client=${selected.id}&id=${note.id}`}>Delete</a>
                            </Button>
                          </div>
                        </li>
                      ))}
                    </ul>
                  </section>
                ) : null}
              </div>
            </>
          ) : (
            <>
              <header className={headerRow}>
                <SidebarTrigger className="hidden md:inline-flex" />
                <p className="text-sm text-muted-foreground">Select a client, or add the first one.</p>
              </header>
              <div className="grid content-start gap-4 p-4">
                <Button className="w-fit" asChild>
                  <a href="/admin/manage/?mode=new&kind=client">Add client</a>
                </Button>
              </div>
            </>
          )}
        </SidebarInset>
        <aside aria-label="Contact" className="flex w-full shrink-0 flex-col border-t bg-card md:w-72 md:overflow-auto md:border-t-0 md:border-l">
          <header className={headerRow}>
            <h2 className="text-sm font-[550]">Contact</h2>
          </header>
          {selected ? (
            <div className="grid gap-3 p-4 text-sm">
              <p>{selected.contactName || "No contact name"}</p>
              {selected.email ? (
                <p className="flex flex-wrap items-center gap-2">
                  <a className="break-all text-primary" href={`mailto:${selected.email}`}>
                    {selected.email}
                  </a>
                  <CopyEmail email={selected.email} />
                </p>
              ) : (
                <p className="text-muted-foreground">No email</p>
              )}
              {selected.phone ? (
                <p>
                  {whatsappHref(selected.phone) ? (
                    <a className="text-primary" href={whatsappHref(selected.phone) ?? undefined} rel="noopener noreferrer">
                      WhatsApp {selected.phone}
                    </a>
                  ) : (
                    selected.phone
                  )}
                </p>
              ) : (
                <p className="text-muted-foreground">No phone</p>
              )}
              <StatusBadge status={selected.paidStatus} />
              {selected.paidStatus === "paid" ? (
                <p>This client is marked paid.</p>
              ) : (
                <form action={markPaidAction} className="grid gap-2">
                  <input type="hidden" name="csrf" value={session.csrf} />
                  <input type="hidden" name="clientId" value={selected.id} />
                  <label className="text-sm font-medium" htmlFor="amount-paid">
                    Amount
                  </label>
                  <div className="flex items-center gap-2">
                    <Input
                      id="amount-paid"
                      name="amount"
                      inputMode="decimal"
                      autoComplete="off"
                      required
                      aria-describedby="amount-paid-currency"
                    />
                    <span id="amount-paid-currency" className="text-sm text-muted-foreground">
                      QAR
                    </span>
                  </div>
                  <Button type="submit">Mark paid</Button>
                </form>
              )}
              <Button variant="outline" className="w-fit text-primary" asChild>
                <a href={`/admin/manage/?mode=delete&kind=client&client=${selected.id}&id=${selected.id}`}>Delete client</a>
              </Button>
            </div>
          ) : (
            <p className="p-4 text-sm text-muted-foreground">Select a client to see contact details.</p>
          )}
        </aside>
      </div>
      {children}
    </SidebarProvider>
  );
}

export function isTab(value: string | undefined): value is AdminTab {
  return tabs.includes(value as AdminTab);
}
