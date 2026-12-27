import { describe, expect, it, vi } from "vitest";
import { deskQuery } from "@/domains/admin/load";
import { isSort } from "@/domains/admin/model";

vi.mock("next/headers", () => ({
  cookies: async () => ({ get: () => undefined }),
  headers: async () => new Headers(),
}));

describe("desk query", () => {
  it("reads a client list query from the url and ignores limit and offset", () => {
    const query = deskQuery(
      new URLSearchParams(
        "q=nora&paid=paid&stage=live&page=3&per=25&sort=updated&dir=desc&limit=100&offset=9",
      ),
    );
    expect(query).toEqual({
      q: "nora",
      paidStatus: "paid",
      stage: "live",
      page: 3,
      limit: 25,
      offset: 50,
      per: 25,
      sort: "updated",
      dir: "desc",
    });
  });

  it("drops unknown sort, page size, direction, and filters", () => {
    const query = deskQuery(
      new URLSearchParams(
        "paid=nope&stage=nope&page=0&per=7&sort=email&dir=sideways",
      ),
    );
    expect(query).toEqual({
      q: "",
      paidStatus: "",
      stage: "",
      page: 1,
      limit: 10,
      offset: 0,
      per: 10,
      sort: "",
      dir: "asc",
    });
  });

  it("accepts only the desk sort columns", () => {
    for (const column of [
      "name",
      "stage",
      "contract",
      "contact",
      "paid",
      "updated",
    ]) {
      expect(isSort(column)).toBe(true);
    }
    expect(isSort("")).toBe(false);
    expect(isSort("email")).toBe(false);
  });
});
