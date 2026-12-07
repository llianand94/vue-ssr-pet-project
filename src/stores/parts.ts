import { defineStore } from 'pinia'
import { getPart } from '@/api/parts'
import type { PartDetail } from '@/types/part'
import { createAsyncState } from './request'

export const usePartStore = defineStore('partStore', {
  state: () => ({
    // cache of loaded parts; serialized into window.__PINIA__ on the server
    parts: [] as PartDetail[],
    ...createAsyncState(),
  }),
  getters: {
    partBySlug: (state) => (slug: string) => state.parts.find((p) => p.slug === slug) ?? null,
  },
  actions: {
    async fetchPart(slug: string) {
      // already loaded (e.g. on the server), no second request in the browser
      if (this.parts.some((p) => p.slug === slug)) return

      this.loading = true
      this.error = false
      try {
        const part = await getPart(slug)
        if (part) this.parts.push(part)
      } catch {
        this.error = true
      } finally {
        this.loading = false
      }
    },
  },
})
