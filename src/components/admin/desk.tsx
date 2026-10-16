import { markPaidFormAction, saveClientAction } from "@/app/admin/actions";
import { AccountMenu } from "@/components/admin/account-menu";
import { AdminSelect } from "@/components/admin/admin-select";
import { ClientSearch } from "@/components/admin/client-search";
import { ClientSheet } from "@/components/admin/client-sheet";
import { AdminForm } from "@/components/admin/form";
import { NoticeToast } from "@/components/admin/notice-toast";
import { PaidFilter } from "@/components/admin/paid-filter";
import { PaymentsChart } from "@/components/admin/payments-chart";
import { RowMenu } from "@/components/admin/row-menu";
import { RowsPerPage } from "@/components/admin/rows-per-page";
import { SectionTabs } from "@/components/admin/section-tabs";
import { Mark } from "@/components/icons";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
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
import { SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { LayoutDashboard, Users } from "lucide-react";
import Link from "next/link";
import { adminPath, formatMoney, formatWhen } from "@/server/admin/format";
import type { Client, ClientStats, Note, Payment, Project } from "@/server/admin/model";
import { greeting, type PeriodChange } from "@/server/admin/overview";
import type { ProjectLink, StudioOverview } from "@/server/admin/repository";
import type { Session } from "@/server/admin/session";
import type { ReactNode } from "react";

const paidLabel = { paid: "Paid", unpaid: "Unpaid", overdue: "Overdue" } as const;
const projectLabel = { active: "Active", paused: "Paused", archived: "Archived" } as const;
const tabs = ["overview", "projects", "payments", "notes"] as const;
const sorts = ["name", "paid", "contact", "updated"] as const;
export type AdminTab = (typeof tabs)[number];
export type DeskSort = (typeof sorts)[number];

export type DeskQuery = {
  q: string;
  paidStatus: string;
  page: number;
  limit: number;
  offset: number;
  per: number;
  sort: DeskSort | "";
  dir: "asc" | "desc";
};

export function isTab(value: string | undefined): value is AdminTab {
  return tabs.includes(value as AdminTab);
}

export function isSort(value: string): value is DeskSort {
  return sorts.includes(value as DeskSort);
}

export function deskHref(
  query: DeskQuery,
  extra: {
    client?: string;
    tab?: string;
    page?: number;
    per?: number;
    sort?: DeskSort | "";
    dir?: "asc" | "desc";
    paid?: string;
    q?: string;
    path?: string;
  } = {},
) {
  const page = extra.page ?? query.page;
  const per = extra.per ?? query.per;
  const sort = extra.sort === undefined ? query.sort : extra.sort;
  const dir = extra.dir ?? query.dir;
  const paid = extra.paid === undefined ? query.paidStatus : extra.paid;
  const q = extra.q === undefined ? query.q : extra.q;
  return adminPath(extra.path ?? "/admin/", {
    q: q || undefined,
    paid: paid || undefined,
    page: page > 1 ? String(page) : undefined,
    per: per !== 10 ? String(per) : undefined,
    sort: sort || undefined,
    dir: sort && dir === "desc" ? "desc" : undefined,
    client: extra.client,
    tab: extra.tab && extra.tab !== "overview" ? extra.tab : undefined,
  });
}

function manageHref(
  path: string,
  query: { mode: "new" | "edit" | "delete"; kind: "client" | "project" | "payment" | "note"; client?: string; id?: string },
) {
  const stay = path === "/admin/clients/" || (query.kind === "client" && query.mode !== "new");
  return adminPath("/admin/manage/", {
    mode: query.mode,
    kind: query.kind,
    client: query.client,
    id: query.id,
    from: stay ? "clients" : undefined,
  });
}

function noticeText(notice: string) {
  if (notice === "expired") return "The form expired. Reload and try again.";
  if (notice === "missing") return "That record was not found.";
  if (notice === "amount") return "Enter the amount in QAR.";
  return "Could not save that change.";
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

function qarAmount(rows: { currency: string; amount: number }[]) {
  return rows.find((row) => row.currency === "QAR")?.amount ?? 0;
}

function Change({ change, snapshot = false }: { change: PeriodChange; snapshot?: boolean }) {
  if (snapshot) {
    return (
      <>
        <p className="text-xs font-medium text-muted-foreground">No earlier snapshot</p>
        <p className="text-xs text-muted-foreground">Open invoices</p>
      </>
    );
  }
  if (change.percent == null) {
    return (
      <>
        <p className="text-xs font-medium">New</p>
        <p className="text-xs text-muted-foreground">This month</p>
      </>
    );
  }
  const sign = change.percent > 0 ? "+" : "";
  return (
    <>
      <p className="text-xs font-medium">
        {sign}
        {change.percent}%
      </p>
      <p className="text-xs text-muted-foreground">vs last month</p>
    </>
  );
}

function StatCard({
  label,
  value,
  extra,
  change,
  snapshot = false,
}: {
  label: string;
  value: string;
  extra?: { currency: string; amount: number }[];
  change: PeriodChange;
  snapshot?: boolean;
}) {
  return (
    <Card className="h-full gap-2 py-4 shadow-none">
      <CardHeader className="px-4">
        <CardTitle className="text-sm font-medium text-muted-foreground">{label}</CardTitle>
      </CardHeader>
      <CardContent className="grid gap-1 px-4">
        <p className="text-2xl font-[550]">{value}</p>
        {extra?.filter((row) => row.currency !== "QAR" && row.amount > 0).map((row) => (
          <p key={row.currency} className="text-sm text-muted-foreground">
            {formatMoney(row.amount, row.currency)}
          </p>
        ))}
        <Change change={change} snapshot={snapshot} />
      </CardContent>
    </Card>
  );
}

function summary(overview: StudioOverview) {
  const clients = overview.clients === 1 ? "1 client on file" : `${overview.clients} clients on file`;
  const open = overview.unpaidClients === 1 ? "1 with an open balance" : `${overview.unpaidClients} with an open balance`;
  return `${clients}. ${open}.`;
}

function ProjectLinks({ links }: { links: ProjectLink[] | undefined }) {
  if (!links?.length) return <span className="text-muted-foreground">No project</span>;
  return (
    <ul className="grid gap-2">
      {links.map((link) => (
        <li key={`${link.name}\u0000${link.url}`} className="grid min-w-0 gap-0.5">
          <span className="text-sm font-medium">{link.name}</span>
          {link.url ? (
            <a className="text-sm break-all text-primary" href={link.url} target="_blank" rel="noopener noreferrer">
              {link.url}
            </a>
          ) : (
            <span className="text-sm text-muted-foreground">No live link</span>
          )}
        </li>
      ))}
    </ul>
  );
}

const headerRow = "flex h-14 shrink-0 items-center gap-3 border-b px-4";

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
  overview,
  labels,
  notice,
  section = "dashboard",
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
  overview: StudioOverview;
  labels: Map<string, ProjectLink[]>;
  notice?: string;
  pane?: "list" | "client";
  section?: "dashboard" | "clients";
  children?: ReactNode;
}) {
  const pages = Math.max(1, Math.ceil(total / query.limit));
  const from = total === 0 ? 0 : query.offset + 1;
  const to = Math.min(query.offset + clients.length, total);
  const path = section === "clients" ? "/admin/clients/" : "/admin/";
  const here = (extra: Parameters<typeof deskHref>[1] = {}) => deskHref(query, { ...extra, path });
  const perLinks = Object.fromEntries([5, 10, 25, 50].map((size) => [String(size), here({ per: size, page: 1 })]));
  const hello = `${greeting()}, Abubaker`;
  const dashboard = section === "dashboard";

  return (
    <SidebarProvider className="min-h-dvh pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)]">
      <NoticeToast notice={notice} />
      <Sidebar collapsible="icon" aria-label="Desk">
        <SidebarHeader className="h-14 flex-row items-center gap-2 border-b px-4 py-0">
          <a href="/admin/" className="flex min-w-0 items-center gap-2 font-[550]" aria-label="AM Labs">
            <Mark className="size-8 shrink-0 text-primary" />
            <span className="truncate group-data-[collapsible=icon]:hidden">AM Labs</span>
          </a>
        </SidebarHeader>
        <SidebarContent>
          <SidebarGroup>
            <SidebarMenu aria-label="Sections">
              <SidebarMenuItem>
                <SidebarMenuButton asChild isActive={dashboard}>
                  <Link href="/admin/" aria-current={dashboard ? "page" : undefined}>
                    <LayoutDashboard />
                    <span>Dashboard</span>
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
              <SidebarMenuItem>
                <SidebarMenuButton asChild isActive={!dashboard}>
                  <Link href="/admin/clients/" aria-current={dashboard ? undefined : "page"}>
                    <Users />
                    <span>Clients</span>
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarGroup>
        </SidebarContent>
        <SidebarFooter className="border-t">
          <AccountMenu csrf={session.csrf} />
        </SidebarFooter>
      </Sidebar>
      <SidebarInset id="main" className="min-w-0 bg-background">
        <header className={headerRow}>
          <SidebarTrigger />
          <p className="hidden text-sm font-medium sm:block">{dashboard ? "Dashboard" : "Clients"}</p>
          {dashboard ? (
            <div className="ms-auto" />
          ) : (
            <div className="ms-auto flex min-w-0 flex-1 items-center justify-end gap-2 sm:max-w-sm sm:flex-none">
              <ClientSearch
                q={query.q}
                paid={query.paidStatus}
                client={selected?.id}
                tab={tab}
                per={query.per}
                sort={query.sort}
                dir={query.dir}
                path={path}
              />
            </div>
          )}
          <AccountMenu csrf={session.csrf} compact />
        </header>
        <div className="grid gap-4 p-4 md:p-6">
          {notice ? (
            <p role="status" className="rounded-md bg-accent px-3 py-2 text-sm">
              {noticeText(notice)}
            </p>
          ) : null}
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div className="grid gap-1">
              <h1>{dashboard ? hello : "Clients"}</h1>
              <p className="text-sm text-muted-foreground">{summary(overview)}</p>
            </div>
            <Button asChild>
              <a href={manageHref(path, { mode: "new", kind: "client" })}>New client</a>
            </Button>
          </div>
          {dashboard ? (
          <>
          <section aria-label="Studio totals" className="grid auto-rows-fr grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard
              label="Total paid"
              value={formatMoney(qarAmount(overview.paid), "QAR")}
              extra={overview.paid}
              change={overview.paidChange}
            />
            <StatCard
              label="Outstanding"
              value={formatMoney(qarAmount(overview.outstanding), "QAR")}
              extra={overview.outstanding}
              change={overview.paidChange}
              snapshot
            />
            <StatCard label="Active projects" value={String(overview.activeProjects)} change={overview.activeChange} />
            <StatCard label="Clients" value={String(overview.clients)} change={overview.clientChange} />
          </section>
          <Card className="gap-4 shadow-none">
            <CardHeader className="px-4">
              <CardTitle>Payments</CardTitle>
              <CardDescription>
                {overview.seriesTotal === 0 ? "No payments in the last 30 days." : "Last 30 days"}
              </CardDescription>
            </CardHeader>
            <CardContent className="px-4">
              <div role="img" aria-label={`Payments over the last 30 days, ${formatMoney(overview.seriesTotal, "QAR")} in total`}>
                <PaymentsChart series={overview.series} />
              </div>
            </CardContent>
          </Card>
          </>
          ) : (
          <Card className="gap-0 py-0 shadow-none">
            <CardHeader className="gap-3 border-b px-4 py-4">
              <CardTitle>Live sites</CardTitle>
              <PaidFilter
                q={query.q}
                paid={query.paidStatus}
                client={selected?.id}
                tab={tab}
                per={query.per}
                sort={query.sort}
                dir={query.dir}
                path={path}
              />
            </CardHeader>
            {clients.length === 0 ? (
              <p className="px-4 py-8 text-sm text-muted-foreground">
                {query.q || query.paidStatus ? "No clients match this search." : "No clients yet."}
              </p>
            ) : (
              <>
                <ul className="grid gap-3 p-4 md:hidden">
                  {clients.map((client) => (
                    <li key={client.id} className="grid gap-2 rounded-xl border p-4">
                      <div className="flex items-start justify-between gap-2">
                        <a className="min-w-0 font-[550] break-words" href={here({ client: client.id, tab })}>
                          {client.name}
                        </a>
                        <RowMenu
                          name={client.name}
                          openHref={here({ client: client.id, tab })}
                          editHref={here({ client: client.id })}
                          deleteHref={manageHref(path, { mode: "delete", kind: "client", client: client.id, id: client.id })}
                        />
                      </div>
                      <ProjectLinks links={labels.get(client.id)} />
                      <StatusBadge status={client.paidStatus} />
                      <p className="text-sm break-words">{client.contactName || client.email || "No contact"}</p>
                      <p className="text-sm text-muted-foreground">{formatWhen(client.updatedAt)}</p>
                    </li>
                  ))}
                </ul>
                <div className="hidden md:block">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <SortHead query={query} path={path} column="name" label="Client" />
                        <TableHead>Live site</TableHead>
                        <SortHead query={query} path={path} column="paid" label="Paid" />
                        <SortHead query={query} path={path} column="contact" label="Contact" />
                        <SortHead query={query} path={path} column="updated" label="Last updated" />
                        <TableHead className="w-14">
                          <span className="sr-only">Actions</span>
                        </TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {clients.map((client) => (
                        <TableRow key={client.id}>
                          <TableCell className="max-w-48 truncate align-top font-[550]">
                            <a href={here({ client: client.id, tab })}>{client.name}</a>
                          </TableCell>
                          <TableCell className="max-w-md align-top whitespace-normal">
                            <ProjectLinks links={labels.get(client.id)} />
                          </TableCell>
                          <TableCell>
                            <StatusBadge status={client.paidStatus} />
                          </TableCell>
                          <TableCell className="max-w-48 truncate">{client.contactName || client.email || "No contact"}</TableCell>
                          <TableCell>{formatWhen(client.updatedAt)}</TableCell>
                          <TableCell>
                            <RowMenu
                              name={client.name}
                              openHref={here({ client: client.id, tab })}
                              editHref={here({ client: client.id })}
                              deleteHref={manageHref(path, { mode: "delete", kind: "client", client: client.id, id: client.id })}
                            />
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </>
            )}
            <div className="flex flex-wrap items-center justify-between gap-3 border-t px-4 py-3">
              <RowsPerPage per={query.per} links={perLinks} />
              <p className="text-sm text-muted-foreground">
                {from}-{to} of {total}
              </p>
              <nav className="flex items-center gap-2" aria-label="Pages">
                {query.page > 1 ? (
                  <Button variant="outline" size="sm" asChild>
                    <a href={here({ page: query.page - 1 })}>Previous</a>
                  </Button>
                ) : (
                  <Button variant="outline" size="sm" disabled>
                    Previous
                  </Button>
                )}
                {query.page < pages ? (
                  <Button variant="outline" size="sm" asChild>
                    <a href={here({ page: query.page + 1 })}>Next</a>
                  </Button>
                ) : (
                  <Button variant="outline" size="sm" disabled>
                    Next
                  </Button>
                )}
              </nav>
            </div>
          </Card>
          )}
        </div>
      </SidebarInset>
      {selected && stats && !children ? (
        <ClientSheet closeHref={here()}>
          <ClientDetail
            session={session}
            query={query}
            path={path}
            selected={selected}
            tab={tab}
            stats={stats}
            projects={projects}
            payments={payments}
            notes={notes}
          />
        </ClientSheet>
      ) : null}
      {children}
    </SidebarProvider>
  );
}

function SortHead({ query, path, column, label }: { query: DeskQuery; path: string; column: DeskSort; label: string }) {
  const active = query.sort === column || (column === "name" && query.sort === "");
  const nextDir = active && query.dir === "asc" && (query.sort === column || column === "name") ? "desc" : "asc";
  const described = !query.sort && column === "name" ? "asc" : query.sort === column ? query.dir : "";
  return (
    <TableHead aria-sort={described === "desc" ? "descending" : described === "asc" ? "ascending" : "none"}>
      <a className="inline-flex max-md:min-h-11 items-center" href={deskHref(query, { path, sort: column, dir: nextDir, page: 1 })}>
        {label}
      </a>
    </TableHead>
  );
}

function ClientDetail({
  session,
  query,
  path,
  selected,
  tab,
  stats,
  projects,
  payments,
  notes,
}: {
  session: Session;
  query: DeskQuery;
  path: string;
  selected: Client;
  tab: AdminTab;
  stats: ClientStats;
  projects: Project[];
  payments: Payment[];
  notes: Note[];
}) {
  const tabLinks = tabs.map((item) => ({
    value: item,
    label: item === "overview" ? "Overview" : item === "projects" ? "Projects" : item === "payments" ? "Payments" : "Notes",
    href: deskHref(query, { path, client: selected.id, tab: item }),
  }));
  return (
    <>
      <SheetHeader className="h-14 flex-row items-center gap-3 border-b px-4 py-0 pe-14">
        <SheetTitle className="min-w-0 flex-1 truncate text-base">{selected.name}</SheetTitle>
        <StatusBadge status={selected.paidStatus} />
      </SheetHeader>
      <SheetDescription className="sr-only">Contact, projects, payments, and notes for {selected.name}.</SheetDescription>
      <div className="grid gap-4 p-4">
        <SectionTabs tab={tab} links={tabLinks} />
        {tab === "overview" ? (
          <section aria-label="Overview" className="grid gap-4">
            <AdminForm action={saveClientAction} submitLabel="Save client">
              <input type="hidden" name="csrf" value={session.csrf} />
              <input type="hidden" name="id" value={selected.id} />
              <ClientField label="Name" name="name" defaultValue={selected.name} required />
              <ClientField label="Contact name" name="contactName" defaultValue={selected.contactName} />
              <ClientField label="Email" name="email" type="email" defaultValue={selected.email} />
              <ClientField label="Phone or WhatsApp" name="phone" type="tel" defaultValue={selected.phone} />
              <AdminSelect
                label="Paid status"
                name="paidStatus"
                defaultValue={selected.paidStatus}
                options={[
                  ["unpaid", "Unpaid"],
                  ["paid", "Paid"],
                  ["overdue", "Overdue"],
                ]}
              />
            </AdminForm>
            <div className="grid gap-4 sm:grid-cols-2">
            <Card className="gap-2 py-4 shadow-none">
              <CardHeader className="px-4">
                <CardTitle className="text-sm font-medium text-muted-foreground">Total paid</CardTitle>
              </CardHeader>
              <CardContent className="px-4 text-xl font-[550]">
                <MoneyLines rows={stats.paid} empty="No payments yet" />
              </CardContent>
            </Card>
            <Card className="gap-2 py-4 shadow-none">
              <CardHeader className="px-4">
                <CardTitle className="text-sm font-medium text-muted-foreground">Outstanding</CardTitle>
              </CardHeader>
              <CardContent className="px-4 text-xl font-[550]">
                <MoneyLines rows={stats.outstanding} empty="Nothing outstanding" />
              </CardContent>
            </Card>
            </div>
            {selected.paidStatus === "paid" ? (
              <p>This client is marked paid.</p>
            ) : (
              <form action={markPaidFormAction} className="grid gap-2">
                <input type="hidden" name="csrf" value={session.csrf} />
                <input type="hidden" name="clientId" value={selected.id} />
                {path === "/admin/clients/" ? <input type="hidden" name="returnTo" value="clients" /> : null}
                <label className="text-sm font-medium" htmlFor="amount-paid">
                  Amount
                </label>
                <div className="flex items-center gap-2">
                  <Input id="amount-paid" name="amount" inputMode="decimal" autoComplete="off" required aria-describedby="amount-paid-currency" />
                  <span id="amount-paid-currency" className="text-sm text-muted-foreground">
                    QAR
                  </span>
                </div>
                <Button type="submit" className="w-fit">Mark paid</Button>
              </form>
            )}
            <Button variant="outline" className="w-fit text-primary" asChild>
              <a href={manageHref(path, { mode: "delete", kind: "client", client: selected.id, id: selected.id })}>Delete client</a>
            </Button>
          </section>
        ) : null}
        {tab === "projects" ? (
          <section className="grid gap-3" aria-label="Projects">
            <Button size="sm" className="w-fit" asChild>
              <a href={manageHref(path, { mode: "new", kind: "project", client: selected.id })}>Add project</a>
            </Button>
            {projects.length === 0 ? <p className="text-sm text-muted-foreground">No projects yet.</p> : null}
            <ul className="grid gap-3">
              {projects.map((project) => (
                <li key={project.id} className="flex flex-wrap items-start justify-between gap-3 rounded-xl border p-4">
                  <div className="grid min-w-0 gap-1">
                    <h2 className="text-base">{project.name}</h2>
                    <p className="text-sm text-muted-foreground">{projectLabel[project.status]}</p>
                    {project.url ? (
                      <a className="text-sm break-all text-primary" href={project.url} target="_blank" rel="noopener noreferrer">
                        {project.url}
                      </a>
                    ) : (
                      <p className="text-sm text-muted-foreground">No live link</p>
                    )}
                  </div>
                  <div className="flex gap-2">
                    <Button variant="outline" size="sm" asChild>
                      <a href={manageHref(path, { mode: "edit", kind: "project", client: selected.id, id: project.id })}>Edit</a>
                    </Button>
                    <Button variant="outline" size="sm" asChild>
                      <a href={manageHref(path, { mode: "delete", kind: "project", client: selected.id, id: project.id })}>Delete</a>
                    </Button>
                  </div>
                </li>
              ))}
            </ul>
          </section>
        ) : null}
        {tab === "payments" ? (
          <section className="grid gap-3" aria-label="Payments">
            <Button size="sm" className="w-fit" asChild>
              <a href={manageHref(path, { mode: "new", kind: "payment", client: selected.id })}>Add payment</a>
            </Button>
            {payments.length === 0 ? <p className="text-sm text-muted-foreground">No payments yet.</p> : null}
            <ul className="grid gap-3">
              {payments.map((payment) => (
                <li key={payment.id} className="flex flex-wrap items-start justify-between gap-3 rounded-xl border p-4">
                  <div className="grid gap-1">
                    <h2 className="text-base">
                      {formatMoney(payment.amount, payment.currency)} · {paidLabel[payment.status]}
                    </h2>
                    <p className="text-sm text-muted-foreground">
                      {payment.dueDate ? `Due ${payment.dueDate}` : "No due date"}
                      {payment.paidAt ? ` · Paid ${formatWhen(payment.paidAt)}` : ""}
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <Button variant="outline" size="sm" asChild>
                      <a href={manageHref(path, { mode: "edit", kind: "payment", client: selected.id, id: payment.id })}>Edit</a>
                    </Button>
                    <Button variant="outline" size="sm" asChild>
                      <a href={manageHref(path, { mode: "delete", kind: "payment", client: selected.id, id: payment.id })}>Delete</a>
                    </Button>
                  </div>
                </li>
              ))}
            </ul>
          </section>
        ) : null}
        {tab === "notes" ? (
          <section className="grid gap-3" aria-label="Notes">
            <Button size="sm" className="w-fit" asChild>
              <a href={manageHref(path, { mode: "new", kind: "note", client: selected.id })}>Add note</a>
            </Button>
            {notes.length === 0 ? <p className="text-sm text-muted-foreground">No notes yet.</p> : null}
            <ul className="grid gap-3">
              {notes.map((note) => (
                <li key={note.id} className="flex flex-wrap items-start justify-between gap-3 rounded-xl border p-4">
                  <div className="grid min-w-0 gap-1">
                    <p className="break-words">{note.body}</p>
                    <p className="text-sm text-muted-foreground">{formatWhen(note.createdAt)}</p>
                  </div>
                  <div className="flex gap-2">
                    <Button variant="outline" size="sm" asChild>
                      <a href={manageHref(path, { mode: "edit", kind: "note", client: selected.id, id: note.id })}>Edit</a>
                    </Button>
                    <Button variant="outline" size="sm" asChild>
                      <a href={manageHref(path, { mode: "delete", kind: "note", client: selected.id, id: note.id })}>Delete</a>
                    </Button>
                  </div>
                </li>
              ))}
            </ul>
          </section>
        ) : null}
      </div>
    </>
  );
}

function ClientField({
  label,
  name,
  defaultValue,
  type = "text",
  required = false,
}: {
  label: string;
  name: string;
  defaultValue: string;
  type?: string;
  required?: boolean;
}) {
  return (
    <div className="grid gap-2">
      <Label htmlFor={name}>{label}</Label>
      <Input id={name} name={name} type={type} defaultValue={defaultValue} required={required} />
    </div>
  );
}
