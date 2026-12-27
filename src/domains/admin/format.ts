export function formatMoney(amount: number, currency: string) {
  try {
    return new Intl.NumberFormat("en-QA", {
      style: "currency",
      currency,
    }).format(amount / 100);
  } catch {
    return `${(amount / 100).toFixed(2)} ${currency}`;
  }
}

export function formatWhen(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat("en-GB", {
    dateStyle: "medium",
    timeStyle: value.length > 10 ? "short" : undefined,
    timeZone: "Asia/Qatar",
  }).format(date);
}

export function whatsappHref(phone: string) {
  const digits = phone.replace(/\D/g, "");
  if (digits.length < 8) return null;
  return `https://wa.me/${digits}`;
}

export function adminPath(
  path: string,
  query: Record<string, string | undefined>,
) {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(query)) {
    if (value) params.set(key, value);
  }
  const search = params.toString();
  return search ? `${path}?${search}` : path;
}

export function adminHref(query: Record<string, string | undefined>) {
  return adminPath("/admin/", query);
}
