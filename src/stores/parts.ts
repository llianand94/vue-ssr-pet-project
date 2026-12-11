import { defineStore } from 'pinia'
import { getPart, getParts } from '@/api/parts'
import type { Part, PartDetail } from '@/types/part'
import { createAsyncState } from './request'

export const usePartStore = defineStore('partStore', {
  state: () => ({
    // cache of loaded parts; serialized into window.__PINIA__ on the server
    parts: [] as PartDetail[],
    // other parts of the same category, by slug of the part they are shown under
    related: {} as Record<string, Part[]>,
    ...createAsyncState(),
  }),
  getters: {
    partBySlug: (state) => (slug: string) => state.parts.find((p) => p.slug === slug) ?? null,
  },
  actions: {
    // "more in this category": a nice-to-have, so a failure just shows nothing
    async fetchRelated(part: PartDetail) {
      if (part.slug in this.related) return
      try {
        const page = await getParts({ category: part.categorySlug, limit: 6 })
        this.related[part.slug] = page.items.filter((p) => p.slug !== part.slug).slice(0, 4)
      } catch {
        // not stored: the next visit asks again
      }
    },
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
