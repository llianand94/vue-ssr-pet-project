import { describe, expect, it } from "vitest";
import { findInNumber, normalizeNumber } from "../partNumber";

describe("normalizeNumber", () => {
  it("ignores case, spaces and separators: the API treats these as one number", () => {
    expect(normalizeNumber("0 986-494 105")).toBe("0986494105");
    expect(normalizeNumber("w 712/95")).toBe("W71295");
    expect(normalizeNumber("hu.7008 z")).toBe("HU7008Z");
  });
});

describe("findInNumber", () => {
  it("returns the span in the printed number, separators inside the match included", () => {
    expect(findInNumber("W 712/95", "w712")).toEqual([0, 5]);
    expect(findInNumber("0 986-494 105", "494")).toEqual([6, 9]);
    expect(findInNumber("0 986-494 105", "986494")).toEqual([2, 9]);
  });

  it("finds a match in the middle and at the end", () => {
    expect(findInNumber("HU 7008 Z", "7008")).toEqual([3, 7]);
    expect(findInNumber("HU 7008 Z", "z")).toEqual([8, 9]);
  });

  it("is null when nothing matches or the query has no letters or digits", () => {
    expect(findInNumber("W 712/95", "999")).toBeNull();
    expect(findInNumber("W 712/95", " - ")).toBeNull();
    expect(findInNumber("W 712/95", "")).toBeNull();
  });
});
