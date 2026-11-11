export type Locale = "en" | "ar";
export const locales: Locale[] = ["en", "ar"];

export function absoluteSiteUrl() {
  const configured = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (configured) return configured.replace(/\/+$/, "");
  const production = process.env.VERCEL_PROJECT_PRODUCTION_URL?.trim();
  if (production) {
    return `https://${production.replace(/^https?:\/\//, "").replace(/\/+$/, "")}`;
  }
  const preview = process.env.VERCEL_URL?.trim();
  if (preview) {
    return `https://${preview.replace(/^https?:\/\//, "").replace(/\/+$/, "")}`;
  }
  return "https://am-labs-xi.vercel.app";
}

export const site = {
  name: "AM Labs",
  get url() {
    return absoluteSiteUrl();
  },
  whatsapp: "97466443339",
};
export const whatsappLink = (text?: string) =>
  `https://wa.me/${site.whatsapp}${text ? `?text=${encodeURIComponent(text)}` : ""}`;
export const pathFor = (locale: Locale, path = "") =>
  `${locale === "ar" ? "/ar" : ""}/${path ? `${path}/` : ""}`;
export const copy = {
  en: {
    nav: ["Home", "Services", "Work", "About", "Contact"],
    start: "Let’s talk",
    menu: "Menu",
    close: "Close menu",
    skip: "Skip to content",
    location: "Independent software studio · Qatar",
    hero: ["Good software.", "Built around you."],
    intro:
      "Websites, web apps, and mobile apps for small businesses. Thoughtfully designed. Carefully built. With you, from the first idea.",
    primary: "Tell us your idea",
    secondary: "Explore our work",
    heroNote: "A conversation is a good place to start.",
    clientsLabel: "A few good beginnings",
    clientsIntro: "Three clients, in the marks made for them.",
    servicesLabel: "What we do",
    servicesTitle: "The right tools.\nFor your kind of business.",
    servicesIntro:
      "A first website, a better way to work, or an app your customers will love using. We help you find a sensible place to start.",
    servicesLink: "Find your starting point",
    workLabel: "Our clients",
    workTitle: "Different businesses.\nThe same care.",
    workIntro:
      "A conference app, a restaurant menu in two languages, and a brand for toys and kidswear. Each one is its own world.",
    workLink: "Meet our clients",
    projectLink: "View the work",
    preview: "Project preview",
    coverNote: "Illustrative cover · project details to come",
    processLabel: "How we work",
    processTitle: "A clear path,\nfrom idea to everyday.",
    processIntro:
      "You know your business. We know how to build. Good things happen when we bring the two together.",
    process: [
      {
        title: "First, we listen.",
        body: "Tell us what you do, what’s getting in the way, and what you have in mind. No technical brief needed.",
      },
      {
        title: "Then, we make a plan.",
        body: "We agree on what to build, the cost, and the timeline. You’ll know what’s included before we begin.",
      },
      {
        title: "You see it take shape.",
        body: "We design and build in clear stages, with room for your feedback along the way.",
      },
      {
        title: "Ready for the real world.",
        body: "We test, launch, and walk you through your new tools. We’ll agree on any ongoing care you need.",
      },
    ],
    aboutLabel: "A little about us",
    aboutTitle: "Small by choice.\nClose to your business.",
    aboutIntro:
      "AM Labs is a Qatar-based software studio focused on small businesses. We care about the details that make technology easier to use and easier to live with.",
    aboutLink: "Get to know AM Labs",
    faqLabel: "A few things you might wonder",
    faqTitle: "Good questions.\nStraight answers.",
    faqs: [
      [
        "I have an idea, but no technical brief. Is that okay?",
        "Absolutely. Tell us about your business and the problem you want to solve. We can work out what’s needed together.",
      ],
      [
        "How much does a project cost?",
        "It depends on what you need. After an initial conversation, we’ll outline the scope, price, and what’s included. You can decide whether it feels right before committing.",
      ],
      [
        "Can we start with something small?",
        "Yes. A useful first version is often the best starting point. We’ll help separate what you need now from what can come later.",
      ],
      [
        "What happens after launch?",
        "We’ll hand over your project and show you how to use it. If you want help with maintenance or future improvements, we can agree on a support arrangement.",
      ],
    ],
    ctaLabel: "Every project starts somewhere",
    ctaTitle: "What have you\ngot in mind?",
    ctaBody:
      "A rough idea is plenty. Let’s talk about what could work for your business.",
    footerLine: "Thoughtful software. Personal attention.",
    footerPlace: "Based in Qatar. Built around you.",
    rights: "All rights reserved.",
    privacy: "Privacy",
    whatsappLabel: "Prefer WhatsApp instead?",
    whatsappCta: "Message us on WhatsApp",
    whatsappShort: "Contact us",
    footerCta: "Let’s build something.",
    footerStudio: "Studio",
    footerContact: "Contact",
    footerCity: "Doha, Qatar",
    servicePageTitle: "A useful next step\nfor your business.",
    servicePageIntro:
      "You don’t need every feature. You need the right ones, working beautifully together. We’ll help you get there.",
    servicePageLabel: "Our services",
    includes: "What we can help with",
    aboutPageTitle: "Good work starts\nwith understanding.",
    aboutPageIntro:
      "Running a small business takes enough of your attention. Your software should make things simpler.",
    aboutStory:
      "AM Labs is an early-stage software services studio based in Qatar. We build websites, custom web applications, and mobile apps for small businesses. Our focus is simple: understand what you need, make thoughtful decisions, and build something useful.",
    aboutStory2:
      "We’re at the beginning of our story, with three client relationships so far: ICACON 2026, Sushinaa, and Giggles Lab. We’re building the studio with the same care we bring to our projects, one good relationship at a time.",
    values: [
      [
        "Your business comes first.",
        "We start with what will help you and your customers. The technology follows.",
      ],
      [
        "Clarity at every step.",
        "Plain language, an agreed scope, and regular conversations. You should always know where things stand.",
      ],
      [
        "Care in the details.",
        "Readable screens, useful features, and small interactions that feel natural. Quality is in how it all works together.",
      ],
    ],
    contactTitle: "Tell us what you\nhave in mind.",
    contactSoftTitle: "It starts with a conversation…",
    contactIntro: "Four short questions. We reply on WhatsApp.",
    contactDirect: "WhatsApp",
    contactLabel: "Get in touch",
    contactNext: "What happens next?",
    contactSteps: [
      "We read your answers and message you on WhatsApp.",
      "We talk through your needs and questions.",
      "If it’s a good fit, we put together a clear proposal.",
    ],
    contactNote: "No pressure. No technical homework.",
    storyPending: "The full story is taking shape.",
    storyPendingBody:
      "We’re preparing the project details with this client. Check back for the brief, the work, and the outcome.",
    caseFields: ["The brief", "What we built", "The outcome"],
    caseEmpty: [
      "The business context and project goals will appear here.",
      "The agreed scope, approach, and project images will appear here.",
      "Client-approved results and reflections will appear here.",
    ],
    caseBack: "All clients",
    caseLabel: "Client project",
  },
  ar: {
    nav: ["الرئيسية", "خدماتنا", "أعمالنا", "من نحن", "تواصل معنا"],
    start: "لنتحدث",
    menu: "القائمة",
    close: "إغلاق القائمة",
    skip: "انتقل إلى المحتوى",
    location: "استوديو برمجيات مستقل · قطر",
    hero: ["برمجيات متقنة.", "مصممة حولك."],
    intro:
      "مواقع وتطبيقات ويب وتطبيقات جوال للمشاريع الصغيرة. نصمم بعناية، ونبني بإتقان، ونرافقك من الفكرة الأولى.",
    primary: "حدثنا عن فكرتك",
    secondary: "تعرف على أعمالنا",
    heroNote: "محادثة بسيطة هي بداية جيدة.",
    clientsLabel: "بدايات نعتز بها",
    clientsIntro: "ثلاثة عملاء، بعلاماتهم التي صُنعت لهم.",
    servicesLabel: "ما نقدمه",
    servicesTitle: "الأدوات المناسبة.\nلطبيعة مشروعك.",
    servicesIntro:
      "موقعك الأول، أو طريقة أسهل لإدارة العمل، أو تطبيق يستمتع عملاؤك باستخدامه. نساعدك على اختيار البداية المناسبة.",
    servicesLink: "اعثر على نقطة البداية",
    workLabel: "عملاؤنا",
    workTitle: "مشاريع مختلفة.\nوالعناية نفسها.",
    workIntro:
      "تطبيق لمؤتمر، وقائمة مطعم بلغتين، وهوية لألعاب وملابس أطفال. كل مشروع عالم قائم بذاته.",
    workLink: "تعرف على عملائنا",
    projectLink: "شاهد العمل",
    preview: "لمحة عن المشروع",
    coverNote: "غلاف توضيحي · تفاصيل المشروع قريباً",
    processLabel: "كيف نعمل",
    processTitle: "خطوات واضحة،\nمن الفكرة إلى الاستخدام.",
    processIntro:
      "أنت تعرف مشروعك، ونحن نعرف كيف نبني. نجمع خبرتنا ومعرفتك لنصنع شيئاً مفيداً.",
    process: [
      {
        title: "نستمع أولاً.",
        body: "حدثنا عن عملك، وما يعطله، وما تتطلع إليه. لا تحتاج إلى إعداد وصف تقني.",
      },
      {
        title: "ثم نضع خطة.",
        body: "نتفق على ما سنبنيه، والتكلفة، والمدة. ستعرف ما يشمله المشروع قبل أن نبدأ.",
      },
      {
        title: "ترى فكرتك تتشكل.",
        body: "نصمم ونبني على مراحل واضحة، ونستمع إلى ملاحظاتك في كل مرحلة.",
      },
      {
        title: "جاهز للاستخدام اليومي.",
        body: "نختبر المشروع ونطلقه ونوضح لك كيفية استخدامه. ونتفق معك على أي دعم تحتاجه لاحقاً.",
      },
    ],
    aboutLabel: "نبذة عنا",
    aboutTitle: "استوديو صغير.\nواهتمام قريب.",
    aboutIntro:
      "AM Labs استوديو برمجيات مقره قطر، يركز على المشاريع الصغيرة. نهتم بالتفاصيل التي تجعل التقنية أسهل في الاستخدام وأكثر فائدة في يومك.",
    aboutLink: "تعرف على AM Labs",
    faqLabel: "أسئلة قد تدور في بالك",
    faqTitle: "أسئلة مهمة.\nوإجابات واضحة.",
    faqs: [
      [
        "لدي فكرة لكن ليس لدي وصف تقني. هل يمكننا البدء؟",
        "بالتأكيد. حدثنا عن مشروعك والمشكلة التي تريد حلها. سنحدد المتطلبات معاً.",
      ],
      [
        "كم تبلغ تكلفة المشروع؟",
        "تعتمد التكلفة على احتياجاتك. بعد محادثة أولية، نوضح نطاق العمل والسعر وما يشمله. ويمكنك اتخاذ قرارك قبل الالتزام.",
      ],
      [
        "هل يمكننا البدء بشيء صغير؟",
        "نعم. غالباً ما تكون نسخة أولى مفيدة هي البداية الأفضل. نساعدك على تحديد ما تحتاجه الآن وما يمكن إضافته لاحقاً.",
      ],
      [
        "ماذا يحدث بعد الإطلاق؟",
        "نسلمك المشروع ونوضح لك طريقة استخدامه. وإذا احتجت إلى صيانة أو تطوير إضافي، يمكننا الاتفاق على خطة دعم مناسبة.",
      ],
    ],
    ctaLabel: "لكل مشروع بداية",
    ctaTitle: "ما الفكرة التي\nتشغل بالك؟",
    ctaBody: "فكرة أولية تكفي. لنتحدث عما يمكن أن يخدم مشروعك.",
    footerLine: "برمجيات متقنة. واهتمام شخصي.",
    footerPlace: "من قطر. وحول احتياجاتك.",
    rights: "جميع الحقوق محفوظة.",
    privacy: "الخصوصية",
    whatsappLabel: "تفضل واتساب مباشرة؟",
    whatsappCta: "راسلنا على واتساب",
    whatsappShort: "تواصل معنا",
    footerCta: "لنبنِ شيئاً معاً.",
    footerStudio: "الاستوديو",
    footerContact: "تواصل",
    footerCity: "الدوحة، قطر",
    servicePageTitle: "خطوة مفيدة\nلمشروعك.",
    servicePageIntro:
      "لا تحتاج إلى كل المزايا. تحتاج إلى المزايا المناسبة، تعمل معاً بسلاسة. نساعدك على الوصول إليها.",
    servicePageLabel: "خدماتنا",
    includes: "كيف يمكننا مساعدتك",
    aboutPageTitle: "العمل الجيد يبدأ\nبفهم احتياجاتك.",
    aboutPageIntro:
      "إدارة مشروع صغير تتطلب الكثير من اهتمامك. ينبغي أن تجعل البرمجيات يومك أسهل.",
    aboutStory:
      "AM Labs استوديو ناشئ لخدمات البرمجيات مقره قطر. نبني مواقع إلكترونية وتطبيقات ويب مخصصة وتطبيقات جوال للمشاريع الصغيرة. نركز على فهم احتياجاتك، واتخاذ قرارات مدروسة، وبناء شيء مفيد.",
    aboutStory2:
      "نحن في بداية رحلتنا، ولدينا حتى الآن ثلاث علاقات مع عملاء: ICACON 2026 وSushinaa وGiggles Lab. نبني الاستوديو بالعناية نفسها التي نقدمها في مشاريعنا، علاقة جيدة تلو الأخرى.",
    values: [
      [
        "مشروعك أولاً.",
        "نبدأ بما يفيدك ويفيد عملاءك، ثم نختار التقنية المناسبة.",
      ],
      [
        "وضوح في كل خطوة.",
        "لغة بسيطة، ونطاق عمل متفق عليه، وتواصل منتظم. لتعرف دائماً أين وصلنا.",
      ],
      [
        "عناية بالتفاصيل.",
        "شاشات واضحة، ومزايا مفيدة، وتفاعلات طبيعية. تظهر الجودة في طريقة عمل كل التفاصيل معاً.",
      ],
    ],
    contactTitle: "أخبرنا بما\nلديك في بالك.",
    contactSoftTitle: "تبدأ بحديث…",
    contactIntro: "أربعة أسئلة قصيرة. نرد عليك على واتساب.",
    contactDirect: "واتساب",
    contactLabel: "تواصل معنا",
    contactNext: "ماذا بعد إجاباتك؟",
    contactSteps: [
      "نقرأ إجاباتك ونتواصل معك على واتساب.",
      "نناقش احتياجاتك ونجيب عن أسئلتك.",
      "إذا كان التعاون مناسباً، نعدّ لك عرضاً واضحاً.",
    ],
    contactNote: "بكل بساطة. دون تحضيرات تقنية.",
    storyPending: "قصة المشروع قيد الإعداد.",
    storyPendingBody:
      "نعمل على إعداد تفاصيل المشروع مع العميل. سننشر قريباً أهدافه، وما أنجزناه، ونتائجه.",
    caseFields: ["الفكرة والهدف", "ما أنجزناه", "النتيجة"],
    caseEmpty: [
      "سنضيف هنا سياق المشروع وأهدافه.",
      "سنضيف هنا نطاق العمل وطريقة التنفيذ وصور المشروع.",
      "سنضيف هنا النتائج والملاحظات بعد اعتماد العميل.",
    ],
    caseBack: "جميع العملاء",
    caseLabel: "مشروع عميل",
  },
} as const;

export const services = {
  en: [
    {
      id: "websites",
      icon: "web" as const,
      number: "01",
      title: "Websites that feel like you.",
      short:
        "A considered home for your business. Easy to find, easy to use, and made to look good on every screen.",
      detail:
        "For a new business finding its feet or an established one ready for a fresh start. We create a clear, welcoming place for customers to understand what you do and take the next step.",
      items: [
        "Business and brand websites",
        "Online menus and service directories",
        "Event and campaign websites",
        "English and Arabic experiences",
      ],
    },
    {
      id: "web-apps",
      icon: "app" as const,
      number: "02",
      title: "Web apps that lighten the load.",
      short:
        "Less busywork. More room to focus. Custom tools shaped around how your business actually works.",
      detail:
        "When spreadsheets and scattered messages start slowing you down, a purpose-built tool can make everyday work simpler. We map your workflow and build around the people using it.",
      items: [
        "Booking and enquiry systems",
        "Customer and member portals",
        "Internal dashboards and workflows",
        "Connections to your existing tools",
      ],
    },
    {
      id: "mobile-apps",
      icon: "mobile" as const,
      number: "03",
      title: "Mobile apps worth keeping.",
      short:
        "Useful, intuitive apps for iOS and Android. A little closer to your customers, wherever their day takes them.",
      detail:
        "For an idea that belongs in your customers’ hands. We help define the useful first version, design a natural experience, and take it through development and launch.",
      items: [
        "iOS and Android applications",
        "Customer-facing business apps",
        "App experience and interface design",
        "Launch preparation and agreed support",
      ],
    },
  ],
  ar: [
    {
      id: "websites",
      icon: "web" as const,
      number: "01",
      title: "مواقع تعبر عنك.",
      short:
        "واجهة مدروسة لمشروعك. يسهل العثور عليها واستخدامها، وتبدو جميلة على كل شاشة.",
      detail:
        "لمشروع جديد يبدأ رحلته، أو مشروع قائم يستعد لبداية جديدة. نبني مساحة واضحة ومرحبة تساعد عملاءك على فهم ما تقدمه واتخاذ الخطوة التالية.",
      items: [
        "مواقع الشركات والعلامات التجارية",
        "القوائم الإلكترونية وأدلة الخدمات",
        "مواقع الفعاليات والحملات",
        "تجارب بالعربية والإنجليزية",
      ],
    },
    {
      id: "web-apps",
      icon: "app" as const,
      number: "02",
      title: "تطبيقات ويب تخفف عنك.",
      short:
        "مهام روتينية أقل، ووقت أكثر لما يهمك. أدوات مخصصة لطريقة عمل مشروعك.",
      detail:
        "عندما تصبح الجداول والرسائل المتفرقة عائقاً، يمكن لأداة مخصصة أن تسهل العمل اليومي. نفهم خطوات العمل ونبني حول الأشخاص الذين سيستخدمونها.",
      items: [
        "أنظمة الحجز والاستفسارات",
        "بوابات العملاء والأعضاء",
        "لوحات متابعة وأدوات عمل داخلية",
        "الربط مع أدواتك الحالية",
      ],
    },
    {
      id: "mobile-apps",
      icon: "mobile" as const,
      number: "03",
      title: "تطبيقات جوال تستحق البقاء.",
      short:
        "تطبيقات مفيدة وسهلة لنظامي iOS وAndroid. تقربك من عملائك أينما كانوا.",
      detail:
        "للأفكار التي تحتاج إلى أن تكون في أيدي عملائك. نحدد النسخة الأولى المفيدة، ونصمم تجربة طبيعية، ثم نطورها ونهيئها للإطلاق.",
      items: [
        "تطبيقات iOS وAndroid",
        "تطبيقات لخدمة عملائك",
        "تصميم تجربة التطبيق وواجهاته",
        "الاستعداد للإطلاق والدعم المتفق عليه",
      ],
    },
  ],
};
