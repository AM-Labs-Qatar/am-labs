import type { MetadataRoute } from "next";
import { site } from "@/domains/marketing/content/site";
export const dynamic = "force-static";
export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/admin", "/api/admin", "/api/intake"],
    },
    sitemap: `${site.url}/sitemap.xml`,
  };
}
