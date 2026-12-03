<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
import { storeToRefs } from 'pinia'
import type { AdminPart, AdminPartUpdate } from '@/types/part'
import { toPayload } from '@/config/adminPart'
import { useCategoriesStore } from '@/stores/categories'
import FitmentEditor from '@/components/admin/FitmentEditor.vue'

// one form for editing and creating: the page loads/saves, the form edits and reports changes
const props = withDefaults(
  defineProps<{
    part: AdminPart
    saving?: boolean
    saved?: boolean
    error?: string | null
    sessionExpired?: boolean
    submitLabel?: string
  }>(),
  { submitLabel: 'Save changes' },
)
const emit = defineEmits<{ submit: [payload: AdminPartUpdate] }>()

const categoriesStore = useCategoriesStore()
const { items: categories } = storeToRefs(categoriesStore)
onMounted(() => categoriesStore.load())

// a plain copy (the prop may be reactive), so edits never touch the parent's data
const clone = (p: AdminPart): AdminPart => JSON.parse(JSON.stringify(p))
const form = ref<AdminPart>(clone(props.part))
const baseline = ref(JSON.stringify(toPayload(props.part)))

// the page passed a new part (loaded, or the saved result): start from it
watch(
  () => props.part,
  (p) => {
    form.value = clone(p)
    baseline.value = JSON.stringify(toPayload(p))
  },
)

const dirty = computed(() => JSON.stringify(toPayload(form.value)) !== baseline.value)
const canSave = computed(() => dirty.value && !props.saving && form.value.categoryId > 0)

function onSubmit() {
  if (canSave.value) emit('submit', toPayload(form.value))
}
</script>

<template>
  <form class="form" @submit.prevent="onSubmit">
    <section class="card section">
      <h2>Basics</h2>
      <div class="grid">
        <label class="field">Name <input v-model="form.name" required /></label>
        <label class="field">Brand <input v-model="form.brand" required /></label>
        <label class="field span">Slug
          <input v-model="form.slug" required />
          <small class="hint">Used in the part's address: /part/{{ form.slug || 'slug' }}</small>
        </label>
        <label class="field span">Description
          <textarea v-model="form.description" rows="3" />
          <small class="hint">{{ form.description.length }} characters</small>
        </label>
      </div>
    </section>

    <section class="card section">
      <h2>Price &amp; category</h2>
      <div class="grid">
        <label class="field">Price
          <span class="affix">
            <input v-model.number="form.price" type="number" min="0" step="0.01" />
            <span class="suffix" aria-hidden="true">€</span>
          </span>
          <small class="hint">Leave empty for “price on request”</small>
        </label>
        <label class="field">Category
          <select v-model.number="form.categoryId" required>
            <option :value="0" disabled>Choose a category</option>
            <option v-for="c in categories" :key="c.id" :value="c.id">{{ c.name }}</option>
          </select>
        </label>
      </div>
    </section>

    <section class="card section">
      <h2>Part numbers</h2>
      <ul v-if="form.partNumbers.length" class="chips">
        <li v-for="n in form.partNumbers" :key="n" class="chip">{{ n }}</li>
      </ul>
      <p v-else class="muted">No part numbers yet</p>
    </section>

    <section class="card section">
      <h2>Fits vehicles ({{ form.vehicles?.length ?? 0 }})</h2>
      <FitmentEditor :model-value="form.vehicles ?? []" @update:model-value="form.vehicles = $event" />
    </section>

    <div class="actions">
      <p v-if="sessionExpired" class="note error" role="alert">
        Your session expired.
        <a href="/admin/login" target="_blank" rel="noopener">Sign in again</a>
        in a new tab, then press Save.
      </p>
      <p v-else-if="error" class="note error" role="alert">{{ error }}</p>
      <p v-else-if="dirty" class="note muted">Unsaved changes</p>
      <p v-else-if="saved" class="note muted">Saved</p>
      <button class="btn save" type="submit" :disabled="!canSave">
        {{ saving ? 'Saving…' : submitLabel }}
      </button>
    </div>
  </form>
</template>

<style scoped>
.form {
  display: flex;
  flex-direction: column;
  gap: var(--space-lg);
}

.section {
  display: flex;
  flex-direction: column;
  gap: var(--space-md);
}

.grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: var(--space-md);
}

.span {
  grid-column: 1 / -1;
}

@media (max-width: 640px) {
  .grid {
    grid-template-columns: minmax(0, 1fr);
  }
}

/* the currency sign sits inside the field */
.affix {
  position: relative;
  display: flex;
}

.affix input {
  flex: 1;
  min-width: 0;
  padding-right: 32px;
}

.suffix {
  position: absolute;
  top: 50%;
  right: 12px;
  transform: translateY(-50%);
  color: var(--color-text-muted);
  pointer-events: none;
}

.chips {
  margin: 0;
  padding: 0;
  list-style: none;
}

/* stays at the bottom of the screen while the form is long */
.actions {
  position: sticky;
  bottom: 0;
  z-index: 1;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: flex-end;
  gap: var(--space-sm) var(--space-md);
  padding: var(--space-md) var(--space-lg);
  border: 1px solid var(--color-border);
  border-radius: var(--radius);
  background: var(--color-background-soft);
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
