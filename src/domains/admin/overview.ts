export type QatarDate = { year: number; month: number; day: number };

export type PeriodChange = {
  current: number;
  previous: number;
  /** Null when the earlier month is empty, so a percent would not be a real rate. */
  percent: number | null;
};

export type DayPoint = { date: string; label: string; amount: number };

export function qatarDate(now: Date): QatarDate {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Qatar",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(now);
  const pick = (type: string) =>
    Number(parts.find((part) => part.type === type)?.value);
  return { year: pick("year"), month: pick("month"), day: pick("day") };
}

/** Midnight in Asia/Qatar, which is UTC+3 with no daylight saving. */
export function qatarStartUtc(date: QatarDate) {
  return new Date(Date.UTC(date.year, date.month - 1, date.day, -3, 0, 0, 0));
}

export function shiftQatarDate(date: QatarDate, days: number): QatarDate {
  const utc = new Date(Date.UTC(date.year, date.month - 1, date.day + days));
  return {
    year: utc.getUTCFullYear(),
    month: utc.getUTCMonth() + 1,
    day: utc.getUTCDate(),
  };
}

export function monthBounds(now: Date) {
  const today = qatarDate(now);
  const thisMonth = { year: today.year, month: today.month, day: 1 };
  const next =
    today.month === 12
      ? { year: today.year + 1, month: 1, day: 1 }
      : { year: today.year, month: today.month + 1, day: 1 };
  const previous =
    today.month === 1
      ? { year: today.year - 1, month: 12, day: 1 }
      : { year: today.year, month: today.month - 1, day: 1 };
  return {
    previousStart: qatarStartUtc(previous).toISOString(),
    thisStart: qatarStartUtc(thisMonth).toISOString(),
    nextStart: qatarStartUtc(next).toISOString(),
  };
}

export function last30Days(now: Date) {
  const today = qatarDate(now);
  const start = shiftQatarDate(today, -29);
  const end = shiftQatarDate(today, 1);
  const days: DayPoint[] = [];
  for (let offset = 0; offset < 30; offset += 1) {
    const date = shiftQatarDate(start, offset);
    const key = `${date.year}-${String(date.month).padStart(2, "0")}-${String(date.day).padStart(2, "0")}`;
    const label = new Intl.DateTimeFormat("en-GB", {
      day: "numeric",
      month: "short",
      timeZone: "UTC",
    }).format(new Date(Date.UTC(date.year, date.month - 1, date.day)));
    days.push({ date: key, label, amount: 0 });
  }
  return {
    from: qatarStartUtc(start).toISOString(),
    to: qatarStartUtc(end).toISOString(),
    days,
  };
}

export function qatarKey(iso: string) {
  const date = qatarDate(new Date(iso));
  if (!Number.isFinite(date.year)) return "";
  return `${date.year}-${String(date.month).padStart(2, "0")}-${String(date.day).padStart(2, "0")}`;
}

export function percentChange(
  current: number,
  previous: number,
): number | null {
  if (previous === 0) return current === 0 ? 0 : null;
  return Math.round(((current - previous) / previous) * 100);
}

export function greeting(now = new Date()) {
  const hour = Number(
    new Intl.DateTimeFormat("en-GB", {
      timeZone: "Asia/Qatar",
      hour: "2-digit",
      hourCycle: "h23",
    }).format(now),
  );
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}
