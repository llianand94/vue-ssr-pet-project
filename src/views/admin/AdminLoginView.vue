<script setup lang="ts">
import { ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useSeoMeta } from '@unhead/vue'
import { useAuthStore } from '@/stores/auth'

useSeoMeta({ title: 'Admin login', robots: 'noindex' })

const auth = useAuthStore()
const route = useRoute()
const router = useRouter()

const form = ref({ email: '', password: '' })
const expired = route.query.expired === '1'
// a public read-only account, offered when the build has it (see .env.example)
const demoEmail = import.meta.env.VITE_DEMO_EMAIL
const demoPassword = import.meta.env.VITE_DEMO_PASSWORD
const hasDemo = !!demoEmail && !!demoPassword
const loading = ref(false)
const error = ref<string | null>(null)

// only a path on this site: "//host" and "https://host" would be an open redirect
function redirectTarget() {
  const raw = route.query.redirect
  return typeof raw === 'string' && raw.startsWith('/') && !raw.startsWith('//') ? raw : '/admin'
}

function fillDemo() {
  form.value = { email: demoEmail ?? '', password: demoPassword ?? '' }
}

async function onSubmit() {
  loading.value = true
  error.value = null
  try {
    await auth.login(form.value)
    await router.push(redirectTarget())
  } catch (e) {
    error.value = (e as Error).message
    form.value.password = ''
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <main class="login">
    <form class="card form" @submit.prevent="onSubmit">
      <h1>Admin login</h1>

      <label>
        Email
        <input v-model.trim="form.email" type="email" autocomplete="username" required autofocus />
      </label>
      <label>
        Password
        <input v-model="form.password" type="password" autocomplete="current-password" required />
      </label>

      <p v-if="error" class="error" role="alert">{{ error }}</p>
      <p v-else-if="expired" class="muted" role="status">
        Your session expired, please sign in again.
      </p>

      <button class="btn" type="submit" :disabled="loading">
        {{ loading ? 'Signing in…' : 'Sign in' }}
      </button>

      <p v-if="hasDemo" class="demo muted">
        Just looking? Use the demo account, it can see everything and change nothing.
        <button class="link" type="button" @click="fillDemo">Fill in the demo login</button>
      </p>
    </form>
  </main>
</template>

<style scoped>
.login {
  display: grid;
  place-items: center;
  min-height: 70vh;
  padding: var(--space-lg);
}

.form {
  display: flex;
  flex-direction: column;
  gap: var(--space-md);
  width: 100%;
  max-width: 360px;
}

label {
  display: flex;
  flex-direction: column;
  gap: var(--space-xs);
  color: var(--color-text-muted);
}

input {
  padding: 10px 12px;
  border: 1px solid var(--color-border-hover);
  border-radius: 8px;
  font: inherit;
  color: var(--color-text);
  background: var(--color-background);
}

.error {
  margin: 0;
  color: #c0392b;
}

.demo {
  margin: 0;
  font-size: 0.9rem;
}

.link {
  padding: 0;
  border: 0;
  color: inherit;
  font: inherit;
  text-decoration: underline;
  background: none;
  cursor: pointer;
}
</style>
