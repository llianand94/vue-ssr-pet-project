<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { createAdminPart } from '@/api/admin'
import { ApiError } from '@/api/http'
import { useToast } from '@/hooks/useToast'
import { adminBack } from '@/utils/adminBack'
import { emptyPart } from '@/utils/adminPart'
import type { AdminPartUpdate } from '@/types/part'
import PartForm from '@/components/admin/PartForm.vue'

const router = useRouter()
const route = useRoute()
const toast = useToast()
const back = computed(() => adminBack(route.query.from))
// created once: a new object on every render would reset the form
const blank = emptyPart()

const partForm = ref<InstanceType<typeof PartForm> | null>(null)
const saving = ref(false)
const error = ref<string | null>(null)

async function onCreate(payload: AdminPartUpdate) {
  saving.value = true
  error.value = null
  try {
    const created = await createAdminPart(payload)
    // saved: leaving this page must not ask about "unsaved changes"
    partForm.value?.markClean()
    toast.success('Part created')
    // the new page keeps the way back: Back leads to where "New part" was pressed
    await router.replace({
      name: 'admin-part',
      params: { id: created.id },
      query: route.query.from ? { from: route.query.from } : {},
    })
  } catch (e) {
    if (e instanceof ApiError && e.status === 401) return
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
      <RouterLink :to="back.to" class="back">← {{ back.label }}</RouterLink>
      <h1>New part</h1>
    </header>

    <PartForm
      ref="partForm"
      :part="blank"
      :saving="saving"
      :error="error"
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

.head .back {
  align-self: flex-start;
}
</style>
