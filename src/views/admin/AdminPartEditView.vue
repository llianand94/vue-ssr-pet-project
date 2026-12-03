<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import { getAdminPart, updateAdminPart } from '@/api/admin'
import { ApiError } from '@/api/http'
import type { AdminPart, AdminPartUpdate } from '@/types/part'
import PartForm from '@/components/admin/PartForm.vue'

const route = useRoute()
const id = computed(() => Number(route.params.id))

const part = ref<AdminPart | null>(null)
const loading = ref(false)
const error = ref<string | null>(null)
const notFound = ref(false)

async function load() {
  loading.value = true
  error.value = null
  notFound.value = false
  try {
    const found = await getAdminPart(id.value)
    if (!found) notFound.value = true
    else part.value = found
  } catch (e) {
    // an expired session: the API client is already sending us to the login page
    if (e instanceof ApiError && e.status === 401) return
    error.value = (e as Error).message
  } finally {
    loading.value = false
  }
}

watch(id, load, { immediate: true })

const saving = ref(false)
const saved = ref(false)
const saveError = ref<string | null>(null)
const sessionExpired = ref(false)

async function onSave(payload: AdminPartUpdate) {
  saving.value = true
  saved.value = false
  saveError.value = null
  sessionExpired.value = false
  try {
    part.value = await updateAdminPart(id.value, payload)
    saved.value = true
  } catch (e) {
    // stay on the page: a redirect would throw the unsaved edits away
    if (e instanceof ApiError && e.status === 401) {
      sessionExpired.value = true
      return
    }
    saveError.value =
      e instanceof ApiError && e.status === 400 ? 'Some fields are invalid' : (e as Error).message
  } finally {
    saving.value = false
  }
}
</script>

<template>
  <section class="page">
    <header class="head">
      <RouterLink to="/admin/parts" class="back">← Parts</RouterLink>
      <h1 v-if="part && !loading && !notFound && !error">{{ part.name }}</h1>
    </header>

    <p v-if="loading" class="status">Loading…</p>
    <p v-else-if="notFound" class="status">There is no part with id {{ id }}.</p>
    <p v-else-if="error" class="status">
      {{ error }}
      <button class="btn" type="button" @click="load">Try again</button>
    </p>

    <template v-else-if="part">
      <PartForm
        :part="part"
        :saving="saving"
        :saved="saved"
        :error="saveError"
        :session-expired="sessionExpired"
        @submit="onSave"
      />
    </template>
  </section>
</template>

<style scoped>
/* same look as the "back" button on the public part page */
/* back button and title share a line; the title wraps below on a narrow screen */
.head {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--space-sm) var(--space-md);
}

.head h1 {
  flex: 1 1 240px;
  min-width: 0;
  margin: 0;
}

.back {
  padding: 8px 18px;
  border: 1px solid var(--color-border-hover);
  border-radius: 8px;
  color: var(--color-heading);
  font-size: 1.05rem;
  font-weight: 600;
  background: var(--color-background-soft);
}

@media (hover: hover) {
  .back:hover {
    border-color: hsla(160, 100%, 30%, 1);
    background: hsla(160, 100%, 37%, 0.12);
  }
}
</style>
