import type { Metadata } from "next";
import { site, pathFor, type Locale } from "./site";

const BRAND = "AM Labs";
const DOT = " · ";
const DESCRIPTION_MAX = 155;
const SHARE_TITLE_MAX = 60;

const segments: Record<string, Record<Locale, string>> = {
  services: { en: "Services", ar: "خدماتنا" },
  work: { en: "Work", ar: "أعمالنا" },
  about: { en: "About", ar: "من نحن" },
  contact: { en: "Contact", ar: "تواصل معنا" },
  privacy: { en: "Privacy", ar: "الخصوصية" },
};

const homeSocial: Record<Locale, string> = {
  en: "Websites & apps for small businesses in Qatar",
  ar: "مواقع وتطبيقات للمشاريع الصغيرة في قطر",
};

const descriptions: Record<string, Record<Locale, string>> = {
  "": {
    en: "Websites & apps for small businesses in Qatar. AM Labs builds thoughtful websites, web apps, and iOS and Android apps.",
    ar: "مواقع وتطبيقات للمشاريع الصغيرة في قطر. يبني AM Labs مواقع وتطبيقات ويب وتطبيقات iOS وAndroid بعناية.",
  },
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
    en: "How AM Labs handles contact enquiries. No tracking cookies. Anonymized Vercel page views. WhatsApp messages stay with you until you send them.",
    ar: "كيف يتعامل AM Labs مع استفساراتك ومعلومات الموقع. دون ملفات تتبع. مشاهدات صفحات مجهولة عبر Vercel Web Analytics، ورسالة واتساب تبقى لديك حتى ترسلها.",
  },
};

// On-page case summaries stay as written. These are the share descriptions when a summary is past the meta limit.
const trimmedDescriptions: Record<string, Partial<Record<Locale, string>>> = {
  "work/icacon-2026": {
    en: "A companion for ICACON 2026 in Aligarh, 11 to 13 September. The programme, venue, and papers stay on the phone when the network drops.",
  },
  "work/sushinaa": {
    en: "The Sushinaa menu, in English and Arabic. Guests browse, filter, and save a dish with a note. Prices are in QAR, and the phone does not take payment.",
    ar: "قائمة سوشينا بالعربية والإنجليزية. يتصفح الضيف، ويصفّي الأطباق، ويحفظ طبقاً مع ملاحظة. الأسعار بالريال القطري، والهاتف لا يستلم الدفع.",
  },
};

function shareTitle(phrase: string): string {
  const branded = `${phrase}${DOT}${BRAND}`;
  return branded.length <= SHARE_TITLE_MAX ? branded : phrase;
}

function clipDescription(text: string): string {
  const clean = text.replace(/\s+/g, " ").trim();
  if (clean.length <= DESCRIPTION_MAX) return clean;
  const sentences = clean.split(/(?<=[.!?؟])\s+/);
  let out = "";
  for (const sentence of sentences) {
    const next = out ? `${out} ${sentence}` : sentence;
    if (next.length > DESCRIPTION_MAX) break;
    out = next;
  }
  if (out) return out;
  const words = clean.split(" ");
  let short = "";
  for (const word of words) {
    const next = short ? `${short} ${word}` : word;
    if (next.length > DESCRIPTION_MAX) break;
    short = next;
  }
  return short;
}

function chooseDescription(locale: Locale, path: string, passed?: string): string {
  const mapped = descriptions[path]?.[locale];
  const fallback =
    (path.startsWith("work/")
      ? locale === "en"
        ? "An AM Labs client. Explore this project preview while we prepare the full client-approved story."
        : "أحد عملاء AM Labs. استعرض لمحة عن المشروع بينما نعدّ قصته الكاملة للنشر بعد اعتماد العميل."
      : "") || descriptions[""][locale];
  const raw = passed || mapped || fallback;
  if (raw.length <= DESCRIPTION_MAX) return raw;
  const shorter = trimmedDescriptions[path]?.[locale];
  return clipDescription(shorter || raw);
}

export function pageMetadata(
  locale: Locale,
  path = "",
  title?: string,
  description?: string,
): Metadata {
  const segment = path.startsWith("work/") ? title : segments[path]?.[locale];
  const documentTitle: Metadata["title"] = path === "" || !segment ? { absolute: BRAND } : segment;
  const socialPhrase = path === "" ? homeSocial[locale] : title || segment || BRAND;
  const social = shareTitle(socialPhrase);
  const desc = chooseDescription(locale, path, description);
  return {
    metadataBase: new URL(site.url),
    title: documentTitle,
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
      title: social,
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
      title: social,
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
