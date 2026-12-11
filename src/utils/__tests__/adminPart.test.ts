import { describe, expect, it } from "vitest";
import { changedFields, emptyPart, rowsToSpecs, specsProblem, specsToRows, toPayload } from "../adminPart";
import type { AdminPart } from "@/types/part";

const part = (patch: Partial<AdminPart> = {}): AdminPart => ({ ...emptyPart(), ...patch });

describe("toPayload", () => {
  it("sends an emptied price input as null (price on request)", () => {
    expect(toPayload(part({ price: "" as unknown as number })).price).toBeNull();
    expect(toPayload(part({ price: null })).price).toBeNull();
  });

  it("sends a price typed as text as a number, and keeps 0", () => {
    expect(toPayload(part({ price: "12.5" as unknown as number })).price).toBe(12.5);
    expect(toPayload(part({ price: 0 })).price).toBe(0);
  });

  it("trims part numbers and always sends the whole set", () => {
    expect(toPayload(part({ partNumbers: [" W 712 ", "HU7008"] })).partNumbers).toEqual(["W 712", "HU7008"]);
    expect(toPayload(part({ partNumbers: [] })).partNumbers).toEqual([]);
  });

  it("sends vehicle ids sorted, so the order of picking is not a change", () => {
    const vehicles = [{ id: 9 }, { id: 2 }, { id: 5 }] as AdminPart["vehicles"];
    expect(toPayload(part({ vehicles })).vehicleIds).toEqual([2, 5, 9]);
  });

  it("is the same for equal content: this is how the form detects unsaved changes", () => {
    expect(JSON.stringify(toPayload(part({ name: "A" })))).toBe(JSON.stringify(toPayload(part({ name: "A" }))));
    expect(JSON.stringify(toPayload(part({ name: "A" })))).not.toBe(JSON.stringify(toPayload(part({ name: "B" }))));
  });
});

describe("changedFields", () => {
  const saved = toPayload(
    part({
      name: "Oil filter",
      price: 10,
      categoryId: 2,
      partNumbers: ["W 712"],
      specs: { width: "10 mm" },
      vehicles: [{ id: 1 }, { id: 2 }] as AdminPart["vehicles"],
    }),
  );

  it("is empty when nothing changed", () => {
    expect(changedFields({ ...saved }, saved)).toEqual({});
  });

  it("returns only the fields that differ", () => {
    expect(changedFields({ ...saved, name: "Air filter", price: 12 }, saved)).toEqual({
      name: "Air filter",
      price: 12,
    });
  });

  it("sends a changed set whole, not the difference", () => {
    const changes = changedFields({ ...saved, partNumbers: ["W 712", "HU 7008"], vehicleIds: [1, 2, 3] }, saved);
    expect(changes).toEqual({ partNumbers: ["W 712", "HU 7008"], vehicleIds: [1, 2, 3] });
  });

  it("keeps a cleared value: null price and an emptied set are changes", () => {
    const changes = changedFields({ ...saved, price: null, specs: null, partNumbers: [], vehicleIds: [] }, saved);
    expect(changes).toEqual({ price: null, specs: null, partNumbers: [], vehicleIds: [] });
  });

  it("does not see the same content as a change", () => {
    const copy = JSON.parse(JSON.stringify(saved));
    expect(changedFields(copy, saved)).toEqual({});
  });
});

describe("specs", () => {
  it("toPayload sends the specs, and null when there are none", () => {
    expect(toPayload(part({ specs: { width: "142 mm" } })).specs).toEqual({ width: "142 mm" });
    expect(toPayload(part({ specs: {} })).specs).toBeNull();
    expect(toPayload(part({ specs: null })).specs).toBeNull();
  });

  it("rowsToSpecs keeps complete rows only, trimmed", () => {
    expect(
      rowsToSpecs([
        { name: " Width ", value: " 142 mm " },
        { name: "Half", value: "" },
        { name: "", value: "" },
      ]),
    ).toEqual({ Width: "142 mm" });
    expect(rowsToSpecs([{ name: "", value: "" }])).toBeNull();
  });

  it("specsToRows turns the stored object into rows", () => {
    expect(specsToRows({ width: "142 mm" })).toEqual([{ name: "width", value: "142 mm" }]);
    expect(specsToRows(null)).toEqual([]);
  });

  it("specsProblem blocks half-filled rows and repeated names, but not blank rows", () => {
    expect(specsProblem([{ name: "", value: "" }])).toBeNull();
    expect(specsProblem([{ name: "Width", value: "1" }, { name: "Height", value: "2" }])).toBeNull();
    expect(specsProblem([{ name: "Width", value: "" }])).toMatch(/both/);
    expect(specsProblem([{ name: "", value: "1" }])).toMatch(/both/);
    expect(specsProblem([{ name: "Width", value: "1" }, { name: " width ", value: "2" }])).toMatch(/twice/);
  });
});
