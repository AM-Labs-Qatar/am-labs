import { Suspense } from "react";
import { ClientDetailSkeleton, ClientPanel } from "@/components/admin/client-panel";
import { Desk } from "@/components/admin/desk";
import { loadClientPanel, loadDeskShell, searchFrom } from "@/server/admin/load";
import type { AdminTab, DeskQuery } from "@/components/admin/desk-shared";
import type { Client } from "@/server/admin/model";
import type { Session } from "@/server/admin/session";

export const dynamic = "force-dynamic";

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = searchFrom(await searchParams);
  const shell = await loadDeskShell(params);
  const notice = params.get("notice") ?? undefined;
  return (
    <Desk
      session={shell.session}
      query={shell.query}
      clients={shell.clients}
      total={shell.total}
      selected={shell.selected}
      tab={shell.tab}
      notice={notice}
      pane={shell.selected ? "client" : "list"}
      detail={
        shell.selected ? (
          <Suspense fallback={<ClientDetailSkeleton />}>
            <ClientDetail
              clientId={shell.selected.id}
              selected={shell.selected}
              session={shell.session}
              query={shell.query}
              tab={shell.tab}
              notice={notice}
            />
          </Suspense>
        ) : (
          <ClientPanel
            session={shell.session}
            query={shell.query}
            selected={null}
            tab={shell.tab}
            stats={null}
            projects={[]}
            payments={[]}
            notes={[]}
            notice={notice}
          />
        )
      }
    />
  );
}

async function ClientDetail({
  clientId,
  selected,
  session,
  query,
  tab,
  notice,
}: {
  clientId: string;
  selected: Client;
  session: Session;
  query: DeskQuery;
  tab: AdminTab;
  notice?: string;
}) {
  const detail = await loadClientPanel(clientId);
  return (
    <ClientPanel
      session={session}
      query={query}
      selected={selected}
      tab={tab}
      stats={detail.stats}
      projects={detail.projects}
      payments={detail.payments}
      notes={detail.notes}
      notice={notice}
    />
  );
}
