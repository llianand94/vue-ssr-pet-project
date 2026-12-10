<script setup lang="ts">
import { ref } from 'vue'
import { useAuthStore } from '@/stores/auth'

// shown when a request answered 401 on a page that must not be left (a form with edits, a chosen file)
const auth = useAuthStore()
const checking = ref(false)
const stillOut = ref(false)

async function check() {
  checking.value = true
  stillOut.value = !(await auth.recheck())
  checking.value = false
}
</script>

<template>
  <div v-if="auth.sessionExpired" class="banner" role="alert">
    <p>
      Your session expired, so the last action was not done. Nothing on this page was lost.
      <a href="/admin/login" target="_blank" rel="noopener">Sign in again</a>
      in a new tab, then repeat the action.
      <span v-if="stillOut" class="muted">Still signed out.</span>
    </p>
    <button class="btn" type="button" :disabled="checking" @click="check">
      {{ checking ? 'Checking…' : 'I signed in' }}
    </button>
  </div>
</template>

<style scoped>
.banner {
  position: sticky;
  top: 0;
  z-index: 5;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-sm) var(--space-md);
  margin-bottom: var(--space-md);
  padding: var(--space-md) var(--space-lg);
  border: 1px solid #c0392b;
  border-radius: var(--radius);
  background: var(--color-background-soft);
}

.banner p {
  flex: 1 1 320px;
  margin: 0;
}
</style>
