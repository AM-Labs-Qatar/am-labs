"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { markPaidAction } from "@/app/admin/actions";
import { SectionTabs } from "@/components/admin/section-tabs";
import { CopyEmail } from "@/components/admin/copy-email";
import { deskHref, headerRow, noticeText, tabLinks, type AdminTab, type DeskQuery } from "@/components/admin/desk-shared";
import { shownNotes, shownPaid, useDeskLive } from "@/components/admin/desk-live";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { SidebarInset, SidebarTrigger } from "@/components/ui/sidebar";
import { formatMoney, formatWhen, whatsappHref } from "@/server/admin/format";
import type { Client, ClientStats, Note, Payment, Project } from "@/server/admin/model";
import type { Session } from "@/server/admin/session";

const paidLabel = { paid: "Paid", unpaid: "Unpaid", overdue: "Overdue" } as const;
const projectLabel = { active: "Active", paused: "Paused", archived: "Archived" } as const;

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

function CardSkeleton() {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4" aria-hidden="true">
      <Skeleton className="h-28" />
      <Skeleton className="h-28" />
      <Skeleton className="h-28" />
      <Skeleton className="h-28" />
    </div>
  );
}

export function ClientDetailSkeleton() {
  return (
    <>
      <SidebarInset id="main" className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden bg-background max-md:flex-none max-md:overflow-visible">
        <p className="sr-only">Loading the client.</p>
        <header className={headerRow}>
          <Skeleton className="h-8 w-48" />
        </header>
        <div className="grid content-start gap-4 p-4">
          <Skeleton className="h-9 w-64" />
          <CardSkeleton />
        </div>
      </SidebarInset>
      <aside aria-hidden="true" className="flex w-full shrink-0 flex-col border-t bg-card md:w-72 md:overflow-auto md:border-t-0 md:border-l">
        <header className={headerRow}>
          <Skeleton className="h-4 w-16" />
        </header>
        <div className="grid gap-3 p-4">
          <Skeleton className="h-4 w-32" />
          <Skeleton className="h-4 w-40" />
          <Skeleton className="h-9 w-28" />
        </div>
      </aside>
    </>
  );
}

function toastFor(notice: string) {
  if (notice === "expired") return "The form expired. Reload and try again.";
  if (notice === "missing") return "That record was not found.";
  return "Could not save that change.";
}

function PaidForm({ clientId, csrf, onNotice }: { clientId: string; csrf: string; onNotice: (notice: string) => void }) {
  const router = useRouter();
  const live = useDeskLive();
  const [pending, setPending] = useState(false);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const raw = String(form.get("amount") ?? "").trim();
    const minor = /^\d+(\.\d{1,2})?$/.test(raw) ? Math.round(Number(raw) * 100) : Number.NaN;
    if (!Number.isFinite(minor) || minor <= 0) {
      onNotice("amount");
      toast.error(toastFor("amount"));
      return;
    }
    onNotice("");
    const undo = live.stagePaid(clientId);
    setPending(true);
    const result = await markPaidAction(form);
    setPending(false);
    if (!result.ok) {
      undo();
      onNotice(result.notice);
      toast.error(toastFor(result.notice));
      return;
    }
    router.refresh();
  }

  return (
    <form onSubmit={onSubmit} className="grid gap-2">
      <input type="hidden" name="csrf" value={csrf} />
      <input type="hidden" name="clientId" value={clientId} />
      <label className="text-sm font-medium" htmlFor="amount-paid">
        Amount
      </label>
      <div className="flex items-center gap-2">
        <Input id="amount-paid" name="amount" inputMode="decimal" autoComplete="off" required aria-describedby="amount-paid-currency" />
        <span id="amount-paid-currency" className="text-sm text-muted-foreground">
          QAR
        </span>
      </div>
      <Button type="submit" disabled={pending}>
        {pending ? "Marking paid" : "Mark paid"}
      </Button>
    </form>
  );
}

export function ClientPanel({
  session,
  query,
  selected,
  tab,
  stats,
  projects,
  payments,
  notes,
  notice,
  placeholder = false,
}: {
  session: Session;
  query: DeskQuery;
  selected: Client | null;
  tab: AdminTab;
  stats: ClientStats | null;
  projects: Project[];
  payments: Payment[];
  notes: Note[];
  notice?: string;
  placeholder?: boolean;
}) {
  const live = useDeskLive();
  const [localNotice, setLocalNotice] = useState("");
  const status = selected ? shownPaid(selected.paidStatus, selected.id, live.paid) : "unpaid";
  const visibleNotes = selected ? shownNotes(notes, live.pendingNotes, selected.id) : notes;
  const shownNotice = localNotice || notice || "";

  useEffect(() => {
    if (!selected) return;
    if (live.paid[selected.id] === selected.paidStatus) live.clearPaid(selected.id);
    live.reconcileNotes(selected.id, notes);
  }, [selected, notes, live]);

  if (!selected) {
    return (
      <>
        <SidebarInset id="main" className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden bg-background max-md:flex-none max-md:overflow-visible">
          <header className={headerRow}>
            <SidebarTrigger className="hidden md:inline-flex" />
            <p className="text-sm text-muted-foreground">Select a client, or add the first one.</p>
          </header>
          <div className="grid content-start gap-4 p-4">
            <Button className="w-fit" asChild>
              <Link href="/admin/manage/?mode=new&kind=client">Add client</Link>
            </Button>
          </div>
        </SidebarInset>
        <aside aria-label="Contact" className="flex w-full shrink-0 flex-col border-t bg-card md:w-72 md:overflow-auto md:border-t-0 md:border-l">
          <header className={headerRow}>
            <h2 className="text-sm font-[550]">Contact</h2>
          </header>
          <p className="p-4 text-sm text-muted-foreground">Select a client to see contact details.</p>
        </aside>
      </>
    );
  }

  const links = tabLinks(query, selected.id);
  return (
    <>
      <SidebarInset id="main" className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden bg-background max-md:flex-none max-md:overflow-visible">
        <header className={headerRow}>
          <SidebarTrigger className="hidden md:inline-flex" />
          <Button variant="ghost" size="sm" className="md:hidden" asChild>
            <Link href={deskHref(query)}>Back</Link>
          </Button>
          <div className="flex min-w-0 flex-1 items-center gap-2">
            <h1 className="truncate text-xl font-[550]">{selected.name}</h1>
            <StatusBadge status={status} />
          </div>
          <Button variant="outline" size="sm" asChild>
            <Link href={`/admin/manage/?mode=edit&kind=client&client=${selected.id}&id=${selected.id}`}>Edit client</Link>
          </Button>
        </header>
        <div className="min-h-0 flex-1 overflow-auto overscroll-contain p-4 max-md:overflow-visible">
          {shownNotice ? (
            <p role="status" className="mb-4 rounded-md bg-accent px-3 py-2 text-sm">
              {noticeText(shownNotice)}
            </p>
          ) : null}
          <SectionTabs tab={tab} links={links} />
          {placeholder || !stats ? <div className="mt-4"><CardSkeleton /></div> : null}
          {!placeholder && stats && tab === "overview" ? (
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
          {!placeholder && stats && tab === "projects" ? (
            <section className="mt-4 grid gap-3" aria-label="Projects">
              <Button size="sm" className="w-fit" asChild>
                <Link href={`/admin/manage/?mode=new&kind=project&client=${selected.id}`}>Add project</Link>
              </Button>
              {projects.length === 0 ? <p className="text-sm text-muted-foreground">No projects yet.</p> : null}
              <ul className="grid gap-3">
                {projects.map((project) => (
                  <li key={project.id} className="flex flex-wrap items-start justify-between gap-3 rounded-xl border p-4">
                    <div className="grid gap-1">
                      <h2 className="text-base font-[550]">{project.name}</h2>
                      <p className="text-sm text-muted-foreground">{projectLabel[project.status]}</p>
                      {project.url ? (
                        <Link className="text-sm text-primary" href={project.url} rel="noopener noreferrer" prefetch={false}>
                          Live site
                        </Link>
                      ) : null}
                      {project.repoUrl ? (
                        <Link className="text-sm text-primary" href={project.repoUrl} rel="noopener noreferrer" prefetch={false}>
                          Repository
                        </Link>
                      ) : null}
                    </div>
                    <div className="flex gap-2">
                      <Button variant="outline" size="sm" asChild>
                        <Link href={`/admin/manage/?mode=edit&kind=project&client=${selected.id}&id=${project.id}`}>Edit</Link>
                      </Button>
                      <Button variant="outline" size="sm" asChild>
                        <Link href={`/admin/manage/?mode=delete&kind=project&client=${selected.id}&id=${project.id}`}>Delete</Link>
                      </Button>
                    </div>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}
          {!placeholder && stats && tab === "payments" ? (
            <section className="mt-4 grid gap-3" aria-label="Payments">
              <Button size="sm" className="w-fit" asChild>
                <Link href={`/admin/manage/?mode=new&kind=payment&client=${selected.id}`}>Add payment</Link>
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
                        <Link href={`/admin/manage/?mode=edit&kind=payment&client=${selected.id}&id=${payment.id}`}>Edit</Link>
                      </Button>
                      <Button variant="outline" size="sm" asChild>
                        <Link href={`/admin/manage/?mode=delete&kind=payment&client=${selected.id}&id=${payment.id}`}>Delete</Link>
                      </Button>
                    </div>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}
          {!placeholder && stats && tab === "notes" ? (
            <section className="mt-4 grid gap-3" aria-label="Notes">
              <Button size="sm" className="w-fit" asChild>
                <Link href={`/admin/manage/?mode=new&kind=note&client=${selected.id}`}>Add note</Link>
              </Button>
              {visibleNotes.length === 0 ? <p className="text-sm text-muted-foreground">No notes yet.</p> : null}
              <ul className="grid gap-3">
                {visibleNotes.map((note) => (
                  <li key={note.id} className="flex flex-wrap items-start justify-between gap-3 rounded-xl border p-4">
                    <div className="grid gap-1">
                      <p>{note.body}</p>
                      <p className="text-sm text-muted-foreground">{formatWhen(note.createdAt)}</p>
                    </div>
                    <div className="flex gap-2">
                      <Button variant="outline" size="sm" asChild>
                        <Link href={`/admin/manage/?mode=edit&kind=note&client=${selected.id}&id=${note.id}`}>Edit</Link>
                      </Button>
                      <Button variant="outline" size="sm" asChild>
                        <Link href={`/admin/manage/?mode=delete&kind=note&client=${selected.id}&id=${note.id}`}>Delete</Link>
                      </Button>
                    </div>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}
        </div>
      </SidebarInset>
      <aside aria-label="Contact" className="flex w-full shrink-0 flex-col border-t bg-card md:w-72 md:overflow-auto md:border-t-0 md:border-l">
        <header className={headerRow}>
          <h2 className="text-sm font-[550]">Contact</h2>
        </header>
        <div className="grid gap-3 p-4 text-sm">
          <p>{selected.contactName || "No contact name"}</p>
          {selected.email ? (
            <p className="flex flex-wrap items-center gap-2">
              <Link className="break-all text-primary" href={`mailto:${selected.email}`} prefetch={false}>
                {selected.email}
              </Link>
              <CopyEmail email={selected.email} />
            </p>
          ) : (
            <p className="text-muted-foreground">No email</p>
          )}
          {selected.phone ? (
            <p>
              {whatsappHref(selected.phone) ? (
                <Link className="text-primary" href={whatsappHref(selected.phone) ?? ""} rel="noopener noreferrer" prefetch={false}>
                  WhatsApp {selected.phone}
                </Link>
              ) : (
                selected.phone
              )}
            </p>
          ) : (
            <p className="text-muted-foreground">No phone</p>
          )}
          <StatusBadge status={status} />
          {status === "paid" ? (
            <p>This client is marked paid.</p>
          ) : (
            <PaidForm clientId={selected.id} csrf={session.csrf} onNotice={setLocalNotice} />
          )}
          <Button variant="outline" className="w-fit text-primary" asChild>
            <Link href={`/admin/manage/?mode=delete&kind=client&client=${selected.id}&id=${selected.id}`}>Delete client</Link>
          </Button>
        </div>
      </aside>
    </>
  );
}
