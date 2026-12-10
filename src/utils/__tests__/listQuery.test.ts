import { describe, expect, it } from "vitest";
import { DEFAULT_PAGE_SIZE, PAGE_SIZES } from "@/config/catalog";
import { listQuery, normalizeLimit } from "../listQuery";

const other = PAGE_SIZES.find((n) => n !== DEFAULT_PAGE_SIZE)!;

describe("normalizeLimit", () => {
  it("keeps an allowed size, also given as a string from the URL", () => {
    expect(normalizeLimit(other)).toBe(other);
    expect(normalizeLimit(String(other))).toBe(other);
  });

  it("falls back to the default for anything else", () => {
    for (const bad of [0, -1, 7, 1000, "abc", "", undefined, null]) {
      expect(normalizeLimit(bad)).toBe(DEFAULT_PAGE_SIZE);
    }
  });
});

describe("listQuery", () => {
  it("omits defaults: the first page and the default size give an empty query", () => {
    expect(listQuery(1, DEFAULT_PAGE_SIZE)).toEqual({});
  });

  it("adds page and limit only when they differ from the defaults", () => {
    expect(listQuery(3, DEFAULT_PAGE_SIZE)).toEqual({ page: 3 });
    expect(listQuery(1, other)).toEqual({ limit: other });
    expect(listQuery(2, other)).toEqual({ page: 2, limit: other });
  });

  it("keeps the extra params (q, category) while paging", () => {
    expect(listQuery(2, DEFAULT_PAGE_SIZE, { q: "oil", category: "brakes" })).toEqual({
      q: "oil",
      category: "brakes",
      page: 2,
    });
  });
});
