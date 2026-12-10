import { describe, expect, it } from "vitest";
import { slugify } from "../slug";

describe("slugify", () => {
  it("makes a lowercase dashed slug", () => {
    expect(slugify("Oil filter MANN")).toBe("oil-filter-mann");
  });

  it("drops accents and collapses or trims separators", () => {
    expect(slugify("  Brémsscheibe -- Ä  ")).toBe("bremsscheibe-a");
  });

  it("gives an empty string when nothing usable is left", () => {
    expect(slugify("фильтр")).toBe("");
    expect(slugify("")).toBe("");
  });

  it("never exceeds the 191 characters the API allows, nor ends with a dash", () => {
    const out = slugify(`${"a".repeat(190)} b`);
    expect(out.length).toBeLessThanOrEqual(191);
    expect(out.endsWith("-")).toBe(false);
  });
});
