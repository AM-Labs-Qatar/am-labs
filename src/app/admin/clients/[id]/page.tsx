import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ClientPage } from "@/domains/admin/ui/client-page";
import { requirePageSession } from "@/domains/admin/auth/guard";
import { getClient, loadClientDetail } from "@/domains/admin/repository";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const client = await getClient(id);
  return { title: client?.name ?? "Client" };
}

export default async function Page({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const session = await requirePageSession();
  const { id } = await params;
  const client = await getClient(id);
  if (!client) notFound();
  const detail = await loadClientDetail(client.id);
  return (
    <ClientPage
      session={session}
      client={client}
      stats={detail.stats}
      projects={detail.projects}
      payments={detail.payments}
      notes={detail.notes}
    />
  );
}
