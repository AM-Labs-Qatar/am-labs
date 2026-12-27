import { describe, expect, it } from "vitest";
import type { Metadata } from "next";
import { pageMetadata } from "@/domains/marketing/content/metadata";
import { projects } from "@/domains/marketing/content/projects";
import type { Locale } from "@/domains/marketing/content/site";

const TAB = " · AM Labs";

function tabTitle(title: Metadata["title"]): string {
  if (typeof title === "string") return `${title}${TAB}`;
  if (
    title &&
    typeof title === "object" &&
    "absolute" in title &&
    title.absolute
  )
    return title.absolute;
  return "";
}

function socialTitle(meta: Metadata): string {
  const og = meta.openGraph;
  if (og && "title" in og && typeof og.title === "string") return og.title;
  return "";
}

function expectShare(meta: Metadata) {
  const tab = tabTitle(meta.title);
  const social = socialTitle(meta);
  const description = meta.description ?? "";
  expect(tab.length).toBeLessThanOrEqual(30);
  expect(tab).not.toContain("|");
  expect(social.length).toBeLessThanOrEqual(60);
  expect(description.length).toBeLessThanOrEqual(155);
  expect(
    meta.twitter && "title" in meta.twitter ? meta.twitter.title : "",
  ).toBe(social);
  expect(
    meta.twitter && "description" in meta.twitter
      ? meta.twitter.description
      : "",
  ).toBe(description);
}

const pages: { locale: Locale; path: string; social?: string; tab: string }[] =
  [
    { locale: "en", path: "", tab: "AM Labs" },
    { locale: "ar", path: "", tab: "AM Labs" },
    {
      locale: "en",
      path: "services",
      social: "Websites, web apps & mobile apps",
      tab: `Services${TAB}`,
    },
    {
      locale: "ar",
      path: "services",
      social: "مواقع وتطبيقات ويب وجوال",
      tab: `خدماتنا${TAB}`,
    },
    {
      locale: "en",
      path: "work",
      social: "Our clients & project previews",
      tab: `Work${TAB}`,
    },
    {
      locale: "ar",
      path: "work",
      social: "عملاؤنا ولمحات عن مشاريعنا",
      tab: `أعمالنا${TAB}`,
    },
    {
      locale: "en",
      path: "about",
      social: "A software studio for small businesses",
      tab: `About${TAB}`,
    },
    {
      locale: "ar",
      path: "about",
      social: "استوديو برمجيات للمشاريع الصغيرة",
      tab: `من نحن${TAB}`,
    },
    {
      locale: "en",
      path: "contact",
      social: "Let’s talk about your project",
      tab: `Contact${TAB}`,
    },
    {
      locale: "ar",
      path: "contact",
      social: "لنتحدث عن مشروعك",
      tab: `تواصل معنا${TAB}`,
    },
    { locale: "en", path: "privacy", social: "Privacy", tab: `Privacy${TAB}` },
    {
      locale: "ar",
      path: "privacy",
      social: "الخصوصية",
      tab: `الخصوصية${TAB}`,
    },
  ];

describe("tab titles", () => {
  it("keeps every public title short and moves the long line onto the share card", () => {
    for (const page of pages) {
      const meta = pageMetadata(page.locale, page.path, page.social);
      expect(tabTitle(meta.title), page.path || "home").toBe(page.tab);
      expectShare(meta);
      if (page.path === "") {
        expect(meta.description).toContain(
          page.locale === "en"
            ? "Websites & apps for small businesses in Qatar"
            : "مواقع وتطبيقات للمشاريع الصغيرة في قطر",
        );
        expect(socialTitle(meta)).toContain(
          page.locale === "en"
            ? "Websites & apps for small businesses in Qatar"
            : "مواقع وتطبيقات للمشاريع الصغيرة في قطر",
        );
      } else if (page.social) {
        expect(socialTitle(meta)).toContain(page.social);
      }
    }
  });

  it("uses the project name as the case-study tab title", () => {
    for (const project of projects) {
      for (const locale of ["en", "ar"] as const) {
        const meta = pageMetadata(
          locale,
          `work/${project.slug}`,
          project.name,
          project.summary[locale],
        );
        expect(tabTitle(meta.title)).toBe(`${project.name}${TAB}`);
        expect(socialTitle(meta)).toBe(`${project.name}${TAB}`);
        expectShare(meta);
      }
    }
  });
});
