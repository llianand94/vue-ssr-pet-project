import { beforeEach, describe, expect, it, vi } from "vitest";
import { createPinia, setActivePinia } from "pinia";
import type { PartsPage } from "@/types/catalog";

const getParts = vi.fn();
vi.mock("@/api/parts", () => ({ getParts: (...args: unknown[]) => getParts(...args), searchParts: vi.fn() }));

const { useCatalogStore } = await import("../catalog");

const page = (names: string[], n = 1): PartsPage => ({
  items: names.map((name, i) => ({
    id: i + 1, slug: name, name, brand: "B", description: "", partNumber: "1", price: 1, categorySlug: "c",
  })),
  total: names.length,
  page: n,
  pageSize: 2,
});

// an answer the test resolves by hand
function deferred() {
  let resolve!: (p: PartsPage) => void;
  const promise = new Promise<PartsPage>((r) => (resolve = r));
  return { promise, resolve };
}

beforeEach(() => {
  setActivePinia(createPinia());
  getParts.mockReset();
});

describe("catalog store", () => {
  it("keeps the list on screen while another page of the same list loads", async () => {
    getParts.mockResolvedValueOnce(page(["a", "b"]));
    const store = useCatalogStore();
    await store.fetchParts({ category: "brakes", page: 1, limit: 2 });

    const next = deferred();
    getParts.mockReturnValueOnce(next.promise);
    const loading = store.fetchParts({ category: "brakes", page: 2, limit: 2 });

    expect(store.loading).toBe(true);
    expect(store.items.map((p) => p.name)).toEqual(["a", "b"]);
    next.resolve(page(["c"], 2));
    await loading;
    expect(store.items.map((p) => p.name)).toEqual(["c"]);
  });

  it("drops the list at once when the category or the vehicle changes", async () => {
    getParts.mockResolvedValueOnce(page(["a", "b"]));
    const store = useCatalogStore();
    await store.fetchParts({ page: 1, limit: 2 });

    getParts.mockReturnValueOnce(deferred().promise);
    void store.fetchParts({ make: "bmw", model: "x5", page: 1, limit: 2 });

    expect(store.items).toEqual([]);
    expect(store.total).toBe(0);
    expect(store.isFor({ make: "bmw", model: "x5" })).toBe(true);
    expect(store.isFor({})).toBe(false);
  });

  it("does not ask again for the list it already has", async () => {
    getParts.mockResolvedValue(page(["a"]));
    const store = useCatalogStore();
    await store.fetchParts({ category: "brakes", page: 1, limit: 2 });
    await store.fetchParts({ category: "brakes", page: 1, limit: 2 });
    expect(getParts).toHaveBeenCalledTimes(1);
  });

  it("ignores a slow answer to a request that is already out of date", async () => {
    const slow = deferred();
    const fast = deferred();
    getParts.mockReturnValueOnce(slow.promise).mockReturnValueOnce(fast.promise);
    const store = useCatalogStore();

    const first = store.fetchParts({ category: "brakes", page: 1, limit: 2 });
    const second = store.fetchParts({ category: "filters", page: 1, limit: 2 });
    fast.resolve(page(["filter"]));
    await second;
    slow.resolve(page(["brake"]));
    await first;

    expect(store.items.map((p) => p.name)).toEqual(["filter"]);
    expect(store.loading).toBe(false);
  });

  it("asks again after a failure", async () => {
    getParts.mockRejectedValueOnce(new Error("down")).mockResolvedValueOnce(page(["a"]));
    const store = useCatalogStore();
    await store.fetchParts({ page: 1, limit: 2 });
    expect(store.error).toBe(true);

    await store.fetchParts({ page: 1, limit: 2 });
    expect(store.error).toBe(false);
    expect(store.items).toHaveLength(1);
  });
});
