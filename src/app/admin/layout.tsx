import type { Metadata, Viewport } from "next";
import "@/app/globals.css";
import "@/app/admin/shadcn.css";
import "@/app/admin/admin.css";
import { DeskLive } from "@/components/admin/desk-live";
import { Toaster } from "@/components/ui/sonner";

export const metadata: Metadata = {
  title: {
    default: "Clients · AM Labs Admin",
    template: "%s · AM Labs Admin",
  },
  robots: { index: false, follow: false },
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
    <html lang="en" dir="ltr">
      <head>
        <link rel="preload" href="/fonts/manrope-latin.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
      </head>
      <body className="admin-body">
        <a className="skip-link" href="#main">
          Skip to content
        </a>
        <DeskLive>{children}</DeskLive>
        <Toaster position="top-center" theme="light" />
      </body>
    </html>
  );
}
