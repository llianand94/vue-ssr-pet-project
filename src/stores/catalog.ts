import { getParts } from "@/api/parts";
import { defineStore } from "pinia";
import { createRequestState } from "./request";
import { createListState, loadList } from "./partsList";

// A listing of parts, optionally limited to a category and/or a vehicle model.
// Search has its own store.
export const useCatalogStore = defineStore("catalogStore", {
  state: () => ({
    ...createRequestState(),
    ...createListState(),
    // null, not undefined: JSON.stringify drops undefined keys, and Pinia
    // only makes state refs for keys present after hydration
    category: null as string | null,
    make: null as string | null,
    model: null as string | null,
  }),
  actions: {
    async fetchParts(params: {
      category?: string;
      make?: string;
      model?: string;
      page: number;
      limit: number;
    }) {
      const { category, make, model, page, limit } = params;
      const c = category ?? null;
      const mk = make ?? null;
      const md = model ?? null;
      if (
        this.loaded &&
        this.category === c &&
        this.make === mk &&
        this.model === md &&
        this.page === page &&
        this.pageSize === limit
      )
        return;
      const ok = await loadList(this, () =>
        getParts({ category, vehicle: { make, model }, page, limit }),
      );
      if (ok) {
        this.category = c;
        this.make = mk;
        this.model = md;
      }
    },
  },
});
