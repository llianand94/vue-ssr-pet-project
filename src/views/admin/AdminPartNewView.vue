<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { createAdminPart } from '@/api/admin'
import { ApiError } from '@/api/http'
import { emptyPart } from '@/config/adminPart'
import type { AdminPartUpdate } from '@/types/part'
import PartForm from '@/components/admin/PartForm.vue'

const router = useRouter()
// created once: a new object on every render would reset the form
const blank = emptyPart()

const partForm = ref<InstanceType<typeof PartForm> | null>(null)
const saving = ref(false)
const error = ref<string | null>(null)
const sessionExpired = ref(false)

async function onCreate(payload: AdminPartUpdate) {
  saving.value = true
  error.value = null
  sessionExpired.value = false
  try {
    const created = await createAdminPart(payload)
    // saved: leaving this page must not ask about "unsaved changes"
    partForm.value?.markClean()
    await router.replace({ name: 'admin-part', params: { id: created.id } })
  } catch (e) {
    // stay on the page: a redirect would throw what was typed away
    if (e instanceof ApiError && e.status === 401) {
      sessionExpired.value = true
      return
    }
    error.value =
      e instanceof ApiError && e.status === 409
        ? 'A part with this slug already exists'
        : e instanceof ApiError && e.status === 400
          ? 'Some fields are invalid'
          : (e as Error).message
  } finally {
    saving.value = false
  }
}
</script>

<template>
  <section class="page">
    <header class="head">
      <RouterLink to="/admin/parts" class="back">← Parts</RouterLink>
      <h1>New part</h1>
    </header>

    <PartForm
      ref="partForm"
      :part="blank"
      :saving="saving"
      :error="error"
      :session-expired="sessionExpired"
      submit-label="Create part"
      @submit="onCreate"
    />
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
</style>
