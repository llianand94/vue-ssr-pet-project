import { DEFAULT_PAGE_SIZE } from "@/config/catalog";
import { normalizeLimit } from "@/utils/listQuery";
import { defineStore } from "pinia";

const KEY = "admin:page-size";

// Browser only: the admin has no SSR, and the public lists do not use it
export const useListPrefs = defineStore("listPrefs", {
  state: () => ({
    limit: DEFAULT_PAGE_SIZE as number,
    restored: false,
  }),
  actions: {
    restore() {
      if (this.restored || typeof localStorage === "undefined") return;
      this.restored = true;
      this.limit = normalizeLimit(localStorage.getItem(KEY));
    },
    setLimit(limit: number) {
      this.limit = limit;
      if (typeof localStorage !== "undefined") localStorage.setItem(KEY, String(limit));
    },
  },
});
