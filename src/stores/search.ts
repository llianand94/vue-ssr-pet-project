import { searchParts } from "@/api/parts";
import { defineStore } from "pinia";
import { createRequestState } from "./request";
import { createListState, loadList } from "./partsList";

export const useSearchStore = defineStore("searchStore", {
  state: () => ({
    ...createRequestState(),
    ...createListState(),
    q: "",
    make: undefined as string | undefined,
    model: undefined as string | undefined,
  }),
  actions: {
    async fetchResults(params: {
      q: string;
      make?: string;
      model?: string;
      page: number;
      limit: number;
    }) {
      const { q, make, model, page, limit } = params;
      if (
        this.loaded &&
        this.q === q &&
        this.make === make &&
        this.model === model &&
        this.page === page &&
        this.pageSize === limit
      )
        return;
      if (await loadList(this, () => searchParts({ q, vehicle: { make, model }, page, limit }))) {
        this.q = q;
        this.make = make;
        this.model = model;
      }
    },
  },
});
