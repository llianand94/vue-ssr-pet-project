import { searchParts } from "@/api/parts";
import type { Part } from "@/types/part";
import { defineStore } from "pinia";

export const useSearchStore = defineStore("searchStore", {
  state: () => ({
    items: [] as Part[],
    total: 0,
    page: 1,
    pageSize: 1,
    q: "",
    loaded: false,
    loading: false,
    error: false,
  }),
  actions: {
    async fetchResults(q: string, page: number, limit: number) {
      if (this.loaded && this.q === q && this.page === page && this.pageSize === limit)
        return;
      this.loading = true;
      this.error = false;
      try {
        const res = await searchParts({ q, page, limit });
        this.items = res.items;
        this.total = res.total;
        this.page = page;
        this.pageSize = res.pageSize;
        this.q = q;
        this.loaded = true;
      } catch {
        this.error = true;
        this.loaded = false;
        this.items = [];
        this.total = 0;
      } finally {
        this.loading = false;
      }
    },
  },
});
