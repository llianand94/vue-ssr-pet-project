<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { getAdminPart, updateAdminPart } from '@/api/admin'
import { ApiError } from '@/api/http'
import type { AdminPart, AdminPartUpdate } from '@/types/part'
import FitmentEditor from '@/components/admin/FitmentEditor.vue'
import { useCategoriesStore } from '@/stores/categories'
import { storeToRefs } from 'pinia'

const route = useRoute()
const router = useRouter()
const id = computed(() => Number(route.params.id))
const categoriesStore = useCategoriesStore()
const { items: categories } = storeToRefs(categoriesStore)
// a local copy, so edits do not touch the loaded data until saved
const form = ref<AdminPart | null>(null)
const loading = ref(false)
const error = ref<string | null>(null)
const notFound = ref(false)

function toPayload(f: AdminPart): AdminPartUpdate {
  return {
    slug: f.slug,
    name: f.name,
    brand: f.brand,
    description: f.description,
    // an emptied number input gives '', which means "price on request"
    price: (f.price as unknown) === '' || f.price === null ? null : Number(f.price),
    categoryId: f.categoryId,
    vehicleIds: (f.vehicles ?? []).map((v) => v.id).sort((a, b) => a - b),
  }
}

// the payload as last loaded or saved; the form is dirty when it differs from this
const baseline = ref('')
const dirty = computed(() => !!form.value && JSON.stringify(toPayload(form.value)) !== baseline.value)

function setForm(part: AdminPart) {
  form.value = structuredClone(part)
  baseline.value = JSON.stringify(toPayload(part))
}

async function load() {
  loading.value = true
  error.value = null
  notFound.value = false
  try {
    const part = await getAdminPart(id.value)
    if (!part) notFound.value = true
    else setForm(part)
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
const saveError = ref<string | null>(null)
const saved = ref(false)
const sessionExpired = ref(false)

watch(dirty, (d) => {
  if (d) saved.value = false
})

async function onSubmit() {
  if (!form.value) return
  saving.value = true
  saveError.value = null
  sessionExpired.value = false
  saved.value = false
  try {
    const updated = await updateAdminPart(id.value, toPayload(form.value))
    setForm(updated)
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

onMounted(() => categoriesStore.load())
</script>

<template>
  <section class="page">
    <RouterLink to="/admin/parts" class="back">← Parts</RouterLink>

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

        <label>Category
          <select v-model.number="form.categoryId" required>
            <option v-for="c in categories" :key="c.id" :value="c.id" :selected="form.categoryId === c.id">{{ c.name }}
            </option>
          </select>
        </label>

        <p class="muted">Part numbers</p>
        <ul class="chips">
          <li v-for="n in form.partNumbers" :key="n" class="chip">{{ n }}</li>
        </ul>

        <p class="muted">Fits vehicles ({{ form.vehicles?.length ?? 0 }})</p>
        <FitmentEditor :model-value="form.vehicles ?? []" @update:model-value="form.vehicles = $event" />

        <div class="actions">
          <p v-if="sessionExpired" class="note error" role="alert">
            Your session expired.
            <a href="/admin/login" target="_blank" rel="noopener">Sign in again</a>
            in a new tab, then press Save.
          </p>
          <p v-else-if="saveError" class="note error" role="alert">{{ saveError }}</p>
          <p v-else-if="dirty" class="note muted">Unsaved changes</p>
          <p v-else-if="saved" class="note muted">Saved</p>
          <button class="btn save" type="submit" :disabled="saving || !dirty">
            {{ saving ? 'Saving…' : 'Save changes' }}
          </button>
        </div>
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

/* same look as the "back" button on the public part page */
.back {
  align-self: flex-start;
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

/* status on the left, the main action on the right */
.actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: flex-end;
  gap: var(--space-sm) var(--space-md);
  padding-top: var(--space-md);
  border-top: 1px solid var(--color-border);
}

.note {
  flex: 1 1 auto;
  margin: 0;
}

.error {
  color: #c0392b;
}

.save {
  min-width: 160px;
  padding: 12px 28px;
  font-size: 1.05rem;
  font-weight: 600;
}
</style>
