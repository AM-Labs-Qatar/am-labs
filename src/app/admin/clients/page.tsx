import type { Metadata } from "next";
import { Desk } from "@/domains/admin/ui/desk";
import { loadDesk, searchFrom } from "@/domains/admin/load";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Clients",
};

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = searchFrom(await searchParams);
  const desk = await loadDesk(params);
  return <Desk {...desk} notice={params.get("notice") ?? undefined} />;
}
