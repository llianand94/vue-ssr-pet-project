import { describe, expect, it } from "vitest";
import { emptyPart, toPayload } from "../adminPart";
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
