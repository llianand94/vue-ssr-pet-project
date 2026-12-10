import { describe, expect, it } from "vitest";
import { adminBack } from "../adminBack";

describe("adminBack", () => {
  it("goes back to the dashboard or to the exact list (filters and page kept)", () => {
    expect(adminBack("/admin")).toEqual({ to: "/admin", label: "Dashboard" });
    expect(adminBack("/admin/parts?q=oil&page=2")).toEqual({
      to: "/admin/parts?q=oil&page=2",
      label: "Parts",
    });
  });

  it("falls back to the parts list for anything else", () => {
    const parts = { to: "/admin/parts", label: "Parts" };
    for (const bad of [undefined, "", "/", "/search?q=a", "/admin/parts/5", "//evil.com", "https://evil.com", ["/admin"]]) {
      expect(adminBack(bad)).toEqual(parts);
    }
  });

  it("uses the given fallback", () => {
    const own = { to: "/x", label: "X" };
    expect(adminBack("/nope", own)).toEqual(own);
  });
});
