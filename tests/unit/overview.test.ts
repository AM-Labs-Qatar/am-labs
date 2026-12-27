import { describe, expect, it } from "vitest";
import {
  greeting,
  last30Days,
  monthBounds,
  percentChange,
} from "@/domains/admin/overview";

describe("studio overview windows", () => {
  it("keeps a zero earlier month from becoming an infinite percent", () => {
    expect(percentChange(0, 0)).toBe(0);
    expect(percentChange(10, 0)).toBeNull();
    expect(percentChange(15, 10)).toBe(50);
    expect(percentChange(5, 10)).toBe(-50);
  });

  it("uses Qatar calendar days for the month and the 30 day chart", () => {
    const now = new Date("2026-10-15T21:30:00.000Z");
    expect(monthBounds(now).thisStart).toBe("2026-09-30T21:00:00.000Z");
    const days = last30Days(now);
    expect(days.days).toHaveLength(30);
    expect(days.days[0]?.date).toBe("2026-09-17");
    expect(days.days.at(-1)?.date).toBe("2026-10-16");
    expect(greeting(new Date("2026-10-16T06:00:00.000Z"))).toBe("Good morning");
    expect(greeting(new Date("2026-10-16T10:00:00.000Z"))).toBe(
      "Good afternoon",
    );
    expect(greeting(new Date("2026-10-16T18:00:00.000Z"))).toBe("Good evening");
  });
});
