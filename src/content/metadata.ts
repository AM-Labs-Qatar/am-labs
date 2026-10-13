import type { Metadata } from "next";
import { site, pathFor, type Locale } from "./site";

const descriptions: Record<string, Record<Locale, string>> = {
  services: {
    en: "Websites, custom web applications, and iOS and Android apps for small businesses in Qatar. Find a sensible starting point with AM Labs.",
    ar: "مواقع إلكترونية وتطبيقات ويب مخصصة وتطبيقات iOS وAndroid للمشاريع الصغيرة في قطر. اختر البداية المناسبة لمشروعك مع AM Labs.",
  },
  work: {
    en: "Meet AM Labs clients: ICACON 2026, Sushinaa, and Giggles Lab. Explore project previews, with full client-approved stories to come.",
    ar: "تعرف على عملاء AM Labs: ICACON 2026 وSushinaa وGiggles Lab. استعرض لمحات عن مشاريعهم، وتابع القصص الكاملة قريباً.",
  },
  about: {
    en: "Meet AM Labs, an independent software studio in Qatar. Thoughtful websites and apps, clear communication, and personal attention for small businesses.",
    ar: "تعرف على AM Labs، استوديو برمجيات مستقل في قطر. مواقع وتطبيقات متقنة، وتواصل واضح، واهتمام شخصي بالمشاريع الصغيرة.",
  },
  contact: {
    en: "Tell AM Labs about your business and your next idea. Start a relaxed conversation about a website, web app, or mobile app on WhatsApp.",
    ar: "حدث AM Labs عن مشروعك وفكرتك القادمة. لنبدأ محادثة بسيطة حول موقع أو تطبيق ويب أو جوال عبر واتساب.",
  },
  privacy: {
    en: "How AM Labs handles contact enquiries and website information. No tracking cookies. Anonymized page views through Vercel Web Analytics, and WhatsApp messages that stay with you until you send them.",
    ar: "كيف يتعامل AM Labs مع استفساراتك ومعلومات الموقع. دون ملفات تتبع. مشاهدات صفحات مجهولة عبر Vercel Web Analytics، ورسالة واتساب تبقى لديك حتى ترسلها.",
  },
};

export function pageMetadata(
  locale: Locale,
  path = "",
  title?: string,
  description?: string,
): Metadata {
  const pageTitle =
    title ||
    (locale === "en"
      ? "Websites & apps for small businesses in Qatar"
      : "مواقع وتطبيقات للمشاريع الصغيرة في قطر");
  const desc =
    description ||
    descriptions[path]?.[locale] ||
    (path.startsWith("work/")
      ? locale === "en"
        ? `${title}, an AM Labs client. Explore this project preview while we prepare the full client-approved story.`
        : `${title}، أحد عملاء AM Labs. استعرض لمحة عن المشروع بينما نعدّ قصته الكاملة للنشر بعد اعتماد العميل.`
      : "") ||
    (locale === "en"
      ? "AM Labs is a Qatar-based software studio building thoughtful websites, custom web applications, and iOS and Android apps for small businesses."
      : "AM Labs استوديو برمجيات مقره قطر. نبني مواقع وتطبيقات ويب مخصصة وتطبيقات iOS وAndroid للمشاريع الصغيرة بعناية واهتمام شخصي.");
  return {
    metadataBase: new URL(site.url),
    title: `${pageTitle} | AM Labs`,
    description: desc,
    alternates: {
      canonical: pathFor(locale, path),
      languages: {
        en: pathFor("en", path),
        ar: pathFor("ar", path),
        "x-default": pathFor("en", path),
      },
    },
    openGraph: {
      type: "website",
      siteName: site.name,
      title: `${pageTitle} | AM Labs`,
      description: desc,
      url: pathFor(locale, path),
      locale: locale === "ar" ? "ar_QA" : "en_QA",
      alternateLocale: locale === "ar" ? "en_QA" : "ar_QA",
      images: [
        {
          url: `/brand/og-${locale}.png`,
          width: 1200,
          height: 630,
          alt:
            locale === "en"
              ? "AM Labs. Good software. Built around you."
              : "AM Labs. برمجيات متقنة. مصممة حولك.",
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: `${pageTitle} | AM Labs`,
      description: desc,
      images: [`/brand/og-${locale}.png`],
    },
    icons: {
      icon: [
        { url: "/favicon.svg", type: "image/svg+xml" },
        { url: "/favicon-32.png", sizes: "32x32", type: "image/png" },
      ],
      apple: "/apple-touch-icon.png",
    },
    robots: { index: true, follow: true },
  };
}
