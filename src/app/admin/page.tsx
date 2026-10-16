import type { Metadata } from "next";
import { Desk } from "@/components/admin/desk";
import { loadDesk, searchFrom } from "@/server/admin/load";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Dashboard",
};

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = searchFrom(await searchParams);
  const desk = await loadDesk(params);
  return (
    <Desk
      {...desk}
      notice={params.get("notice") ?? undefined}
      pane={desk.selected ? "client" : "list"}
    />
  );
}
