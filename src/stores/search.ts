import { searchParts } from "@/api/parts";
import { defineStore } from "pinia";
import { createRequestState } from "./request";
import { createListState, loadList } from "./partsList";

export const useSearchStore = defineStore("searchStore", {
  state: () => ({
    ...createRequestState(),
    ...createListState(),
    q: "",
  }),
  actions: {
    async fetchResults(q: string, page: number, limit: number) {
      if (this.loaded && this.q === q && this.page === page && this.pageSize === limit)
        return;
      if (await loadList(this, () => searchParts({ q, page, limit }))) {
        this.q = q;
      }
    },
  },
});
