import type { Metadata, Viewport } from "next";
import "@/app/globals.css";
import "@/app/admin/shadcn.css";
import "@/app/admin/admin.css";
import { AdminTheme } from "@/components/admin/admin-theme";
import { DeskLive } from "@/components/admin/desk-live";
import { Toaster } from "@/components/ui/sonner";

export const metadata: Metadata = {
  title: {
    default: "Dashboard · AM Labs Admin",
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
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#FAF9F6" },
    { media: "(prefers-color-scheme: dark)", color: "#292925" },
  ],
  interactiveWidget: "resizes-content",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" dir="ltr" suppressHydrationWarning>
      <head>
        <link rel="preload" href="/fonts/manrope-latin.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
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
