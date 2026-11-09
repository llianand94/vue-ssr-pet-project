import { getParts } from "@/api/parts";
import { defineStore } from "pinia";
import { createRequestState } from "./request";
import { createListState, loadList } from "./partsList";

// the catalog listing (by category); search has its own store
export const useCatalogStore = defineStore("catalogStore", {
  state: () => ({
    ...createRequestState(),
    ...createListState(),
    category: undefined as string | undefined,
  }),
  actions: {
    async fetchParts(category: string | undefined, page: number, limit: number) {
      if (
        this.loaded &&
        this.category === category &&
        this.page === page &&
        this.pageSize === limit
      )
        return;
      if (await loadList(this, () => getParts({ category, page, limit }))) {
        this.category = category;
      }
    },
  },
});
