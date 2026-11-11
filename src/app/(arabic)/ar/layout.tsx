import "@/app/globals.css";
import { Shell } from "@/domains/marketing/ui/site";
import { site } from "@/domains/marketing/content/site";
import { Analytics } from "@vercel/analytics/next";
import type { Metadata, Viewport } from "next";

export const metadata: Metadata = {
  title: {
    default: "AM Labs",
    template: "%s · AM Labs",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  interactiveWidget: "resizes-content",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#FAF9F6" },
    { media: "(prefers-color-scheme: dark)", color: "#FAF9F6" },
  ],
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ar" dir="rtl">
      <head>
        <link
          rel="preload"
          href="/fonts/noto-sans-arabic.woff2"
          as="font"
          type="font/woff2"
          crossOrigin="anonymous"
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "Organization",
              name: "AM Labs",
              url: site.url,
              logo: `${site.url}/brand/logo-mark.svg`,
              areaServed: { "@type": "Country", name: "Qatar" },
              description:
                "A Qatar-based software studio for small businesses.",
            }).replace(/</g, "\\u003c"),
          }}
        />
      </head>
      <body>
        <Shell locale="ar">{children}</Shell>
        <Analytics />
      </body>
    </html>
  );
}
