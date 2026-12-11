<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { onBeforeRouteLeave } from 'vue-router'
import { storeToRefs } from 'pinia'
import type { AdminPart, AdminPartPatch, AdminPartUpdate } from '@/types/part'
import { changedFields, rowsToSpecs, specsProblem, specsToRows, toPayload, MAX_SPECS, MAX_SPEC_NAME, MAX_SPEC_VALUE, type SpecRow } from '@/utils/adminPart'
import { normalizeNumber } from '@/utils/partNumber'
import { useConfirm } from '@/hooks/useConfirm'
import { slugify } from '@/utils/slug'
import { useCategoriesStore } from '@/stores/categories'
import FitmentEditor from '@/components/admin/FitmentEditor.vue'

// one form for editing and creating: the page loads/saves, the form edits and reports changes
const props = withDefaults(
  defineProps<{
    part: AdminPart
    saving?: boolean
    saved?: boolean
    error?: string | null
    submitLabel?: string
    // the demo account: every field is locked and there is no save button
    readonly?: boolean
  }>(),
  { submitLabel: 'Save changes', readonly: false },
)
// the whole part (for creating) and only what changed since the last save (for updating)
const emit = defineEmits<{ submit: [payload: AdminPartUpdate, changes: AdminPartPatch] }>()

const categoriesStore = useCategoriesStore()
const { items: categories } = storeToRefs(categoriesStore)
onMounted(() => categoriesStore.load())

// a plain copy (the prop may be reactive), so edits never touch the parent's data
const clone = (p: AdminPart): AdminPart => JSON.parse(JSON.stringify(p))
const form = ref<AdminPart>(clone(props.part))
const baseline = ref(JSON.stringify(toPayload(props.part)))
// the specs are edited as rows and copied into form.specs (complete rows only)
const specRows = ref<SpecRow[]>(specsToRows(props.part.specs))

// the page passed a new part (loaded, or the saved result): start from it
watch(
  () => props.part,
  (p) => {
    form.value = clone(p)
    specRows.value = specsToRows(p.specs)
    baseline.value = JSON.stringify(toPayload(p))
  },
)

// a new part: the slug follows the name and brand until the user types their own
const isNew = computed(() => props.part.id === 0)
const slugEdited = ref(false)
watch(
  () => [form.value.name, form.value.brand],
  ([name, brand]) => {
    if (isNew.value && !slugEdited.value) form.value.slug = slugify(`${name} ${brand}`)
  },
)

watch(
  specRows,
  (rows) => {
    form.value.specs = rowsToSpecs(rows)
  },
  { deep: true },
)
const specError = computed(() => specsProblem(specRows.value))
function addSpec() {
  if (specRows.value.length < MAX_SPECS) specRows.value.push({ name: '', value: '' })
}
function removeSpec(index: number) {
  specRows.value.splice(index, 1)
}

const dirty = computed(() => JSON.stringify(toPayload(form.value)) !== baseline.value)
const canSave = computed(
  () => dirty.value && !props.saving && form.value.categoryId > 0 && !specError.value,
)

// part numbers: add one at a time, duplicates are judged the way the API does
const newNumber = ref('')
const numberError = ref<string | null>(null)

function addNumber() {
  const value = newNumber.value.trim()
  if (!value) return
  const key = normalizeNumber(value)
  if (!key) {
    numberError.value = 'A part number needs letters or digits'
  } else if (form.value.partNumbers.some((n) => normalizeNumber(n) === key)) {
    numberError.value = 'This number is already in the list'
  } else {
    form.value.partNumbers.push(value)
    newNumber.value = ''
    numberError.value = null
  }
}
function removeNumber(index: number) {
  form.value.partNumbers.splice(index, 1)
}

// unsaved edits: ask before leaving through a router link ...
const confirm = useConfirm()
onBeforeRouteLeave(async () => {
  if (!dirty.value) return true
  return confirm({
    title: 'Leave this page?',
    text: 'You have unsaved changes. They will be lost.',
    confirmLabel: 'Leave',
    danger: true,
  })
})
// ... and before the tab closes, reloads or follows a plain <a href>
function warnBeforeUnload(e: BeforeUnloadEvent) {
  if (dirty.value) e.preventDefault()
}
onMounted(() => window.addEventListener('beforeunload', warnBeforeUnload))
onBeforeUnmount(() => window.removeEventListener('beforeunload', warnBeforeUnload))

// the page calls it after the part is created, right before it moves to the edit page:
// what was typed is saved now, so leaving must not ask
function markClean() {
  baseline.value = JSON.stringify(toPayload(form.value))
}
defineExpose({ markClean })

function onSubmit() {
  if (!canSave.value) return
  const payload = toPayload(form.value)
  emit('submit', payload, changedFields(payload, JSON.parse(baseline.value) as AdminPartUpdate))
}
</script>

<template>
  <form class="form" @submit.prevent="onSubmit">
    <!-- a disabled fieldset locks all the fields and buttons inside it -->
    <fieldset class="lock" :disabled="readonly">
      <section class="card section">
        <h2>Basics</h2>
        <div class="grid">
          <label class="field">Name <input v-model="form.name" required /></label>
          <label class="field">Brand <input v-model="form.brand" required /></label>
          <label class="field span">Slug
            <input
              v-model="form.slug"
              required
              @input="slugEdited = ($event.target as HTMLInputElement).value !== ''"
            />
            <small class="hint">
              Used in the part's address: /part/{{ form.slug || 'slug' }}
              <template v-if="isNew && !slugEdited">· filled from the name until you edit it</template>
            </small>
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
          <li v-for="(n, i) in form.partNumbers" :key="n" class="chip number">
            {{ n }}
            <button class="remove" type="button" :aria-label="`Remove ${n}`" @click="removeNumber(i)">
              ×
            </button>
          </li>
        </ul>
        <p v-else class="muted">No part numbers yet</p>

        <div class="field">
          <label for="new-number">Add a part number</label>
          <div class="add">
            <input
              id="new-number"
              v-model="newNumber"
              maxlength="191"
              @keydown.enter.prevent="addNumber"
            />
            <button class="btn" type="button" :disabled="!newNumber.trim()" @click="addNumber">
              Add
            </button>
          </div>
          <small v-if="numberError" class="hint error" role="alert">{{ numberError }}</small>
          <small v-else class="hint">The first number is the main one shown in the list</small>
        </div>
      </section>

      <section class="card section">
        <h2>Specifications</h2>
        <p v-if="!specRows.length" class="muted">No specifications yet</p>
        <!-- .field gives the inputs below the same look as the other fields of the form -->
        <div v-else class="field">
          <div class="spec spec-head" aria-hidden="true">
            <span>Name</span>
            <span>Value</span>
          </div>
          <div v-for="(row, i) in specRows" :key="i" class="spec">
            <input
              v-model="row.name"
              placeholder="Width"
              :maxlength="MAX_SPEC_NAME"
              :aria-label="`Specification ${i + 1} name`"
            />
            <input
              v-model="row.value"
              placeholder="142 mm"
              :maxlength="MAX_SPEC_VALUE"
              :aria-label="`Specification ${i + 1} value`"
            />
            <button
              class="remove"
              type="button"
              :aria-label="`Remove specification ${i + 1}`"
              @click="removeSpec(i)"
            >
              ×
            </button>
          </div>
          <small v-if="specError" class="hint error" role="alert">{{ specError }}</small>
        </div>
        <div>
          <button class="btn" type="button" :disabled="specRows.length >= MAX_SPECS" @click="addSpec">
            Add specification
          </button>
        </div>
      </section>

      <section class="card section">
        <h2>Fits vehicles ({{ form.vehicles?.length ?? 0 }})</h2>
        <FitmentEditor :model-value="form.vehicles ?? []" @update:model-value="form.vehicles = $event" />
      </section>

    </fieldset>

    <p v-if="readonly" class="note muted">This is a read-only demo account: changes are not saved.</p>
    <div v-else class="actions">
      <p v-if="error" class="note error" role="alert">{{ error }}</p>
      <p v-else-if="dirty" class="note muted">Unsaved changes</p>
      <p v-else-if="saved" class="note muted">Saved</p>
      <button class="btn save" type="submit" :disabled="!canSave">
        {{ saving ? 'Saving…' : submitLabel }}
      </button>
    </div>
  </form>
</template>

<style scoped>
/* the fieldset only groups the fields: it must not change the layout */
.lock {
  display: contents;
  border: 0;
  margin: 0;
  padding: 0;
  min-width: 0;
}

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

.number {
  display: inline-flex;
  align-items: center;
  gap: var(--space-xs);
}

.spec {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 2fr) auto;
  gap: var(--space-sm);
  align-items: center;
}

.spec-head {
  font-size: 0.9rem;
  font-weight: 600;
}

.spec .remove {
  align-self: stretch;
}

@media (max-width: 640px) {
  .spec {
    grid-template-columns: minmax(0, 1fr) auto;
  }

  .spec-head {
    display: none;
  }

  .spec input:first-child {
    grid-column: 1 / -1;
  }

  .spec .remove {
    grid-column: 2;
    grid-row: 2;
  }
}

.add {
  display: flex;
  gap: var(--space-sm);
}

.add input {
  flex: 1;
  min-width: 0;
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
