import type { Locale } from "./site";

type Localized = Record<Locale, string>;

export type ProjectImage = {
  src: string;
  alt: Localized;
  width: number;
  height: number;
  frame: "phone" | "mark" | "screen";
};

export type Project = {
  slug: string;
  name: string;
  cover: "phone" | "poster" | "screen";
  discipline: Localized;
  logo: { src: string; width: number; height: number; alt: Localized };
  poster: { src: string; width: number; height: number; alt: Localized };
  summary: Localized;
  brief: Localized;
  solution: Localized;
  outcome: Localized;
  images: ProjectImage[];
  testimonial: null | {
    quote: Localized;
    name: string;
    role: Localized;
    approved: boolean;
  };
};

const icaconAlt = {
  en: "ICACON 2026 companion app, home screen",
  ar: "الشاشة الرئيسية لتطبيق ICACON 2026",
};

export const projects: Project[] = [
  {
    slug: "icacon-2026",
    name: "ICACON 2026",
    cover: "phone",
    discipline: { en: "Conference app", ar: "تطبيق مؤتمر" },
    logo: {
      src: "/clients/icacon/icon.webp",
      width: 512,
      height: 512,
      alt: { en: "ICACON 2026 app icon", ar: "أيقونة تطبيق ICACON 2026" },
    },
    poster: {
      src: "/clients/icacon/home.webp",
      width: 860,
      height: 1860,
      alt: icaconAlt,
    },
    summary: {
      en: "A companion for ICACON 2026 in Aligarh, 11 to 13 September. The programme, the venue, and the conference papers stay on the phone, including when the network drops.",
      ar: "رفيق لحضور ICACON 2026 في عليكرة، من 11 إلى 13 سبتمبر. البرنامج والمكان وأوراق المؤتمر تبقى على الهاتف، حتى حين ينقطع الاتصال.",
    },
    brief: {
      en: "Delegates needed the workshops, the contacts, and the official documents in one place, without creating an account.",
      ar: "احتاج المشاركون إلى الورش وجهات الاتصال والوثائق الرسمية في مكان واحد، من دون إنشاء حساب.",
    },
    solution: {
      en: "An iOS and Android app with home, navigation, the programme, and info. The PDFs live on the device. Maps open when there is a connection. No login and no analytics.",
      ar: "تطبيق لـ iOS وAndroid يضم الرئيسية والتنقل والبرنامج والمعلومات. ملفات المؤتمر محفوظة على الجهاز. الخرائط تُفتح عند وجود اتصال. بلا تسجيل دخول وبلا أدوات تحليل.",
    },
    outcome: { en: "", ar: "" },
    images: [
      {
        src: "/clients/icacon/navigate.webp",
        width: 860,
        height: 1860,
        frame: "phone",
        alt: {
          en: "ICACON 2026 app, venue navigation",
          ar: "تطبيق ICACON 2026، التنقل إلى أماكن المؤتمر",
        },
      },
      {
        src: "/clients/icacon/programme.webp",
        width: 860,
        height: 1860,
        frame: "phone",
        alt: {
          en: "ICACON 2026 app, the programme",
          ar: "تطبيق ICACON 2026، برنامج المؤتمر",
        },
      },
    ],
    testimonial: null,
  },
  {
    slug: "sushinaa",
    name: "Sushinaa",
    cover: "poster",
    discipline: { en: "Bilingual menu", ar: "قائمة بلغتين" },
    logo: {
      src: "/clients/sushinaa/logo.svg",
      width: 666,
      height: 639,
      alt: { en: "Sushinaa logo", ar: "شعار سوشينا" },
    },
    poster: {
      src: "/clients/sushinaa/logo.svg",
      width: 666,
      height: 639,
      alt: { en: "Sushinaa mark", ar: "علامة سوشينا" },
    },
    summary: {
      en: "The menu at Sushinaa, in English and Arabic. Guests browse, filter, and save a dish with a note for the team. Prices are in QAR. The phone does not take payment, and nothing is sent to a kitchen system.",
      ar: "قائمة سوشينا بالعربية والإنجليزية. يتصفح الضيف، ويصفّي الأطباق، ويحفظ طبقاً مع ملاحظة للفريق. الأسعار بالريال القطري. الهاتف لا يستلم الدفع، ولا يُرسل الطلب إلى نظام المطبخ.",
    },
    brief: {
      en: "The table needed a menu that stays accurate when a dish changes, reads clearly in both languages, and lets a guest mark what they want.",
      ar: "احتاجت الطاولة إلى قائمة تبقى دقيقة حين يتغير طبق، وتُقرأ بوضوح باللغتين، وتتيح للضيف أن يحدد ما يريده.",
    },
    solution: {
      en: "A QR menu with search, dietary filters, and a category list that follows the page. Saved dishes keep a private note on the device. A private desk lets the restaurant edit names, photos, prices, and wording in both languages, and publish immediately.",
      ar: "قائمة برمز QR مع بحث وتصفية غذائية وقائمة أصناف تتبع الصفحة. الأطباق المحفوظة تبقى مع ملاحظة خاصة على الجهاز. مكتب خاص يتيح للمطعم تعديل الأسماء والصور والأسعار والصياغة باللغتين، والنشر فوراً.",
    },
    outcome: { en: "", ar: "" },
    images: [
      {
        src: "/clients/sushinaa/wordmark.svg",
        width: 1280,
        height: 333,
        frame: "mark",
        alt: { en: "Sushinaa wordmark in red", ar: "اسم سوشينا بالأحمر" },
      },
      {
        src: "/clients/sushinaa/pattern.svg",
        width: 240,
        height: 160,
        frame: "mark",
        alt: { en: "Sushinaa repeat pattern", ar: "نمط سوشينا المتكرر" },
      },
    ],
    testimonial: null,
  },
  {
    slug: "giggles-lab",
    name: "Giggles Lab",
    cover: "screen",
    discipline: { en: "Brand and shop", ar: "الهوية والمتجر" },
    logo: {
      src: "/clients/giggles/wordmark.webp",
      width: 1245,
      height: 397,
      alt: { en: "Giggles Lab wordmark", ar: "اسم Giggles Lab" },
    },
    poster: {
      src: "/clients/giggles/home.webp",
      width: 1440,
      height: 900,
      alt: {
        en: "Giggles Lab shop, with the smile mark and the line “So! things for loud laughs.”",
        ar: "متجر Giggles Lab، مع علامة الابتسامة وعبارة So! things for loud laughs.",
      },
    },
    summary: {
      en: "The identity and the shop for Giggles Lab. Toys and kidswear, where giggles are made. A drawn name, a filament smile, and a store that stays soft.",
      ar: "هوية Giggles Lab ومتجرها. ألعاب وملابس أطفال، حيث تُصنع الضحكات. اسم مرسوم، وابتسامة من خيوط الطباعة، ومتجر يبقى ناعماً.",
    },
    brief: {
      en: "A new brand needed a face that feels calm, timeless, and a little playful, then a shop that uses that face without raising its voice.",
      ar: "احتاجت علامة جديدة إلى وجه هادئ وخالد وقليل المرح، ثم إلى متجر يستخدم هذا الوجه من دون أن يرفع صوته.",
    },
    solution: {
      en: "A complete identity: the bouncy wordmark, the layered smile, packaging, and patterns. The shop wears the same chalky palette. Buttons and headings stay in sentence case. The word lab never turns into a laboratory.",
      ar: "هوية كاملة: الاسم الراقص، والابتسامة المتدرجة، والتغليف، والأنماط. المتجر يلبس الألوان الطباشيرية نفسها. الأزرار والعناوين تبقى كما تُكتب الجملة. وكلمة lab لا تتحول إلى معمل.",
    },
    outcome: { en: "", ar: "" },
    images: [
      {
        src: "/clients/giggles/smile.webp",
        width: 1114,
        height: 804,
        frame: "mark",
        alt: {
          en: "Giggles Lab smile, drawn in layered filament",
          ar: "ابتسامة Giggles Lab، مرسومة بطبقات الخيط",
        },
      },
      {
        src: "/clients/giggles/wordmark.webp",
        width: 1245,
        height: 397,
        frame: "mark",
        alt: {
          en: "Giggles Lab drawn wordmark",
          ar: "اسم Giggles Lab المرسوم",
        },
      },
    ],
    testimonial: null,
  },
];
