import {
  isClientStage,
  isContractStatus,
  isIntakeLocale,
  isPaidStatus,
  isProjectStatus,
  type ClientInput,
  type FieldErrors,
  type PaymentInput,
  type ProjectInput,
} from "./model";

const nameLimit = 200;
const emailLimit = 320;
const phoneLimit = 40;
const urlLimit = 2000;
const noteLimit = 5000;
const amountLimit = 1_000_000_000;

function asRecord(value: unknown): Record<string, unknown> | null {
  if (!value || typeof value !== "object" || Array.isArray(value)) return null;
  return value as Record<string, unknown>;
}

function stringField(
  source: Record<string, unknown>,
  key: string,
  errors: FieldErrors,
  limit: number,
  required = false,
) {
  const value = source[key];
  if (value == null || value === "") {
    if (required) errors[key] = "This field is required.";
    return "";
  }
  if (typeof value !== "string") {
    errors[key] = "Enter text.";
    return "";
  }
  const trimmed = value.trim();
  if (required && !trimmed) errors[key] = "This field is required.";
  if (trimmed.length > limit) errors[key] = `Use at most ${limit} characters.`;
  return trimmed;
}

function optionalEmail(source: Record<string, unknown>, errors: FieldErrors) {
  const email = stringField(source, "email", errors, emailLimit);
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
    errors.email = "Enter a valid email.";
  return email;
}

function optionalUrl(
  source: Record<string, unknown>,
  key: string,
  errors: FieldErrors,
) {
  const url = stringField(source, key, errors, urlLimit);
  if (url && !/^https?:\/\//i.test(url))
    errors[key] = "Enter a full http or https link.";
  return url;
}

function optionalQuoteUrl(
  source: Record<string, unknown>,
  key: string,
  errors: FieldErrors,
) {
  const url = stringField(source, key, errors, urlLimit);
  if (url && !/^https?:\/\//i.test(url) && !url.startsWith("/")) {
    errors[key] = "Enter a full http(s) link or a path starting with /.";
  }
  return url;
}

export function validateClient(
  value: unknown,
  partial = false,
): { value?: Partial<ClientInput>; errors: FieldErrors } {
  const source = asRecord(value);
  if (!source) return { errors: { form: "Send a JSON object." } };
  const errors: FieldErrors = {};
  const name =
    source.name === undefined && partial
      ? undefined
      : stringField(source, "name", errors, nameLimit, true);
  const contactName =
    source.contactName === undefined && partial
      ? undefined
      : stringField(source, "contactName", errors, nameLimit);
  const email =
    source.email === undefined && partial
      ? undefined
      : optionalEmail(source, errors);
  const phone =
    source.phone === undefined && partial
      ? undefined
      : stringField(source, "phone", errors, phoneLimit);
  let paidStatus: ClientInput["paidStatus"] | undefined;
  if (source.paidStatus !== undefined || !partial) {
    if (source.paidStatus === undefined) paidStatus = "unpaid";
    else if (!isPaidStatus(source.paidStatus))
      errors.paidStatus = "Choose paid, unpaid, or overdue.";
    else paidStatus = source.paidStatus;
  }
  let stage: ClientInput["stage"] | undefined;
  if (source.stage !== undefined || !partial) {
    if (source.stage === undefined) stage = "lead";
    else if (!isClientStage(source.stage))
      errors.stage = "Choose a sales stage.";
    else stage = source.stage;
  }
  let contractStatus: ClientInput["contractStatus"] | undefined;
  if (source.contractStatus !== undefined || !partial) {
    if (source.contractStatus === undefined) contractStatus = "none";
    else if (!isContractStatus(source.contractStatus))
      errors.contractStatus = "Choose a contract status.";
    else contractStatus = source.contractStatus;
  }
  const quoteUrl =
    source.quoteUrl === undefined && partial
      ? undefined
      : optionalQuoteUrl(source, "quoteUrl", errors);
  const idea = !("idea" in source)
    ? undefined
    : stringField(source, "idea", errors, noteLimit);
  const example = !("example" in source)
    ? undefined
    : stringField(source, "example", errors, urlLimit);
  const extra = !("extra" in source)
    ? undefined
    : stringField(source, "extra", errors, noteLimit);
  const budget = !("budget" in source)
    ? undefined
    : stringField(source, "budget", errors, 80);
  let locale: ClientInput["locale"] | undefined;
  if ("locale" in source) {
    if (!isIntakeLocale(source.locale)) errors.locale = "Choose a locale.";
    else locale = source.locale;
  }
  if (Object.keys(errors).length) return { errors };
  return {
    errors,
    value: {
      name,
      contactName,
      email,
      phone,
      paidStatus,
      stage,
      contractStatus,
      quoteUrl,
      idea,
      example,
      extra,
      budget,
      locale,
    } as Partial<ClientInput>,
  };
}

export function validateProject(
  value: unknown,
  partial = false,
): { value?: Partial<ProjectInput>; errors: FieldErrors } {
  const source = asRecord(value);
  if (!source) return { errors: { form: "Send a JSON object." } };
  const errors: FieldErrors = {};
  const name =
    source.name === undefined && partial
      ? undefined
      : stringField(source, "name", errors, nameLimit, true);
  const url =
    source.url === undefined && partial
      ? undefined
      : optionalUrl(source, "url", errors);
  const repoUrl =
    source.repoUrl === undefined && partial
      ? undefined
      : optionalUrl(source, "repoUrl", errors);
  let status: ProjectInput["status"] | undefined;
  if (source.status !== undefined || !partial) {
    if (source.status === undefined) status = "active";
    else if (!isProjectStatus(source.status))
      errors.status = "Choose active, paused, or archived.";
    else status = source.status;
  }
  if (Object.keys(errors).length) return { errors };
  return {
    errors,
    value: { name, url, repoUrl, status } as Partial<ProjectInput>,
  };
}

export function validatePayment(
  value: unknown,
  partial = false,
): { value?: Partial<PaymentInput>; errors: FieldErrors } {
  const source = asRecord(value);
  if (!source) return { errors: { form: "Send a JSON object." } };
  const errors: FieldErrors = {};
  let amount: number | undefined;
  if (source.amount !== undefined || !partial) {
    if (
      typeof source.amount !== "number" ||
      !Number.isInteger(source.amount) ||
      source.amount < 0 ||
      source.amount > amountLimit
    ) {
      errors.amount = "Amount is an integer number of minor units, from 0 up.";
    } else amount = source.amount;
  }
  let currency: string | undefined;
  if (source.currency !== undefined || !partial) {
    currency = stringField(
      { currency: source.currency ?? "QAR" },
      "currency",
      errors,
      3,
      true,
    ).toUpperCase();
    if (currency && !/^[A-Z]{3}$/.test(currency))
      errors.currency = "Use a 3 letter currency code.";
  }
  let status: PaymentInput["status"] | undefined;
  if (source.status !== undefined || !partial) {
    if (!isPaidStatus(source.status ?? "unpaid"))
      errors.status = "Choose paid, unpaid, or overdue.";
    else status = (source.status ?? "unpaid") as PaymentInput["status"];
  }
  let dueDate: string | null | undefined;
  if (source.dueDate !== undefined || !partial) {
    if (source.dueDate == null || source.dueDate === "") dueDate = null;
    else if (
      typeof source.dueDate !== "string" ||
      !/^\d{4}-\d{2}-\d{2}$/.test(source.dueDate)
    ) {
      errors.dueDate = "Use a YYYY-MM-DD date.";
    } else dueDate = source.dueDate;
  }
  const note =
    source.note === undefined && partial
      ? undefined
      : stringField(source, "note", errors, noteLimit);
  if (Object.keys(errors).length) return { errors };
  return {
    errors,
    value: { amount, currency, status, dueDate, note } as Partial<PaymentInput>,
  };
}

export function validateNote(value: unknown): {
  value?: { body: string };
  errors: FieldErrors;
} {
  const source = asRecord(value);
  if (!source) return { errors: { form: "Send a JSON object." } };
  const errors: FieldErrors = {};
  const body = stringField(source, "body", errors, noteLimit, true);
  if (Object.keys(errors).length) return { errors };
  return { errors, value: { body } };
}

export function clientFromForm(form: FormData) {
  return validateClient({
    name: form.get("name"),
    contactName: form.get("contactName"),
    email: form.get("email"),
    phone: form.get("phone"),
    paidStatus: form.get("paidStatus") || "unpaid",
    stage: form.get("stage") || "lead",
    contractStatus: form.get("contractStatus") || "none",
    quoteUrl: form.get("quoteUrl") || "",
  });
}

export function projectFromForm(form: FormData) {
  return validateProject({
    name: form.get("name"),
    url: form.get("url"),
    repoUrl: form.get("repoUrl"),
    status: form.get("status") || "active",
  });
}

export function paymentFromForm(form: FormData) {
  const raw = String(form.get("amount") ?? "").trim();
  const currency = String(form.get("currency") || "QAR");
  let amount: unknown = Number.NaN;
  if (/^\d+(\.\d{1,2})?$/.test(raw)) amount = Math.round(Number(raw) * 100);
  return validatePayment({
    amount,
    currency,
    status: form.get("status") || "unpaid",
    dueDate: form.get("dueDate"),
    note: form.get("note"),
  });
}

export function noteFromForm(form: FormData) {
  return validateNote({ body: form.get("body") });
}

export function pageQuery(params: URLSearchParams) {
  const q = (params.get("q") ?? "").trim().slice(0, nameLimit);
  const paid = params.get("paid") ?? "";
  const stage = params.get("stage") ?? "";
  const pageRaw = Number(params.get("page") ?? "1");
  const page =
    Number.isInteger(pageRaw) && pageRaw > 0 ? Math.min(pageRaw, 10000) : 1;
  const limitRaw = Number(params.get("limit") ?? "25");
  const limit =
    Number.isInteger(limitRaw) && limitRaw > 0 ? Math.min(limitRaw, 100) : 25;
  const offsetRaw = params.get("offset");
  const offset =
    offsetRaw == null
      ? (page - 1) * limit
      : Math.max(0, Math.min(Number(offsetRaw) || 0, 100000));
  return {
    q,
    paidStatus: isPaidStatus(paid) ? paid : "",
    stage: isClientStage(stage) ? stage : "",
    page,
    limit,
    offset,
  };
}

export function likeContains(value: string) {
  return `%${value.replace(/[\\%_]/g, (char) => `\\${char}`)}%`;
}
