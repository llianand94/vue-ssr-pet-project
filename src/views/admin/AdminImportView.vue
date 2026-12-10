<script setup lang="ts">
import { computed, ref } from 'vue'
import { importParts } from '@/api/admin'
import { ApiError } from '@/api/http'
import type { ImportResult } from '@/types/part'

// the API refuses more than this; checking here saves a useless upload
const MAX_BYTES = 2 * 1024 * 1024

const input = ref<HTMLInputElement | null>(null)
const file = ref<File | null>(null)
const uploading = ref(false)
// a refused file (the whole import failed): one message, no table
const failure = ref<string | null>(null)
const result = ref<ImportResult | null>(null)

function pick(event: Event) {
  const picked = (event.target as HTMLInputElement).files?.[0] ?? null
  file.value = picked
  result.value = null
  failure.value = null
  if (picked && picked.size > MAX_BYTES) {
    failure.value = 'The file is larger than 2 MB'
    file.value = null
  }
}

function describeFailure(e: unknown): string {
  if (e instanceof ApiError) {
    if (e.status === 401) return 'The session has expired. Sign in again and repeat the upload'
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
  result.value = null
  try {
    result.value = await importParts(file.value)
  } catch (e) {
    failure.value = describeFailure(e)
  } finally {
    uploading.value = false
  }
}

function reset() {
  file.value = null
  result.value = null
  failure.value = null
  if (input.value) input.value.value = ''
}

const saved = computed(() => (result.value ? result.value.created + result.value.updated : 0))
</script>

<template>
  <section class="page">
    <header class="toolbar">
      <h1>Import parts from CSV</h1>
    </header>

    <p class="muted">
      UTF-8 file, up to 2 MB and 5000 rows. A part with a known slug is updated, a new one is
      created, so the same file can be uploaded again safely. Columns:
      <code>slug, name, brand, description, category</code> are required; <code>price,
      partNumbers, vehicles</code> are optional (separate several values with <code>|</code>,
      a vehicle is <code>make:model:generation:engine</code>). A column that is in the file
      replaces the value, a column that is missing leaves it as it is.
    </p>

    <form class="upload" @submit.prevent="submit">
      <input
        ref="input"
        type="file"
        accept=".csv,text/csv"
        aria-label="CSV file"
        :disabled="uploading"
        @change="pick"
      />
      <button class="btn" type="submit" :disabled="!file || uploading">
        {{ uploading ? 'Importing…' : 'Import' }}
      </button>
    </form>

    <p v-if="uploading" class="status" role="status">
      Importing, this can take a while for a large file…
    </p>

    <p v-if="failure" class="error" role="alert">{{ failure }}</p>

    <template v-if="result">
      <p v-if="result.stoppedAtRow" class="error" role="alert">
        The import stopped at row {{ result.stoppedAtRow }} because of a server error. Rows
        before it are saved, this row and the next ones are not. Upload the file again: rows
        that are already saved are just updated.
      </p>

      <div class="summary" role="status">
        <span><strong>{{ result.created }}</strong> created</span>
        <span><strong>{{ result.updated }}</strong> updated</span>
        <span :class="{ bad: result.errors.length }">
          <strong>{{ result.errors.length }}</strong> with errors
        </span>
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

      <div class="after">
        <RouterLink class="btn" to="/admin/parts">Go to parts</RouterLink>
        <button class="btn" type="button" @click="reset">Import another file</button>
      </div>
    </template>
  </section>
</template>

<style scoped>
.upload {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--space-sm);
}

.error {
  margin: 0;
  color: #c0392b;
}

.summary {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-md);
}

.summary .bad {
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

.after {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-sm);
}
</style>
