<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import { getAdminPart, updateAdminPart } from '@/api/admin'
import { ApiError } from '@/api/http'
import type { AdminPart, AdminPartPatch } from '@/types/part'
import { adminBack } from '@/utils/adminBack'
import PartForm from '@/components/admin/PartForm.vue'
import { useToast } from '@/hooks/useToast'
import { useAuthStore } from '@/stores/auth'

const route = useRoute()
const auth = useAuthStore()
const id = computed(() => Number(route.params.id))
const back = computed(() => adminBack(route.query.from))
const toast = useToast()

const part = ref<AdminPart | null>(null)
const partForm = ref<InstanceType<typeof PartForm> | null>(null)
// the heading follows the saved name: the form keeps its own copy of the part
const title = ref('')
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
    else {
      part.value = found
      title.value = found.name
    }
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

// the form passes the whole part first and the changes second: only the changes are sent
async function onSave(_payload: unknown, changes: AdminPartPatch) {
  saving.value = true
  saved.value = false
  saveError.value = null
  try {
    await updateAdminPart(id.value, changes)
    // the form already shows what was sent: it is the saved state now
    partForm.value?.markClean()
    if (changes.name) title.value = changes.name
    saved.value = true
    toast.success('Changes saved')
  } catch (e) {
    if (e instanceof ApiError && e.status === 401) return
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
      <RouterLink :to="back.to" class="back">← {{ back.label }}</RouterLink>
      <h1 v-if="part && !loading && !notFound && !error">{{ title }}</h1>
    </header>

    <p v-if="loading" class="status">Loading…</p>
    <p v-else-if="notFound" class="status">There is no part with id {{ id }}.</p>
    <p v-else-if="error" class="status">
      {{ error }}
      <button class="btn" type="button" @click="load">Try again</button>
    </p>

    <template v-else-if="part">
      <PartForm
        ref="partForm"
        :part="part"
        :saving="saving"
        :saved="saved"
        :error="saveError"
        :readonly="auth.readOnly"
        @submit="onSave"
      />
    </template>
  </section>
</template>

<style scoped>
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
</style>
