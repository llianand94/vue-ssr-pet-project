import { getParts } from "@/api/parts";
import { defineStore } from "pinia";
import { createRequestState } from "./request";
import { createListState, loadList, resetList } from "./partsList";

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
  getters: {
    // is the list in the store the one for these params (page and size aside)?
    isFor: (state) => (p: { category?: string; make?: string; model?: string }) =>
      state.category === (p.category ?? null) &&
      state.make === (p.make ?? null) &&
      state.model === (p.model ?? null),
  },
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
      const same = this.category === c && this.make === mk && this.model === md;
      if (this.loaded && same && this.page === page && this.pageSize === limit) return;
      // the key is set before the request: from now on the store is "for" this list
      if (!same) resetList(this);
      this.category = c;
      this.make = mk;
      this.model = md;
      await loadList(this, () => getParts({ category, vehicle: { make, model }, page, limit }));
    },
  },
});
