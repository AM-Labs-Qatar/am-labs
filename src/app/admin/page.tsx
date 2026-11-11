import type { Metadata } from "next";
import { Dashboard } from "@/domains/admin/ui/dashboard";
import { requirePageSession } from "@/domains/admin/auth/guard";
import { deskHome } from "@/domains/admin/repository";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Dashboard",
};

export default async function Page() {
  const session = await requirePageSession();
  const home = await deskHome();
  return <Dashboard session={session} home={home} />;
}
