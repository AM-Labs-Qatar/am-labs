import type { MetadataRoute } from "next";
import { site, locales, pathFor } from "@/content/site";
import { projects } from "@/content/projects";
export const dynamic = "force-static";
export default function sitemap(): MetadataRoute.Sitemap {
  const paths = [
    "",
    "services",
    "work",
    "about",
    "contact",
    "privacy",
    ...projects.map((p) => `work/${p.slug}`),
  ];
  return locales.flatMap((locale) =>
    paths.map((path) => ({
      url: `${site.url}${pathFor(locale, path)}`,
      alternates: {
        languages: {
          en: `${site.url}${pathFor("en", path)}`,
          ar: `${site.url}${pathFor("ar", path)}`,
        },
      },
    })),
  );
}
