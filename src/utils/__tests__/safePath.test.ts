import { describe, expect, it } from "vitest";
import { safeLocalPath } from "../safePath";

describe("safeLocalPath", () => {
  it("accepts paths of this site, with a query", () => {
    expect(safeLocalPath("/search?q=oil&page=2")).toBe("/search?q=oil&page=2");
    expect(safeLocalPath("/vehicle/bmw/3-series")).toBe("/vehicle/bmw/3-series");
  });

  it("rejects other hosts and tricks that browsers read as another host", () => {
    for (const bad of ["https://evil.com", "//evil.com", "/\\evil.com", "javascript:alert(1)", "search"]) {
      expect(safeLocalPath(bad)).toBeNull();
    }
  });

  it("rejects what is not a single string (?from=a&from=b, no param)", () => {
    expect(safeLocalPath(["/a", "/b"])).toBeNull();
    expect(safeLocalPath(undefined)).toBeNull();
    expect(safeLocalPath(null)).toBeNull();
  });
});
