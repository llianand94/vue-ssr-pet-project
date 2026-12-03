<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { getAdminPart } from '@/api/admin'
import { ApiError } from '@/api/http'
import type { AdminPart } from '@/types/part'
import FitmentList from '@/components/admin/FitmentList.vue'

const route = useRoute()
const router = useRouter()
const id = computed(() => Number(route.params.id))

// a local copy, so edits do not touch the loaded data until saved
const form = ref<AdminPart | null>(null)
const loading = ref(false)
const error = ref<string | null>(null)
const notFound = ref(false)

async function load() {
  loading.value = true
  error.value = null
  notFound.value = false
  try {
    const part = await getAdminPart(id.value)
    if (!part) notFound.value = true
    else form.value = structuredClone(part)
  } catch (e) {
    // an expired session: go to login and come back here afterwards
    if (e instanceof ApiError && e.status === 401) {
      router.push({ name: 'admin-login', query: { redirect: route.fullPath } })
      return
    }
    error.value = (e as Error).message
  } finally {
    loading.value = false
  }
}

watch(id, load, { immediate: true })

// TODO: save needs PATCH /admin/parts/:id; apiCall supports only GET and POST for now
function onSubmit() { }
</script>

<template>
  <section class="page">
    <RouterLink to="/admin/parts" class="muted">← Parts</RouterLink>

    <p v-if="loading" class="status">Loading…</p>
    <p v-else-if="notFound" class="status">There is no part with id {{ id }}.</p>
    <p v-else-if="error" class="status">
      {{ error }}
      <button class="btn" type="button" @click="load">Try again</button>
    </p>

    <template v-else-if="form">
      <h1>{{ form.name }}</h1>

      <form class="card form" @submit.prevent="onSubmit">
        <label>Name <input v-model="form.name" required /></label>
        <label>Brand <input v-model="form.brand" required /></label>
        <label>Slug <input v-model="form.slug" required /></label>
        <label>Description <textarea v-model="form.description" rows="3" /></label>
        <label>Price, € (empty = on request) <input v-model.number="form.price" type="number" min="0"
            step="0.01" /></label>
        <label>Category id <input v-model.number="form.categoryId" type="number" required /></label>

        <p class="muted">Part numbers</p>
        <ul class="chips">
          <li v-for="n in form.partNumbers" :key="n" class="chip">{{ n }}</li>
        </ul>

        <p class="muted">Fits vehicles ({{ form.vehicles?.length ?? 0 }})</p>
        <FitmentList :vehicles="form.vehicles ?? []" />

        <button class="btn" type="submit" disabled title="Saving is not available yet">Save</button>
      </form>
    </template>
  </section>
</template>

<style scoped>
.form {
  display: flex;
  flex-direction: column;
  gap: var(--space-md);
}

.form label {
  display: flex;
  flex-direction: column;
  gap: var(--space-xs);
}

.chips {
  list-style: none;
  padding: 0;
}
</style>
