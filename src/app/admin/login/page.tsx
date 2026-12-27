import { LoginForm } from "@/domains/admin/ui/login-form";
import { Card, CardContent, CardHeader } from "@/shared/ui/card";
import { headers } from "next/headers";

export const dynamic = "force-dynamic";
export const metadata = {
  title: "Sign in",
  robots: { index: false, follow: false, noarchive: true },
};

export default async function Page() {
  const headerList = await headers();
  const csrf = headerList.get("x-admin-login-csrf") ?? "";
  return (
    <main
      className="grid min-h-dvh place-items-center p-6 pt-[calc(1.5rem+env(safe-area-inset-top))]"
      id="main"
    >
      <Card className="w-full max-w-md shadow-none">
        <CardHeader className="gap-2">
          <p className="text-sm font-medium text-muted-foreground">AM Labs</p>
          <h1 className="text-[28px] leading-tight font-[550]">Sign in</h1>
          <p className="text-sm text-muted-foreground">
            This desk is for client records.
          </p>
        </CardHeader>
        <CardContent>
          {csrf ? (
            <LoginForm csrf={csrf} />
          ) : (
            <p className="rounded-md bg-accent px-3 py-2 text-sm">
              The sign-in form is not ready. Reload the page.
            </p>
          )}
        </CardContent>
      </Card>
    </main>
  );
}
