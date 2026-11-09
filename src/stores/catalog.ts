import { getParts } from "@/api/parts";
import type { Part } from "@/types/part";
import { defineStore } from "pinia";

// the catalog listing (by category); search has its own store
export const useCatalogStore = defineStore("catalogStore", {
  state: () => ({
    items: [] as Part[],
    total: 0,
    page: 1,
    pageSize: 1,
    category: undefined as string | undefined,
    loaded: false,
    loading: false,
    error: false,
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
      this.loading = true;
      this.error = false;
      try {
        const res = await getParts({ category, page, limit });
        this.items = res.items;
        this.total = res.total;
        this.page = page;
        this.pageSize = res.pageSize;
        this.category = category;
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
