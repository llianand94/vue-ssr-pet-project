import { searchParts } from "@/api/parts";
import { defineStore } from "pinia";
import { createRequestState } from "./request";
import { createListState, loadList, resetList } from "./partsList";

export const useSearchStore = defineStore("searchStore", {
  state: () => ({
    ...createRequestState(),
    ...createListState(),
    q: "",
    // null, not undefined: JSON.stringify drops undefined keys, and Pinia
    // only makes state refs for keys present after hydration
    make: null as string | null,
    model: null as string | null,
  }),
  getters: {
    // is the list in the store the one for these params (page and size aside)?
    isFor: (state) => (p: { q: string; make?: string; model?: string }) =>
      state.q === p.q &&
      state.make === (p.make ?? null) &&
      state.model === (p.model ?? null),
  },
  actions: {
    async fetchResults(params: {
      q: string;
      make?: string;
      model?: string;
      page: number;
      limit: number;
    }) {
      const { q, make, model, page, limit } = params;
      const mk = make ?? null;
      const md = model ?? null;
      const same = this.q === q && this.make === mk && this.model === md;
      if (this.loaded && same && this.page === page && this.pageSize === limit) return;
      // the key is set before the request: from now on the store is "for" this list
      if (!same) resetList(this);
      this.q = q;
      this.make = mk;
      this.model = md;
      await loadList(this, () => searchParts({ q, vehicle: { make, model }, page, limit }));
    },
  },
});
