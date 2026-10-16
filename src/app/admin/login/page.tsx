import { LoginForm } from "@/components/admin/login-form";
import { headers } from "next/headers";

export const dynamic = "force-dynamic";
export const metadata = {
  title: "Sign in",
  robots: { index: false, follow: false },
};

export default async function Page() {
  const headerList = await headers();
  const csrf = headerList.get("x-admin-login-csrf") ?? "";
  return (
    <main className="admin-login" id="main">
      <div>
        <p className="admin-kicker">AM Labs</p>
        <h1>Sign in</h1>
        <p>This desk is for client records.</p>
        {csrf ? <LoginForm csrf={csrf} /> : <p className="admin-alert">The sign-in form is not ready. Reload the page.</p>}
      </div>
    </main>
  );
}
