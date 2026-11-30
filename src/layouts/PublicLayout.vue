<script setup lang="ts">
import AppHeader from '@/components/AppHeader.vue'
import { onMounted } from 'vue'
import { useCategoriesStore } from '@/stores/categories'

const categoriesStore = useCategoriesStore()
onMounted(() => categoriesStore.load())
</script>

<template>
  <AppHeader />
  <main>
    <RouterView />
  </main>
</template>
