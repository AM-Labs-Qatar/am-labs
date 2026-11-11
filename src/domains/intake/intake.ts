import type { Locale } from "@/domains/marketing/content/site";

export const budgetOptions: { id: string; en: string; ar: string }[] = [
  { id: "under-5", en: "Under 5,000 QAR", ar: "أقل من ٥٬٠٠٠ ر.ق" },
  { id: "5-10", en: "5,000 – 10,000 QAR", ar: "٥٬٠٠٠ – ١٠٬٠٠٠ ر.ق" },
  { id: "10-20", en: "10,000 – 20,000 QAR", ar: "١٠٬٠٠٠ – ٢٠٬٠٠٠ ر.ق" },
  { id: "unsure", en: "Not sure yet", ar: "لست متأكداً بعد" },
];

export const dialCodes = [
  { code: "974", flag: "🇶🇦", en: "Qatar", ar: "قطر" },
  { code: "971", flag: "🇦🇪", en: "UAE", ar: "الإمارات" },
  { code: "966", flag: "🇸🇦", en: "Saudi", ar: "السعودية" },
  { code: "965", flag: "🇰🇼", en: "Kuwait", ar: "الكويت" },
  { code: "973", flag: "🇧🇭", en: "Bahrain", ar: "البحرين" },
  { code: "968", flag: "🇴🇲", en: "Oman", ar: "عُمان" },
  { code: "20", flag: "🇪🇬", en: "Egypt", ar: "مصر" },
  { code: "91", flag: "🇮🇳", en: "India", ar: "الهند" },
  { code: "44", flag: "🇬🇧", en: "UK", ar: "بريطانيا" },
  { code: "1", flag: "🇺🇸", en: "US / CA", ar: "أمريكا / كندا" },
] as const;

export const defaultDialCode = "974";

export function budgetLabel(value: string, locale: Locale = "en") {
  if (!value) return "";
  const row = budgetOptions.find(
    (item) => item.id === value || item.en === value || item.ar === value,
  );
  if (!row) return value;
  return locale === "ar" ? row.ar : row.en;
}

export function composePhone(dialCode: string, local: string) {
  const dial = dialCode.replace(/\D/g, "");
  const number = local.replace(/\D/g, "");
  if (!dial || !number) return "";
  return `+${dial}${number}`;
}

export const intakeCopy = {
  en: {
    progress: (n: number) => `${n} / 5`,
    prompts: {
      idea: "Tell us about your idea",
      example: "Is there an example you like? A link is enough, or we can skip.",
      budget: "Do you have a rough budget in mind for a first version?",
      whatsapp: "Where can we reach you on WhatsApp?",
      extra: "Anything else you would like us to know?",
    },
    placeholders: {
      idea: "A booking site for my clinic, an app for my shop…",
      example: "https://…",
      budget: "Or type an amount…",
      whatsapp: "5555 1234",
      extra: "Timing, must-haves, or anything on your mind…",
    },
    dialCode: "Country code",
    dialSearch: "Country or code…",
    dialEmpty: "No matches",
    skip: "Skip for now",
    skipReply: "I’ll share an example later",
    skipExtra: "Nothing else",
    skipExtraReply: "Nothing else for now",
    continue: "Continue",
    submit: "Send",
    sending: "Sending…",
    done: "Thank you for reaching out ✨",
    doneNext: "We will reply on WhatsApp soon 💬",
    doneExplore: "Meanwhile have a look around our site 🌿",
    explore: {
      services: "Services",
      work: "Work",
      about: "About",
    },
    error: "Something went wrong. Try again in a moment.",
    rateLimited: "Please wait a bit, then try again.",
    invalidPhone: "Enter a valid WhatsApp number.",
  },
  ar: {
    progress: (n: number) => `${n} / ٥`,
    prompts: {
      idea: "أخبرنا عن فكرتك",
      example: "هل لديك مثال يعجبك؟ رابط يكفي، أو يمكننا التخطي.",
      budget: "هل لديك ميزانية تقريبية للنسخة الأولى؟",
      whatsapp: "على أي رقم واتساب يمكننا الوصول إليك؟",
      extra: "أي شيء آخر تودّ أن نعرفه؟",
    },
    placeholders: {
      idea: "موقع لحجز المواعيد، تطبيق لمحلك…",
      example: "https://…",
      budget: "أو اكتب مبلغاً…",
      whatsapp: "٥٥٥٥ ١٢٣٤",
      extra: "التوقيت، متطلبات أساسية، أو أي ملاحظة…",
    },
    dialCode: "رمز الدولة",
    dialSearch: "دولة أو رمز…",
    dialEmpty: "لا نتائج",
    skip: "تخطَّ الآن",
    skipReply: "سأشارك مثالاً لاحقاً",
    skipExtra: "لا شيء آخر",
    skipExtraReply: "لا شيء آخر الآن",
    continue: "متابعة",
    submit: "إرسال",
    sending: "جارٍ الإرسال…",
    done: "شكراً لتواصلك معنا ✨",
    doneNext: "سنرد عليك عبر واتساب قريباً 💬",
    doneExplore: "في الأثناء ألقِ نظرة على موقعنا 🌿",
    explore: {
      services: "خدماتنا",
      work: "أعمالنا",
      about: "من نحن",
    },
    error: "حدث خطأ. حاول مرة أخرى بعد قليل.",
    rateLimited: "انتظر قليلاً ثم حاول مجدداً.",
    invalidPhone: "أدخل رقم واتساب صالحاً.",
  },
} as const;
