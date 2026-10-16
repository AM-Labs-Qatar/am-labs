import Link from "next/link";
import { AccountMenu } from "@/components/admin/account-menu";
import { NoticeToast } from "@/components/admin/notice-toast";
import { ClientSearch } from "@/components/admin/client-search";
import { PaidFilter } from "@/components/admin/paid-filter";
import { deskHref, headerRow, type AdminTab, type DeskQuery } from "@/components/admin/desk-shared";
import { LiveBadge } from "@/components/admin/desk-live";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
} from "@/components/ui/sidebar";
import type { Client } from "@/server/admin/model";
import type { Session } from "@/server/admin/session";
import type { ReactNode } from "react";

export type { AdminTab, DeskQuery } from "@/components/admin/desk-shared";
export { isTab } from "@/components/admin/desk-shared";

function countLabel(total: number) {
  return total === 1 ? "1 client" : `${total} clients`;
}

export function Desk({
  session,
  query,
  clients,
  total,
  selected,
  tab,
  pane,
  notice,
  detail,
  children,
}: {
  session: Session;
  query: DeskQuery;
  clients: Client[];
  total: number;
  selected: Client | null;
  tab: AdminTab;
  pane: "list" | "client";
  notice?: string;
  detail: ReactNode;
  children?: ReactNode;
}) {
  const pages = Math.max(1, Math.ceil(total / query.limit));
  const from = total === 0 ? 0 : query.offset + 1;
  const to = Math.min(query.offset + clients.length, total);

  return (
    <SidebarProvider className="h-dvh min-h-0 overflow-hidden pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)]">
      <NoticeToast notice={notice} />
      <Sidebar collapsible="offcanvas" pageMobile className={pane === "client" ? "max-md:hidden" : undefined} aria-label="Clients">
        <SidebarHeader className="gap-0 p-0">
          <div className={headerRow}>
            <div className="flex min-w-0 flex-1 items-baseline gap-2">
              {selected ? <p className="text-base font-[550]">Clients</p> : <h1 className="text-base font-[550]">Clients</h1>}
              <p className="text-xs text-muted-foreground">{countLabel(total)}</p>
            </div>
            <Button variant="default" size="sm" asChild>
              <Link href="/admin/manage/?mode=new&kind=client">New client</Link>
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
                        <Link href={deskHref(query, { client: client.id, tab })} aria-current={client.id === selected?.id ? "page" : undefined}>
                          <span className="min-w-0 flex-1 truncate">{client.name}</span>
                          <LiveBadge clientId={client.id} status={client.paidStatus} />
                        </Link>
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
                  <Link href={deskHref(query, { page: query.page - 1, client: selected?.id, tab })}>Previous</Link>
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
                  <Link href={deskHref(query, { page: query.page + 1, client: selected?.id, tab })}>Next</Link>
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
        {detail}
      </div>
      {children}
    </SidebarProvider>
  );
}
