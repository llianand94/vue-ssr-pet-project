import { getCategories } from "@/api/parts";
import { defineStore } from "pinia";
import { createRequestState } from "./request";
import { type Category } from '../types/catalog';

export const useCategoriesStore = defineStore("categoriesStore", {
  state: () => ({
    ...createRequestState(),
    items: [] as Category[],
    
  }),
  actions: {
    async load() {
      if (
        this.loaded &&
        this.items.length
      )
        return;
      
      this.loading = true
      this.error = false
      try {
        const res = await getCategories();
        this.items = res;
        this.loaded = true
      } catch {
        this.error = true
        this.loaded = false
        this.items = []
      } finally {
        this.loading = false
      }
    },
  },
});
