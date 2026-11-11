import "./globals.css";
import { Mark } from "@/domains/marketing/ui/icons";
import type { Metadata } from "next";
export const metadata: Metadata = {
  title: "Page not found · AM Labs",
  robots: { index: false, follow: false },
};
export default function NotFound() {
  return (
    <html lang="en" dir="ltr">
      <body>
        <main className="not-found">
          <div>
            <a className="brand" href="/">
              <Mark />
              <span>AM Labs.</span>
            </a>
            <p className="error-code">404</p>
            <h1>A little off course.</h1>
            <p>We couldn’t find this page. Let’s get you back.</p>
            <div className="error-actions">
              <a className="button" href="/">
                Back to home
              </a>
              <a className="button" href="/ar/" lang="ar" dir="rtl">
                العودة للرئيسية
              </a>
            </div>
            <p className="error-ar" lang="ar" dir="rtl">
              لم نعثر على هذه الصفحة. لنعد إلى البداية.
            </p>
          </div>
        </main>
      </body>
    </html>
  );
}
