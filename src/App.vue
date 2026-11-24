<script setup lang="ts">
import { useHead } from '@unhead/vue'
import AppHeader from '@/components/AppHeader.vue'
import { onMounted } from 'vue'
import { useCategoriesStore } from './stores/categories'

const SITE = 'Parts catalog'
const categoriesStore = useCategoriesStore()
// default title; pages override `title` and get the suffix from the template
useHead({
  title: SITE,
  titleTemplate: (title) => (!title || title === SITE ? SITE : `${title} · ${SITE}`),
})
onMounted(() => categoriesStore.load())
</script>

<template>
  <AppHeader />
  <main>
    <RouterView />
  </main>
</template>
