import type { Metadata, Viewport } from "next";
import "@/app/globals.css";
import "@/app/admin/shadcn.css";
import "@/app/admin/admin.css";
import "@/app/admin/desk-shell.css";
import { AdminTheme } from "@/domains/admin/ui/admin-theme";
import { DeskLive } from "@/domains/admin/ui/desk-live";
import { Toaster } from "@/shared/ui/sonner";

export const metadata: Metadata = {
  title: {
    default: "Clients · AM Labs Admin",
    template: "%s · AM Labs Admin",
  },
  robots: { index: false, follow: false, noarchive: true },
  icons: {
    icon: [
      { url: "/favicon.svg", type: "image/svg+xml" },
      { url: "/favicon-32.png", sizes: "32x32", type: "image/png" },
    ],
    apple: [{ url: "/apple-touch-icon.png", sizes: "180x180" }],
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#FAF9F6",
  interactiveWidget: "resizes-content",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" dir="ltr" suppressHydrationWarning>
      <head>
        <link
          rel="preload"
          href="/fonts/manrope-latin.woff2"
          as="font"
          type="font/woff2"
          crossOrigin="anonymous"
        />
      </head>
      <body className="admin-body">
        <AdminTheme>
          <a className="skip-link" href="#main">
            Skip to content
          </a>
          <DeskLive>{children}</DeskLive>
          <Toaster position="top-center" />
        </AdminTheme>
      </body>
    </html>
  );
}
