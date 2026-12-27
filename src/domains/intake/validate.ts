import { isIntakeLocale, type IntakeLocale } from "@/domains/admin/model";
import type { FieldErrors } from "@/domains/admin/model";
import type { Locale } from "@/domains/marketing/content/site";
import { budgetOptions } from "./copy";

const ideaLimit = 1500;
const exampleLimit = 500;
const extraLimit = 1500;
const budgetLimit = 80;
const phoneLimit = 40;

export type IntakeInput = {
  idea: string;
  example: string;
  extra: string;
  budget: string;
  phone: string;
  locale: IntakeLocale;
};

function asRecord(value: unknown): Record<string, unknown> | null {
  if (!value || typeof value !== "object" || Array.isArray(value)) return null;
  return value as Record<string, unknown>;
}

export function composePhone(dialCode: string, local: string) {
  const dial = dialCode.replace(/\D/g, "");
  const number = local.replace(/\D/g, "");
  if (!dial || !number) return "";
  return `+${dial}${number}`;
}

export function budgetLabel(value: string, locale: Locale = "en") {
  if (!value) return "";
  const row = budgetOptions.find(
    (item) => item.id === value || item.en === value || item.ar === value,
  );
  if (!row) return value;
  return locale === "ar" ? row.ar : row.en;
}

export function normalizePhone(raw: string) {
  const digits = raw.replace(/\D/g, "");
  if (!digits) return "";
  if (digits.startsWith("974") && digits.length >= 11) return `+${digits}`;
  if (digits.length === 8) return `+974${digits}`;
  if (raw.trim().startsWith("+") && digits.length >= 10 && digits.length <= 15)
    return `+${digits}`;
  if (digits.length >= 10 && digits.length <= 15) return `+${digits}`;
  return "";
}

export function validateIntake(value: unknown): {
  value?: IntakeInput;
  errors: FieldErrors;
} {
  const source = asRecord(value);
  if (!source) return { errors: { form: "Send a JSON object." } };
  const errors: FieldErrors = {};

  const ideaRaw = source.idea;
  if (typeof ideaRaw !== "string" || !ideaRaw.trim())
    errors.idea = "Tell us the idea.";
  else if (ideaRaw.trim().length > ideaLimit)
    errors.idea = `Use at most ${ideaLimit} characters.`;
  const idea = typeof ideaRaw === "string" ? ideaRaw.trim() : "";

  const exampleRaw = source.example;
  let example = "";
  if (exampleRaw != null && exampleRaw !== "") {
    if (typeof exampleRaw !== "string")
      errors.example = "Enter text or a link.";
    else if (exampleRaw.trim().length > exampleLimit)
      errors.example = `Use at most ${exampleLimit} characters.`;
    else example = exampleRaw.trim();
  }

  const extraRaw = source.extra;
  let extra = "";
  if (extraRaw != null && extraRaw !== "") {
    if (typeof extraRaw !== "string") errors.extra = "Enter a short note.";
    else if (extraRaw.trim().length > extraLimit)
      errors.extra = `Use at most ${extraLimit} characters.`;
    else extra = extraRaw.trim();
  }

  if (typeof source.budget !== "string" || !source.budget.trim())
    errors.budget = "Share a budget.";
  else if (source.budget.trim().length > budgetLimit)
    errors.budget = `Use at most ${budgetLimit} characters.`;
  const budget = typeof source.budget === "string" ? source.budget.trim() : "";

  if (typeof source.phone !== "string" || !source.phone.trim())
    errors.phone = "Enter a WhatsApp number.";
  else if (source.phone.trim().length > phoneLimit)
    errors.phone = `Use at most ${phoneLimit} characters.`;
  const phone =
    typeof source.phone === "string" ? normalizePhone(source.phone) : "";
  if (typeof source.phone === "string" && source.phone.trim() && !phone) {
    errors.phone = "Enter a valid WhatsApp number.";
  }

  if (!isIntakeLocale(source.locale)) errors.locale = "Choose a locale.";
  const locale = isIntakeLocale(source.locale) ? source.locale : "en";

  if (Object.keys(errors).length) return { errors };
  return { errors, value: { idea, example, extra, budget, phone, locale } };
}

export function leadNameFromIdea(idea: string) {
  const compact = idea.replace(/\s+/g, " ").trim();
  if (compact.length <= 80) return compact;
  return `${compact.slice(0, 77).trimEnd()}…`;
}
