<script setup lang="ts">
import { ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'

const route = useRoute()
const router = useRouter()

const fromUrl = () => String(route.query.q ?? '')
// initial value comes from the URL, so server HTML and client render match
const text = ref(fromUrl())
// Back/Forward or another link changed the URL: keep the input in sync
watch(() => route.query.q, () => { text.value = fromUrl() })

function submit() {
  const q = text.value.trim()
  if (!q) return
  router.push({ path: '/search', query: { q } })
}
</script>

<template>
  <form class="form-row" @submit.prevent="submit">
    <input v-model="text" type="search" placeholder="Part number or name" />
    <button type="submit">Search</button>
  </form>
</template>
