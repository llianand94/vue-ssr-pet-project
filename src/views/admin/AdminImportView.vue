<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRoute } from 'vue-router'
import { importParts } from '@/api/admin'
import { ApiError } from '@/api/http'
import type { ImportResult } from '@/types/part'
import { safeLocalPath } from '@/utils/safePath'


const route = useRoute()
const fromDashboard = computed(() => safeLocalPath(route.query.from) === '/admin')

// the API refuses more than this; checking here saves a useless upload
const MAX_BYTES = 2 * 1024 * 1024

const input = ref<HTMLInputElement | null>(null)
const file = ref<File | null>(null)
const uploading = ref(false)
// a refused file (the whole import failed): one message, no table
const failure = ref<string | null>(null)
// 401: the file stays chosen, the admin signs in again in a new tab and presses Import again
const sessionExpired = ref(false)
const result = ref<ImportResult | null>(null)

function choose(picked: File | null) {
  file.value = picked
  result.value = null
  failure.value = null
  sessionExpired.value = false
  if (picked && picked.size > MAX_BYTES) {
    failure.value = 'The file is larger than 2 MB'
    file.value = null
  }
}

function pick(event: Event) {
  choose((event.target as HTMLInputElement).files?.[0] ?? null)
}

// a file dropped on the zone
const dragging = ref(false)
function drop(event: DragEvent) {
  dragging.value = false
  if (uploading.value) return
  choose(event.dataTransfer?.files?.[0] ?? null)
}

const size = (bytes: number) =>
  bytes < 1024 * 1024 ? `${Math.max(1, Math.round(bytes / 1024))} KB` : `${(bytes / 1024 / 1024).toFixed(1)} MB`

function describeFailure(e: unknown): string {
  if (e instanceof ApiError) {
    if (e.status === 413) return 'The file is larger than 2 MB'
    // 400: the API says what is wrong with the file ("Missing column: slug")
    return e.serverMessage ?? e.message
  }
  if ((e as Error).name === 'TimeoutError') {
    return 'The server took too long to answer. Some rows may be saved: check the list and upload again'
  }
  return (e as Error).message
}

async function submit() {
  if (!file.value || uploading.value) return
  uploading.value = true
  failure.value = null
  sessionExpired.value = false
  result.value = null
  try {
    result.value = await importParts(file.value)
  } catch (e) {
    if (e instanceof ApiError && e.status === 401) sessionExpired.value = true
    else failure.value = describeFailure(e)
  } finally {
    uploading.value = false
  }
}

function reset() {
  choose(null)
  if (input.value) input.value.value = ''
}

const columns = [
  { name: 'slug', required: true, text: 'Public address of the part; the key: a known slug is updated' },
  { name: 'name', required: true, text: 'Part name' },
  { name: 'brand', required: true, text: 'Brand' },
  { name: 'description', required: true, text: 'Description' },
  { name: 'category', required: true, text: 'Category slug, e.g. brakes' },
  { name: 'price', required: false, text: 'Number; empty means price on request' },
  { name: 'partNumbers', required: false, text: 'Several numbers separated with |' },
  { name: 'vehicles', required: false, text: 'make:model:generation:engine, several separated with |' },
]

const saved = computed(() => (result.value ? result.value.created + result.value.updated : 0))
</script>

<template>
  <section class="page">
    <header class="head">
      <RouterLink :to="fromDashboard ? '/admin' : '/admin/parts'" class="back">
        ← {{ fromDashboard ? 'Dashboard' : 'Parts' }}
      </RouterLink>
      <h1>Import parts from CSV</h1>
    </header>

    <form class="card section" @submit.prevent="submit">
      <h2>File</h2>
      <label
        class="drop"
        :class="{ over: dragging, filled: file, disabled: uploading }"
        @dragover.prevent="dragging = true"
        @dragleave="dragging = false"
        @drop.prevent="drop"
      >
        <input
          ref="input"
          class="visually-hidden"
          type="file"
          accept=".csv,text/csv"
          :disabled="uploading"
          @change="pick"
        />
        <template v-if="file">
          <strong class="file-name">{{ file.name }}</strong>
          <span class="muted">{{ size(file.size) }} · click or drop to choose another</span>
        </template>
        <template v-else>
          <strong>Choose a CSV file</strong>
          <span class="muted">or drop it here · UTF-8, up to 2 MB and 5000 rows</span>
        </template>
      </label>

      <p v-if="sessionExpired" class="error" role="alert">
        Your session expired, nothing was imported.
        <a href="/admin/login" target="_blank" rel="noopener">Sign in again</a>
        in a new tab, then press Import.
      </p>
      <p v-else-if="failure" class="error" role="alert">{{ failure }}</p>
      <p v-if="uploading" class="muted" role="status">
        Importing, this can take a while for a large file…
      </p>

      <div class="buttons">
        <button class="btn" type="submit" :disabled="!file || uploading">
          {{ uploading ? 'Importing…' : 'Import' }}
        </button>
        <button v-if="file && !uploading" class="btn secondary" type="button" @click="reset">
          Clear
        </button>
      </div>
    </form>

    <template v-if="result">
      <section class="card section">
        <h2>Result</h2>
        <p v-if="result.stoppedAtRow" class="error" role="alert">
          The import stopped at row {{ result.stoppedAtRow }} because of a server error. Rows
          before it are saved, this row and the next ones are not. Upload the file again: rows
          that are already saved are just updated.
        </p>

        <div class="stats" role="status">
          <div class="stat">
            <strong class="value">{{ result.created }}</strong>
            <span class="muted">created</span>
          </div>
          <div class="stat">
            <strong class="value">{{ result.updated }}</strong>
            <span class="muted">updated</span>
          </div>
          <div class="stat" :class="{ bad: result.errors.length }">
            <strong class="value">{{ result.errors.length }}</strong>
            <span class="muted">with errors</span>
          </div>
        </div>

        <p v-if="!saved && !result.errors.length && !result.stoppedAtRow" class="muted">
          The file has no rows.
        </p>

        <template v-if="result.errors.length">
          <p class="muted">
            These rows were skipped, the others are imported. Row numbers are the ones of your
            spreadsheet (the header is row 1). Fix them and upload the file again.
          </p>
          <table class="table">
            <thead>
              <tr>
                <th class="row-cell">Row</th>
                <th>Problem</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="err in result.errors" :key="err.row">
                <td class="row-cell">{{ err.row }}</td>
                <td>{{ err.message }}</td>
              </tr>
            </tbody>
          </table>
        </template>

        <div class="buttons">
          <RouterLink class="btn" to="/admin/parts">Go to parts</RouterLink>
          <button class="btn secondary" type="button" @click="reset">Import another file</button>
        </div>
      </section>
    </template>

    <section class="card section">
      <h2>File format</h2>
      <p class="muted">
        The same file can be uploaded again safely: a part with a known slug is updated, a new
        one is created. A column that is in the file replaces the value, a column that is
        missing leaves it as it is.
      </p>
      <table class="table">
        <thead>
          <tr>
            <th>Column</th>
            <th>Required</th>
            <th>Value</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="c in columns" :key="c.name">
            <td><code>{{ c.name }}</code></td>
            <td>{{ c.required ? 'yes' : 'no' }}</td>
            <td class="muted">{{ c.text }}</td>
          </tr>
        </tbody>
      </table>
    </section>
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

.section {
  display: flex;
  flex-direction: column;
  gap: var(--space-md);
}

/* the whole zone is a label, so a click anywhere opens the file dialog */
.drop {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--space-xs);
  padding: var(--space-xl) var(--space-lg);
  border: 1px dashed var(--color-border-hover);
  border-radius: var(--radius);
  background: var(--color-background);
  text-align: center;
  cursor: pointer;
  transition: border-color 0.2s, background-color 0.2s;
}

.drop.filled {
  border-style: solid;
}

.drop.disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.drop:focus-within {
  outline: 2px solid hsla(160, 100%, 30%, 1);
  outline-offset: 2px;
}

.drop.over {
  border-color: hsla(160, 100%, 30%, 1);
  background: hsla(160, 100%, 37%, 0.12);
}

@media (hover: hover) {
  .drop:not(.disabled):hover {
    border-color: hsla(160, 100%, 30%, 1);
  }
}

.file-name {
  overflow-wrap: anywhere;
}

/* hidden but still reachable with the keyboard */
.visually-hidden {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip-path: inset(50%);
  white-space: nowrap;
}

.buttons {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-sm);
}

.btn.secondary {
  color: var(--color-text);
  background: transparent;
  border: 1px solid var(--color-border-hover);
}

@media (hover: hover) {
  .btn.secondary:hover:not(:disabled) {
    background: var(--color-background-mute);
  }
}

.error {
  margin: 0;
  color: #c0392b;
}

.stats {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(140px, 1fr));
  gap: var(--space-md);
}

.stat {
  display: flex;
  flex-direction: column;
  padding: var(--space-md);
  border: 1px solid var(--color-border);
  border-radius: var(--radius);
  background: var(--color-background);
}

.stat .value {
  color: var(--color-heading);
  font-size: 1.75rem;
}

.stat.bad .value {
  color: #c0392b;
}

.table {
  width: 100%;
  border-collapse: collapse;
}

.table th,
.table td {
  padding: var(--space-sm);
  border-bottom: 1px solid var(--color-border);
  text-align: left;
}

.row-cell {
  width: 1%;
  white-space: nowrap;
}
</style>
