import type { Metadata } from "next";
import { Dashboard } from "@/components/admin/dashboard";
import { requirePageSession } from "@/server/admin/guard";
import { deskHome } from "@/server/admin/repository";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Dashboard",
};

export default async function Page() {
  const session = await requirePageSession();
  const home = await deskHome();
  return <Dashboard session={session} home={home} />;
}
